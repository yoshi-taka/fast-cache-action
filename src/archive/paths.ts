/**
 * Path resolution with @actions/glob-compatible semantics:
 *  - patterns are newline separated, `#` starts a comment, `!` negates
 *  - `~` expands to the user's home directory
 *  - hidden files are included (dot: true)
 *  - symbolic links are followed while matching (like @actions/glob)
 *  - a literal directory is returned as a single root and tar recurses it
 */
import { constants as fsConstants } from "node:fs";
import { lstat, readdir, realpath, stat } from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import { ValidationError } from "../errors";

const GLOB_CHARS = /[*?[]/;

export interface ResolvedPaths {
    /** Absolute paths, deduplicated. */
    roots: string[];
    /** Relative names, for logs only. */
    names: string[];
    workspace: string;
}

export function workspacePath(): string {
    const workspace = process.env["GITHUB_WORKSPACE"];
    return workspace ? path.resolve(workspace) : process.cwd();
}

export function expandHome(value: string): string {
    if (value === "~") {
        return os.homedir();
    }
    if (value.startsWith("~/") || value.startsWith("~\\")) {
        return path.join(os.homedir(), value.slice(2));
    }
    return value;
}

function normalizePattern(pattern: string): string {
    let value = pattern.trim();
    if (!value) {
        return value;
    }
    value = expandHome(value);
    // Match upstream's assertion: relative '.' and '..' segments are not
    // allowed inside a pattern (a leading './' is harmless and normalised).
    const segments = value.split(/[\\/]+/);
    for (let i = 0; i < segments.length; i++) {
        if (segments[i] === "..") {
            throw new ValidationError(
                `Invalid pattern '${pattern}'. Relative pathing '.' and '..' is not allowed.`
            );
        }
        if (segments[i] === "." && i !== 0) {
            throw new ValidationError(
                `Invalid pattern '${pattern}'. Relative pathing '.' and '..' is not allowed.`
            );
        }
    }
    return value;
}

function splitPattern(pattern: string): { negate: boolean; value: string } {
    let value = pattern.trim();
    let negate = false;
    while (value.startsWith("!")) {
        negate = !negate;
        value = value.slice(1).trim();
    }
    return { negate, value };
}

function toAbsolutePattern(value: string, workspace: string): string {
    return path.isAbsolute(value) ? path.normalize(value) : path.resolve(workspace, value);
}

function hasMagic(value: string): boolean {
    return GLOB_CHARS.test(value);
}

/** The literal prefix of a pattern, used both for scanning and for safety. */
export function patternRoot(value: string, workspace: string): string {
    const absolute = toAbsolutePattern(normalizePattern(value), workspace);
    const parsed = path.parse(absolute);
    const relative = absolute.slice(parsed.root.length);
    const segments = relative.split(path.sep).filter(Boolean);
    const literal: string[] = [];
    for (const segment of segments) {
        if (hasMagic(segment)) {
            break;
        }
        literal.push(segment);
    }
    return literal.length > 0 ? path.join(parsed.root, ...literal) : parsed.root;
}

export function allowedRootsForPatterns(patterns: string[], workspace = workspacePath()): string[] {
    const roots = new Set<string>([path.resolve(workspace)]);
    for (const raw of patterns) {
        const { negate, value } = splitPattern(raw);
        if (negate || !value || value.startsWith("#")) {
            continue;
        }
        try {
            roots.add(path.resolve(patternRoot(value, workspace)));
        } catch {
            // An invalid pattern is reported by resolvePaths; do not widen the
            // extraction roots because of it.
        }
    }
    return [...roots];
}

function globToRegExp(pattern: string): RegExp {
    const normalized = pattern.replace(/\\/g, "/");
    let source = "";
    for (let i = 0; i < normalized.length; i++) {
        const char = normalized[i];
        if (char === "*") {
            if (normalized[i + 1] === "*") {
                i++;
                if (normalized[i + 1] === "/") {
                    i++;
                    source += "(?:.*/)?";
                } else {
                    source += ".*";
                }
            } else {
                source += "[^/]*";
            }
        } else if (char === "?") {
            source += "[^/]";
        } else if (char === "[") {
            let end = i + 1;
            if (normalized[end] === "!" || normalized[end] === "^") {
                end++;
            }
            if (normalized[end] === "]") {
                end++;
            }
            while (end < normalized.length && normalized[end] !== "]") {
                end++;
            }
            if (end >= normalized.length) {
                source += "\\[";
            } else {
                let body = normalized.slice(i + 1, end);
                if (body.startsWith("!")) {
                    body = `^${body.slice(1)}`;
                }
                source += `[${body}]`;
                i = end;
            }
        } else if ("\\^$+.|(){}".includes(char)) {
            source += `\\${char}`;
        } else {
            source += char;
        }
    }
    return new RegExp(`^${source}$`);
}

function matchesGlob(pattern: string, value: string): boolean {
    const normalizedPattern = pattern.replace(/\\/g, "/");
    const normalizedValue = value.replace(/\\/g, "/");
    const bun = (globalThis as { Bun?: { Glob?: new (p: string) => { match(s: string): boolean } } }).Bun;
    if (bun?.Glob) {
        try {
            return new bun.Glob(normalizedPattern).match(normalizedValue);
        } catch {
            // fall through
        }
    }
    // Node's path.matchesGlob does not treat dotfiles as matchable with `*`,
    // unlike @actions/glob (dot: true), so use our small matcher there.
    return globToRegExp(normalizedPattern).test(normalizedValue);
}

async function scanBun(pattern: string, cwd: string): Promise<string[]> {
    const bun = (globalThis as {
        Bun?: {
            Glob?: new (p: string) => {
                scan(options: {
                    cwd: string;
                    dot?: boolean;
                    onlyFiles?: boolean;
                    followSymlinks?: boolean;
                    absolute?: boolean;
                }): AsyncIterableIterator<string>;
            };
        };
    }).Bun;
    if (!bun?.Glob) {
        return scanFallback(pattern, cwd);
    }
    const result: string[] = [];
    const glob = new bun.Glob(pattern);
    for await (const item of glob.scan({
        cwd,
        dot: true,
        onlyFiles: false,
        followSymlinks: false,
        absolute: false
    })) {
        result.push(item);
    }
    return result;
}

async function walkFallback(
    root: string,
    pattern: string,
    result: string[],
    seen: Set<string>,
    signal?: AbortSignal
): Promise<void> {
    signal?.throwIfAborted();
    let real: string;
    try {
        real = await realpath(root);
    } catch {
        real = root;
    }
    if (seen.has(real)) {
        return;
    }
    seen.add(real);
    let entries;
    try {
        entries = await readdir(root, { withFileTypes: true });
    } catch {
        return;
    }
    for (const entry of entries) {
        const absolute = path.join(root, entry.name);
        const relative = path.relative(root, absolute).split(path.sep).join("/");
        if (matchesGlob(pattern, relative)) {
            result.push(absolute);
        }
        // A symlink is archived as a symlink; never traverse it during glob
        // expansion because it could point outside the configured root.
        if (entry.isDirectory()) {
            await walkFallback(absolute, pattern, result, seen, signal);
        }
    }
}

async function scanFallback(pattern: string, cwd: string): Promise<string[]> {
    const result: string[] = [];
    await walkFallback(cwd, pattern.split(path.sep).join("/"), result, new Set());
    return result;
}

async function pathExistsFollowingLinks(absolute: string): Promise<boolean> {
    try {
        await stat(absolute);
        return true;
    } catch {
        return false;
    }
}

/**
 * Expand the action's `path` patterns into absolute filesystem roots.
 */
export async function resolvePaths(
    patterns: string[],
    workspace = workspacePath(),
    signal?: AbortSignal
): Promise<ResolvedPaths> {
    const positives: string[] = [];
    const negatives: string[] = [];

    for (const raw of patterns) {
        if (!raw) {
            continue;
        }
        const trimmed = raw.trim();
        if (!trimmed || trimmed.startsWith("#")) {
            continue;
        }
        const { negate, value } = splitPattern(trimmed);
        if (!value) {
            continue;
        }
        const normalized = normalizePattern(value);
        const absolute = toAbsolutePattern(normalized, workspace);
        if (negate) {
            negatives.push(absolute);
        } else {
            positives.push(absolute);
        }
    }

    const found = new Set<string>();
    for (const absolute of positives) {
        signal?.throwIfAborted();
        const parsed = path.parse(absolute);
        const relative = absolute.slice(parsed.root.length);
        const segments = relative.split(path.sep).filter(Boolean);
        let literalCount = 0;
        for (const segment of segments) {
            if (hasMagic(segment)) {
                break;
            }
            literalCount++;
        }
        const root =
            literalCount > 0
                ? path.join(parsed.root, ...segments.slice(0, literalCount))
                : parsed.root;

        if (literalCount === segments.length) {
            // No wildcard: the pattern names a concrete path.
            if (await pathExistsFollowingLinks(root)) {
                found.add(root);
            }
            continue;
        }

        const scanPattern = segments.slice(literalCount).join("/") || "**";
        let rootStat;
        try {
            rootStat = await stat(root);
        } catch {
            continue;
        }
        if (!rootStat.isDirectory()) {
            continue;
        }
        const scanned = await scanBun(scanPattern, root);
        for (const item of scanned) {
            const absoluteItem = path.resolve(root, item);
            if (await pathExistsFollowingLinks(absoluteItem)) {
                found.add(absoluteItem);
            }
        }
        // An explicit trailing globstar also matches the directory preceding
        // it in @actions/glob (it appends a trailing slash before matching).
        if (/(^|\/)\*\*$/.test(scanPattern) && (await pathExistsFollowingLinks(root))) {
            found.add(root);
        }
    }

    const filtered: string[] = [];
    for (const absolute of [...found].sort()) {
        let excluded = false;
        for (const negative of negatives) {
            if (matchesGlob(negative, absolute)) {
                excluded = true;
                break;
            }
        }
        if (!excluded) {
            filtered.push(absolute);
        }
    }

    const names = filtered.map(absolute => {
        const relative = path.relative(workspace, absolute);
        return relative === "" ? "." : relative.split(path.sep).join("/");
    });

    return { roots: filtered, names, workspace };
}

/** True when `target` is inside `root` (or is `root`). */
export function isUnder(target: string, root: string): boolean {
    let a = path.resolve(target);
    let b = path.resolve(root);
    if (process.platform === "win32") {
        a = a.toLowerCase();
        b = b.toLowerCase();
    }
    return a === b || a.startsWith(b.endsWith(path.sep) ? b : `${b}${path.sep}`);
}

/** Used by tests to assert the mode bits we will preserve. */
export const EXECUTABLE_BITS = fsConstants.S_IXUSR | fsConstants.S_IXGRP | fsConstants.S_IXOTH;
