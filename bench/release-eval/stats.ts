import { createHash } from "node:crypto";
import { lstatSync, readdirSync, readlinkSync, statSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import * as path from "node:path";

interface DirStats {
    files: number;
    dirs: number;
    symlinks: number;
    other: number;
    bytes: number;
    metadataDigest: string;
    hardlinkDigest: string;
    hardlinkGroups: number;
    hardlinkMembers: number;
    modeHistogram: Record<string, number>;
    mtimeMin: number | null;
    mtimeMax: number | null;
}

interface MetaEntry {
    rel: string;
    type: string;
    mode: number;
    mtime: number;
    size: number;
    link: string;
    dev: number;
    ino: number;
    nlink: number;
}

function walk(root: string): DirStats {
    const totals = {
        files: 0,
        dirs: 0,
        symlinks: 0,
        other: 0,
        bytes: 0,
        hardlinkGroups: 0,
        hardlinkMembers: 0,
        mtimeMin: null as number | null,
        mtimeMax: null as number | null
    };
    const modes: Record<string, number> = {};
    const entries: MetaEntry[] = [];
    const stack = [root];
    while (stack.length) {
        const dir = stack.pop()!;
        let names: string[];
        try {
            names = readdirSync(dir);
        } catch (error) {
            console.error(`cannot read ${dir}: ${(error as Error).message}`);
            continue;
        }
        names.sort();
        for (const name of names) {
            const full = path.join(dir, name);
            let info;
            try {
                info = lstatSync(full);
            } catch {
                continue;
            }
            const rel = path.relative(root, full).split(path.sep).join("/");
            const type = info.isDirectory()
                ? "d"
                : info.isSymbolicLink()
                  ? "l"
                  : info.isFile()
                    ? "f"
                    : "o";
            const mtime = Math.floor(info.mtimeMs / 1000);
            let link = "";
            if (info.isSymbolicLink()) {
                try {
                    link = readlinkSync(full);
                } catch {
                    link = "";
                }
            }
            const key = `${type}:${(info.mode & 0o7777).toString(8)}`;
            modes[key] = (modes[key] ?? 0) + 1;
            entries.push({
                rel,
                type,
                mode: info.mode & 0o7777,
                mtime,
                size: type === "f" || type === "l" ? info.size : 0,
                link,
                dev: Number(info.dev),
                ino: Number(info.ino),
                nlink: info.nlink
            });
            totals.mtimeMin = totals.mtimeMin === null ? mtime : Math.min(totals.mtimeMin, mtime);
            totals.mtimeMax = totals.mtimeMax === null ? mtime : Math.max(totals.mtimeMax, mtime);
            if (info.isDirectory()) {
                totals.dirs++;
                stack.push(full);
            } else if (info.isSymbolicLink()) {
                totals.symlinks++;
                totals.bytes += info.size;
            } else if (info.isFile()) {
                totals.files++;
                totals.bytes += info.size;
            } else {
                totals.other++;
            }
        }
    }
    const metaHash = createHash("sha256");
    for (const entry of entries.sort((a, b) => a.rel.localeCompare(b.rel))) {
        metaHash.update(
            `${entry.rel}\0${entry.type}\0${entry.mode}\0${entry.mtime}\0${entry.size}\0${entry.link}\n`
        );
    }
    const groups = new Map<string, string[]>();
    for (const entry of entries) {
        if (entry.type !== "f" || entry.nlink <= 1 || entry.ino <= 0) continue;
        const key = `${entry.dev}:${entry.ino}`;
        const list = groups.get(key) ?? [];
        list.push(entry.rel);
        groups.set(key, list);
    }
    const normalizedGroups = [...groups.values()]
        .filter(list => list.length > 1)
        .map(list => list.sort())
        .sort((a, b) => a[0].localeCompare(b[0]));
    const hardlinkHash = createHash("sha256");
    let hardlinkMembers = 0;
    for (const group of normalizedGroups) {
        hardlinkMembers += group.length;
        hardlinkHash.update(group.join("\0") + "\n");
    }
    return {
        ...totals,
        metadataDigest: metaHash.digest("hex"),
        hardlinkDigest: hardlinkHash.digest("hex"),
        hardlinkGroups: normalizedGroups.length,
        hardlinkMembers,
        modeHistogram: modes
    };
}

function option(name: string): string | undefined {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 ? process.argv[index + 1] : undefined;
}

const target = process.argv[2];
if (!target) {
    console.error("usage: stats.ts <cache-dir> [--out file] [--expected file] [--check] [--label name]");
    process.exit(2);
}
const out = option("out");
const expectedFile = option("expected");
const check = process.argv.includes("--check");
const label = option("label") ?? "stats";

if (!existsSync(target)) {
    const missing = { label, root: target, exists: false, error: "cache directory does not exist" };
    const text = JSON.stringify(missing, null, 2) + "\n";
    if (out) writeFileSync(out, text);
    console.error(text);
    process.exit(check ? 1 : 0);
}
const rootInfo = statSync(target);
if (!rootInfo.isDirectory()) {
    console.error(`${target} is not a directory`);
    process.exit(1);
}
const totals = walk(target);
const result = { label, root: target, exists: true, ...totals };

if (expectedFile) {
    const expected = JSON.parse(readFileSync(expectedFile, "utf8")) as Record<string, any>;
    const diffs: string[] = [];
    for (const key of ["files", "dirs", "symlinks", "bytes"] as const) {
        if (expected[key] !== totals[key]) {
            diffs.push(`${key}: expected ${expected[key]}, got ${totals[key]}`);
        }
    }
    for (const key of ["metadataDigest", "hardlinkDigest"] as const) {
        if (expected[key] !== undefined && expected[key] !== totals[key]) {
            diffs.push(`${key}: expected ${expected[key]}, got ${totals[key]}`);
        }
    }
    if (check && diffs.length) {
        console.error(`restored cache stats mismatch (${label}): ${diffs.join("; ")}`);
        if (out) writeFileSync(out, JSON.stringify({ ...result, expected, diffs }, null, 2) + "\n");
        process.exit(1);
    }
    if (diffs.length && out) {
        writeFileSync(out, JSON.stringify({ ...result, expected, diffs }, null, 2) + "\n");
        console.log(`${label}: ${totals.files} files, ${totals.dirs} dirs, ${totals.symlinks} symlinks, ${totals.bytes} bytes (diffs: ${diffs.join("; ")})`);
        process.exit(0);
    }
}

const text = JSON.stringify(result, null, 2) + "\n";
if (out) writeFileSync(out, text);
console.log(
    `${label}: ${totals.files} files, ${totals.dirs} dirs, ${totals.symlinks} symlinks, ${totals.bytes} bytes`
);
