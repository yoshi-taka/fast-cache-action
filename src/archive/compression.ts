import {
    constants as zlibConstants,
    createGunzip,
    createGzip,
    createZstdCompress,
    createZstdDecompress,
    type ZstdOptions
} from "node:zlib";
import type { Transform } from "node:stream";
import { cpus } from "node:os";

import { CompressionMethod } from "../constants";
import * as metrics from "../metrics";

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
    pipelinedZstd = false
): Transform | undefined {
    switch (format) {
        case "zstd": {
            if (pipelinedZstd) {
                // Larger decode blocks and a deep write buffer keep up with
                // 2 MiB ranged blocks without splitting them into tiny reads.
                const options: PipelinedZstdOptions = {
                    chunkSize: 512 * 1024,
                    readableHighWaterMark: 512 * 1024,
                    writableHighWaterMark: 4 * 1024 * 1024
                };
                return createZstdDecompress(options);
            }
            // One zstd block instead of eight 16 KiB delivery callbacks.
            return createZstdDecompress({ chunkSize: 128 * 1024 });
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
    // Upstream uses zstdmt (multi-threaded) with level 3. Bun enables workers
    // when requested. Node's worker-thread zstd can end the readable side
    // before the writable side finishes on a large stream; the next write then
    // fails with ERR_STREAM_PUSH_AFTER_EOF (seen saving a ~250 MB multi-root
    // cache in CI). Compression is not the bottleneck there, so Node defaults
    // to one thread while Bun keeps the parallel default. An explicit
    // FAST_CACHE_ZSTD_WORKERS value always wins; fragment workers set it to 0
    // so N children do not each spawn N threads.
    const workersEnv = process.env["FAST_CACHE_ZSTD_WORKERS"];
    const workers = workersEnv !== undefined
        ? Math.max(0, parseInt(workersEnv, 10) || 0)
        : typeof Bun !== "undefined"
          ? Math.max(0, Math.min(8, cpus().length - 1))
          : 0;
    const opts: Record<string, unknown> = { level: level ?? 3 };
    if (workers > 0) {
        opts.params = { [zlibConstants.ZSTD_c_nbWorkers]: workers };
    }
    try {
        return createZstdCompress(opts as never);
    } catch {
        // Some Bun builds are linked without zstd's multithread support.
        return createZstdCompress({ level: level ?? 3 } as never);
    }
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
export async function* compressIterable(
    source: AsyncIterable<Uint8Array>,
    method: CompressionMethod,
    onUncompressed?: (bytes: number) => void
): AsyncGenerator<Uint8Array> {
    const compressor = createCompressor(method);
    const chunks: Uint8Array[] = [];
    let wake: (() => void) | undefined;
    let ended = false;
    let failure: Error | undefined;
    compressor.on("data", (chunk: Buffer) => {
        chunks.push(chunk);
        wake?.();
    });
    compressor.on("error", (err: Error) => {
        failure = err;
        ended = true;
        wake?.();
    });
    compressor.on("end", () => {
        ended = true;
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
                const writeStart = performance.now();
                if (!compressor.write(chunk)) {
                    await waitForDrain(compressor);
                }
                compressWriteMs += performance.now() - writeStart;
            }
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
                yield chunks.shift()!;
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
        if (!ended) {
            compressor.destroy();
        }
        await writer.catch(() => undefined);
    }
}
