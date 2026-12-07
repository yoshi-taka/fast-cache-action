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
import { createReadStream, lstatSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, rmSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { cpus, tmpdir } from "node:os";
import { readFile } from "node:fs/promises";
import * as path from "node:path";

import { ReadPool } from "./readPool";
import * as metrics from "../metrics";
import { BLOCK_SIZE, encodeEntry, TAR_END, type TarEntry } from "./tar";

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
    /** Global dev:ino -> archive name map for parallel fragments. */
    hardlinkMap?: Map<string, string>;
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

function toArchiveName(absolute: string, workspace: string): string {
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

function mtimeOf(stat: { mtimeMs: number }): number {
    return Math.floor(stat.mtimeMs / 1000);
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

/**
 * Direct walk used when file data is read synchronously (the Linux default).
 * There is no producer/consumer queue, so a 300k-file tree pays no per-file
 * promise hand-off. Large files still stream.
 */
async function* createDirectTarStream(options: TarCreateOptions): AsyncGenerator<Uint8Array> {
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

    function* emit(entry: TarEntry): Generator<Uint8Array> {
        const encoded = encodeEntry(entry, { paxPrefix: path.basename(entry.name) || "entry" });
        for (const block of encoded.preamble) {
            yield block;
        }
        yield encoded.header;
    }

    async function* streamLarge(
        absolute: string,
        size: number
    ): AsyncGenerator<Uint8Array> {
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
    }

    async function* walk(absolute: string): AsyncGenerator<Uint8Array> {
        signal?.throwIfAborted();
        const key = path.resolve(absolute);
        if (visitedPaths.has(key)) {
            return;
        }
        visitedPaths.add(key);

        let stat;
        try {
            stat = lstatSync(key);
        } catch (err) {
            const code = (err as NodeJS.ErrnoException).code;
            if (code === "ENOENT" || code === "ENOTDIR") {
                return;
            }
            throw err;
        }

        const name = toArchiveName(key, workspace);
        if (visitedNames.has(name)) {
            return;
        }
        visitedNames.add(name);

        if (stat.isDirectory()) {
            const seen = new Set<string>();
            const entry: TarEntry = {
                name: name.endsWith("/") ? name : `${name}/`,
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
            for (const block of emit(entry)) {
                yield block;
            }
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
                if (seen.has(child)) {
                    continue;
                }
                seen.add(child);
                yield* walk(path.join(key, child));
            }
            return;
        }

        if (stat.isSymbolicLink()) {
            const target = readlinkSync(key);
            const entry: TarEntry = {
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
            for (const block of emit(entry)) {
                yield block;
            }
            return;
        }

        if (!stat.isFile()) {
            return;
        }

        if (stat.nlink > 1) {
            const inodeKey = `${stat.dev}:${stat.ino}`;
            const global = options.hardlinkMap;
            const existing = global ? global.get(inodeKey) : inodeToName.get(inodeKey);
            if (existing !== undefined && existing !== name) {
                const entry: TarEntry = {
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
                for (const block of emit(entry)) {
                    yield block;
                }
                return;
            }
            inodeToName.set(inodeKey, name);
        }

        const size = stat.size;
        const entry: TarEntry = {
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
            devminor: 0
        };
        stats.entries++;
        stats.files++;
        options.onEntry?.(entry);
        for (const block of emit(entry)) {
            yield block;
        }

        options.onFileBytes?.(size);
        stats.uncompressedBytes += size;
        if (size <= PREFETCH_LIMIT) {
            const data = readFileSync(key);
            const take = Math.min(data.byteLength, size);
            if (take > 0) {
                yield take === data.byteLength ? data : data.subarray(0, take);
            }
            if (take < size) {
                yield Buffer.alloc(size - take);
            }
        } else {
            for await (const chunk of streamLarge(key, size)) {
                yield chunk;
            }
        }
        const padding = size % BLOCK_SIZE;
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

    const start = performance.now();
    for (const root of [...roots].sort()) {
        yield* walk(root);
    }
    if (options.emitEnd !== false) {
        yield TAR_END;
    }
    if (metrics.metricsEnabled()) {
        metrics.setMeta("directWalkMs", performance.now() - start);
    }
    options.onStats?.(stats);
}

/**
 * Flat, iterative walk used on Linux. The recursive generator and the
 * producer/consumer queue both pay a per-file async-generator/promise cost;
 * this version keeps one loop and lets batchChunks coalesce the output.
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

    function* emit(entry: TarEntry): Generator<Uint8Array> {
        const encoded = encodeEntry(entry, { paxPrefix: path.basename(entry.name) || "entry" });
        for (const block of encoded.preamble) {
            yield block;
        }
        yield encoded.header;
    }

    async function* streamLarge(absolute: string, size: number): AsyncGenerator<Uint8Array> {
        const stream = fileStream(absolute);
        let remaining = size;
        for await (const chunk of stream) {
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

    const dedupe = roots.length > 1;
    const stack = [...roots].sort().reverse();
    const start = performance.now();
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
        const name = toArchiveName(key, workspace);
        if (dedupe) {
            if (visitedNames.has(name)) {
                continue;
            }
            visitedNames.add(name);
        }

        if (stat.isDirectory()) {
            const entry: TarEntry = {
                name: name.endsWith("/") ? name : `${name}/`,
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
            for (const block of emit(entry)) {
                yield block;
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
                stack.push(path.join(key, children[i]));
            }
            continue;
        }

        if (stat.isSymbolicLink()) {
            const entry: TarEntry = {
                name,
                mode: 0o777,
                uid: stat.uid,
                gid: stat.gid,
                size: 0,
                mtime: mtimeOf(stat),
                type: "symlink",
                linkname: readlinkSync(key),
                uname: "",
                gname: "",
                devmajor: 0,
                devminor: 0
            };
            stats.entries++;
            stats.symlinks++;
            options.onEntry?.(entry);
            for (const block of emit(entry)) {
                yield block;
            }
            continue;
        }

        if (!stat.isFile()) {
            continue;
        }

        if (stat.nlink > 1) {
            const inodeKey = `${stat.dev}:${stat.ino}`;
            const global = options.hardlinkMap;
            const existing = global ? global.get(inodeKey) : inodeToName.get(inodeKey);
            if (existing !== undefined && existing !== name) {
                const entry: TarEntry = {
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
                for (const block of emit(entry)) {
                    yield block;
                }
                continue;
            }
            if (!global) {
                inodeToName.set(inodeKey, name);
            }
        }

        const size = stat.size;
        const entry: TarEntry = {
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
            devminor: 0
        };
        stats.entries++;
        stats.files++;
        options.onEntry?.(entry);
        for (const block of emit(entry)) {
            yield block;
        }
        options.onFileBytes?.(size);
        stats.uncompressedBytes += size;
        if (size <= PREFETCH_LIMIT) {
            const data = readFileSync(key);
            const take = Math.min(data.byteLength, size);
            if (take > 0) {
                yield take === data.byteLength ? data : data.subarray(0, take);
            }
            if (take < size) {
                yield Buffer.alloc(size - take);
            }
        } else {
            for await (const chunk of streamLarge(key, size)) {
                yield chunk;
            }
        }
        const padding = size % BLOCK_SIZE;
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
    if (metrics.metricsEnabled()) {
        metrics.setMeta("iterativeWalkMs", performance.now() - start);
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
    const syncReadValue = process.env["FAST_CACHE_SYNC_READ"];
    const syncRead =
        syncReadValue === undefined || syncReadValue === "auto"
            ? process.platform === "linux"
            : syncReadValue === "1";
    const timing = metrics.metricsEnabled();
    // Opt-in: on the GitHub Linux runner the worker message/copy overhead
    // made the pool slower than readFileSync. Kept for experimentation.
    const readWorkers = parseInt(process.env["FAST_CACHE_READ_WORKERS"] ?? "0", 10);
    const walkMode = process.env["FAST_CACHE_DIRECT_WALK"];
    if (
        syncRead &&
        readWorkers === 0 &&
        (walkMode === "iterative" || walkMode === undefined || walkMode === "auto")
    ) {
        yield* createIterativeTarStream(options);
        return;
    }
    if (walkMode === "1" && syncRead && readWorkers === 0) {
        yield* createDirectTarStream(options);
        return;
    }
    const readPool =
        syncRead && readWorkers > 0 ? new ReadPool(readWorkers) : undefined;
    const bunRead = process.env["FAST_CACHE_BUN_READ"] !== "0" && typeof Bun !== "undefined";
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
                if (syncRead && readPool?.available) {
                    entry.prefetch = readPool.read(key).catch(() => new Uint8Array(readFileSync(key)));
                } else if (syncRead) {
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
        await readPool?.close();
    }
}


/**
 * Parallel save for large Linux trees. The top-level children are split into
 * contiguous groups; child processes write tar fragments (without end blocks)
 * which are concatenated in order. A small tree falls back to the single-pass
 * iterative writer.
 */

/** Pre-walk only hardlinked files. Used to keep hardlinks intact across fragments. */
function collectHardlinks(root: string, workspace: string): Map<string, string> {
    const map = new Map<string, string>();
    const stack = [root];
    while (stack.length > 0) {
        const key = stack.pop()!;
        let stat;
        try {
            stat = lstatSync(key);
        } catch {
            continue;
        }
        if (stat.isDirectory()) {
            let children: string[];
            try {
                children = readdirSync(key);
            } catch {
                continue;
            }
            for (const child of children) {
                stack.push(path.join(key, child));
            }
            continue;
        }
        if (!stat.isFile() || stat.nlink <= 1) {
            continue;
        }
        const inode = `${stat.dev}:${stat.ino}`;
        if (!map.has(inode)) {
            map.set(inode, toArchiveName(key, workspace));
        }
    }
    return map;
}

export async function* createParallelTarStream(
    options: TarCreateOptions
): AsyncGenerator<Uint8Array> {
    const root = options.roots[0];
    const ready = process.env["FAST_CACHE_FRAGMENT_READY"] === "1";
    const forced = process.env["FAST_CACHE_PARALLEL_FORCE"] === "1";
    if (!ready) {
        yield* createIterativeTarStream(options);
        return;
    }
    if (
        !root ||
        (process.platform !== "linux" && process.platform !== "darwin" && !forced) ||
        options.roots.length !== 1
    ) {
        yield* createIterativeTarStream(options);
        return;
    }
    let stat;
    try {
        stat = lstatSync(root);
    } catch {
        yield* createIterativeTarStream(options);
        return;
    }
    if (!stat.isDirectory()) {
        yield* createIterativeTarStream(options);
        return;
    }
    const children = readdirSync(root).sort();
    const minChildren = Math.max(2, parseInt(process.env["FAST_CACHE_PARALLEL_MIN_CHILDREN"] ?? "64", 10));
    const requested = parseInt(process.env["FAST_CACHE_PARALLEL_WORKERS"] ?? "0", 10);
    const workers = Math.min(
        requested > 0 ? requested : 4,
        Math.max(1, cpus().length - 1),
        children.length
    );
    if (children.length < minChildren || workers < 2) {
        yield* createIterativeTarStream(options);
        return;
    }

    const tmp = mkdtempSync(path.join(tmpdir(), "fast-cache-frag-"));
    const hardlinks = collectHardlinks(root, options.workspace);
    let hardlinkFile = "";
    if (hardlinks.size > 0) {
        hardlinkFile = path.join(tmp, "hardlinks.tsv");
        const lines: string[] = [];
        for (const [inode, name] of hardlinks) {
            lines.push(inode, name);
        }
        writeFileSync(hardlinkFile, `${lines.join("\0")}\0`);
    }
    const groupSize = Math.ceil(children.length / workers);
    const groups: string[][] = [];
    for (let i = 0; i < children.length; i += groupSize) {
        groups.push(children.slice(i, i + groupSize).map(child => path.join(root, child)));
    }

    const script = process.env["FAST_CACHE_FRAGMENT_SCRIPT"] || "";
    const prefix = script ? [script, "--write-fragment"] : ["--write-fragment"];
    const childrenProcs = groups.map((group, index) => {
        const output = path.join(tmp, `${index}.tar`);
        const child = spawn(
            process.execPath,
            [...prefix, output, options.workspace, ...group],
            {
                env: hardlinkFile
                    ? { ...process.env, FAST_CACHE_HARDLINK_MAP: hardlinkFile }
                    : process.env,
                stdio: ["ignore", "ignore", "pipe"]
            }
        );
        const stderr: Buffer[] = [];
        child.stderr?.on("data", chunk => stderr.push(chunk));
        const exited = new Promise<number>((resolve, reject) => {
            child.on("error", reject);
            child.on("exit", code => resolve(code ?? 1));
        });
        return { child, output, exited, stderr };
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
        if (options.emitEnd !== false) {
            yield TAR_END;
        }
        metrics.setMeta("parallelFragments", groups.length);
        options.onStats?.({
            entries: 0,
            files: 0,
            directories: 0,
            symlinks: 0,
            hardlinks: 0,
            uncompressedBytes: 0
        });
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
export function createArchiveStream(options: TarCreateOptions): AsyncGenerator<Uint8Array> {
    if (
        (process.platform === "linux" ||
            process.platform === "darwin" ||
            process.env["FAST_CACHE_PARALLEL_FORCE"] === "1") &&
        options.roots.length === 1 &&
        process.env["FAST_CACHE_PARALLEL_SAVE"] !== "0"
    ) {
        return batchChunks(createParallelTarStream(options));
    }
    return createTarStream(options);
}

export function tarStats(stats: TarCreateStats): TarCreateStats {
    return { ...stats };
}
