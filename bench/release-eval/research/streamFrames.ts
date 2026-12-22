/**
 * Experimental tar-stream frame splitting.
 *
 * Unlike the top-level fragment planner (which groups a directory's top-level
 * children and therefore only helps trees with many siblings), this path
 * consumes the ordinary ordered tar stream from createArchiveStream and cuts
 * it into fixed or structurally chosen zstd frames. The concatenated
 * decompressed bytes are byte-identical to the single-stream archive, so tar
 * order, PAX headers, hardlinks and deferred hardlinks keep their meaning and
 * the existing framed restore reader can consume the result.
 *
 * Each frame is compressed concurrently by its own save compressor (one zstd
 * worker by default) and spooled to a temporary file; the parent yields frame
 * headers and compressed bytes in archive order as frames finish. Only the
 * first `concurrency` frames may be compressing at once and at most
 * `concurrency + 2` frames wait in the output queue.
 */
import { spawn } from "node:child_process";
import { once } from "node:events";
import {
    createReadStream,
    createWriteStream,
    mkdtempSync,
    rmSync,
    statSync
} from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import * as path from "node:path";
import { Readable } from "node:stream";
import { finished, pipeline } from "node:stream/promises";

import { CompressionMethod } from "../../../src/constants";
import * as metrics from "../../../src/metrics";
import type { AdaptiveCompressionPlan } from "../../../src/archive/adaptive";
import { createSaveCompressor, zstdProcessAvailable } from "../../../src/archive/compression";

function encodeSkippableJson(value: object): Buffer {
    const payload = Buffer.from(JSON.stringify(value), "utf8");
    const frame = Buffer.allocUnsafe(8 + payload.byteLength);
    frame.writeUInt32LE(0x184d2a50, 0);
    frame.writeUInt32LE(payload.byteLength, 4);
    payload.copy(frame, 8);
    return frame;
}

const MiB = 1024 * 1024;

function researchZstdArgs(method: CompressionMethod, threads: string): string[] | null {
    if (method === CompressionMethod.Gzip || !zstdProcessAvailable()) return null;
    const raw = process.env["FAST_CACHE_ZSTD_LEVEL"];
    const parsed = raw !== undefined ? parseInt(raw, 10) : 3;
    const level = Number.isFinite(parsed) ? Math.max(1, Math.min(22, parsed)) : 3;
    return ["-q", `-${level}`, `-T${threads}`];
}
const MIN_DYNAMIC_BYTES = 16 * MiB;
const MAX_DYNAMIC_BYTES = 128 * MiB;

/**
 * Select the stream frame target for this save.
 *
 * FAST_CACHE_STREAM_FRAME_BYTES sets an exact byte target (tests/diagnostics).
 * FAST_CACHE_STREAM_FRAME_MIB accepts 16/32/64/128 (or any positive MiB) or
 * "dynamic". Unset/0/off keeps the existing single-stream or top-level
 * fragment path.
 *
 * Dynamic uses the bounded adaptive metadata scan:
 *  - complete scan: archive production under 16 MiB stays single-stream;
 *    otherwise target ~= total/8 clamped to [16, 128] MiB.
 *  - truncated (small-file-heavy large trees): large files >=25% of observed
 *    bytes -> 16 MiB; almost no >=1 MiB files -> 64 MiB; otherwise 32 MiB.
 */
export function selectStreamFrameBytes(
    method: CompressionMethod,
    plan: AdaptiveCompressionPlan | null
): number | null {
    if (method === CompressionMethod.Gzip) {
        return null;
    }
    const rawBytes = process.env["FAST_CACHE_STREAM_FRAME_BYTES"];
    if (rawBytes !== undefined && rawBytes !== "") {
        const bytes = Number(rawBytes);
        if (!Number.isFinite(bytes) || bytes <= 0) {
            return null;
        }
        return Math.max(4096, Math.floor(bytes));
    }
    const raw = process.env["FAST_CACHE_STREAM_FRAME_MIB"];
    if (raw === undefined || raw === "") {
        return null;
    }
    const normalized = raw.trim().toLowerCase();
    if (normalized === "0" || normalized === "off" || normalized === "false") {
        return null;
    }
    if (normalized === "dynamic") {
        if (!plan || plan.entriesScanned === 0 || plan.observedBytes === 0) {
            return null;
        }
        if (!plan.truncated) {
            if (plan.observedBytes < MIN_DYNAMIC_BYTES) {
                return null;
            }
            const target = Math.max(
                MIN_DYNAMIC_BYTES,
                Math.min(MAX_DYNAMIC_BYTES, plan.observedBytes / 8)
            );
            return Math.max(MIN_DYNAMIC_BYTES, Math.round(target / MiB) * MiB);
        }
        if (plan.largeFileFraction >= 0.25) {
            return 16 * MiB;
        }
        if (plan.largeFileFraction <= 0.05) {
            return 64 * MiB;
        }
        return 32 * MiB;
    }
    const mib = Number(raw);
    if (!Number.isFinite(mib) || mib <= 0) {
        return null;
    }
    return Math.max(4096, Math.round(mib * MiB));
}

export function streamFrameConcurrency(): number {
    const raw = Number(process.env["FAST_CACHE_STREAM_FRAME_CONCURRENCY"]);
    if (Number.isFinite(raw) && raw > 0) {
        return Math.min(8, Math.floor(raw));
    }
    const cpus =
        typeof availableParallelism === "function" ? availableParallelism() : 1;
    return Math.max(1, Math.min(4, cpus - 1));
}

interface FrameResult {
    index: number;
    file: string;
    bytes: number;
    uncompressedBytes: number;
}

interface FrameJob {
    index: number;
    promise: Promise<FrameResult>;
}

async function compressFrameToFile(
    chunks: Uint8Array[],
    file: string,
    method: CompressionMethod,
    threads: string
): Promise<void> {
    const args = researchZstdArgs(method, threads);
    if (args) {
        // A per-frame external zstd process writing straight to the spool
        // file. This avoids a Bun pipeline/Transform hang seen when feeding a
        // long chunk array through a custom child-stdio Transform.
        const child = spawn("zstd", args, { stdio: ["pipe", "pipe", "pipe"] });
        const output = createWriteStream(file, { highWaterMark: 1024 * 1024 });
        child.stdout.pipe(output);
        const stderrChunks: Buffer[] = [];
        child.stderr.on("data", (chunk: Buffer) => stderrChunks.push(chunk));
        // EPIPE is reported through the child exit code/stderr instead.
        child.stdin.on("error", () => undefined);
        output.on("error", () => undefined);
        const exited = new Promise<void>((resolve, reject) => {
            child.on("error", reject);
            child.on("exit", code => {
                if (code === 0) {
                    resolve();
                } else {
                    reject(
                        new Error(
                            `stream frame zstd exited ${code ?? "signal"}: ${Buffer.concat(stderrChunks).toString("utf8").slice(-500)}`
                        )
                    );
                }
            });
        });
        let inputError: unknown;
        try {
            for (const chunk of chunks) {
                if (!child.stdin.write(chunk)) {
                    await once(child.stdin, "drain");
                }
            }
            child.stdin.end();
        } catch (error) {
            inputError = error;
            child.stdin.destroy(error as Error);
        }
        try {
            await exited;
            await finished(output);
        } catch (error) {
            output.destroy();
            throw error;
        }
        if (inputError) {
            throw inputError;
        }
        return;
    }
    const compressor = createSaveCompressor(method);
    await pipeline(
        Readable.from(chunks, { objectMode: false }),
        compressor,
        createWriteStream(file, { highWaterMark: 1024 * 1024 })
    );
}

export async function* createStreamFramedArchive(
    source: AsyncIterable<Uint8Array>,
    method: CompressionMethod,
    targetBytes: number,
    concurrency: number
): AsyncGenerator<Uint8Array> {
    const limit = Math.max(1, Math.floor(concurrency));
    const maxQueued = Math.max(limit + 2, 4);
    const tmp = mkdtempSync(path.join(tmpdir(), "fast-cache-streamframes-"));
    const jobs: FrameJob[] = [];
    const allJobs: Array<Promise<FrameResult>> = [];
    let active = 0;
    let maxActive = 0;
    let frameIndex = 0;
    let closed = false;
    let producerDone = false;
    let producerError: unknown;
    let wakeConsumer: (() => void) | undefined;
    let wakeActive: (() => void) | undefined;
    let wakeQueue: (() => void) | undefined;

    const notifyConsumer = (): void => {
        const wake = wakeConsumer;
        wakeConsumer = undefined;
        wake?.();
    };
    const waitActive = (): Promise<void> => {
        if (active < limit) return Promise.resolve();
        return new Promise<void>(resolve => {
            wakeActive = resolve;
        });
    };
    const releaseActive = (): void => {
        active--;
        const wake = wakeActive;
        wakeActive = undefined;
        wake?.();
    };
    const waitQueue = (): Promise<void> => {
        if (jobs.length < maxQueued) return Promise.resolve();
        return new Promise<void>(resolve => {
            wakeQueue = resolve;
        });
    };
    const releaseQueue = (): void => {
        if (jobs.length < maxQueued) {
            const wake = wakeQueue;
            wakeQueue = undefined;
            wake?.();
        }
    };

    const startFrame = (chunks: Uint8Array[], uncompressedBytes: number): void => {
        const index = frameIndex++;
        const file = path.join(tmp, `${index}.zst`);
        active++;
        if (active > maxActive) maxActive = active;
        const threads =
            process.env["FAST_CACHE_STREAM_FRAME_ZSTD_THREADS"] ?? "1";
        const promise = (async (): Promise<FrameResult> => {
            try {
                await compressFrameToFile(chunks, file, method, threads);
                const bytes = statSync(file).size;
                if (bytes <= 0) {
                    throw new Error(`stream frame ${index} compressed to zero bytes`);
                }
                return { index, file, bytes, uncompressedBytes };
            } finally {
                releaseActive();
            }
        })();
        // Keep the rejection observable for the ordered consumer without an
        // unhandled rejection if the consumer exits early.
        promise.catch(() => undefined);
        allJobs.push(promise);
        jobs.push({ index, promise });
        notifyConsumer();
    };

    const producer = (async (): Promise<void> => {
        try {
            let chunks: Uint8Array[] = [];
            let buffered = 0;
            for await (const chunk of source) {
                if (closed) break;
                if (chunk.byteLength === 0) continue;
                let offset = 0;
                while (offset < chunk.byteLength) {
                    if (closed) break;
                    if (buffered === 0 && active >= limit) {
                        await waitActive();
                    }
                    if (closed) break;
                    const take = Math.min(chunk.byteLength - offset, targetBytes - buffered);
                    chunks.push(chunk.subarray(offset, offset + take));
                    buffered += take;
                    offset += take;
                    if (buffered >= targetBytes) {
                        if (jobs.length >= maxQueued) {
                            await waitQueue();
                        }
                        if (closed) break;
                        const frameChunks = chunks;
                        const frameBytes = buffered;
                        chunks = [];
                        buffered = 0;
                        metrics.addBytes("archive.uncompressed", frameBytes);
                        startFrame(frameChunks, frameBytes);
                    }
                }
            }
            if (!closed && buffered > 0) {
                if (jobs.length >= maxQueued) {
                    await waitQueue();
                }
                if (!closed) {
                    const frameChunks = chunks;
                    const frameBytes = buffered;
                    chunks = [];
                    buffered = 0;
                    metrics.addBytes("archive.uncompressed", frameBytes);
                    startFrame(frameChunks, frameBytes);
                }
            }
        } catch (error) {
            producerError = error;
        } finally {
            producerDone = true;
            notifyConsumer();
        }
    })();

    let frameCount = 0;
    let totalSpoolBytes = 0;
    let totalUncompressedBytes = 0;
    try {
        yield encodeSkippableJson({ t: "FCA", v: 1 });
        while (true) {
            if (jobs.length > 0) {
                const job = jobs.shift()!;
                releaseQueue();
                const result = await job.promise;
                if (process.env["TRACE_STREAM_FRAMES"]) console.error("consumer job", job.index, result.bytes);
                frameCount++;
                totalSpoolBytes += result.bytes;
                totalUncompressedBytes += result.uncompressedBytes;
                yield encodeSkippableJson({ t: "f", k: "chunk", n: result.bytes });
                const stream = createReadStream(result.file);
                for await (const chunk of stream) {
                    yield chunk as Buffer;
                }
                rmSync(result.file, { force: true });
                continue;
            }
            if (producerDone) {
                if (producerError) {
                    throw producerError;
                }
                break;
            }
            await new Promise<void>(resolve => {
                wakeConsumer = resolve;
            });
        }
        yield encodeSkippableJson({ t: "end" });
    } finally {
        closed = true;
        const activeWake = wakeActive;
        wakeActive = undefined;
        activeWake?.();
        const queueWake = wakeQueue;
        wakeQueue = undefined;
        queueWake?.();
        notifyConsumer();
        await producer.catch(() => undefined);
        await Promise.allSettled(allJobs);
        rmSync(tmp, { recursive: true, force: true });
        metrics.setMeta("streamFrames", frameCount);
        metrics.setMeta("streamFrameTargetBytes", targetBytes);
        metrics.setMeta("streamFrameConcurrencyLimit", limit);
        metrics.setMeta("streamFrameConcurrencyMax", maxActive);
        metrics.setMeta("streamFrameSpoolBytes", totalSpoolBytes);
        metrics.setMeta("streamFrameUncompressedBytes", totalUncompressedBytes);
        if (frameCount > 0) {
            metrics.setMeta("framedArchive", true);
        }
    }
}
