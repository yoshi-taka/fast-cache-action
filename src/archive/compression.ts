import {
    constants as zlibConstants,
    createGunzip,
    createGzip,
    createZstdCompress,
    createZstdDecompress,
    zstdCompressSync,
    type ZstdOptions
} from "node:zlib";
import { Transform } from "node:stream";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { availableParallelism, cpus } from "node:os";

import { CompressionMethod } from "../constants";
import * as metrics from "../metrics";
import type { AdaptiveCompressionPlan } from "./adaptive";

export type ArchiveFormat = "zstd" | "gzip" | "tar";

/** Sniff the archive format from its first bytes. */
export function detectArchiveFormat(prefix: Uint8Array): ArchiveFormat {
    if (prefix.length >= 4) {
        if (prefix[0] === 0x28 && prefix[1] === 0xb5 && prefix[2] === 0x2f && prefix[3] === 0xfd) {
            return "zstd";
        }
        // A zstd skippable frame (used by our frame marker) still belongs to a
        // zstd stream; libzstd ignores it.
        if (
            prefix[0] >= 0x50 &&
            prefix[0] <= 0x5f &&
            prefix[1] === 0x2a &&
            prefix[2] === 0x4d &&
            prefix[3] === 0x18
        ) {
            return "zstd";
        }
        if (prefix[0] === 0x1f && prefix[1] === 0x8b) {
            return "gzip";
        }
    }
    return "tar";
}

/** zstd options plus the stream buffer sizes the Transform constructor reads. */
type PipelinedZstdOptions = ZstdOptions & {
    readableHighWaterMark?: number;
    writableHighWaterMark?: number;
};

export function createDecompressor(
    format: ArchiveFormat,
    _pipelinedZstd = false
): Transform | undefined {
    switch (format) {
        case "zstd": {
            // Larger decode blocks and a deep write buffer keep the extractor
            // fed. On a real 673 MiB module cache this cut restore from 8.36 s
            // to 5.48 s (tar+unzstd: 5.48 s) for about 21 MiB more RSS, and was
            // neutral on the synthetic fixture. `pipelinedZstd` is kept for
            // the call sites that report the ranged-download decision.
            const options: PipelinedZstdOptions = {
                chunkSize: 512 * 1024,
                readableHighWaterMark: 512 * 1024,
                writableHighWaterMark: 4 * 1024 * 1024,
                // Allow long-distance-matching frames up to window log 29
                // (512 MiB). The decoder allocates only the frame's actual
                // window; the default cap rejected --long=29 archives.
                params: {
                    [zlibConstants.ZSTD_d_windowLogMax]: 29
                }
            };
            return createZstdDecompress(options);
        }
        case "gzip":
            return createGunzip();
        case "tar":
            return undefined;
    }
}

export function createCompressor(
    method: CompressionMethod,
    level?: number
): Transform {
    if (method === CompressionMethod.Gzip) {
        return createGzip({ level: clampGzipLevel(level) });
    }
    // Upstream uses zstdmt (multi-threaded) with level 3. Worker-thread zstd
    // can end the readable side before the writable side finishes on a very
    // large stream; the next write then fails with ERR_STREAM_PUSH_AFTER_EOF
    // and the cache is not saved (seen in CI with Node at ~250 MB and with Bun
    // at 2.4-2.8 GB). Compression is not the bottleneck of the save path
    // (measured ~8.9 s with and without workers), so default to one thread.
    // FAST_CACHE_ZSTD_WORKERS still opts in; fragment workers set it to 0 so N
    // children do not each spawn N threads.
    const workersEnv = process.env["FAST_CACHE_ZSTD_WORKERS"];
    const workers = workersEnv !== undefined
        ? Math.max(0, parseInt(workersEnv, 10) || 0)
        : 0;
    const jobSizeEnv = process.env["FAST_CACHE_ZSTD_JOB_SIZE"];
    const jobSize = jobSizeEnv !== undefined
        ? Math.max(0, parseInt(jobSizeEnv, 10) || 0)
        : 0;
    const opts: Record<string, unknown> = { level: level ?? 3 };
    if (workers > 0) {
        const params: Record<number, number> = {
            [zlibConstants.ZSTD_c_nbWorkers]: workers
        };
        if (jobSize > 0) {
            params[zlibConstants.ZSTD_c_jobSize] = jobSize;
        }
        opts.params = params;
    }
    try {
        return createZstdCompress(opts as never);
    } catch {
        // Some Bun builds are linked without zstd's multithread support.
        return createZstdCompress({ level: level ?? 3 } as never);
    }
}

/**
 * Compress through a separate zstd process, which uses libzstd's own
 * multithreading. Worker-thread zstd inside this process can end the stream
 * early on very large saves, so the process path is the way to keep parallel
 * compression. The child is killed if the stream is destroyed.
 */
class ZstdProcessCompressor extends Transform {
    private readonly child: ChildProcess;

    constructor(args: string[]) {
        super();
        this.child = spawn("zstd", args, { stdio: ["pipe", "pipe", "ignore"] });
        this.child.stdout!.on("data", (chunk: Buffer) => {
            if (!this.push(chunk)) {
                this.child.stdout!.pause();
            }
        });
        this.child.on("error", err => this.destroy(err));
        this.child.stdin!.on("error", err => this.destroy(err));
    }

    _read(): void {
        this.child.stdout?.resume();
    }

    _transform(chunk: Buffer, _encoding: BufferEncoding, callback: (error?: Error | null) => void): void {
        if (this.child.stdin!.write(chunk)) {
            callback();
        } else {
            this.child.stdin!.once("drain", () => callback());
        }
    }

    _flush(callback: (error?: Error | null) => void): void {
        this.child.stdin!.end();
        this.child.stdout!.once("end", () => callback());
    }

    _destroy(error: Error | null, callback: (error?: Error | null) => void): void {
        try {
            this.child.kill("SIGTERM");
        } catch {
            // already gone
        }
        callback(error);
    }
}

/** zstd exists and can be executed here. */
export function zstdProcessAvailable(): boolean {
    if (process.env["FAST_CACHE_ZSTD_PROCESS"] === "0") {
        return false;
    }
    // Bun can resolve PATH in-process; spawning `zstd --version` adds a
    // measurable fixed cost to small saves.
    if (typeof Bun !== "undefined" && typeof Bun.which === "function") {
        return Bun.which("zstd") !== null;
    }
    try {
        return spawnSync("zstd", ["--version"], { stdio: "ignore", timeout: 5000 }).status === 0;
    } catch {
        return false;
    }
}

/**
 * The compressor used by the save path: a zstd process when one is available,
 * otherwise the in-process zlib stream.
 */
let adaptivePolicy: AdaptiveCompressionPlan | null = null;

export function setAdaptiveCompressionPolicy(policy: AdaptiveCompressionPlan | null): void {
    adaptivePolicy = policy && policy.enabled ? policy : null;
}

function saveZstdLevel(): number {
    const raw = process.env["FAST_CACHE_ZSTD_LEVEL"];
    if (raw !== undefined) {
        const parsed = parseInt(raw, 10);
        if (Number.isFinite(parsed)) {
            return Math.max(1, Math.min(22, parsed));
        }
    }
    return adaptivePolicy?.level ?? 3;
}

function defaultZstdThreads(): string {
    const count = typeof availableParallelism === "function"
        ? availableParallelism()
        : cpus().length;
    // zstd auto uses the available macOS cores; native testing on the
    // Playwright browser cache showed -T0 faster than leaving one core idle.
    // On Linux leave a core for the producer/encoder and upload loop.
    if (process.platform === "darwin") {
        return "0";
    }
    // Leave a core for the tar producer and upload loop. The JS or native
    // encoder handles every entry while zstd compresses, so using every core
    // for zstd was slower on the 4-vCPU arm64 runner (about 7-10% in local
    // mock saves). FAST_CACHE_ZSTD_THREADS overrides the count.
    return count >= 3 ? String(count - 1) : "0";
}

export interface SaveCompressorOptions {
    /** Override the adaptive/level-3 selection for one compressor instance. */
    level?: number;
    /** Override the zstd worker count (e.g. one thread per parallel frame). */
    threads?: string;
}

function zstdLongArgs(): string[] {
    const raw = process.env["FAST_CACHE_ZSTD_LONG"];
    if (raw === undefined || raw === "") return [];
    const windowLog = Number(raw);
    if (!Number.isFinite(windowLog) || windowLog <= 0 || windowLog > 31) return [];
    return [`--long=${Math.floor(windowLog)}`];
}

/**
 * Command-line arguments for one external zstd save compressor, or null when
 * the method is gzip or no zstd process is available in this runtime.
 */
export function saveZstdProcessArgs(
    method: CompressionMethod,
    options: SaveCompressorOptions = {}
): string[] | null {
    if (method === CompressionMethod.Gzip || !zstdProcessAvailable()) {
        return null;
    }
    const level = options.level ?? saveZstdLevel();
    let threads = options.threads ?? process.env["FAST_CACHE_ZSTD_THREADS"];
    if (threads === undefined) {
        threads = adaptivePolicy?.threads === "all" ? "0" : defaultZstdThreads();
    }
    return ["-q", `-${level}`, `-T${threads}`, ...zstdLongArgs()];
}

export function createSaveCompressor(
    method: CompressionMethod,
    options: SaveCompressorOptions = {}
): Transform {
    const args = saveZstdProcessArgs(method, options);
    if (args) {
        return new ZstdProcessCompressor(args);
    }
    const level = options.level ?? saveZstdLevel();
    return createCompressor(
        method,
        method === CompressionMethod.Gzip ? undefined : level
    );
}

function clampGzipLevel(level: number | undefined): number {
    if (level === undefined) {
        return 6;
    }
    return Math.max(0, Math.min(9, level));
}

/** Wait for drain without accumulating error listeners on the stream. */
export function waitForDrain(stream: Transform): Promise<void> {
    return new Promise<void>((resolve, reject) => {
        let settled = false;
        const cleanup = () => {
            stream.off("drain", onDrain);
            stream.off("error", onError);
        };
        const finish = (error?: Error) => {
            if (settled) {
                return;
            }
            settled = true;
            cleanup();
            if (error) {
                reject(error);
            } else {
                resolve();
            }
        };
        const onDrain = () => finish();
        const onError = (error: Error) => finish(error);
        stream.once("drain", onDrain);
        stream.once("error", onError);
        // Bun can emit drain before the listener is attached. Check both now
        // and after the current turn so the wait cannot miss it.
        if (!stream.writableNeedDrain) {
            finish();
            return;
        }
        queueMicrotask(() => {
            if (!stream.writableNeedDrain) {
                finish();
            }
        });
    });
}

export function compressionName(method: CompressionMethod): "gzip" | "zstd" {
    return method === CompressionMethod.Gzip ? "gzip" : "zstd";
}

export interface CompressedArchiveStats {
    compressedBytes: number;
    uncompressedBytes: number;
}

/**
 * Compress an async iterable of buffers, yielding compressed chunks. This
 * keeps a single chunk in flight and avoids materialising multi-GB archives.
 */
/**
 * Save-side compression selector. Buffering the first few MiB lets small
 * archives compress in-process without spawning a zstd child (which costs
 * about the same as had been saved by the reservation overlap); larger
 * archives hand the buffered bytes to the streaming process compressor.
 */
const SMALL_SAVE_BYTES = 3 * 1024 * 1024;

export async function* compressSaveIterable(
    source: AsyncIterable<Uint8Array>,
    method: CompressionMethod,
    onUncompressed?: (bytes: number) => void
): AsyncGenerator<Uint8Array> {
    if (method === CompressionMethod.Gzip) {
        yield* compressIterable(source, method, onUncompressed, createSaveCompressor);
        return;
    }
    const iterator = source[Symbol.asyncIterator]();
    const buffered: Uint8Array[] = [];
    let bytes = 0;
    let exhausted = false;
    let finished = false;
    try {
        while (bytes < SMALL_SAVE_BYTES) {
            const next = await iterator.next();
            if (next.done) {
                exhausted = true;
                break;
            }
            buffered.push(next.value);
            bytes += next.value.byteLength;
        }
        if (exhausted) {
            finished = true;
            const raw = Buffer.concat(buffered);
            buffered.length = 0;
            const compressed = zstdCompressSync(raw, {
                params: { [zlibConstants.ZSTD_c_compressionLevel]: saveZstdLevel() }
            });
            onUncompressed?.(raw.byteLength);
            if (compressed.byteLength > 0) {
                yield compressed;
            }
            return;
        }
        async function* replay(): AsyncGenerator<Uint8Array> {
            for (let i = 0; i < buffered.length; i++) {
                yield buffered[i];
            }
            buffered.length = 0;
            for (;;) {
                const next = await iterator.next();
                if (next.done) {
                    finished = true;
                    return;
                }
                yield next.value;
            }
        }
        yield* compressIterable(replay(), method, onUncompressed, createSaveCompressor);
    } finally {
        if (!finished) {
            await iterator.return?.().catch(() => undefined);
        }
    }
}

export async function* compressIterable(
    source: AsyncIterable<Uint8Array>,
    method: CompressionMethod,
    onUncompressed?: (bytes: number) => void,
    compressorFactory: (method: CompressionMethod) => Transform = createCompressor
): AsyncGenerator<Uint8Array> {
    const compressor = compressorFactory(method);
    // zstd can outrun the uploader. Cap the compressed backlog by holding the
    // writer, never by pausing the compressor: a paused child process would
    // stop draining stdin and the writer would wait for drain forever.
    const MAX_BUFFERED_BYTES = 64 * 1024 * 1024;
    const chunks: Uint8Array[] = [];
    let bufferedBytes = 0;
    let blocked = false;
    let unblock: (() => void) | undefined;
    let wake: (() => void) | undefined;
    let ended = false;
    let writeDone = false;
    let failure: Error | undefined;
    compressor.on("data", (chunk: Buffer) => {
        chunks.push(chunk);
        bufferedBytes += chunk.byteLength;
        if (bufferedBytes >= MAX_BUFFERED_BYTES) {
            blocked = true;
        }
        wake?.();
    });
    compressor.on("error", (err: Error) => {
        failure = err;
        ended = true;
        blocked = false;
        unblock?.();
        unblock = undefined;
        wake?.();
    });
    compressor.on("end", () => {
        // A readable side that ends while the producer is still writing loses
        // the rest of the archive (multithreaded zstd did this in CI). Never
        // finalize a truncated cache silently.
        if (!writeDone && !failure) {
            failure = new Error("compression stream ended before the input was fully written");
        }
        ended = true;
        blocked = false;
        unblock?.();
        unblock = undefined;
        wake?.();
    });
    let sourceWaitMs = 0;
    let compressWriteMs = 0;
    const writer = (async () => {
        try {
            const iterator = source[Symbol.asyncIterator]();
            while (true) {
                const waitStart = performance.now();
                const next = await iterator.next();
                sourceWaitMs += performance.now() - waitStart;
                if (next.done) {
                    break;
                }
                const chunk = next.value;
                onUncompressed?.(chunk.byteLength);
                while (blocked) {
                    await new Promise<void>(resolve => {
                        unblock = resolve;
                    });
                }
                const writeStart = performance.now();
                if (!compressor.write(chunk)) {
                    await waitForDrain(compressor);
                }
                compressWriteMs += performance.now() - writeStart;
            }
            writeDone = true;
            compressor.end();
            metrics.setMeta("compressSourceWaitMs", sourceWaitMs);
            metrics.setMeta("compressWriteMs", compressWriteMs);
        } catch (err) {
            compressor.destroy(err as Error);
        }
    })();

    try {
        while (true) {
            while (chunks.length) {
                const chunk = chunks.shift()!;
                bufferedBytes -= chunk.byteLength;
                if (blocked && bufferedBytes <= MAX_BUFFERED_BYTES / 2) {
                    blocked = false;
                    const resume = unblock;
                    unblock = undefined;
                    resume?.();
                }
                yield chunk;
            }
            if (ended) {
                break;
            }
            await new Promise<void>(resolve => {
                wake = resolve;
            });
        }
        await writer;
        if (failure) {
            throw failure;
        }
    } finally {
        // If the consumer stopped early (upload failure, abort), stop reading
        // the source and release the compressor.
        blocked = false;
        unblock?.();
        unblock = undefined;
        if (!ended) {
            compressor.destroy();
        }
        await writer.catch(() => undefined);
    }
}
