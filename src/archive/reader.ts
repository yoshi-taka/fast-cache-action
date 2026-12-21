/**
 * Streaming tar extractor.
 *
 * Design notes:
 *  - The parser consumes decompressed bytes incrementally and never holds a
 *    whole archive (or a whole large file) in memory.
 *  - File writes run concurrently up to `concurrency`, with a global byte
 *    budget that applies backpressure to the decompressor.
 *  - Entry paths are resolved and checked against explicitly allowed roots.
 *    Archive-created symlinks cannot be used as parents for later entries.
 */
import { spawnSync } from "node:child_process";
import {
    chmodSync,
    closeSync,
    constants as fsConstants,
    fchmodSync,
    futimesSync,
    lstatSync,
    mkdirSync,
    openSync,
    readlinkSync,
    realpathSync,
    unlinkSync,
    utimesSync,
    writeSync,
    writevSync
} from "node:fs";
import {
    copyFile,
    link,
    lstat,
    lutimes,
    mkdir,
    open,
    realpath,
    symlink,
    unlink,
    type FileHandle
} from "node:fs/promises";
import { availableParallelism, cpus } from "node:os";
import * as path from "node:path";

import { ArchiveError } from "../errors";
import * as metrics from "../metrics";

/**
 * FileHandle audit. Every asynchronous handle is recorded by fd together with
 * its origin stack; the map never holds the handle itself (no strong
 * reference), so a leaked handle can still be collected and reported rather
 * than being kept alive by the diagnostic. Handles still open at process exit
 * are printed with their origin.
 */
const openHandleOrigins = new Map<number, string>();
let auditInstalled = false;
function trackOpen(handle: FileHandle): FileHandle {
    if (!auditInstalled) {
        auditInstalled = true;
        process.on("exit", () => {
            for (const [fd, origin] of openHandleOrigins) {
                process.stderr.write(`leaked FileHandle fd=${fd}\n${origin}\n`);
            }
        });
    }
    const fd = handle.fd;
    openHandleOrigins.set(fd, new Error(`opened fd ${fd}`).stack ?? "");
    const close = handle.close.bind(handle);
    handle.close = async (): Promise<void> => {
        openHandleOrigins.delete(fd);
        return close();
    };
    return handle;
}
import {
    applyPax,
    BLOCK_SIZE,
    isZeroBlock,
    parseHeader,
    parseNumeric,
    parsePax,
    type TarEntry
} from "./tar";
import { detectArchiveFormat } from "./compression";
import {
    createLinuxWriterNative,
    runNativeBatch,
    WritePool,
    type LinuxWriterNative,
    type NativeBatchOutcome,
    type WriteJob,
    type WritePoolDiagnostics
} from "./writePool";

export interface NoatimeSpawnResult {
    status: number | null;
    error?: Error;
}

/** Test/bench hook; production uses /usr/bin/chattr through spawnSync. */
export type NoatimeSpawn = (command: string, args: string[]) => NoatimeSpawnResult;

export interface TarExtractOptions {
    destination: string;
    /** Absolute roots (destination is always allowed). */
    allowedRoots?: string[];
    concurrency?: number;
    maxBufferedBytes?: number;
    umask?: number;
    signal?: AbortSignal;
    onEntry?: (entry: TarEntry) => void;
    onWarning?: (message: string) => void;
    deferDirectoryMetadata?: boolean;
    blockedSymlinks?: string[];
    onDeferredHardlink?: (target: string, linkTarget: string) => void;
    /** Trusted archives written by this action: skip checksum and GNU-only metadata. */
    fastTar?: boolean;
    /**
     * Exact absolute roots to mark no-atime (chattr +A) after this extractor
     * creates them. Restore passes literal positive cache roots only on opt-in.
     */
    noatimeRoots?: string[];
    /** Test/bench hook for the chattr subprocess. */
    noatimeSpawn?: NoatimeSpawn;
    /**
     * Advisory notification for each directory this extractor newly created.
     * Receives the absolute path. Errors thrown by the callback are ignored.
     */
    onDirectoryCreated?: (absolutePath: string) => void;
    /** Research opt-in: skip rewriting regular files already matching size/mtime/mode. */
    skipIdentical?: boolean;
    /** Research opt-in: restore archive hardlinks as APFS/clone copies instead of links. */
    cloneHardlinks?: boolean;
    /** Research opt-in: cheaper parent-path handling for small files. */
    fastParent?: boolean;
    /** Cold-start diagnostics: first regular-file entry and first open. */
    onFirstFileStart?: () => void;
    onFirstFileOpen?: () => void;
}

export interface TarExtractStats {
    entries: number;
    files: number;
    directories: number;
    symlinks: number;
    hardlinks: number;
    skipped: number;
    identicalSkipped: number;
    fileBytes: number;
    maxBufferedBytes: number;
    maxActiveFiles: number;
    /** Files written by the native inline batch, not the JS fallback. */
    inlineNativeFiles: number;
    /** Cache roots successfully marked with chattr +A. */
    noatimeRoots: number;
}

type ParserState = "header" | "meta" | "data" | "padding" | "done";

interface PendingMeta {
    entry: TarEntry;
    remaining: number;
    padding: number;
    chunks: Buffer[];
    collected: number;
}

interface FileJob {
    handle?: FileHandle;
    ready: Promise<void>;
    target: string;
    mode: number;
    mtime: number;
    size: number;
    chunks: Uint8Array[];
    buffered: number;
    written: number;
    needsChmod: boolean;
    done: boolean;
    sync: boolean;
    skip?: boolean;
    flushing: Promise<void>;
}

interface DirMeta {
    mode: number;
    mtime: number;
}

interface PendingHardlink {
    target: string;
    linkTarget: string;
}

const MAX_META_SIZE = 16 * 1024 * 1024;
const READY = Promise.resolve();
const INLINE_FILES = 64;
// Inline native writes are a win only for compact Intel restores. Bound the
// work so high-ratio archives switch to workers after the first 40k files.
const NATIVE_INLINE_BATCH = 128;
const NATIVE_INLINE_MAX_ENTRIES = 40000;
const NATIVE_INLINE_MAX_COMPRESSED = 1024 * 1024;
// Cap retained inline payload independently of the (overridable) sync limit.
const NATIVE_INLINE_MAX_BUFFER = 4 * 1024 * 1024;
// Startup proxy for large framed downloads: below this, extra workers cost more
// than they save. The compressed size is already known from the download.
const LARGE_FRAMED_BYTES = 4 * 1024 * 1024;
// Only canonical POSIX descendants can bypass path.resolve. Other names,
// including trailing slashes and relative traversal, use the full checks.
const NON_CANONICAL = /(?:^|\/)\.{1,2}(?:\/|$)|^\/|\/\/|\/$|\0/;
const NOFOLLOW = fsConstants.O_NOFOLLOW ?? 0;
const NOATIME_MAX_CALLS = 8;
const CHATTR = "/usr/bin/chattr";

function defaultNoatimeSpawn(command: string, args: string[]): NoatimeSpawnResult {
    if (process.platform !== "linux") {
        return { status: null, error: new Error("chattr is only available on Linux") };
    }
    const result = spawnSync(command, args, { stdio: "ignore", windowsHide: true });
    return { status: result.status, error: result.error };
}

function isWindows(): boolean {
    return process.platform === "win32";
}

/**
 * Win32 strips trailing dots/spaces, treats `:` as an alternate data stream
 * separator, and maps reserved basenames to devices. Reject those before
 * lexical path resolution can accept a name that the kernel opens elsewhere.
 */
export function unsafeWindowsPathReason(entryName: string): string | undefined {
    const normalized = entryName.replace(/\//g, "\\");
    if (/^(\\\\[?.]\\)/.test(normalized) || normalized.includes("\\\\.\\")) {
        return "Unsafe Windows device path";
    }
    const components = normalized.split("\\");
    for (let i = 0; i < components.length; i++) {
        const part = components[i];
        if (!part || part === "." || part === "..") {
            continue;
        }
        if (part.endsWith(".") || part.endsWith(" ")) {
            return "Unsafe Windows path component";
        }
        const drive = i === 0 && /^[a-zA-Z]:$/.test(part);
        if (!drive && part.includes(":")) {
            return "Unsafe Windows path component";
        }
        if (drive) {
            continue;
        }
        const base = part.split(".")[0].toLowerCase();
        if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(base)) {
            return "Reserved Windows device name";
        }
    }
    return undefined;
}

export function normalizeAllowedRoot(root: string): string {
    let resolved = path.resolve(root);
    if (isWindows()) {
        resolved = resolved.toLowerCase();
    }
    return resolved;
}

function isUnderNormalized(target: string, root: string): boolean {
    let normalizedTarget = target;
    let normalizedRoot = root;
    if (isWindows()) {
        normalizedTarget = normalizedTarget.toLowerCase();
        normalizedRoot = normalizedRoot.toLowerCase();
    }
    if (normalizedTarget === normalizedRoot) {
        return true;
    }
    const withSep = normalizedRoot.endsWith(path.sep)
        ? normalizedRoot
        : `${normalizedRoot}${path.sep}`;
    return normalizedTarget.startsWith(withSep);
}

export class TarExtractor {
    private readonly destination: string;
    private readonly allowedRoots: string[];
    private readonly concurrency: number;
    private readonly maxBuffered: number;
    private readonly umask: number;
    private readonly signal?: AbortSignal;
    private readonly onEntry?: (entry: TarEntry) => void;
    private readonly onWarning?: (message: string) => void;
    private readonly deferDirectoryMetadata: boolean;
    private readonly blockedSymlinks: string[];
    private fastTar: boolean;
    private readonly onDeferredHardlink?: (target: string, linkTarget: string) => void;

    private state: ParserState = "header";
    private remainder: Buffer = Buffer.alloc(0);
    private parsedBytes = 0;

    private currentFile: FileJob | undefined;
    private remainingData = 0;
    private remainingPadding = 0;
    private fileWritten = 0;

    private meta: PendingMeta | undefined;
    private pendingPax: Map<string, string> | undefined;
    private globalPax = new Map<string, string>();
    private pendingLongName: string | undefined;
    private pendingLongLink: string | undefined;

    private activeFiles = 0;
    private pendingFiles = 0;
    private completedFiles = 0;
    private readonly gcEvery = Math.max(0, parseInt(process.env["FAST_CACHE_GC_EVERY"] ?? "10000", 10));
    private bufferedBytes = 0;
    private readonly slotWaiters: Array<() => void> = [];
    private readonly bufferWaiters: Array<() => void> = [];
    private readonly drainWaiters: Array<() => void> = [];
    private firstError: Error | undefined;

    private readonly dirSafe = new Set<string>();
    private lastDir = "";
    private lastDirSync = "";
    private readonly dirPromises = new Map<string, Promise<void>>();
    private readonly symlinkParents = new Set<string>();
    private canonicalRootsPromise: Promise<string[]> | undefined;
    private canonicalRootsSyncCache: string[] | undefined;
    private readonly syncLimit: number;
    private readonly writeWorkers: number;
    private readonly writeWorkersAuto: boolean;
    // Wide batching and the exact-parent shortcut are production defaults only
    // for the adaptive 4-worker large framed Linux x64 Bun case.
    private wide = false;
    private archiveBytes: number | undefined;
    private smallFiles = 0;
    private writePool?: WritePool;
    private readonly pendingHardlinks: PendingHardlink[] = [];
    private readonly hardlinkConcurrency: number;
    private hardlinkSourceMs = 0;
    private hardlinkSafetyMs = 0;
    private hardlinkTargetPrepMs = 0;
    private hardlinkLinkMs = 0;
    private finishWriterWaitMs = 0;
    private finishHardlinkMs = 0;
    private finishDirMetaMs = 0;
    private openHandles = 0;
    private readonly dirMeta = new Map<string, DirMeta>();
    private inlineJobs: WriteJob[] = [];
    private inlineNative: LinuxWriterNative | undefined;
    private inlineNativeChecked = false;
    private inlineFiles = 0;
    private inlineBytes = 0;
    private inlineHostCache: boolean | undefined;
    private readonly noatimeRoots?: Set<string>;
    private readonly noatimeSpawn: NoatimeSpawn;
    private readonly onDirectoryCreated?: (absolutePath: string) => void;
    private noatimeCalls = 0;
    private noatimeWarned = false;
    private readonly skipIdentical: boolean;
    private readonly cloneHardlinks: boolean;
    private readonly fastParent: boolean;
    private readonly onFirstFileStart?: () => void;
    private readonly onFirstFileOpen?: () => void;
    private firstFileStarted = false;
    private firstFileOpened = false;

    readonly stats: TarExtractStats = {
        entries: 0,
        files: 0,
        directories: 0,
        symlinks: 0,
        hardlinks: 0,
        skipped: 0,
        identicalSkipped: 0,
        fileBytes: 0,
        maxBufferedBytes: 0,
        maxActiveFiles: 0,
        inlineNativeFiles: 0,
        noatimeRoots: 0
    };

    constructor(options: TarExtractOptions) {
        this.destination = path.resolve(options.destination);
        const roots = [this.destination, ...(options.allowedRoots ?? [])].map(normalizeAllowedRoot);
        this.allowedRoots = [...new Set(roots)];
        this.concurrency = Math.max(1, options.concurrency ?? 64);
        this.maxBuffered = Math.max(1024 * 1024, options.maxBufferedBytes ?? 128 * 1024 * 1024);
        this.umask = options.umask ?? process.umask();
        this.signal = options.signal;
        this.onEntry = options.onEntry;
        this.onWarning = options.onWarning;
        this.deferDirectoryMetadata = options.deferDirectoryMetadata === true;
        this.blockedSymlinks = (options.blockedSymlinks ?? []).map(name =>
            path.isAbsolute(name) ? path.normalize(name) : path.resolve(this.destination, name)
        );
        this.fastTar = options.fastTar === true;
        this.onDeferredHardlink = options.onDeferredHardlink;
        const hardlinkEnv = parseInt(process.env["FAST_CACHE_HARDLINK_CONCURRENCY"] ?? "", 10);
        this.hardlinkConcurrency = Number.isFinite(hardlinkEnv) && hardlinkEnv > 0
            ? Math.min(64, Math.floor(hardlinkEnv))
            : Math.min(32, this.concurrency);
        const noatimeRoots = options.noatimeRoots;
        this.noatimeRoots =
            noatimeRoots && noatimeRoots.length > 0
                ? new Set(noatimeRoots.map(root => path.resolve(root)))
                : undefined;
        this.noatimeSpawn = options.noatimeSpawn ?? defaultNoatimeSpawn;
        this.onDirectoryCreated = options.onDirectoryCreated;
        this.skipIdentical =
            options.skipIdentical ?? process.env["FAST_CACHE_SKIP_IDENTICAL"] === "1";
        this.cloneHardlinks =
            options.cloneHardlinks ?? process.env["FAST_CACHE_CLONE_HARDLINKS"] === "1";
        this.fastParent = options.fastParent ?? process.env["FAST_CACHE_FAST_PARENT"] === "1";
        this.onFirstFileStart = options.onFirstFileStart;
        this.onFirstFileOpen = options.onFirstFileOpen;
        // Eight hosted VMs put two and four writers at the same median and the
        // old three was slower than both; two leaves CPU for parsing and
        // decompression.
        const defaultWriteWorkers =
            process.platform === "win32" ? 4 : process.platform === "darwin" ? 4 : process.platform === "linux" ? 2 : 0;
        const writeWorkersEnv = process.env["FAST_CACHE_WRITE_WORKERS"];
        this.writeWorkersAuto = writeWorkersEnv === undefined || writeWorkersEnv === "auto";
        const writeWorkers = Math.max(
            0,
            parseInt(
                writeWorkersEnv && writeWorkersEnv !== "auto"
                    ? writeWorkersEnv
                    : String(defaultWriteWorkers),
                10
            )
        );
        this.writeWorkers = writeWorkers;
        const limit = process.env["FAST_CACHE_SYNC_EXTRACT_LIMIT"];
        this.syncLimit =
            limit !== undefined
                ? Math.max(0, parseInt(limit, 10))
                : writeWorkers > 0
                  ? 256 * 1024
                  : 0;
    }

    private checkAllowedResolved(target: string, entryName: string): void {
        if (target.includes("\0")) {
            throw new ArchiveError(`Tar entry contains a NUL byte: ${JSON.stringify(entryName)}`);
        }
        if (isWindows()) {
            if (/^[a-zA-Z]:/.test(entryName) || entryName.startsWith("//") || entryName.startsWith("\\\\")) {
                if (!this.allowedRoots.some(root => isUnderNormalized(target, root))) {
                    throw new ArchiveError(`Tar entry escapes allowed roots: ${entryName}`);
                }
            }
        }
        if (!this.allowedRoots.some(root => isUnderNormalized(target, root))) {
            throw new ArchiveError(`Tar entry escapes allowed roots: ${entryName}`);
        }
    }

    private resolveEntryTarget(entryName: string): string {
        if (!entryName) {
            throw new ArchiveError("Tar entry has an empty name");
        }
        if (isWindows()) {
            const unsafe = unsafeWindowsPathReason(entryName);
            if (unsafe) {
                throw new ArchiveError(`${unsafe}: ${entryName}`);
            }
        }
        let target: string | undefined;
        if (path.sep === "/" && this.destination !== "/" && !NON_CANONICAL.test(entryName)) {
            target = `${this.destination}/${entryName}`;
        } else if (
            this.fastParent &&
            path.sep === "/" &&
            entryName.startsWith("/") &&
            !NON_CANONICAL.test(entryName) &&
            this.allowedRoots.some(
                root => entryName === root || entryName.startsWith(`${root}/`)
            )
        ) {
            target = entryName;
        } else if (
            this.fastParent &&
            path.sep === "\\" &&
            !entryName.includes("\\") &&
            !NON_CANONICAL.test(entryName) &&
            !/^[a-zA-Z]:/.test(entryName)
        ) {
            target = `${this.destination}\\${entryName.replace(/\//g, "\\")}`;
        } else if (
            this.fastParent &&
            path.sep === "\\" &&
            /^[a-zA-Z]:\//.test(entryName) &&
            !entryName.includes("\\") &&
            !NON_CANONICAL.test(entryName)
        ) {
            const candidate = entryName.replace(/\//g, "\\");
            if (this.allowedRoots.some(root => isUnderNormalized(candidate, root))) {
                target = candidate;
            }
        }
        if (target === undefined) {
            const normalized = isWindows() ? entryName.replace(/\//g, "\\") : entryName;
            target = path.isAbsolute(normalized)
                ? path.normalize(normalized)
                : path.resolve(this.destination, normalized);
            this.checkAllowedResolved(target, entryName);
        }
        for (const blocked of this.blockedSymlinks) {
            if (target !== blocked && isUnderNormalized(target, blocked)) {
                throw new ArchiveError(`Tar entry is below an archive symlink: ${entryName}`);
            }
        }
        return target;
    }

    /**
     * The destination and each explicitly allowed root are trust boundaries.
     * Their ancestors are host paths (which are often symlinks, e.g. /tmp on
     * macOS) and are not ours to validate. Directories strictly below a
     * boundary must not be symlinks that escape it.
     */
    private isBoundaryOrAncestor(dir: string): boolean {
        if (isUnderNormalized(this.destination, dir)) {
            return true;
        }
        for (const root of this.allowedRoots) {
            if (isUnderNormalized(root, dir)) {
                return true;
            }
        }
        return false;
    }

    /** Handles still open; zero after a completed or failed run. */
    get openFileHandles(): number {
        return this.openHandles;
    }

    /** Optional queue/worker diagnostics (enabled by FAST_CACHE_WRITE_DIAG=1). */
    writePoolDiagnostics(): WritePoolDiagnostics | undefined {
        return this.writePool?.diagnostics();
    }

    setFastTar(value: boolean): void {
        this.fastTar = value;
        this.refreshWide();
    }

    /** Compressed archive size, when already known. Used only for worker tuning. */
    setArchiveBytes(bytes: number | undefined): void {
        this.archiveBytes = bytes;
        this.refreshWide();
    }

    /**
     * The adaptive fourth writer applies only to a large framed archive on a
     * Linux x64 Bun host with at least four CPUs. An explicit
     * FAST_CACHE_WRITE_WORKERS value always wins.
     */
    private adaptiveLargeFramed(): boolean {
        return (
            this.writeWorkersAuto &&
            this.fastTar &&
            this.archiveBytes !== undefined &&
            this.archiveBytes >= LARGE_FRAMED_BYTES &&
            process.platform === "linux" &&
            process.arch === "x64" &&
            typeof Bun !== "undefined" &&
            availableParallelism() >= 4
        );
    }

    private refreshWide(): void {
        this.wide = this.adaptiveLargeFramed();
    }

    private workerCount(): number {
        if (!this.adaptiveLargeFramed()) {
            return this.writeWorkers;
        }
        return Math.max(this.writeWorkers, 4);
    }

    private canonicalRoots(): Promise<string[]> {
        this.canonicalRootsPromise ??= (async () => {
            const roots: string[] = [];
            for (const root of this.allowedRoots) {
                try {
                    roots.push(await realpath(root));
                } catch {
                    roots.push(root);
                }
            }
            return roots;
        })();
        return this.canonicalRootsPromise;
    }

    private canonicalRootsSync(): string[] {
        if (!this.canonicalRootsSyncCache) {
            const roots: string[] = [];
            for (const root of this.allowedRoots) {
                try {
                    roots.push(realpathSync(root));
                } catch {
                    roots.push(root);
                }
            }
            this.canonicalRootsSyncCache = roots;
        }
        return this.canonicalRootsSyncCache;
    }

    /**
     * Hot-path parent creation for wide Linux restores. On POSIX `target` is
     * already absolute and canonical (see resolveEntryTarget), so its parent is
     * a substring and an exact validated parent can be reused without
     * path.dirname/resolve. Only an exact parent is reused, never an ancestor
     * prefix: a later archive symlink could otherwise shadow an intermediate
     * component. The symlink check stays explicit, and everything else falls
     * back to the full ensureDirSync validation.
     */
    private ensureParentSync(target: string): void {
        if (!this.wide || path.sep !== "/") {
            this.ensureDirSync(this.parentPath(target));
            return;
        }
        const slash = target.lastIndexOf("/");
        if (slash <= 0) {
            this.ensureDirSync(path.dirname(target));
            return;
        }
        const dir = target.slice(0, slash);
        if (this.hasSymlinkAncestor(dir)) {
            throw new ArchiveError(`Refusing to write through archive-created symlink: ${dir}`);
        }
        if (dir === this.lastDirSync) {
            return;
        }
        if (this.dirSafe.has(dir)) {
            this.lastDirSync = dir;
            return;
        }
        this.ensureDirSync(dir);
    }

    /** True when `target` is an archive-created symlink or lies below one. */
    private hasSymlinkAncestor(target: string): boolean {
        if (this.symlinkParents.size === 0) {
            return false;
        }
        for (const blocked of this.symlinkParents) {
            if (isUnderNormalized(target, blocked)) {
                return true;
            }
        }
        return false;
    }

    /**
     * A path that used to be a directory (or an inside symlink treated as one)
     * can be replaced by a regular file or symlink later in the archive. Drop
     * every cached directory decision at and below that path so a later entry
     * cannot bypass the current symlink check.
     */
    private invalidateDirectoryState(target: string): void {
        const normalized = path.resolve(target);
        const affects = (value: string): boolean => {
            const resolved = path.resolve(value);
            return resolved === normalized || isUnderNormalized(resolved, normalized);
        };
        for (const dir of [...this.dirSafe]) {
            if (affects(dir)) {
                this.dirSafe.delete(dir);
            }
        }
        if (this.lastDirSync && affects(this.lastDirSync)) {
            this.lastDirSync = "";
        }
        if (this.lastDir && affects(this.lastDir)) {
            this.lastDir = "";
        }
        for (const dir of [...this.dirPromises.keys()]) {
            if (affects(dir)) {
                this.dirPromises.delete(dir);
            }
        }
        for (const dir of [...this.dirMeta.keys()]) {
            if (affects(dir)) {
                this.dirMeta.delete(dir);
            }
        }
    }

    /**
     * Finish every in-flight file write before a symlink replaces a path.
     * Otherwise an earlier async job could still resolve its parent through
     * the old inside symlink after the archive has replaced it with an
     * outside target.
     */
    private async drainPendingFiles(): Promise<void> {
        this.flushInline();
        while (this.pendingFiles > 0) {
            await new Promise<void>(resolve => this.drainWaiters.push(resolve));
        }
    }

    /**
     * Mark an explicitly opted-in cache root no-atime once it was created.
     * Matching is exact: surrounding directories and pre-existing paths never
     * match. Failures are best effort and warn once.
     */
    private maybeApplyNoatime(dir: string): void {
        if (!this.noatimeRoots?.has(dir)) {
            return;
        }
        if (this.noatimeCalls >= NOATIME_MAX_CALLS) {
            return;
        }
        this.noatimeCalls++;
        let result: NoatimeSpawnResult;
        try {
            result = this.noatimeSpawn(CHATTR, ["+A", dir]);
        } catch (err) {
            result = { status: null, error: err as Error };
        }
        if (result.error || result.status !== 0) {
            if (!this.noatimeWarned) {
                this.noatimeWarned = true;
                const reason = result.error?.message ?? `chattr exited with ${result.status}`;
                this.onWarning?.(`Could not set no-atime on ${dir}: ${reason}`);
            }
            return;
        }
        this.stats.noatimeRoots++;
    }

    /** Advisory only: a throwing callback must never make a successful mkdir fail. */
    private notifyDirectoryCreated(dir: string): void {
        if (!this.onDirectoryCreated) {
            return;
        }
        try {
            this.onDirectoryCreated(dir);
        } catch {
            // Ignore: the directory exists and extraction must continue.
        }
    }

    private parentPath(target: string): string {
        if (!this.fastParent) return path.dirname(target);
        const slash = target.lastIndexOf(path.sep);
        if (slash <= 0) return path.dirname(target);
        if (isWindows() && slash === 2 && target[1] === ":") return target.slice(0, 3);
        return target.slice(0, slash);
    }

    private ensureDirSync(dir: string): void {
        if (
            dir === this.lastDirSync &&
            (!this.fastParent || this.symlinkParents.size === 0 ||
                !this.hasSymlinkAncestor(path.resolve(dir)))
        ) {
            return;
        }
        const normalized = path.resolve(dir);
        if (normalized === path.parse(normalized).root) {
            this.dirSafe.add(normalized);
            this.lastDirSync = dir;
            return;
        }
        if (this.hasSymlinkAncestor(normalized)) {
            throw new ArchiveError(`Refusing to write through archive-created symlink: ${normalized}`);
        }
        if (this.dirSafe.has(normalized)) {
            this.lastDirSync = dir;
            return;
        }
        const parent = path.dirname(normalized);
        if (parent !== normalized) {
            this.ensureDirSync(parent);
        }
        try {
            mkdirSync(normalized);
            this.dirSafe.add(normalized);
            this.lastDirSync = dir;
            this.maybeApplyNoatime(normalized);
            this.notifyDirectoryCreated(normalized);
            return;
        } catch (err) {
            const code = (err as NodeJS.ErrnoException).code;
            if (code !== "EEXIST") {
                throw err;
            }
        }
        const stat = lstatSync(normalized);
        if (stat.isSymbolicLink()) {
            if (!this.isBoundaryOrAncestor(normalized)) {
                const real = realpathSync(normalized);
                if (!this.canonicalRootsSync().some(root => isUnderNormalized(real, root))) {
                    throw new ArchiveError(
                        `Directory symlink points outside allowed roots: ${normalized}`
                    );
                }
            }
        } else if (!stat.isDirectory()) {
            throw new ArchiveError(`Expected a directory at ${normalized}`);
        }
        this.dirSafe.add(normalized);
        this.lastDirSync = dir;
    }

    private async ensureDir(dir: string): Promise<void> {
        if (
            dir === this.lastDir &&
            (!this.fastParent || this.symlinkParents.size === 0 ||
                !this.hasSymlinkAncestor(path.resolve(dir)))
        ) {
            return;
        }
        const normalized = path.resolve(dir);
        if (normalized === path.parse(normalized).root) {
            this.dirSafe.add(normalized);
            this.lastDir = dir;
            return;
        }
        if (this.hasSymlinkAncestor(normalized)) {
            throw new ArchiveError(`Refusing to write through archive-created symlink: ${normalized}`);
        }
        if (this.dirSafe.has(normalized)) {
            this.lastDir = dir;
            return;
        }
        const existing = this.dirPromises.get(normalized);
        if (existing) {
            return existing;
        }
        const parent = path.dirname(normalized);
        const promise = (async () => {
            if (parent !== normalized) {
                await this.ensureDir(parent);
            }
            try {
                await mkdir(normalized);
                this.dirSafe.add(normalized);
                this.lastDir = dir;
                this.maybeApplyNoatime(normalized);
                this.notifyDirectoryCreated(normalized);
                return;
            } catch (err) {
                const code = (err as NodeJS.ErrnoException).code;
                if (code !== "EEXIST") {
                    throw err;
                }
            }
            const stat = await lstat(normalized);
            if (stat.isSymbolicLink()) {
                if (!this.isBoundaryOrAncestor(normalized)) {
                    const real = await realpath(normalized);
                    const canonical = await this.canonicalRoots();
                    if (!canonical.some(root => isUnderNormalized(real, root))) {
                        throw new ArchiveError(
                            `Directory symlink points outside allowed roots: ${normalized}`
                        );
                    }
                }
            } else if (!stat.isDirectory()) {
                throw new ArchiveError(`Expected a directory at ${normalized}`);
            }
            this.dirSafe.add(normalized);
            this.lastDir = dir;
        })();
        this.dirPromises.set(normalized, promise);
        try {
            await promise;
        } finally {
            this.dirPromises.delete(normalized);
        }
    }

    private async acquireSlot(): Promise<void> {
        while (this.activeFiles >= this.concurrency) {
            await new Promise<void>(resolve => this.slotWaiters.push(resolve));
        }
        this.activeFiles++;
        if (this.activeFiles > this.stats.maxActiveFiles) {
            this.stats.maxActiveFiles = this.activeFiles;
        }
    }

    private releaseSlot(): void {
        this.activeFiles--;
        const waiter = this.slotWaiters.shift();
        waiter?.();
    }

    private async throttle(): Promise<void> {
        while (this.bufferedBytes > this.maxBuffered) {
            await new Promise<void>(resolve => this.bufferWaiters.push(resolve));
        }
    }

    private notifyWrite(bytes: number): void {
        this.bufferedBytes -= bytes;
        if (this.bufferedBytes > this.stats.maxBufferedBytes) {
            this.stats.maxBufferedBytes = this.bufferedBytes;
        }
        if (this.bufferedBytes <= this.maxBuffered) {
            const waiters = this.bufferWaiters.splice(0);
            for (const waiter of waiters) {
                waiter();
            }
        }
    }

    private fail(error: Error): void {
        if (!this.firstError) {
            this.firstError = error;
        }
    }

    private pendingFileDone(): void {
        this.pendingFiles--;
        this.completedFiles++;
        if (
            this.gcEvery > 0 &&
            this.completedFiles % this.gcEvery === 0 &&
            typeof (globalThis as { Bun?: { gc?: (force: boolean) => void } }).Bun?.gc === "function"
        ) {
            (globalThis as { Bun: { gc: (force: boolean) => void } }).Bun.gc(true);
        }
        if (this.pendingFiles === 0) {
            const waiters = this.drainWaiters.splice(0);
            for (const waiter of waiters) {
                waiter();
            }
        }
    }

    private identicalExisting(entry: TarEntry, target: string, mode: number): boolean {
        if (!this.skipIdentical) return false;
        try {
            const stat = lstatSync(target);
            if (stat.isSymbolicLink() || !stat.isFile()) return false;
            if (stat.size !== entry.size) return false;
            if ((stat.mode & 0o7777) !== (mode & 0o7777)) return false;
            return Math.floor(stat.mtimeMs / 1000) === Math.floor(entry.mtime);
        } catch {
            return false;
        }
    }

    private startFile(entry: TarEntry, target: string): void {
        if (!this.firstFileStarted) {
            this.firstFileStarted = true;
            this.onFirstFileStart?.();
        }
        const mode = (entry.mode || 0o644) & ~this.umask;
        const job: FileJob = {
            target,
            mode,
            mtime: entry.mtime,
            size: entry.size,
            chunks: [],
            buffered: 0,
            written: 0,
            needsChmod: false,
            done: false,
            sync: false,
            ready: READY,
            flushing: READY
        };
        this.currentFile = job;
        this.fileWritten = 0;
        this.remainingData = entry.size;
        this.remainingPadding = (BLOCK_SIZE - (entry.size % BLOCK_SIZE)) % BLOCK_SIZE;
        this.pendingFiles++;
        if (this.identicalExisting(entry, target, mode)) {
            job.skip = true;
            this.stats.identicalSkipped++;
            return;
        }
        const useSync = this.syncLimit > 0 && entry.size <= this.syncLimit;
        job.sync = useSync;
        if (useSync) {
            return;
        }

        const run = (async () => {
            await this.ensureDir(this.parentPath(target));
            await this.acquireSlot();
            const flags =
                fsConstants.O_WRONLY |
                fsConstants.O_CREAT |
                fsConstants.O_EXCL |
                NOFOLLOW;
            try {
                try {
                    // O_EXCL lets us apply the final mode in open() and skip a
                    // chmod syscall for the overwhelmingly common new-file case.
                    job.handle = trackOpen(await open(target, flags, mode));
                    this.openHandles++;
                    if (!this.firstFileOpened) {
                        this.firstFileOpened = true;
                        this.onFirstFileOpen?.();
                    }
                } catch (err) {
                    const code = (err as NodeJS.ErrnoException).code;
                    if (code === "EEXIST" || code === "ELOOP") {
                        const existing = await lstat(target).catch(() => undefined);
                        if (existing?.isDirectory() && !existing.isSymbolicLink()) {
                            throw new ArchiveError(`Cannot replace directory with file: ${target}`);
                        }
                        if (existing) {
                            // Never truncate through a pre-existing hardlink or
                            // follow a symlink: unlink the name, then create a
                            // fresh inode relative to the checked parent.
                            await unlink(target);
                            this.invalidateDirectoryState(target);
                            job.handle = trackOpen(await open(target, flags, mode));
                            this.openHandles++;
                            if (!this.firstFileOpened) {
                                this.firstFileOpened = true;
                                this.onFirstFileOpen?.();
                            }
                        } else {
                            job.handle = trackOpen(await open(target, flags, mode));
                            this.openHandles++;
                            if (!this.firstFileOpened) {
                                this.firstFileOpened = true;
                                this.onFirstFileOpen?.();
                            }
                        }
                    } else {
                        throw err;
                    }
                }
                if ((mode & 0o7000) !== 0) {
                    job.needsChmod = true;
                }
            } catch (err) {
                this.fail(err as Error);
                this.releaseSlot();
                this.pendingFileDone();
                throw err;
            }
        })();
        job.ready = run;
        run.catch(() => {});
    }

    private async flushJob(job: FileJob): Promise<void> {
        if (job.chunks.length === 0) {
            return;
        }
        await job.ready;
        if (!job.handle) {
            throw new ArchiveError(`Failed to open ${job.target}`);
        }
        const chunks = job.chunks;
        job.chunks = [];
        const bytes = job.buffered;
        job.buffered = 0;
        try {
            if (chunks.length === 1) {
                const chunk = chunks[0];
                await job.handle.write(chunk, 0, chunk.byteLength, null);
            } else {
                const handle = job.handle as FileHandle & {
                    writev?: (buffers: readonly Uint8Array[]) => Promise<{ bytesWritten: number }>;
                };
                if (typeof handle.writev === "function") {
                    await handle.writev(chunks);
                } else {
                    for (const chunk of chunks) {
                        await job.handle.write(chunk, 0, chunk.byteLength, null);
                    }
                }
            }
        } finally {
            this.notifyWrite(bytes);
        }
    }

    private writeData(chunk: Uint8Array): Promise<void> | undefined {
        const job = this.currentFile;
        if (!job) {
            throw new ArchiveError("Tar data appeared without a file header");
        }
        if (job.skip) {
            job.written += chunk.byteLength;
            return undefined;
        }
        if (job.sync) {
            job.chunks.push(chunk);
            job.buffered += chunk.byteLength;
            job.written += chunk.byteLength;
            return undefined;
        }
        return this.writeDataAsync(job, chunk);
    }

    private async writeDataAsync(job: FileJob, chunk: Uint8Array): Promise<void> {
        // The chunk is owned by the decompressor and is not reused, so we keep
        // a reference instead of copying. The byte budget bounds retention.
        job.chunks.push(chunk);
        job.buffered += chunk.byteLength;
        job.written += chunk.byteLength;
        this.bufferedBytes += chunk.byteLength;
        if (this.bufferedBytes > this.stats.maxBufferedBytes) {
            this.stats.maxBufferedBytes = this.bufferedBytes;
        }
        // Large files are flushed periodically so a single multi-GB entry does
        // not pin the whole decompressed stream in memory.
        if (job.buffered >= 4 * 1024 * 1024) {
            job.flushing = job.flushing.then(() => this.flushJob(job));
            await job.flushing;
        }
        if (this.bufferedBytes > this.maxBuffered) {
            await this.throttle();
        }
    }

    private endFileData(): Promise<void> | undefined {
        const job = this.currentFile;
        if (!job) {
            return;
        }
        this.currentFile = undefined;
        if (job.skip) {
            if (job.written !== job.size) {
                this.fail(
                    new ArchiveError(
                        `Truncated data for ${job.target}: expected ${job.size}, got ${job.written}`
                    )
                );
            }
            this.pendingFileDone();
            return;
        }
        if (job.sync) {
            if (job.written !== job.size) {
                this.fail(
                    new ArchiveError(
                        `Truncated data for ${job.target}: expected ${job.size}, got ${job.written}`
                    )
                );
                this.pendingFileDone();
                return;
            }
            if (this.writePool?.available) {
                job.done = true;
                try {
                    this.ensureParentSync(job.target);
                    const pending = this.writePool.enqueue(
                        { path: job.target, chunks: job.chunks, size: job.size, mode: job.mode, mtime: job.mtime },
                        this.workerDone
                    );
                    return pending?.catch(this.workerDone);
                } catch (err) {
                    this.fail(err as Error);
                    this.pendingFileDone();
                }
                return;
            }
            try {
                this.finishSyncFile(job);
            } catch (err) {
                this.fail(err as Error);
            } finally {
                this.pendingFileDone();
            }
            return;
        }
        const wait = (async () => {
            await job.ready;
            try {
                await job.flushing;
                await this.flushJob(job);
                if (job.written !== job.size) {
                    throw new ArchiveError(
                        `Truncated data for ${job.target}: expected ${job.size}, got ${job.written}`
                    );
                }
                if (job.handle) {
                    if (job.needsChmod) {
                        await job.handle.chmod(job.mode);
                    }
                    const stamp = job.mtime < 0 ? new Date(job.mtime * 1000) : job.mtime;
                    await job.handle.utimes(stamp, stamp);
                }
            } finally {
                // Every path, including a failed flush or truncation, closes.
                if (job.handle) {
                    const handle = job.handle;
                    job.handle = undefined;
                    await handle.close().catch(() => undefined);
                    this.openHandles--;
                }
            }
        })()
            .catch(err => {
                this.fail(err as Error);
            })
            .finally(() => {
                this.releaseSlot();
                this.pendingFileDone();
            });
        void wait;
    }

    private readonly workerDone = (error?: Error): void => {
        if (error) this.fail(error);
        this.pendingFileDone();
    };

    private finishSyncFile(job: FileJob): void {
        if (job.done) {
            return;
        }
        job.done = true;
        if (job.written !== job.size) {
            throw new ArchiveError(
                `Truncated data for ${job.target}: expected ${job.size}, got ${job.written}`
            );
        }
        this.ensureParentSync(job.target);
        const flags =
            fsConstants.O_WRONLY |
            fsConstants.O_CREAT |
            fsConstants.O_EXCL |
            NOFOLLOW;
        let fd: number;
        let needsChmod = false;
        try {
            try {
                fd = openSync(job.target, flags, job.mode);
            } catch (err) {
                const code = (err as NodeJS.ErrnoException).code;
                if (code !== "EEXIST" && code !== "ELOOP") {
                    throw err;
                }
                const existing = (() => {
                    try {
                        return lstatSync(job.target);
                    } catch {
                        return undefined;
                    }
                })();
                if (existing?.isDirectory() && !existing.isSymbolicLink()) {
                    throw new ArchiveError(`Cannot replace directory with file: ${job.target}`);
                }
                if (existing) {
                    // Never keep a pre-existing hardlink or follow a symlink:
                    // replace the directory entry with a fresh inode.
                    unlinkSync(job.target);
                    this.invalidateDirectoryState(job.target);
                    fd = openSync(job.target, flags, job.mode);
                } else {
                    fd = openSync(job.target, flags, job.mode);
                }
            }
            if (!this.firstFileOpened) {
                this.firstFileOpened = true;
                this.onFirstFileOpen?.();
            }
            if ((job.mode & 0o7000) !== 0) {
                needsChmod = true;
            }
            try {
                if (job.chunks.length === 1) {
                    writeSync(fd, job.chunks[0]);
                } else if (job.chunks.length > 1) {
                    try {
                        writevSync(fd, job.chunks);
                    } catch (err) {
                        const code = (err as NodeJS.ErrnoException).code;
                        if (code !== "ENOSYS" && code !== "EINVAL" && code !== "ENOTSUP") {
                            throw err;
                        }
                        for (const chunk of job.chunks) {
                            writeSync(fd, chunk);
                        }
                    }
                }
                if (needsChmod) {
                    fchmodSync(fd, job.mode);
                }
                const stamp = job.mtime < 0 ? new Date(job.mtime * 1000) : job.mtime;
                futimesSync(fd, stamp, stamp);
            } finally {
                closeSync(fd);
            }
        } catch (err) {
            throw err;
        }
    }

    private inlineHost(): boolean {
        if (this.inlineHostCache === undefined) {
            this.inlineHostCache =
                process.platform === "linux" &&
                process.arch === "x64" &&
                typeof Bun !== "undefined" &&
                /intel/i.test(cpus()[0]?.model ?? "");
        }
        return this.inlineHostCache;
    }

    /**
     * Inline native writes only for a known-small framed restore on an Intel
     * Linux x64 Bun host. Explicit worker counts and sync limits still win.
     */
    private inlineEligible(): boolean {
        if (!this.fastTar || this.inlineFiles >= NATIVE_INLINE_MAX_ENTRIES) {
            return false;
        }
        const bytes = this.archiveBytes;
        if (bytes === undefined || bytes <= 0 || bytes > NATIVE_INLINE_MAX_COMPRESSED) {
            return false;
        }
        if (!this.writeWorkersAuto || this.syncLimit <= 0) {
            return false;
        }
        return this.inlineHost();
    }

    private inlineNativeReady(): boolean {
        if (!this.inlineNativeChecked) {
            this.inlineNativeChecked = true;
            this.inlineNative = createLinuxWriterNative();
        }
        return this.inlineNative !== undefined;
    }

    /**
     * Whether this entry can use the inline fast path. The payload cap is
     * separate from syncLimit, so an override cannot retain a huge entry.
     * onEntry needs the general parser, so it disables inline as well.
     */
    private inlineEntry(size: number): boolean {
        return (
            !this.skipIdentical &&
            !this.onEntry &&
            size <= NATIVE_INLINE_MAX_BUFFER &&
            this.inlineEligible() &&
            this.inlineNativeReady()
        );
    }

    private enqueueInline(job: WriteJob): void {
        if (this.inlineBytes > 0 && this.inlineBytes + job.size > NATIVE_INLINE_MAX_BUFFER) {
            this.flushInline();
        }
        this.inlineJobs.push(job);
        this.inlineBytes += job.size;
        this.inlineFiles++;
        if (
            this.inlineBytes >= NATIVE_INLINE_MAX_BUFFER ||
            this.inlineJobs.length >= NATIVE_INLINE_BATCH ||
            this.inlineFiles >= NATIVE_INLINE_MAX_ENTRIES
        ) {
            this.flushInline();
        }
    }

    private finishInlineJob(job: WriteJob, data: Uint8Array): void {
        this.finishSyncFile({
            target: job.path,
            mode: job.mode,
            mtime: job.mtime,
            size: job.size,
            chunks: [data],
            buffered: data.byteLength,
            written: job.size,
            needsChmod: false,
            done: false,
            sync: true,
            ready: READY,
            flushing: READY
        });
    }

    /**
     * Submit buffered inline jobs as one native batch. Every job settles
     * pendingFiles on every path (native, JS fallback, fatal layout error), so
     * draining pendingFiles later cannot deadlock.
     */
    private flushInline(): void {
        const jobs = this.inlineJobs;
        if (jobs.length === 0) {
            return;
        }
        this.inlineJobs = [];
        this.inlineBytes = 0;
        let outcome: NativeBatchOutcome;
        try {
            // Jobs are only buffered after inlineNativeReady(), so native is set.
            outcome = runNativeBatch(this.inlineNative!, jobs);
        } catch (err) {
            // packBatch rejected the batch before touching any file.
            for (let i = 0; i < jobs.length; i++) {
                this.fail(err as Error);
                this.pendingFileDone();
            }
            return;
        }
        if (outcome.status !== undefined && outcome.status < 0) {
            const error = new Error(`Invalid write batch layout (${outcome.status})`);
            for (let i = 0; i < jobs.length; i++) {
                this.fail(error);
                this.pendingFileDone();
            }
            return;
        }
        let dataAt = outcome.dataOffset;
        for (let i = 0; i < jobs.length; i++) {
            const job = jobs[i];
            const payload = outcome.buffer.subarray(dataAt, dataAt + job.size);
            dataAt += job.size;
            const result = outcome.status === undefined ? 1 : outcome.results[i];
            if (result === 0) {
                this.stats.inlineNativeFiles++;
                this.pendingFileDone();
                continue;
            }
            if (result < 0) {
                this.fail(new Error(`Cannot write ${job.path} (errno ${-result})`));
                this.pendingFileDone();
                continue;
            }
            // FALLBACK: existing target, symlink, zero size (the C record leaves
            // NATIVE_JOB clear), or a non-native record such as a fractional mtime.
            try {
                this.finishInlineJob(job, payload);
            } catch (err) {
                this.fail(err as Error);
            }
            this.pendingFileDone();
        }
    }

    private async handleDirectory(entry: TarEntry, target: string): Promise<void> {
        if (this.syncLimit > 0) {
            this.ensureDirSync(target);
        } else {
            await this.ensureDir(target);
        }
        this.stats.directories++;
        if (!this.deferDirectoryMetadata) {
            // Hardlink replay can repeat a directory header; a Map keeps the last per target.
            this.dirMeta.set(target, { mode: entry.mode, mtime: entry.mtime });
        }
    }

    private async handleSymlink(entry: TarEntry, target: string): Promise<void> {
        await this.ensureDir(this.parentPath(target));
        // Preserve archive order: earlier file writes must finish before a
        // symlink can replace a path they might still resolve through.
        await this.drainPendingFiles();
        // A symlink at a trust boundary (or an ancestor of one) would become
        // a trusted bridge on the next restore. Never let an archive redefine
        // the workspace or an allowed cache root that way.
        if (this.isBoundaryOrAncestor(target)) {
            throw new ArchiveError(`Cannot replace a trusted path boundary with symlink: ${target}`);
        }
        try {
            const existing = await lstat(target);
            if (existing.isDirectory() && !existing.isSymbolicLink()) {
                throw new ArchiveError(`Cannot replace directory with symlink: ${target}`);
            }
            await unlink(target);
            this.invalidateDirectoryState(target);
        } catch (err) {
            if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
                throw err;
            }
        }
        await symlink(entry.linkname, target);
        try {
            await lutimes(target, entry.mtime, entry.mtime);
        } catch (err) {
            const code = (err as NodeJS.ErrnoException).code;
            if (code !== "ENOSYS" && code !== "EPERM" && code !== "ENOTSUP") {
                throw err;
            }
        }
        this.invalidateDirectoryState(target);
        this.symlinkParents.add(target);
        this.stats.symlinks++;
    }

    private async handleHardlink(entry: TarEntry, target: string): Promise<void> {
        const linkTarget = this.resolveEntryTarget(entry.linkname);
        await this.ensureDir(this.parentPath(target));
        this.pendingHardlinks.push({ target, linkTarget });
        this.stats.hardlinks++;
    }

    private async handleEntry(entry: TarEntry): Promise<void> {
        this.stats.entries++;
        this.onEntry?.(entry);

        if (!this.fastTar && entry.sparse) {
            throw new ArchiveError(`Sparse tar entries are not supported: ${entry.name}`);
        }
        if (entry.type === "pax" || entry.type === "globalPax" || entry.type === "longname" || entry.type === "longlink") {
            return;
        }

        let target: string;
        try {
            target = this.resolveEntryTarget(entry.name);
        } catch (err) {
            throw err;
        }

        switch (entry.type) {
            case "dir":
                await this.handleDirectory(entry, target);
                return;
            case "symlink":
                await this.handleSymlink(entry, target);
                return;
            case "hardlink":
                await this.handleHardlink(entry, target);
                return;
            case "fifo":
            case "char":
            case "block":
                this.stats.skipped++;
                this.onWarning?.(`Skipping special file in cache archive: ${entry.name}`);
                return;
            case "file":
                this.startFile(entry, target);
                this.stats.files++;
                return;
        }
    }

    private beginMeta(entry: TarEntry): void {
        if (entry.size > MAX_META_SIZE) {
            throw new ArchiveError(`Tar metadata entry is too large (${entry.size} bytes)`);
        }
        this.meta = {
            entry,
            remaining: entry.size,
            padding: (BLOCK_SIZE - (entry.size % BLOCK_SIZE)) % BLOCK_SIZE,
            chunks: [],
            collected: 0
        };
        this.state = entry.size === 0 ? "header" : "meta";
        if (entry.size === 0) {
            this.applyMeta();
        }
    }

    private applyMeta(): void {
        const meta = this.meta;
        if (!meta) {
            return;
        }
        this.meta = undefined;
        const payload = Buffer.concat(meta.chunks, meta.collected);
        switch (meta.entry.type) {
            case "globalPax": {
                for (const [key, value] of parsePax(payload)) {
                    this.globalPax.set(key, value);
                }
                break;
            }
            case "pax": {
                const pax = new Map(this.globalPax);
                for (const [key, value] of parsePax(payload)) {
                    pax.set(key, value);
                }
                this.pendingPax = pax;
                break;
            }
            case "longname":
                this.pendingLongName = payload.toString("utf8").replace(/\0.*$/s, "");
                break;
            case "longlink":
                this.pendingLongLink = payload.toString("utf8").replace(/\0.*$/s, "");
                break;
        }
    }

    private consumeMeta(chunk: Uint8Array): void {
        const meta = this.meta!;
        const take = Math.min(meta.remaining, chunk.byteLength);
        if (take > 0) {
            meta.chunks.push(Buffer.from(chunk.subarray(0, take)));
            meta.collected += take;
            meta.remaining -= take;
        }
        if (meta.remaining === 0) {
            this.applyMeta();
            this.remainingPadding = (BLOCK_SIZE - (meta.collected % BLOCK_SIZE)) % BLOCK_SIZE;
            this.state = this.remainingPadding > 0 ? "padding" : "header";
        }
    }

    private beginEntryFromHeader(block: Buffer, available: number): Promise<void> | undefined {
        const parsed = parseHeader(block, this.parsedBytes - BLOCK_SIZE, !this.fastTar);
        let entry = parsed.entry;

        if (this.fastTar) {
            if (
                entry.type === "globalPax" ||
                entry.type === "longname" ||
                entry.type === "longlink"
            ) {
                throw new ArchiveError(
                    `Fast archive contains unsupported metadata entry: ${entry.type}`
                );
            }
        }

        if (entry.type === "pax" || entry.type === "globalPax" || entry.type === "longname" || entry.type === "longlink") {
            this.beginMeta(entry);
            return;
        }

        if (this.pendingLongName !== undefined) {
            entry.name = this.pendingLongName;
        }
        if (this.pendingLongLink !== undefined) {
            entry.linkname = this.pendingLongLink;
        }
        if (this.pendingPax) {
            entry = applyPax(entry, this.pendingPax);
        }
        this.pendingLongName = undefined;
        this.pendingLongLink = undefined;
        this.pendingPax = undefined;

        if (!this.fastTar && entry.type === "file" && entry.sparse) {
            throw new ArchiveError(`Sparse tar entries are not supported: ${entry.name}`);
        }

        this.remainingData = entry.size;
        this.fileWritten = 0;
        this.remainingPadding = (BLOCK_SIZE - (entry.size % BLOCK_SIZE)) % BLOCK_SIZE;

        if (entry.type === "file") {
            this.startFile(entry, this.resolveEntryTarget(entry.name));
            // Fragments indicate a large tree. Otherwise avoid starting workers
            // for short streams, but don't serialize a prefix of a large chunk.
            const remaining = available - entry.size - this.remainingPadding;
            // A split header cannot use the inline fast path, but while inline
            // can still handle later entries, finish this one in the parser
            // instead of paying worker startup. The 40k/4 MiB bounds switch
            // back to the pool once inline stops. onEntry disables inline.
            const inline = this.inlineEntry(entry.size);
            if (
                !inline && !this.writePool && this.writeWorkers > 0 && this.currentFile?.sync &&
                (this.fastTar || ++this.smallFiles > INLINE_FILES || remaining > INLINE_FILES * 1024)
            ) {
                this.writePool = new WritePool(this.workerCount(), this.wide ? { wide: true } : undefined);
            }
            this.stats.entries++;
            this.onEntry?.(entry);
            this.stats.files++;
            this.state = entry.size > 0 ? "data" : "padding";
            if (entry.size === 0) {
                return this.endFileData();
            }
        } else {
            // Directory and link creation must be complete before a later
            // entry can refer to it (especially an archive-created symlink).
            this.state = "padding";
            return this.handleEntry(entry);
        }
    }

    /** Feed one decompressed chunk. */
    async write(chunk: Uint8Array): Promise<void> {
        if (this.firstError) {
            throw this.firstError;
        }
        if (this.state === "done") {
            return;
        }
        this.signal?.throwIfAborted();
        try {
        // Tar fields use Buffer.toString(encoding, start, end). A plain
        // Uint8Array would stringify as comma-separated decimal bytes.
        const data = Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength);
        let offset = 0;
        if (this.remainder.length > 0) {
            const need = BLOCK_SIZE - this.remainder.length;
            if (data.length < need) {
                this.remainder = Buffer.concat([this.remainder, data]);
                return;
            }
            const header = Buffer.concat([this.remainder, data.subarray(0, need)]);
            this.remainder = Buffer.alloc(0);
            offset = need;
            this.parsedBytes += BLOCK_SIZE;
            if (isZeroBlock(header)) {
                this.state = "done";
                return;
            }
            if (this.inlineJobs.length > 0) {
                // This header bypasses the inline fast path; keep file order.
                this.flushInline();
            }
            const pending = this.beginEntryFromHeader(header, data.length - offset);
            if (pending) await pending;
        }
        while (offset < data.length) {
            if (this.firstError) {
                throw this.firstError;
            }
            switch (this.state) {
                case "header": {
                    const available = data.length - offset;
                    if (available < BLOCK_SIZE) {
                        this.remainder = Buffer.from(data.subarray(offset));
                        offset = data.length;
                        break;
                    }
                    // Most entries in our framed archives fit entirely in the
                    // current chunk. Avoid building an intermediate TarEntry
                    // and FileJob for these. Paths still go through both checks.
                    const inline = !this.onEntry && this.inlineEligible() && this.inlineNativeReady();
                    if (
                        this.fastTar && !this.onEntry && !this.pendingPax && !this.skipIdentical &&
                        (inline || this.writePool?.available) && data[offset + 156] === 0x30 &&
                        !data[offset + 345]
                    ) {
                        const size = parseNumeric(data, offset + 124, 12);
                        const end = offset + BLOCK_SIZE + Math.ceil(size / BLOCK_SIZE) * BLOCK_SIZE;
                        // One entry over the inline buffer cap takes the normal
                        // path instead of defeating the memory bound.
                        const inlineHere = inline && size <= NATIVE_INLINE_MAX_BUFFER;
                        if (
                            size >= 0 && size <= this.syncLimit && end <= data.length &&
                            (inlineHere || this.writePool?.available)
                        ) {
                            const nul = data.indexOf(0, offset);
                            const name = data.toString("utf8", offset, nul < 0 ? offset + 100 : Math.min(offset + 100, nul));
                            const target = this.resolveEntryTarget(name);
                            this.ensureParentSync(target);
                            const mode = (parseNumeric(data, offset + 100, 8) & 0o7777) || 0o644;
                            const mtime = parseNumeric(data, offset + 136, 12);
                            const payload = data.subarray(offset + BLOCK_SIZE, offset + BLOCK_SIZE + size);
                            this.stats.entries++;
                            this.stats.files++;
                            this.stats.fileBytes += size;
                            this.parsedBytes += BLOCK_SIZE;
                            this.pendingFiles++;
                            offset = end;
                            if (inlineHere) {
                                this.enqueueInline({
                                    path: target,
                                    chunks: [payload],
                                    size,
                                    mode: mode & ~this.umask,
                                    mtime
                                });
                                break;
                            }
                            const pending = this.writePool!.enqueue(
                                { path: target, chunks: [payload], size, mode: mode & ~this.umask, mtime },
                                this.workerDone
                            );
                            if (pending) await pending.catch(this.workerDone);
                            break;
                        }
                    }
                    const block = data.subarray(offset, offset + BLOCK_SIZE);
                    offset += BLOCK_SIZE;
                    this.parsedBytes += BLOCK_SIZE;
                    if (isZeroBlock(block)) {
                        this.state = "done";
                        break;
                    }
                    if (this.inlineJobs.length > 0) {
                        // Metadata, directory and link entries, and files that
                        // span chunks, must not overtake buffered inline writes.
                        this.flushInline();
                    }
                    const pending = this.beginEntryFromHeader(block, data.length - offset);
                    if (pending) await pending;
                    break;
                }
                case "meta": {
                    const before = this.meta!.remaining;
                    this.consumeMeta(data.subarray(offset));
                    const consumed = before - (this.meta?.remaining ?? 0);
                    offset += consumed;
                    if (consumed === 0 && this.state === "meta") {
                        // Metadata payload spans chunks; everything was copied.
                        offset = data.length;
                    }
                    break;
                }
                case "data": {
                    const available = data.length - offset;
                    const take = Math.min(available, this.remainingData);
                    if (take > 0) {
                        if (this.currentFile) {
                            const result = this.writeData(data.subarray(offset, offset + take));
                            if (result) {
                                await result;
                            }
                            this.stats.fileBytes += take;
                        }
                        this.remainingData -= take;
                        this.fileWritten += take;
                        offset += take;
                    }
                    if (this.bufferedBytes > this.maxBuffered) {
                        await this.throttle();
                    }
                    if (this.remainingData === 0) {
                        this.state = this.remainingPadding > 0 ? "padding" : "header";
                        if (this.state === "header") {
                            const pending = this.endFileData();
                            if (pending) {
                                await pending;
                            }
                        }
                    }
                    break;
                }
                case "padding": {
                    const take = Math.min(data.length - offset, this.remainingPadding);
                    offset += take;
                    this.remainingPadding -= take;
                    if (this.remainingPadding === 0) {
                        this.state = "header";
                        if (this.currentFile) {
                            const pending = this.endFileData();
                            if (pending) {
                                await pending;
                            }
                        }
                    }
                    break;
                }
                case "done":
                    offset = data.length;
                    break;
            }
        }
        if (this.remainder.length > 0) {
            // keep backpressure sane; remainder is < 512 bytes
        }
        } catch (err) {
            await this.closeCurrentAndWait().catch(() => undefined);
            throw err;
        }
    }

    /** Flush and verify the archive. */
    private async closeCurrentAndWait(): Promise<void> {
        // Settle buffered inline writes before draining pendingFiles.
        this.flushInline();
        // A parse error or truncation may leave a partially fed entry. Close it
        // so file handles are released before the error is reported.
        if (this.currentFile) {
            await this.endFileData();
        }
        while (this.pendingFiles > 0) {
            await new Promise<void>(resolve => this.drainWaiters.push(resolve));
        }
        await this.writePool?.close();
    }

    async finish(): Promise<TarExtractStats> {
        const headerTruncated = this.remainder.length > 0 && this.state !== "done";
        const dataTruncated = this.state === "data" && this.remainingData > 0;
        const paddingTruncated = this.state === "padding" && this.remainingPadding > 0;
        const metaTruncated = this.state === "meta" && this.meta && this.meta.remaining > 0;
        if (headerTruncated || dataTruncated || paddingTruncated || metaTruncated) {
            await this.closeCurrentAndWait();
            if (headerTruncated) {
                throw new ArchiveError(`Truncated tar header (${this.remainder.length} trailing bytes)`);
            }
            if (dataTruncated) {
                throw new ArchiveError(`Truncated tar data (${this.remainingData} bytes missing)`);
            }
            if (paddingTruncated) {
                throw new ArchiveError(`Truncated tar padding (${this.remainingPadding} bytes missing)`);
            }
            throw new ArchiveError(`Truncated tar metadata (${this.meta?.remaining ?? 0} bytes missing)`);
        }
        const writerWaitStart = performance.now();
        await this.closeCurrentAndWait();
        this.finishWriterWaitMs = performance.now() - writerWaitStart;
        const hardlinkStart = performance.now();
        await this.resolveHardlinks();
        this.finishHardlinkMs = performance.now() - hardlinkStart;
        const dirMetaStart = performance.now();
        this.applyDirectoryMetadata();
        this.finishDirMetaMs = performance.now() - dirMetaStart;
        if (metrics.metricsEnabled()) {
            metrics.setMeta("identicalSkipped", this.stats.identicalSkipped);
            metrics.setMeta("skipIdentical", this.skipIdentical);
            metrics.setMeta("cloneHardlinks", this.cloneHardlinks);
            metrics.setMeta("fastParent", this.fastParent);
            metrics.setMeta("finishWriterWaitMs", this.finishWriterWaitMs);
            metrics.setMeta("finishHardlinkMs", this.finishHardlinkMs);
            metrics.setMeta("finishDirMetaMs", this.finishDirMetaMs);
            metrics.setMeta("hardlinkSourceMs", this.hardlinkSourceMs);
            metrics.setMeta("hardlinkSafetyMs", this.hardlinkSafetyMs);
            metrics.setMeta("hardlinkTargetPrepMs", this.hardlinkTargetPrepMs);
            metrics.setMeta("hardlinkLinkMs", this.hardlinkLinkMs);
            metrics.setMeta("hardlinkCount", this.pendingHardlinks.length);
            metrics.setMeta("hardlinkConcurrency", this.hardlinkConcurrency);
        }
        if (this.firstError) {
            throw this.firstError;
        }
        return this.stats;
    }

    /**
     * Re-validate a hardlink source when it is finally resolved.
     *
     * The linkname was checked when the entry was parsed, but hardlinks are
     * created at the end and symlinks may have been extracted after that
     * check. Resolve the source now so neither an archive-created symlink nor
     * a pre-existing destination symlink can bridge outside the allowed roots.
     */
    private async checkHardlinkSource(
        linkTarget: string
    ): Promise<{ status: "missing" } | { status: "ok"; dev: bigint; ino: bigint; size: bigint }> {
        const safetyStart = performance.now();
        for (const blocked of [...this.blockedSymlinks, ...this.symlinkParents]) {
            if (isUnderNormalized(linkTarget, blocked)) {
                throw new ArchiveError(`Hardlink target is below an archive symlink: ${linkTarget}`);
            }
        }
        let real: string;
        try {
            real = await realpath(linkTarget);
        } catch (err) {
            if ((err as NodeJS.ErrnoException).code === "ENOENT") {
                this.hardlinkSafetyMs += performance.now() - safetyStart;
                return { status: "missing" };
            }
            throw err;
        }
        const canonical = await this.canonicalRoots();
        if (!canonical.some(root => isUnderNormalized(real, root))) {
            throw new ArchiveError(`Hardlink target escapes allowed roots: ${linkTarget}`);
        }
        this.hardlinkSafetyMs += performance.now() - safetyStart;
        const sourceStart = performance.now();
        let source;
        try {
            source = await lstat(linkTarget, { bigint: true });
        } catch (err) {
            if ((err as NodeJS.ErrnoException).code === "ENOENT") {
                this.hardlinkSourceMs += performance.now() - sourceStart;
                return { status: "missing" };
            }
            throw err;
        }
        if (source.isSymbolicLink() || !source.isFile()) {
            throw new ArchiveError(`Hardlink source is not a regular file: ${linkTarget}`);
        }
        this.hardlinkSourceMs += performance.now() - sourceStart;
        return { status: "ok", dev: source.dev, ino: source.ino, size: source.size };
    }

    /** Paths that can interact: equal or one is an ancestor of the other. */
    private hardlinkPathsConflict(left: string, right: string): boolean {
        return (
            left === right ||
            isUnderNormalized(left, right) ||
            isUnderNormalized(right, left)
        );
    }

    private hardlinksConflict(left: PendingHardlink, right: PendingHardlink): boolean {
        // Same-source links are safe concurrently. Only a target that can
        // replace/remove another path, or a duplicate target whose archive
        // order determines the winner, needs serialization.
        return (
            this.hardlinkPathsConflict(left.target, right.target) ||
            this.hardlinkPathsConflict(left.target, right.linkTarget) ||
            this.hardlinkPathsConflict(right.target, left.linkTarget)
        );
    }

    private async resolveOneHardlink(
        item: PendingHardlink
    ): Promise<{ status: "linked" | "missing" } | { status: "error"; error: Error }> {
        try {
            const source = await this.checkHardlinkSource(item.linkTarget);
            if (source.status === "missing") {
                return { status: "missing" };
            }
            const targetPrepStart = performance.now();
            await this.ensureDir(this.parentPath(item.target));
            try {
                const existing = await lstat(item.target);
                if (existing.isDirectory() && !existing.isSymbolicLink()) {
                    throw new ArchiveError(`Cannot replace directory with hardlink: ${item.target}`);
                }
                await unlink(item.target);
                this.invalidateDirectoryState(item.target);
            } catch (err) {
                if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
                    throw err;
                }
            }
            this.hardlinkTargetPrepMs += performance.now() - targetPrepStart;
            const linkStart = performance.now();
            if (this.cloneHardlinks) {
                await copyFile(
                    item.linkTarget,
                    item.target,
                    fsConstants.COPYFILE_FICLONE ?? 2
                );
                let cloned;
                try {
                    cloned = await lstat(item.target, { bigint: true });
                } catch (err) {
                    await unlink(item.target).catch(() => undefined);
                    throw err;
                }
                if (
                    cloned.isSymbolicLink() ||
                    !cloned.isFile() ||
                    cloned.size !== source.size
                ) {
                    await unlink(item.target).catch(() => undefined);
                    throw new ArchiveError(`Clone source changed while copying: ${item.linkTarget}`);
                }
                this.hardlinkLinkMs += performance.now() - linkStart;
                return { status: "linked" };
            }
            await link(item.linkTarget, item.target);
            let linked;
            try {
                linked = await lstat(item.target, { bigint: true });
            } catch (err) {
                await unlink(item.target).catch(() => undefined);
                throw err;
            }
            if (
                linked.isSymbolicLink() ||
                !linked.isFile() ||
                linked.dev !== source.dev ||
                linked.ino !== source.ino
            ) {
                await unlink(item.target).catch(() => undefined);
                throw new ArchiveError(`Hardlink source changed while linking: ${item.linkTarget}`);
            }
            this.hardlinkLinkMs += performance.now() - linkStart;
            return { status: "linked" };
        } catch (err) {
            const code = (err as NodeJS.ErrnoException).code;
            if (code === "ENOENT") {
                return { status: "missing" };
            }
            return { status: "error", error: err as Error };
        }
    }

    private async resolveHardlinks(): Promise<void> {
        let pending = this.pendingHardlinks;
        let progress = true;
        while (pending.length > 0 && progress) {
            progress = false;
            const results = new Array<{ status: "linked" | "missing" } | { status: "error"; error: Error } | undefined>(
                pending.length
            );
            const inflight: Array<{ index: number; item: PendingHardlink; promise: Promise<void> }> = [];
            let nextIndex = 0;
            let firstErrorIndex = -1;
            let firstError: Error | undefined;
            const launch = (index: number, item: PendingHardlink): void => {
                const entry = { index, item, promise: Promise.resolve() };
                entry.promise = this.resolveOneHardlink(item).then(result => {
                    results[index] = result;
                    if (result.status === "error") {
                        if (firstErrorIndex < 0 || index < firstErrorIndex) {
                            firstErrorIndex = index;
                            firstError = result.error;
                        }
                    }
                    const position = inflight.indexOf(entry);
                    if (position >= 0) {
                        inflight.splice(position, 1);
                    }
                });
                inflight.push(entry);
            };
            try {
                while (nextIndex < pending.length || inflight.length > 0) {
                    while (
                        nextIndex < pending.length &&
                        inflight.length < this.hardlinkConcurrency &&
                        firstErrorIndex < 0
                    ) {
                        const item = pending[nextIndex];
                        if (inflight.some(entry => this.hardlinksConflict(entry.item, item))) {
                            break;
                        }
                        launch(nextIndex, item);
                        nextIndex++;
                    }
                    if (inflight.length === 0) {
                        break;
                    }
                    await Promise.race(inflight.map(entry => entry.promise));
                }
            } finally {
                if (inflight.length > 0) {
                    await Promise.all(inflight.map(entry => entry.promise));
                }
            }
            if (firstError) {
                throw firstError;
            }
            const next: PendingHardlink[] = [];
            for (let i = 0; i < pending.length; i++) {
                const result = results[i];
                if (!result || result.status === "missing") {
                    next.push(pending[i]);
                } else if (result.status === "linked") {
                    progress = true;
                }
            }
            pending = next;
        }
        if (pending.length > 0) {
            if (this.onDeferredHardlink) {
                for (const item of pending) {
                    this.onDeferredHardlink(item.target, item.linkTarget);
                }
                return;
            }
            throw new ArchiveError(`Unresolved hardlink targets: ${pending.map(x => x.target).join(", ")}`);
        }
    }

    private applyDirectoryMetadata(): void {
        // The stream and workers are drained. Finalize children before parents
        // without two event-loop round trips per directory. Repeated headers
        // for one target already collapsed to the last one in dirMeta.
        const sorted = [...this.dirMeta].sort((a, b) => b[0].length - a[0].length);
        for (const [target, dir] of sorted) {
            try {
                const mode = (dir.mode || 0o755) & ~this.umask;
                const date = new Date(dir.mtime * 1000);
                const stat = lstatSync(target);
                if (stat.isSymbolicLink()) {
                    // A pre-existing inside symlink may have been a directory
                    // target while parsing; never follow it for metadata.
                    continue;
                }
                if (path.sep !== "/" || !stat.isDirectory()) {
                    if (path.sep !== "/") {
                        chmodSync(target, mode);
                        utimesSync(target, date, date);
                        continue;
                    }
                    throw new ArchiveError(`Expected a directory at ${target}`);
                }
                const fd = openSync(
                    target,
                    fsConstants.O_RDONLY |
                        (fsConstants.O_DIRECTORY ?? 0) |
                        NOFOLLOW
                );
                try {
                    fchmodSync(fd, mode);
                    futimesSync(fd, date, date);
                } finally {
                    closeSync(fd);
                }
            } catch (err) {
                const code = (err as NodeJS.ErrnoException).code;
                if (code !== "ENOENT") {
                    throw err;
                }
            }
        }
    }
}

export interface ExtractOptions extends TarExtractOptions {
    /** Override format detection (mainly for tests). */
    format?: ReturnType<typeof detectArchiveFormat>;
}
