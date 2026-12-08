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
import {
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
    writeSync,
    writevSync
} from "node:fs";
import {
    chmod,
    link,
    lstat,
    lutimes,
    mkdir,
    open,
    realpath,
    rmdir,
    symlink,
    unlink,
    utimes,
    type FileHandle
} from "node:fs/promises";
import * as path from "node:path";

import { ArchiveError } from "../errors";
import {
    applyPax,
    BLOCK_SIZE,
    isZeroBlock,
    parseHeader,
    parsePax,
    type TarEntry
} from "./tar";
import { detectArchiveFormat } from "./compression";
import { WritePool } from "./writePool";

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
}

export interface TarExtractStats {
    entries: number;
    files: number;
    directories: number;
    symlinks: number;
    hardlinks: number;
    skipped: number;
    fileBytes: number;
    maxBufferedBytes: number;
    maxActiveFiles: number;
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
    flushing: Promise<void>;
}

interface DirMeta {
    target: string;
    mode: number;
    mtime: number;
}

interface PendingHardlink {
    target: string;
    linkTarget: string;
}

const MAX_META_SIZE = 16 * 1024 * 1024;
const NOFOLLOW = fsConstants.O_NOFOLLOW ?? 0;

function isWindows(): boolean {
    return process.platform === "win32";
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
    private readonly destinationPrefix: string;
    private readonly allowedRoots: string[];
    private readonly concurrency: number;
    private readonly maxBuffered: number;
    private readonly umask: number;
    private readonly signal?: AbortSignal;
    private readonly onEntry?: (entry: TarEntry) => void;
    private readonly onWarning?: (message: string) => void;
    private readonly deferDirectoryMetadata: boolean;
    private readonly blockedSymlinks: string[];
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
    private readonly writePool: WritePool | undefined;
    private readonly pendingHardlinks: PendingHardlink[] = [];
    private readonly dirMeta: DirMeta[] = [];

    readonly stats: TarExtractStats = {
        entries: 0,
        files: 0,
        directories: 0,
        symlinks: 0,
        hardlinks: 0,
        skipped: 0,
        fileBytes: 0,
        maxBufferedBytes: 0,
        maxActiveFiles: 0
    };

    constructor(options: TarExtractOptions) {
        this.destination = path.resolve(options.destination);
        this.destinationPrefix = this.destination.endsWith(path.sep)
            ? this.destination
            : `${this.destination}${path.sep}`;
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
        this.onDeferredHardlink = options.onDeferredHardlink;
        // On the GitHub Linux runner the pool competed with the parser and was
        // slower; macOS benefits. FAST_CACHE_WRITE_WORKERS overrides both.
        const defaultWriteWorkers =
            process.platform === "darwin" ? 4 : process.platform === "linux" ? 2 : 0;
        const writeWorkersEnv = process.env["FAST_CACHE_WRITE_WORKERS"];
        const writeWorkers = Math.max(
            0,
            parseInt(
                writeWorkersEnv && writeWorkersEnv !== "auto"
                    ? writeWorkersEnv
                    : String(defaultWriteWorkers),
                10
            )
        );
        this.writePool = writeWorkers > 0 ? new WritePool(writeWorkers) : undefined;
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

    /**
     * Most entries in a cache are plain relative paths. Avoid path.resolve and
     * the allowed-root loop for those; reject any name with dot segments,
     * duplicate separators, or a leading slash.
     */
    private isSafeRelativeName(name: string): boolean {
        if (
            isWindows() ||
            name.length === 0 ||
            name[0] === "/" ||
            name.includes("\0") ||
            name === "." ||
            name === ".." ||
            name.startsWith("./") ||
            name.startsWith("../") ||
            name.includes("//") ||
            name.includes("/./") ||
            name.includes("/../") ||
            name.endsWith("/.") ||
            name.endsWith("/..")
        ) {
            return false;
        }
        return true;
    }

    private resolveEntryTarget(entryName: string): string {
        if (!entryName) {
            throw new ArchiveError("Tar entry has an empty name");
        }
        if (this.isSafeRelativeName(entryName)) {
            const target = this.destinationPrefix + entryName;
            if (this.blockedSymlinks.length > 0) {
                for (const blocked of this.blockedSymlinks) {
                    if (target !== blocked && isUnderNormalized(target, blocked)) {
                        throw new ArchiveError(`Tar entry is below an archive symlink: ${entryName}`);
                    }
                }
            }
            return target;
        }
        let normalized = entryName;
        if (isWindows()) {
            normalized = normalized.replace(/\//g, "\\");
        }
        const target = path.isAbsolute(normalized)
            ? path.normalize(normalized)
            : path.resolve(this.destination, normalized);
        this.checkAllowedResolved(target, entryName);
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

    private ensureDirSync(dir: string): void {
        if (dir === this.lastDirSync) {
            return;
        }
        const normalized = path.resolve(dir);
        if (this.dirSafe.has(normalized)) {
            this.lastDirSync = dir;
            return;
        }
        if (normalized === path.parse(normalized).root) {
            this.dirSafe.add(normalized);
            this.lastDirSync = dir;
            return;
        }
        if (this.symlinkParents.has(normalized)) {
            throw new ArchiveError(`Refusing to write through archive-created symlink: ${normalized}`);
        }
        const parent = path.dirname(normalized);
        if (parent !== normalized) {
            this.ensureDirSync(parent);
        }
        let created = false;
        try {
            mkdirSync(normalized);
            created = true;
        } catch (err) {
            const code = (err as NodeJS.ErrnoException).code;
            if (code !== "EEXIST") {
                throw err;
            }
        }
        if (!created) {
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
        }
        this.dirSafe.add(normalized);
        this.lastDirSync = dir;
    }

    private async ensureDir(dir: string): Promise<void> {
        if (dir === this.lastDir) {
            return;
        }
        const normalized = path.resolve(dir);
        if (this.dirSafe.has(normalized)) {
            this.lastDir = dir;
            return;
        }
        if (normalized === path.parse(normalized).root) {
            this.dirSafe.add(normalized);
            this.lastDir = dir;
            return;
        }
        if (this.symlinkParents.has(normalized)) {
            throw new ArchiveError(`Refusing to write through archive-created symlink: ${normalized}`);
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
            let created = false;
            try {
                await mkdir(normalized);
                created = true;
            } catch (err) {
                const code = (err as NodeJS.ErrnoException).code;
                if (code !== "EEXIST") {
                    throw err;
                }
            }
            if (!created) {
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

    private startFile(entry: TarEntry, target: string): void {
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
            ready: Promise.resolve(),
            flushing: Promise.resolve()
        };
        this.currentFile = job;
        this.fileWritten = 0;
        this.remainingData = entry.size;
        this.remainingPadding = (BLOCK_SIZE - (entry.size % BLOCK_SIZE)) % BLOCK_SIZE;
        this.pendingFiles++;
        const useSync = this.syncLimit > 0 && entry.size <= this.syncLimit;
        job.sync = useSync;
        if (useSync) {
            return;
        }

        const run = (async () => {
            await this.ensureDir(path.dirname(target));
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
                    job.handle = await open(target, flags, mode);
                } catch (err) {
                    const code = (err as NodeJS.ErrnoException).code;
                    if (code === "EEXIST" || code === "ELOOP") {
                        const existing = await lstat(target).catch(() => undefined);
                        if (existing?.isDirectory() && !existing.isSymbolicLink()) {
                            throw new ArchiveError(`Cannot replace directory with file: ${target}`);
                        }
                        if (existing?.isSymbolicLink()) {
                            await unlink(target);
                            job.handle = await open(target, flags, mode);
                        } else if (existing) {
                            // Preserve any pre-existing hardlink identity, then
                            // fix the mode because O_CREAT ignores it.
                            job.handle = await open(
                                target,
                                fsConstants.O_WRONLY | fsConstants.O_TRUNC | NOFOLLOW,
                                mode
                            );
                            job.needsChmod = true;
                        } else {
                            job.handle = await open(target, flags, mode);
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
                    this.ensureDirSync(path.dirname(job.target));
                    const data = new ArrayBuffer(job.written);
                    const view = Buffer.from(data);
                    let offset = 0;
                    for (const chunk of job.chunks) {
                        view.set(chunk, offset);
                        offset += chunk.byteLength;
                    }
                    let settled = false;
                    const done = (error?: Error) => {
                        if (settled) {
                            return;
                        }
                        settled = true;
                        if (error) {
                            this.fail(error);
                        }
                        this.pendingFileDone();
                    };
                    return this.writePool
                        .enqueue(
                            {
                                path: job.target,
                                data,
                                mode: job.mode,
                                mtime: job.mtime
                            },
                            done
                        )
                        .catch(done);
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
            await job.flushing;
            await this.flushJob(job);
            if (job.written !== job.size) {
                throw new ArchiveError(
                    `Truncated data for ${job.target}: expected ${job.size}, got ${job.written}`
                );
            }
            const handle = job.handle!;
            try {
                if (job.needsChmod) {
                    await handle.chmod(job.mode);
                }
                await handle.utimes(job.mtime, job.mtime);
            } finally {
                await handle.close();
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
        this.ensureDirSync(path.dirname(job.target));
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
                if (existing?.isSymbolicLink()) {
                    unlinkSync(job.target);
                    fd = openSync(job.target, flags, job.mode);
                } else if (existing) {
                    fd = openSync(
                        job.target,
                        fsConstants.O_WRONLY | fsConstants.O_TRUNC | NOFOLLOW,
                        job.mode
                    );
                    needsChmod = true;
                } else {
                    fd = openSync(job.target, flags, job.mode);
                }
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
                futimesSync(fd, job.mtime, job.mtime);
            } finally {
                closeSync(fd);
            }
        } catch (err) {
            throw err;
        }
    }

    private async handleDirectory(entry: TarEntry, target: string): Promise<void> {
        await this.ensureDir(target);
        this.stats.directories++;
        if (!this.deferDirectoryMetadata) {
            this.dirMeta.push({ target, mode: entry.mode, mtime: entry.mtime });
        }
    }

    private async handleSymlink(entry: TarEntry, target: string): Promise<void> {
        await this.ensureDir(path.dirname(target));
        try {
            const existing = await lstat(target);
            if (existing.isDirectory() && !existing.isSymbolicLink()) {
                throw new ArchiveError(`Cannot replace directory with symlink: ${target}`);
            }
            await unlink(target);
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
        this.symlinkParents.add(target);
        this.stats.symlinks++;
    }

    private async handleHardlink(entry: TarEntry, target: string): Promise<void> {
        const linkTarget = this.resolveEntryTarget(entry.linkname);
        await this.ensureDir(path.dirname(target));
        this.pendingHardlinks.push({ target, linkTarget });
        this.stats.hardlinks++;
    }

    private async handleEntry(entry: TarEntry): Promise<void> {
        this.stats.entries++;
        this.onEntry?.(entry);

        if (entry.sparse) {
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

    private async beginEntryFromHeader(block: Buffer): Promise<void> {
        const parsed = parseHeader(block, this.parsedBytes - BLOCK_SIZE);
        let entry = parsed.entry;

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

        if (entry.type === "file" && entry.sparse) {
            throw new ArchiveError(`Sparse tar entries are not supported: ${entry.name}`);
        }

        this.remainingData = entry.size;
        this.fileWritten = 0;
        this.remainingPadding = (BLOCK_SIZE - (entry.size % BLOCK_SIZE)) % BLOCK_SIZE;

        if (entry.type === "file") {
            this.startFile(entry, this.resolveEntryTarget(entry.name));
            this.stats.entries++;
            this.onEntry?.(entry);
            this.stats.files++;
            this.state = entry.size > 0 ? "data" : "padding";
            if (entry.size === 0) {
                await this.endFileData();
            }
        } else {
            // Directory and link creation must be complete before a later
            // entry can refer to it (especially an archive-created symlink).
            await this.handleEntry(entry);
            this.state = "padding";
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
        const data = chunk;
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
            await this.beginEntryFromHeader(header);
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
                    const block = data.subarray(offset, offset + BLOCK_SIZE);
                    offset += BLOCK_SIZE;
                    this.parsedBytes += BLOCK_SIZE;
                    if (isZeroBlock(block as Buffer)) {
                        this.state = "done";
                        break;
                    }
                    await this.beginEntryFromHeader(block as Buffer);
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
        await this.closeCurrentAndWait();
        await this.resolveHardlinks();
        await this.applyDirectoryMetadata();
        if (this.firstError) {
            throw this.firstError;
        }
        return this.stats;
    }

    private async resolveHardlinks(): Promise<void> {
        let pending = this.pendingHardlinks;
        let progress = true;
        while (pending.length > 0 && progress) {
            progress = false;
            const next: PendingHardlink[] = [];
            for (const item of pending) {
                try {
                    await this.ensureDir(path.dirname(item.target));
                    try {
                        const existing = await lstat(item.target);
                        if (existing.isSymbolicLink() || existing.isFile()) {
                            await unlink(item.target);
                        } else if (existing.isDirectory()) {
                            await rmdir(item.target);
                        }
                    } catch (err) {
                        if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
                            throw err;
                        }
                    }
                    await link(item.linkTarget, item.target);
                    progress = true;
                } catch (err) {
                    const code = (err as NodeJS.ErrnoException).code;
                    if (code === "ENOENT") {
                        next.push(item);
                    } else {
                        throw err;
                    }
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

    private async applyDirectoryMetadata(): Promise<void> {
        const sorted = [...this.dirMeta].sort((a, b) => b.target.length - a.target.length);
        for (const dir of sorted) {
            try {
                const mode = (dir.mode || 0o755) & ~this.umask;
                await chmod(dir.target, mode);
                const date = new Date(dir.mtime * 1000);
                await utimes(dir.target, date, date);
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
