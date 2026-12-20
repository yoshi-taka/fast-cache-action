/**
 * Streaming tar writer.
 *
 * Two phases run concurrently:
 *  - a producer walks the filesystem and reads small files ahead of time,
 *  - a consumer emits tar headers/data in deterministic order.
 *
 * The bounded queue gives read-ahead (important for node_modules, where a
 * sequential read is dominated by per-file latency) without unbounded memory.
 * Archives are produced from the filesystem directly: no manifest, no
 * temporary tar, no child process.
 */
import {
    closeSync, constants, createReadStream, lstatSync, mkdtempSync, openSync, opendirSync, readFileSync,
    readdirSync, readlinkSync, readSync, rmSync
} from "node:fs";
import type { Stats } from "node:fs";
import { spawn } from "node:child_process";
import { cpus, tmpdir } from "node:os";
import { readFile } from "node:fs/promises";
import * as path from "node:path";

import * as metrics from "../metrics";
import { createNativeWalker, decodeWalkBatch, WALK_COUNTERS } from "./nativeWalk";
import { BLOCK_SIZE, encodeEntry, encodeHeaderInto, needsPax, TAR_END, type TarEntry } from "./tar";

export interface TarCreateOptions {
    workspace: string;
    /** Absolute paths returned by glob resolution. */
    roots: string[];
    signal?: AbortSignal;
    onEntry?: (entry: TarEntry) => void;
    onFileBytes?: (bytes: number) => void;
    onStats?: (stats: TarCreateStats) => void;
    /** Internal: omit the two end-of-archive blocks (fragment mode). */
    emitEnd?: boolean;
    /** Sibling roots assigned by the fragment planner cannot overlap. */
    disjointRoots?: boolean;
    /** Collect multiply-linked files for the parent's final frame. */
    deferLinkedPath?: (absolute: string) => void;
    linkedFilesOnly?: boolean;
    /**
     * E1: compress inside the native encoder instead of the JS compressor.
     * The stream then yields zstd bytes, not tar. Only valid on the single
     * iterative path; `createArchiveStream` selects it.
     */
    compress?: boolean;
    /**
     * Emit a directory header again whenever a file's parent changes. Deferred
     * trailers create files after the directory metadata has already been
     * finalized; tar only restores the mtime of a directory while its header
     * is still pending, so the parent must be announced before its files.
     */
    reemitParentDirs?: boolean;
    /**
     * Internal: native counter totals after the walk (benchmarks read zstd
     * context memory from here). Only called when the native walker ran.
     */
    onNativeCounters?: (counters: Record<string, number>) => void;
}

export interface TarCreateStats {
    entries: number;
    files: number;
    directories: number;
    symlinks: number;
    hardlinks: number;
    uncompressedBytes: number;
}

const PREFETCH_LIMIT = 1024 * 1024;
const DEFAULT_QUEUE_DEPTH = 64;

interface QueuedEntry extends TarEntry {
    absolute?: string;
    prefetch?: Promise<Uint8Array>;
    data?: Buffer;
}

class AsyncQueue<T> {
    private readonly items: T[] = [];
    private readonly getters: Array<(value: T | undefined) => void> = [];
    private readonly putters: Array<{
        item: T;
        resolve: () => void;
        reject: (err: Error) => void;
    }> = [];
    private closed = false;
    private error: Error | undefined;

    constructor(private readonly depth: number) {}

    async push(item: T): Promise<void> {
        if (this.closed) {
            throw this.error ?? new Error("queue closed");
        }
        if (this.getters.length > 0) {
            this.getters.shift()!(item);
            return;
        }
        if (this.items.length < this.depth) {
            this.items.push(item);
            return;
        }
        await new Promise<void>((resolve, reject) => {
            this.putters.push({ item, resolve, reject });
        });
    }

    shift(): Promise<T | undefined> {
        if (this.items.length > 0) {
            const item = this.items.shift()!;
            const putter = this.putters.shift();
            if (putter) {
                this.items.push(putter.item);
                putter.resolve();
            }
            return Promise.resolve(item);
        }
        if (this.closed) {
            return this.error ? Promise.reject(this.error) : Promise.resolve(undefined);
        }
        return new Promise(resolve => this.getters.push(resolve));
    }

    close(error?: Error): void {
        if (this.closed) {
            return;
        }
        this.closed = true;
        this.error = error;
        for (const getter of this.getters.splice(0)) {
            getter(undefined);
        }
        for (const putter of this.putters.splice(0)) {
            putter.reject(error ?? new Error("queue closed"));
        }
    }
}

export function toArchiveName(absolute: string, workspace: string): string {
    if (path.sep === "/" && absolute.startsWith(workspace) && absolute[workspace.length] === "/") {
        return absolute.slice(workspace.length + 1);
    }
    const relative = path.relative(workspace, absolute);
    let name = relative === "" ? "." : relative;
    if (name.startsWith(`..${path.sep}`) || name === "..") {
        // Paths outside the workspace are stored as absolute paths. Upstream
        // stores a relative name, but absolute names are unambiguous and are
        // restored with tar's -P semantics by actions/cache.
        name = absolute;
    }
    return name.split(path.sep).join("/");
}

export function mtimeOf(stat: { mtimeMs: number }): number {
    return Math.floor(stat.mtimeMs / 1000);
}

const S_IFMT = 0o170000;
const S_IFDIR = 0o040000;
const S_IFREG = 0o100000;
const S_IFLNK = 0o120000;

function isDirectoryMode(mode: number): boolean {
    return (mode & S_IFMT) === S_IFDIR;
}

function isRegularMode(mode: number): boolean {
    return (mode & S_IFMT) === S_IFREG;
}

function isSymlinkMode(mode: number): boolean {
    return (mode & S_IFMT) === S_IFLNK;
}

/** Metadata shared by the JS walk and the native walker records. */
interface WalkEntryInfo {
    mode: number;
    size: number;
    uid: number;
    gid: number;
    mtime: number;
    nlink: number;
    ino: number;
    dev: number;
    linkname?: string;
    /** File contents supplied by the native reader pool. */
    data?: Uint8Array;
}

const ERRNO_NAMES: Record<number, string> = process.platform === "darwin"
    ? { 2: "ENOENT", 12: "ENOMEM", 13: "EACCES", 20: "ENOTDIR", 22: "EINVAL", 24: "EMFILE", 55: "ENOBUFS", 62: "ELOOP", 63: "ENAMETOOLONG" }
    : { 2: "ENOENT", 12: "ENOMEM", 13: "EACCES", 20: "ENOTDIR", 22: "EINVAL", 24: "EMFILE", 36: "ENAMETOOLONG", 40: "ELOOP", 105: "ENOBUFS" };

function walkError(code: number, target: string): NodeJS.ErrnoException {
    const errno = -code;
    const name = ERRNO_NAMES[errno] ?? "EWALK";
    const error = new Error(`Cannot access ${target}: ${name} (errno ${errno})`) as NodeJS.ErrnoException;
    error.code = name;
    error.errno = errno;
    error.path = target;
    return error;
}

/** Prefer Bun's native file stream; fall back to node:fs on the Node bundle. */
function fileStream(absolute: string): AsyncIterable<Uint8Array> & { destroy?: () => void } {
    if (typeof Bun !== "undefined") {
        return Bun.file(absolute).stream() as unknown as AsyncIterable<Uint8Array> & {
            destroy?: () => void;
        };
    }
    return createReadStream(absolute, { highWaterMark: 256 * 1024 });
}

/**
 * Coalesce small headers and file payloads into larger stream chunks. This
 * matters for node_modules-sized trees: one compressor write per 512-byte
 * header otherwise dominates.
 */
export async function* batchChunks(
    source: AsyncIterable<Uint8Array>,
    targetSize = 256 * 1024
): AsyncGenerator<Uint8Array> {
    let buffer = Buffer.allocUnsafe(targetSize);
    let used = 0;
    for await (const chunk of source) {
        if (used === 0 && chunk.byteLength >= targetSize) {
            yield chunk;
            continue;
        }
        let offset = 0;
        while (offset < chunk.byteLength) {
            const take = Math.min(chunk.byteLength - offset, targetSize - used);
            buffer.set(chunk.subarray(offset, offset + take), used);
            used += take;
            offset += take;
            if (used === targetSize) {
                yield buffer;
                buffer = Buffer.allocUnsafe(targetSize);
                used = 0;
            }
        }
    }
    if (used > 0) {
        yield buffer.subarray(0, used);
    }
}

export async function* createTarStream(options: TarCreateOptions): AsyncGenerator<Uint8Array> {
    yield* batchChunks(createRawTarStream(options));
}

function syncReadPreferred(): boolean {
    const value = process.env["FAST_CACHE_SYNC_READ"];
    return value === undefined || value === "auto"
        ? process.platform === "linux"
        : value === "1";
}

function isSmallTree(roots: string[], limit: number): boolean {
    let entries = 0;
    const stack = [...roots];
    while (stack.length > 0) {
        const dir = stack.pop()!;
        let handle;
        try {
            handle = opendirSync(dir);
        } catch {
            continue;
        }
        try {
            for (;;) {
                const item = handle.readSync();
                if (!item) {
                    break;
                }
                entries++;
                if (entries > limit) {
                    return false;
                }
                if (item.isDirectory()) {
                    stack.push(path.join(dir, item.name));
                }
            }
        } catch {
            // Match the walker: unreadable directories are skipped.
        } finally {
            try {
                handle.closeSync();
            } catch {
                // already closed
            }
        }
    }
    return true;
}

/**
 * Single-root archive stream that respects the platform read policy: async
 * read-ahead on macOS/Windows (or FAST_CACHE_SYNC_READ=0), slab reads on
 * Linux. On macOS, tiny trees skip promise allocation and use the synchronous
 * iterative path. Native E1 compression only exists on the iterative path.
 */
export function createSingleTarStream(options: TarCreateOptions): AsyncGenerator<Uint8Array> {
    if (options.compress === true || options.linkedFilesOnly || options.reemitParentDirs) {
        return createIterativeTarStream(options);
    }
    if (
        !syncReadPreferred() &&
        process.platform === "darwin" &&
        (process.env["FAST_CACHE_SYNC_READ"] === undefined ||
            process.env["FAST_CACHE_SYNC_READ"] === "auto") &&
        isSmallTree(options.roots, 1024)
    ) {
        return createIterativeTarStream(options);
    }
    return createTarStream(options);
}

function encodeEligible(options: TarCreateOptions): boolean {
    return (
        process.env["FAST_CACHE_NATIVE_ENCODE"] !== "0" &&
        !options.onEntry &&
        !options.linkedFilesOnly &&
        // Deferred hardlink identity is collected by the fragment parent. A
        // native child still emits every other entry itself and hands the
        // hardlinked ones back as records, so it may run in fragment mode.
        (!options.deferLinkedPath || options.disjointRoots === true) &&
        !options.reemitParentDirs &&
        // Overlapping roots rely on JS name deduplication.
        (options.roots.length === 1 || options.disjointRoots === true)
    );
}

/**
 * E1 can compress more than one root when each root is an independent
 * fragment: every walker handle owns one zstd frame and the frames are
 * concatenated, which decodes as one stream. The end-of-archive blocks must
 * then be written once by the parent, not by every handle.
 */
function compressRootsEligible(options: TarCreateOptions): boolean {
    return options.roots.length === 1 ||
        (options.disjointRoots === true && options.emitEnd === false);
}

/**
 * E1: native compression is opt-in and only usable when the native encoder
 * is eligible and libzstd can be loaded. save.ts asks this before deciding
 * whether to run its own compressor.
 */
export function nativeCompressionEnabled(options: TarCreateOptions): boolean {
    if (process.env["FAST_CACHE_NATIVE_COMPRESS"] !== "1") return false;
    if (!compressRootsEligible(options)) return false;
    if (!encodeEligible(options)) return false;
    const native = createNativeWalker();
    return native !== undefined && native.symbols.walkZstdAvailable();
}

/**
 * Flat, iterative walk used on Linux. The recursive generator and the
 * producer/consumer queue both pay a per-file async-generator/promise cost;
 * this version fills a slab directly from one loop.
 */
export async function* createIterativeTarStream(options: TarCreateOptions): AsyncGenerator<Uint8Array> {
    const { workspace, roots, signal } = options;
    const visitedNames = new Set<string>();
    const visitedPaths = new Set<string>();
    const inodeToName = new Map<string, string>();
    const stats: TarCreateStats = {
        entries: 0,
        files: 0,
        directories: 0,
        symlinks: 0,
        hardlinks: 0,
        uncompressedBytes: 0
    };
    const gcEvery = Math.max(0, parseInt(process.env["FAST_CACHE_GC_EVERY"] ?? "0", 10));
    let completedFiles = 0;
    // The breakdown is only collected when metrics are enabled (benchmarks).
    const timing = metrics.metricsEnabled();
    let saveReadMs = 0;
    let saveLargeReadMs = 0;
    // Optional periodic full GC for the save path, in MiB of archive output.
    // Bun 1.5 returns freed memory to the OS inside gc(true).
    const saveGcEvery = Math.max(0, parseInt(process.env["FAST_CACHE_SAVE_GC"] ?? "0", 10)) * 1024 * 1024;
    let pendingGcBytes = 0;
    function noteOutput(bytes: number): void {
        if (saveGcEvery <= 0) return;
        pendingGcBytes += bytes;
        if (pendingGcBytes >= saveGcEvery) {
            pendingGcBytes = 0;
            const bun = (globalThis as { Bun?: { gc?: (force: boolean) => void } }).Bun;
            bun?.gc?.(true);
        }
    }

    // Common small records share zero-filled padding and one generator yield.
    const slabSize = 256 * 1024;
    let slab = Buffer.alloc(slabSize);
    let used = 0;
    function flush(): Buffer {
        const result = slab.subarray(0, used);
        noteOutput(result.length);
        slab = Buffer.alloc(slabSize);
        used = 0;
        return result;
    }
    function* emit(entry: TarEntry): Generator<Uint8Array> {
        const encoded = encodeEntry(entry, { paxPrefix: path.basename(entry.name) || "entry" });
        for (const block of [...encoded.preamble, encoded.header]) {
            if (used && used + block.length > slabSize) yield flush();
            if (block.length > slabSize) {
                yield block;
            } else {
                slab.set(block, used);
                used += block.length;
            }
        }
    }
    // Deferred trailers run after the fragments. A tar reader applies a
    // directory's pending metadata as soon as it leaves that directory, so a
    // later file in it would change the mtime again with nothing left to
    // restore it. Announcing the parent right before its group re-arms the
    // delayed metadata for the writes that follow.
    let announcedParent: string | undefined;
    function* announceParent(absolute: string): Generator<Uint8Array> {
        if (!options.reemitParentDirs) return;
        const parent = path.dirname(absolute);
        if (parent === announcedParent) return;
        announcedParent = parent;
        let parentStat;
        try {
            parentStat = lstatSync(parent);
        } catch {
            return;
        }
        if (!parentStat.isDirectory()) return;
        const parentName = toArchiveName(parent, workspace);
        const entry: TarEntry = {
            name: parentName.endsWith("/") ? parentName : `${parentName}/`,
            mode: parentStat.mode & 0o7777,
            uid: parentStat.uid,
            gid: parentStat.gid,
            size: 0,
            mtime: mtimeOf(parentStat),
            type: "dir",
            linkname: "",
            uname: "",
            gname: "",
            devmajor: 0,
            devminor: 0
        };
        stats.entries++;
        stats.directories++;
        options.onEntry?.(entry);
        yield* emit(entry);
    }

    async function* streamLarge(absolute: string, size: number): AsyncGenerator<Uint8Array> {
        const stream = fileStream(absolute);
        const iterator = stream[Symbol.asyncIterator]();
        let remaining = size;
        for (;;) {
            const waitStart = timing ? performance.now() : 0;
            const next = await iterator.next();
            if (timing) saveLargeReadMs += performance.now() - waitStart;
            if (next.done) break;
            const chunk = next.value;
            signal?.throwIfAborted();
            const take = Math.min(chunk.length, remaining);
            if (take > 0) {
                remaining -= take;
                yield take === chunk.length ? chunk : chunk.subarray(0, take);
            }
            if (remaining <= 0) {
                break;
            }
        }
        stream.destroy?.();
        await (stream as { cancel?: () => Promise<void> }).cancel?.().catch(() => undefined);
        if (remaining > 0) {
            const pad = Buffer.alloc(Math.min(remaining, 1024 * 1024));
            while (remaining > 0) {
                const take = Math.min(remaining, pad.length);
                remaining -= take;
                yield pad.subarray(0, take);
            }
        }
    }

    const dedupe = roots.length > 1 && !options.disjointRoots;

    // Chunks produced by the synchronous entry processor. Reused so the hot
    // path does not allocate a generator or result object per entry.
    const pending: Uint8Array[] = [];
    let pendingLarge: AsyncGenerator<Uint8Array> | undefined;
    let pendingLargePad = 0;

    /**
     * Process one entry and update the shared counters. Returns whether the
     * caller should descend into a directory (the fallback walk does; the
     * native walker descends itself). Emitted chunks land in `pending`; a
     * large file leaves its stream in `pendingLarge`.
     */
    function processEntry(key: string, info: WalkEntryInfo): boolean {
        pending.length = 0;
        pendingLarge = undefined;
        pendingLargePad = 0;
        if (options.linkedFilesOnly && !isRegularMode(info.mode)) {
            throw new Error(`Hardlinked file changed type during save: ${key}`);
        }
        if (options.deferLinkedPath && info.nlink > 1 && isRegularMode(info.mode)) {
            options.deferLinkedPath(key);
            return false;
        }
        const name = toArchiveName(key, workspace);
        if (dedupe) {
            if (visitedNames.has(name)) {
                return false;
            }
            visitedNames.add(name);
        }

        if (isDirectoryMode(info.mode)) {
            const entry: TarEntry = {
                name: name.endsWith("/") ? name : `${name}/`,
                mode: info.mode & 0o7777,
                uid: info.uid,
                gid: info.gid,
                size: 0,
                mtime: info.mtime,
                type: "dir",
                linkname: "",
                uname: "",
                gname: "",
                devmajor: 0,
                devminor: 0
            };
            stats.entries++;
            stats.directories++;
            options.onEntry?.(entry);
            for (const block of emit(entry)) {
                pending.push(block);
            }
            return true;
        }

        if (isSymlinkMode(info.mode)) {
            const entry: TarEntry = {
                name,
                mode: 0o777,
                uid: info.uid,
                gid: info.gid,
                size: 0,
                mtime: info.mtime,
                type: "symlink",
                linkname: info.linkname ?? readlinkSync(key),
                uname: "",
                gname: "",
                devmajor: 0,
                devminor: 0
            };
            stats.entries++;
            stats.symlinks++;
            options.onEntry?.(entry);
            for (const block of emit(entry)) {
                pending.push(block);
            }
            return false;
        }

        if (!isRegularMode(info.mode)) {
            return false;
        }

        if (info.nlink > 1) {
            const inodeKey = `${info.dev}:${info.ino}`;
            const existing = inodeToName.get(inodeKey);
            if (existing !== undefined && existing !== name) {
                const entry: TarEntry = {
                    name,
                    mode: info.mode & 0o7777,
                    uid: info.uid,
                    gid: info.gid,
                    size: 0,
                    mtime: info.mtime,
                    type: "hardlink",
                    linkname: existing,
                    uname: "",
                    gname: "",
                    devmajor: 0,
                    devminor: 0
                };
                for (const block of announceParent(key)) {
                    pending.push(block);
                }
                stats.entries++;
                stats.hardlinks++;
                options.onEntry?.(entry);
                for (const block of emit(entry)) {
                    pending.push(block);
                }
                return false;
            }
            inodeToName.set(inodeKey, name);
        }

        const size = info.size;
        const entry: TarEntry = {
            name,
            mode: info.mode & 0o7777,
            uid: info.uid,
            gid: info.gid,
            size,
            mtime: info.mtime,
            type: "file",
            linkname: "",
            uname: "",
            gname: "",
            devmajor: 0,
            devminor: 0
        };
        for (const block of announceParent(key)) {
            pending.push(block);
        }
        stats.entries++;
        stats.files++;
        options.onEntry?.(entry);
        options.onFileBytes?.(size);
        stats.uncompressedBytes += size;
        const padded = Math.ceil(size / BLOCK_SIZE) * BLOCK_SIZE;
        if (!needsPax(entry)) {
            if (used + BLOCK_SIZE > slabSize) pending.push(flush());
            encodeHeaderInto(entry, slab.subarray(used, used + BLOCK_SIZE));
            used += BLOCK_SIZE;
        } else {
            for (const block of emit(entry)) {
                pending.push(block);
            }
        }
        if (padded <= slabSize) {
            if (used + padded > slabSize) pending.push(flush());
            if (size) {
                if (info.data) {
                    // The native reader already produced the payload.
                    const take = Math.min(info.data.length, size);
                    slab.set(info.data.subarray(0, take), used);
                } else {
                    // The walk already supplied the size. Read directly into
                    // the slab, leaving zeros if the file shrank after lstat.
                    const readStart = timing ? performance.now() : 0;
                    const fd = openSync(key, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
                    try {
                        let offset = 0;
                        while (offset < size) {
                            const bytes = readSync(fd, slab, used + offset, size - offset, null);
                            if (!bytes) break;
                            offset += bytes;
                        }
                    } finally {
                        closeSync(fd);
                    }
                    if (timing) saveReadMs += performance.now() - readStart;
                }
            }
            used += padded;
        } else {
            if (used) pending.push(flush());
            pendingLarge = streamLarge(key, size);
            pendingLargePad = padded - size;
        }
        if (gcEvery > 0 && ++completedFiles % gcEvery === 0) {
            const bun = (globalThis as { Bun?: { gc?: (force: boolean) => void } }).Bun;
            if (typeof bun?.gc === "function") {
                bun.gc(true);
            }
        }
        return false;
    }

    const start = performance.now();
    const native = createNativeWalker(roots);
    const nativeReaders = Math.max(
        0,
        parseInt(process.env["FAST_CACHE_NATIVE_READERS"] ?? "0", 10) || 0
    );
    metrics.setMeta("nativeWalk", native !== undefined);
    metrics.setMeta("nativeReaders", nativeReaders);
    let ffiMs = 0;
    let decodeMs = 0;
    const nativeTotals: Record<string, number> = {};
    const counterIndexes = Object.entries(WALK_COUNTERS);
    const compressMode = options.compress === true;
    if (
        compressMode &&
        (!native || !encodeEligible(options) || !compressRootsEligible(options) ||
            !native.symbols.walkZstdAvailable())
    ) {
        throw new Error(
            "Native save compression requested but the native walker, libzstd or a compatible root layout is unavailable"
        );
    }
    if (native && encodeEligible(options)) {
        const compress = compressMode;
        const zstdWorkers = Math.max(0, parseInt(process.env["FAST_CACHE_ZSTD_WORKERS"] ?? "0", 10) || 0);
        metrics.setMeta("nativeWalkEncode", true);
        if (compress) {
            metrics.setMeta("nativeCompress", true);
        }
        // Each call gets a fresh output buffer. The yielded slices can pass
        // through an asynchronous compressor or directly to the upload sink
        // without a copy, and the next native call cannot overwrite them.
        const allocateOutput = (): Buffer => Buffer.allocUnsafe(1024 * 1024);
        const fallbackCount: Record<number, number> = {};
        const fallbackBytes: Record<number, number> = {};
        const fallbackMs: Record<number, number> = {};
        for (const root of [...roots].sort()) {
            signal?.throwIfAborted();
            if (dedupe) {
                if (visitedPaths.has(root)) {
                    continue;
                }
                visitedPaths.add(root);
            }
            const handle = native.symbols.walkOpen(root, timing, 0, true, compress, options.emitEnd !== false, zstdWorkers);
            if (handle < 0) {
                if (handle === -2 || handle === -20) {
                    continue;
                }
                throw walkError(handle, root);
            }
            native.symbols.walkWorkspace(handle, workspace);
            // Each call writes into a buffer that is not reused afterwards, so
            // the yielded slices are owned by the consumer.
            const deliver = function* (chunk: Uint8Array): Generator<Uint8Array> {
                if (!compress) {
                    yield chunk;
                    return;
                }
                let offset = 0;
                while (offset < chunk.byteLength) {
                    const part = chunk.subarray(offset);
                    const out = allocateOutput();
                    const step = native.symbols.walkCompressInput(handle, part, out);
                    if (step.produced < 0) {
                        throw walkError(step.produced, root);
                    }
                    if (step.produced === 0 && step.consumed === 0) {
                        throw new Error("Native compressor made no progress");
                    }
                    offset += step.consumed;
                    if (step.produced > 0) {
                        yield out.subarray(0, step.produced);
                    }
                }
            };
            try {
                for (;;) {
                    const buffer = allocateOutput();
                    const bytes = native.symbols.walkNext(handle, buffer, buffer.length);
                    if (bytes === 0) {
                        break;
                    }
                    if (bytes < 0) {
                        throw walkError(bytes, root);
                    }
                    noteOutput(bytes);
                    let offset = 0;
                    while (offset + 8 <= bytes) {
                        const tag = buffer[offset];
                        const length = buffer.readUInt32LE(offset + 4);
                        const body = offset + 8;
                        if (body + length > bytes) {
                            throw new Error("Truncated native encode segment");
                        }
                        if (tag === 0) {
                            if (length) {
                                yield buffer.subarray(body, body + length);
                            }
                        } else {
                            for (const entry of decodeWalkBatch(buffer.subarray(body, body + length), length)) {
                                const reason = entry.reason;
                                const started = timing ? performance.now() : 0;
                                processEntry(entry.path, entry);
                                for (const chunk of pending) {
                                    yield* deliver(chunk);
                                }
                                if (pendingLarge) {
                                    for await (const chunk of pendingLarge) {
                                        yield* deliver(chunk);
                                    }
                                    if (pendingLargePad) {
                                        yield* deliver(Buffer.alloc(pendingLargePad));
                                    }
                                }
                                // Fallback entries encode through the shared
                                // slab, which must reach the stream before the
                                // next native segment.
                                if (used) {
                                    yield* deliver(flush());
                                }
                                fallbackCount[reason] = (fallbackCount[reason] ?? 0) + 1;
                                fallbackBytes[reason] = (fallbackBytes[reason] ?? 0) + entry.size;
                                if (timing) {
                                    fallbackMs[reason] = (fallbackMs[reason] ?? 0) +
                                        performance.now() - started;
                                }
                            }
                        }
                        offset = body + length;
                    }
                }
            } finally {
                for (const [name, index] of counterIndexes) {
                    const value = native.symbols.walkCounter(handle, index);
                    nativeTotals[name] = (nativeTotals[name] ?? 0) + value;
                    if (name === "zstdMemory") {
                        // Handles are sequential: the peak is one live context,
                        // while the total sums contexts over time.
                        nativeTotals["zstdMemoryPeak"] = Math.max(
                            nativeTotals["zstdMemoryPeak"] ?? 0,
                            value
                        );
                    }
                }
                native.symbols.walkClose(handle);
            }
        }
        const nativeBytes = nativeTotals["summaryBytes"] ?? 0;
        if (nativeBytes) {
            options.onFileBytes?.(nativeBytes);
        }
        stats.entries += nativeTotals["summaryEntries"] ?? 0;
        stats.files += nativeTotals["summaryFiles"] ?? 0;
        stats.directories += nativeTotals["summaryDirs"] ?? 0;
        stats.symlinks += nativeTotals["summarySymlinks"] ?? 0;
        stats.hardlinks += nativeTotals["summaryHardlinks"] ?? 0;
        stats.uncompressedBytes += nativeBytes;
        const reasonNames = ["none", "error", "type", "hardlink", "meta", "fd"];
        for (const [reason, count] of Object.entries(fallbackCount)) {
            const name = reasonNames[Number(reason)] ?? `reason${reason}`;
            metrics.setMeta(`fallback.${name}.count`, count);
            metrics.setMeta(`fallback.${name}.bytes`, fallbackBytes[Number(reason)] ?? 0);
            metrics.setMeta(`fallback.${name}.ms`, fallbackMs[Number(reason)] ?? 0);
        }
        options.onNativeCounters?.(nativeTotals);
    } else if (native) {
        const buffer = Buffer.allocUnsafe(256 * 1024);
        for (const root of [...roots].sort()) {
            signal?.throwIfAborted();
            if (dedupe) {
                if (visitedPaths.has(root)) {
                    continue;
                }
                visitedPaths.add(root);
            }
            const handle = native.symbols.walkOpen(root, timing, nativeReaders);
            if (handle < 0) {
                // A root that disappeared or changed type is skipped, as the
                // lstat path does.
                if (handle === -2 || handle === -20) {
                    continue;
                }
                throw walkError(handle, root);
            }
            try {
                for (;;) {
                    const callStart = timing ? performance.now() : 0;
                    const bytes = native.symbols.walkNext(handle, buffer, buffer.length);
                    if (timing) ffiMs += performance.now() - callStart;
                    if (bytes === 0) {
                        break;
                    }
                    if (bytes < 0) {
                        throw walkError(bytes, root);
                    }
                    const decodeStart = timing ? performance.now() : 0;
                    const decoded = decodeWalkBatch(buffer, bytes);
                    if (timing) decodeMs += performance.now() - decodeStart;
                    for (const entry of decoded) {
                        signal?.throwIfAborted();
                        if (entry.kind === "error") {
                            throw walkError(-entry.errno, entry.path);
                        }
                        processEntry(entry.path, entry);
                        for (const chunk of pending) {
                            yield chunk;
                        }
                        if (pendingLarge) {
                            yield* pendingLarge;
                            if (pendingLargePad) {
                                yield Buffer.alloc(pendingLargePad);
                            }
                        }
                    }
                }
            } finally {
                if (timing) {
                    for (const [name, index] of counterIndexes) {
                        nativeTotals[name] = (nativeTotals[name] ?? 0) +
                            native.symbols.walkCounter(handle, index);
                    }
                }
                native.symbols.walkClose(handle);
            }
        }
    } else {
        const stack = [...roots].sort().reverse();
        while (stack.length > 0) {
            signal?.throwIfAborted();
            const key = stack.pop()!;
            if (dedupe) {
                if (visitedPaths.has(key)) {
                    continue;
                }
                visitedPaths.add(key);
            }
            let stat;
            try {
                stat = lstatSync(key);
            } catch (err) {
                const code = (err as NodeJS.ErrnoException).code;
                if (code === "ENOENT" || code === "ENOTDIR") {
                    continue;
                }
                throw err;
            }
            const descend = processEntry(key, {
                mode: stat.mode,
                size: stat.size,
                uid: stat.uid,
                gid: stat.gid,
                mtime: mtimeOf(stat),
                nlink: stat.nlink,
                ino: stat.ino,
                dev: stat.dev
            });
            for (const chunk of pending) {
                yield chunk;
            }
            if (pendingLarge) {
                yield* pendingLarge;
                if (pendingLargePad) {
                    yield Buffer.alloc(pendingLargePad);
                }
            }
            if (!descend) {
                continue;
            }
            let children;
            try {
                children = readdirSync(key);
            } catch (err) {
                const code = (err as NodeJS.ErrnoException).code;
                if (code === "ENOENT" || code === "ENOTDIR" || code === "EACCES") {
                    continue;
                }
                throw err;
            }
            children.sort();
            for (let i = children.length - 1; i >= 0; i--) {
                stack.push(path.sep === "/" && key !== "/" ? `${key}/${children[i]}` : path.join(key, children[i]));
            }
        }
    }
    if (timing) {
        metrics.setMeta("nativeWalkFfiMs", ffiMs);
        metrics.setMeta("nativeWalkDecodeMs", decodeMs);
        metrics.setMeta("saveReadMs", saveReadMs);
        metrics.setMeta("saveLargeReadMs", saveLargeReadMs);
        for (const [name, value] of Object.entries(nativeTotals)) {
            metrics.setMeta(`nativeWalk.${name}`, value);
        }
    }
    if (used) {
        if (compressMode) {
            throw new Error("Unflushed JS tar slab after native compression");
        }
        yield slab.subarray(0, used);
    }
    // In compress mode the end-of-archive blocks and the zstd epilogue are
    // inside the native frame: walkNext returns 0 only after ZSTD_e_end.
    if (options.emitEnd !== false && !compressMode) {
        yield TAR_END;
    }
    if (metrics.metricsEnabled()) {
        metrics.setMeta("iterativeWalkMs", performance.now() - start);
    }
    if (compressMode) {
        // compressIterable used to report this; native compression replaces it.
        metrics.addBytes("archive.uncompressed", stats.uncompressedBytes);
    }
    options.onStats?.(stats);
}

async function* createRawTarStream(options: TarCreateOptions): AsyncGenerator<Uint8Array> {
    const { workspace, roots, signal } = options;
    const queue = new AsyncQueue<QueuedEntry>(
        Math.max(1, parseInt(process.env["FAST_CACHE_PREFETCH"] ?? String(DEFAULT_QUEUE_DEPTH), 10))
    );
    const stats: TarCreateStats = {
        entries: 0,
        files: 0,
        directories: 0,
        symlinks: 0,
        hardlinks: 0,
        uncompressedBytes: 0
    };
    const gcEvery = Math.max(0, parseInt(process.env["FAST_CACHE_GC_EVERY"] ?? "0", 10));
    // Linux syscalls are cheap and the promise wrapper dominates small-file
    // reads; macOS/Windows benefit more from read-ahead. Both paths are kept
    // available through FAST_CACHE_SYNC_READ.
    const syncRead = syncReadPreferred();
    const timing = metrics.metricsEnabled();
    if (syncRead) {
        yield* createIterativeTarStream(options);
        return;
    }
    // On macOS, fs/promises readFile uses the thread pool and returns its
    // Buffer directly; Bun.file().arrayBuffer() was about half as fast over
    // many small files on hosted runners. FAST_CACHE_BUN_READ=1 opts back in.
    const bunReadValue = process.env["FAST_CACHE_BUN_READ"];
    const bunRead =
        process.platform === "darwin"
            ? bunReadValue === "1" && typeof Bun !== "undefined"
            : bunReadValue !== "0" && typeof Bun !== "undefined";
    let completedFiles = 0;

    const producerStart = performance.now();
    let readMs = 0;
    const producer = (async () => {
        const visitedNames = new Set<string>();
        const visitedPaths = new Set<string>();
        const inodeToName = new Map<string, string>();

        const walk = async (absolute: string): Promise<void> => {
            signal?.throwIfAborted();
            const key = path.resolve(absolute);
            if (visitedPaths.has(key)) {
                return;
            }
            visitedPaths.add(key);

            let stat;
            try {
                // Metadata syscalls are cheap; in Bun the promise wrapper is
                // much more expensive than the syscall itself, so the walk
                // uses the synchronous API. File data is still read ahead
                // asynchronously below.
                stat = lstatSync(key);
            } catch (err) {
                const code = (err as NodeJS.ErrnoException).code;
                if (code === "ENOENT" || code === "ENOTDIR") {
                    return;
                }
                throw err;
            }

            if (options.linkedFilesOnly && !stat.isFile()) {
                throw new Error(`Hardlinked file changed type during save: ${key}`);
            }
            if (options.deferLinkedPath && stat.nlink > 1 && stat.isFile()) {
                options.deferLinkedPath(key);
                return;
            }

            const name = toArchiveName(key, workspace);
            if (visitedNames.has(name)) {
                return;
            }
            visitedNames.add(name);

            if (stat.isDirectory()) {
                const dirName = name.endsWith("/") ? name : `${name}/`;
                const entry: QueuedEntry = {
                    name: dirName,
                    mode: stat.mode & 0o7777,
                    uid: stat.uid,
                    gid: stat.gid,
                    size: 0,
                    mtime: mtimeOf(stat),
                    type: "dir",
                    linkname: "",
                    uname: "",
                    gname: "",
                    devmajor: 0,
                    devminor: 0
                };
                stats.entries++;
                stats.directories++;
                options.onEntry?.(entry);
                await queue.push(entry);
                let children;
                try {
                    children = readdirSync(key);
                } catch (err) {
                    const code = (err as NodeJS.ErrnoException).code;
                    if (code === "ENOENT" || code === "ENOTDIR" || code === "EACCES") {
                        return;
                    }
                    throw err;
                }
                children.sort();
                for (const child of children) {
                    await walk(path.join(key, child));
                }
                return;
            }

            if (stat.isSymbolicLink()) {
                const target = readlinkSync(key);
                const entry: QueuedEntry = {
                    name,
                    mode: 0o777,
                    uid: stat.uid,
                    gid: stat.gid,
                    size: 0,
                    mtime: mtimeOf(stat),
                    type: "symlink",
                    linkname: target,
                    uname: "",
                    gname: "",
                    devmajor: 0,
                    devminor: 0
                };
                stats.entries++;
                stats.symlinks++;
                options.onEntry?.(entry);
                await queue.push(entry);
                return;
            }

            if (!stat.isFile()) {
                return;
            }

            if (stat.nlink > 1) {
                const inodeKey = `${stat.dev}:${stat.ino}`;
                const existing = inodeToName.get(inodeKey);
                if (existing !== undefined) {
                    const entry: QueuedEntry = {
                        name,
                        mode: stat.mode & 0o7777,
                        uid: stat.uid,
                        gid: stat.gid,
                        size: 0,
                        mtime: mtimeOf(stat),
                        type: "hardlink",
                        linkname: existing,
                        uname: "",
                        gname: "",
                        devmajor: 0,
                        devminor: 0
                    };
                    stats.entries++;
                    stats.hardlinks++;
                    options.onEntry?.(entry);
                    await queue.push(entry);
                    return;
                }
                inodeToName.set(inodeKey, name);
            }

            const size = stat.size;
            const entry: QueuedEntry = {
                name,
                mode: stat.mode & 0o7777,
                uid: stat.uid,
                gid: stat.gid,
                size,
                mtime: mtimeOf(stat),
                type: "file",
                linkname: "",
                uname: "",
                gname: "",
                devmajor: 0,
                devminor: 0,
                absolute: key
            };
            if (size <= PREFETCH_LIMIT) {
                if (syncRead) {
                    if (timing) {
                        const readStart = performance.now();
                        entry.data = readFileSync(key);
                        readMs += performance.now() - readStart;
                    } else {
                        entry.data = readFileSync(key);
                    }
                } else if (bunRead) {
                    entry.prefetch = Bun.file(key).arrayBuffer().then(buffer => new Uint8Array(buffer));
                    entry.prefetch.catch(() => undefined);
                } else {
                    entry.prefetch = readFile(key);
                    entry.prefetch.catch(() => undefined);
                }
            }
            stats.entries++;
            stats.files++;
            options.onEntry?.(entry);
            await queue.push(entry);
        };

        try {
            const sorted = [...roots].sort();
            for (const root of sorted) {
                await walk(root);
            }
            queue.close();
            metrics.setMeta("producerMs", performance.now() - producerStart);
            metrics.setMeta("producerReadMs", readMs);
        } catch (err) {
            queue.close(err as Error);
            throw err;
        }
    })();

    function* emit(entry: TarEntry): Generator<Uint8Array> {
        const encoded = encodeEntry(entry, {
            paxPrefix: path.basename(entry.name) || "entry"
        });
        for (const block of encoded.preamble) {
            yield block;
        }
        yield encoded.header;
    }

    const emitLargeFile = async function* (
        absolute: string,
        size: number
    ): AsyncGenerator<Uint8Array> {
        if (size === 0) {
            return;
        }
        const stream = fileStream(absolute);
        let remaining = size;
        for await (const chunk of stream) {
            signal?.throwIfAborted();
            const buffer = chunk;
            const take = Math.min(buffer.length, remaining);
            if (take > 0) {
                remaining -= take;
                yield take === buffer.length ? buffer : buffer.subarray(0, take);
            }
            if (remaining <= 0) {
                break;
            }
        }
        stream.destroy?.();
        await (stream as { cancel?: () => Promise<void> }).cancel?.().catch(() => undefined);
        if (remaining > 0) {
            const pad = Buffer.alloc(Math.min(remaining, 1024 * 1024));
            while (remaining > 0) {
                const take = Math.min(remaining, pad.length);
                remaining -= take;
                yield pad.subarray(0, take);
            }
        }
    };

    let consumerReadMs = 0;
    const consumerStart = performance.now();
    try {
        while (true) {
            const entry = await queue.shift();
            if (!entry) {
                break;
            }
            signal?.throwIfAborted();
            for (const block of emit(entry)) {
                yield block;
            }
            if (entry.type !== "file") {
                continue;
            }
            options.onFileBytes?.(entry.size);
            stats.uncompressedBytes += entry.size;
            let written = 0;
            if (entry.data) {
                const data = entry.data;
                const take = Math.min(data.byteLength, entry.size);
                if (take > 0) {
                    written = take;
                    yield take === data.byteLength ? data : data.subarray(0, take);
                }
            } else if (entry.prefetch) {
                const readStart = timing ? performance.now() : 0;
                const data = await entry.prefetch;
                if (timing) {
                    consumerReadMs += performance.now() - readStart;
                }
                const take = Math.min(data.byteLength, entry.size);
                if (take > 0) {
                    written = take;
                    yield take === data.byteLength ? data : data.subarray(0, take);
                }
            } else if (entry.absolute) {
                for await (const chunk of emitLargeFile(entry.absolute, entry.size)) {
                    written += chunk.byteLength;
                    yield chunk;
                }
            }
            if (written < entry.size) {
                let remaining = entry.size - written;
                const pad = Buffer.alloc(Math.min(remaining, 1024 * 1024));
                while (remaining > 0) {
                    const take = Math.min(remaining, pad.length);
                    remaining -= take;
                    yield pad.subarray(0, take);
                }
            }
            const padding = entry.size % BLOCK_SIZE;
            if (padding !== 0) {
                yield Buffer.alloc(BLOCK_SIZE - padding);
            }
            if (gcEvery > 0 && ++completedFiles % gcEvery === 0) {
                const bun = (globalThis as { Bun?: { gc?: (force: boolean) => void } }).Bun;
                if (typeof bun?.gc === "function") {
                    bun.gc(true);
                }
            }
        }
        if (options.emitEnd !== false) {
            yield TAR_END;
        }
        metrics.setMeta("consumerMs", performance.now() - consumerStart);
        metrics.setMeta("consumerReadMs", consumerReadMs);
        options.onStats?.(stats);
    } finally {
        queue.close();
        await producer.catch(() => undefined);
    }
}


/**
 * Parallel save for large Linux trees. The top-level children are split into
 * contiguous groups; child processes write tar fragments (without end blocks)
 * which are concatenated in order. A small tree falls back to the single-pass
 * iterative writer.
 */

export interface FragmentSidecar {
    linkedPaths: string[];
    stats: TarCreateStats;
    /** Largest zstd CStream size over the fragment's walker handles. */
    zstdMemory?: number;
    /** Whether the fragment compressed inside its native walker. */
    nativeCompress?: boolean;
    /** CPU spent in the fragment process (walk, compression, spool write). */
    cpuUserMs?: number;
    cpuSystemMs?: number;
    wallMs?: number;
}

/** Emit each shared inode once before its links, even across fragment boundaries. */
export function linkedFileStream(options: TarCreateOptions, paths: string[], stats: TarCreateStats) {
    return createIterativeTarStream({
        workspace: options.workspace,
        roots: paths,
        signal: options.signal,
        disjointRoots: true,
        linkedFilesOnly: true,
        reemitParentDirs: true,
        emitEnd: false,
        onEntry: options.onEntry,
        onStats: part => addStats(stats, part)
    });
}

function emptyStats(): TarCreateStats {
    return {
        entries: 0,
        files: 0,
        directories: 0,
        symlinks: 0,
        hardlinks: 0,
        uncompressedBytes: 0
    };
}

export function readFragmentSidecar(file: string): FragmentSidecar {
    try {
        const value = JSON.parse(readFileSync(file, "utf8")) as FragmentSidecar;
        if (!Array.isArray(value.linkedPaths) || !value.stats) {
            throw new Error("Invalid fragment sidecar");
        }
        return value;
    } catch (cause) {
        throw new Error(`Cannot read fragment metadata: ${file}`, { cause });
    }
}

export function addStats(total: TarCreateStats, part: TarCreateStats): void {
    total.entries += part.entries;
    total.files += part.files;
    total.directories += part.directories;
    total.symlinks += part.symlinks;
    total.hardlinks += part.hardlinks;
    total.uncompressedBytes += part.uncompressedBytes;
}

export interface ParallelPlan {
    root: string;
    rootStat: Stats;
    children: string[];
    groups: string[][];
    /** Estimated uncompressed bytes per group (empty when not estimated). */
    estimatedBytes: number[];
}

/**
 * Metadata-only size estimate for one top-level child. It walks the tree with
 * lstat but never reads file data, so it costs one warm metadata pass and lets
 * the planner balance fragments by bytes instead of by entry count.
 */
function estimateTreeBytes(absolute: string): number {
    let total = 0;
    const stack = [absolute];
    while (stack.length > 0) {
        const current = stack.pop()!;
        let stat;
        try {
            stat = lstatSync(current);
        } catch {
            continue;
        }
        if (stat.isDirectory()) {
            let children;
            try {
                children = readdirSync(current);
            } catch {
                continue;
            }
            for (const child of children) {
                stack.push(path.join(current, child));
            }
        } else if (stat.isFile()) {
            total += stat.size;
        }
    }
    return total;
}

/**
 * Cheap upper-bound probe for a cache that is likely to fit in one blob block.
 *
 * Counts a conservative 1 KiB of tar metadata per entry in addition to file
 * bytes, and stops walking as soon as the limit is exceeded. Used only to
 * decide whether speculative upload connections are worth opening; an
 * underestimate can only store a slightly oversized archive, while the false
 * result simply skips preconnect.
 */
export function estimateArchiveWithinLimit(roots: string[], limitBytes: number): boolean {
    let estimate = 0;
    const stack = [...roots];
    while (stack.length > 0) {
        const current = stack.pop()!;
        let stat: Stats;
        try {
            stat = lstatSync(current);
        } catch {
            continue;
        }
        estimate += 1024;
        if (estimate > limitBytes) {
            return false;
        }
        if (stat.isDirectory()) {
            let children: string[];
            try {
                children = readdirSync(current);
            } catch {
                continue;
            }
            for (const child of children) {
                stack.push(path.join(current, child));
            }
        } else if (stat.isFile()) {
            estimate += stat.size;
            if (estimate > limitBytes) {
                return false;
            }
        }
    }
    return true;
}

/**
 * Partition sorted top-level children into `workers` contiguous groups.
 * Contiguous groups keep the archive in walk order. With byte weights the
 * split follows the estimated bytes; the optional first-frame fraction makes
 * group 0 deliberately small so its frame finishes and uploads early.
 */
function splitGroups(
    children: string[],
    weights: number[],
    workers: number,
    firstFrameFraction: number
): string[][] {
    const groups: string[][] = [];
    let index = 0;
    for (let group = 0; group < workers; group++) {
        const remainingGroups = workers - group;
        if (remainingGroups === 1) {
            groups.push(children.slice(index));
            break;
        }
        let remainingWeight = 0;
        for (let i = index; i < children.length; i++) {
            remainingWeight += weights[i] ?? 0;
        }
        const average = remainingWeight / remainingGroups;
        const target =
            group === 0 && firstFrameFraction > 0
                ? average * Math.min(1, firstFrameFraction)
                : average;
        const current: string[] = [];
        let bytes = 0;
        // Always leave one child for every remaining group.
        const last = children.length - (remainingGroups - 1);
        while (index < last) {
            current.push(children[index]);
            bytes += weights[index] ?? 0;
            index++;
            if (bytes >= target) {
                break;
            }
        }
        groups.push(current);
    }
    return groups;
}

/** Decide whether the tree is large enough for parallel fragments. */
export function planParallelFragments(options: TarCreateOptions): ParallelPlan | null {
    const root = options.roots[0];
    if (process.env["FAST_CACHE_FRAGMENT_READY"] !== "1") {
        return null;
    }
    if (process.env["FAST_CACHE_PARALLEL_SAVE"] === "0") {
        return null;
    }
    if (
        !root ||
        (process.platform !== "linux" && process.platform !== "darwin") ||
        options.roots.length !== 1
    ) {
        return null;
    }
    let stat: Stats;
    try {
        stat = lstatSync(root);
    } catch {
        return null;
    }
    if (!stat.isDirectory()) {
        return null;
    }
    const children = readdirSync(root).sort();
    const minChildren = Math.max(2, parseInt(process.env["FAST_CACHE_PARALLEL_MIN_CHILDREN"] ?? "64", 10));
    if (children.length < minChildren) {
        return null;
    }
    const requested = parseInt(process.env["FAST_CACHE_PARALLEL_WORKERS"] ?? "0", 10);
    // An explicit frame count is honoured up to the number of children: with
    // the separate concurrency limit, total frames no longer have to fit the
    // CPU count. The default still avoids oversubscribing the machine.
    const workers = Math.min(
        requested > 0
            ? requested
            : Math.min(4, Math.max(1, cpus().length - 1)),
        children.length
    );
    if (workers < 2) {
        return null;
    }
    const paths = children.map(child => path.join(root, child));
    const firstFrameFraction = Math.max(
        0,
        parseFloat(process.env["FAST_CACHE_FIRST_FRAME_FRACTION"] ?? "0.5") || 0
    );
    const balance = process.env["FAST_CACHE_PARALLEL_BALANCE"] !== "0";
    let groups: string[][];
    let estimatedBytes: number[] = [];
    if (balance) {
        const weights = paths.map(estimateTreeBytes);
        groups = splitGroups(paths, weights, workers, firstFrameFraction);
        // Recompute from the original weights by path position.
        const weightOf = new Map<string, number>();
        paths.forEach((value, index) => weightOf.set(value, weights[index]));
        estimatedBytes = groups.map(group =>
            group.reduce((sum, value) => sum + (weightOf.get(value) ?? 0), 0)
        );
    } else {
        const groupSize = Math.ceil(children.length / workers);
        groups = [];
        for (let i = 0; i < children.length; i += groupSize) {
            groups.push(paths.slice(i, i + groupSize));
        }
    }
    return {
        root,
        rootStat: stat,
        children,
        groups,
        estimatedBytes
    };
}

export async function* createParallelTarStream(
    options: TarCreateOptions,
    providedPlan?: ParallelPlan | null
): AsyncGenerator<Uint8Array> {
    const plan = providedPlan === undefined ? planParallelFragments(options) : providedPlan;
    if (!plan) {
        yield* createSingleTarStream(options);
        return;
    }
    const { root, rootStat: stat, groups } = plan;

    const tmp = mkdtempSync(path.join(tmpdir(), "fast-cache-frag-"));

    const script = process.env["FAST_CACHE_FRAGMENT_SCRIPT"] || "";
    const prefix = script ? [script, "--write-fragment"] : ["--write-fragment"];
    const childrenProcs = groups.map((group, index) => {
        const output = path.join(tmp, `${index}.tar`);
        const sidecar = path.join(tmp, `${index}.hardlinks.json`);
        const child = spawn(
            process.execPath,
            [...prefix, output, options.workspace, ...group],
            {
                env: {
                    ...process.env,
                    FAST_CACHE_DEFERRED_HARDLINKS: sidecar
                },
                stdio: ["ignore", "ignore", "pipe"]
            }
        );
        const stderr: Buffer[] = [];
        child.stderr?.on("data", chunk => stderr.push(chunk));
        const exited = new Promise<number>((resolve, reject) => {
            child.on("error", reject);
            child.on("exit", code => resolve(code ?? 1));
        });
        return { child, output, sidecar, exited, stderr };
    });

    try {
        const dirName = toArchiveName(root, options.workspace);
        const rootEntry: TarEntry = {
            name: dirName.endsWith("/") ? dirName : `${dirName}/`,
            mode: stat.mode & 0o7777,
            uid: stat.uid,
            gid: stat.gid,
            size: 0,
            mtime: mtimeOf(stat),
            type: "dir",
            linkname: "",
            uname: "",
            gname: "",
            devmajor: 0,
            devminor: 0
        };
        const encoded = encodeEntry(rootEntry, {
            paxPrefix: path.basename(rootEntry.name) || "entry"
        });
        for (const block of encoded.preamble) {
            yield block;
        }
        yield encoded.header;

        for (const item of childrenProcs) {
            const code = await item.exited;
            if (code !== 0) {
                throw new Error(
                    `Save fragment failed (${code}): ${Buffer.concat(item.stderr).toString("utf8").slice(-2000)}`
                );
            }
            const stream = createReadStream(item.output);
            for await (const chunk of stream) {
                yield chunk as Buffer;
            }
            rmSync(item.output, { force: true });
        }
        // Hardlinks are emitted only now, so every link target has already
        // appeared in the archive. GNU tar refuses forward references.
        const linkedPaths: string[] = [];
        const totalStats = emptyStats();
        for (const item of childrenProcs) {
            const sidecar = readFragmentSidecar(item.sidecar);
            addStats(totalStats, sidecar.stats);
            for (const file of sidecar.linkedPaths) linkedPaths.push(file);
        }
        if (linkedPaths.length) yield* linkedFileStream(options, linkedPaths, totalStats);
        totalStats.entries++;
        totalStats.directories += 1;
        if (options.emitEnd !== false) {
            yield TAR_END;
        }
        metrics.setMeta("parallelFragments", groups.length);
        metrics.setMeta("deferredHardlinks", totalStats.hardlinks);
        options.onStats?.(totalStats);
    } finally {
        for (const item of childrenProcs) {
            if (item.child.exitCode === null) {
                item.child.kill("SIGKILL");
            }
        }
        rmSync(tmp, { recursive: true, force: true });
    }
}

/** Public selection point for save: parallel fragments for large Linux trees. */
export function createArchiveStream(
    options: TarCreateOptions,
    plan?: ParallelPlan | null
): AsyncGenerator<Uint8Array> {
    // E1 compression happens inside the native encoder. The framed path
    // selects its own fragment streams in framed.ts; this is the single-stream
    // entry point (and the fallback when framing does not apply).
    if (options.compress === true) {
        return createIterativeTarStream(options);
    }
    if (
        (process.platform === "linux" || process.platform === "darwin") &&
        options.roots.length === 1 &&
        process.env["FAST_CACHE_PARALLEL_SAVE"] !== "0"
    ) {
        return batchChunks(createParallelTarStream(options, plan));
    }
    return createSingleTarStream(options);
}

export function tarStats(stats: TarCreateStats): TarCreateStats {
    return { ...stats };
}
