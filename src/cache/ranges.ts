/**
 * Bounded parallel ranged downloads for Azure Blob restores.
 *
 * The first ranged request streams immediately. Its Content-Range gives the
 * exact total and its strong ETag is sent as If-Match on every follow-up, so a
 * changing blob fails closed instead of mixing versions. Follow-ups form a
 * fixed window and are handed to the consumer strictly in order.
 */
import { USER_AGENT } from "../constants";
import { HttpError } from "../errors";
import { addBytes, setMeta } from "../metrics";
import { openDownload, streamResponse, type DownloadStream } from "./http";
import { hostedLinuxRunner } from "./config";

const MiB = 1024 * 1024;
/** Requested plus buffered payload is capped at this. */
const MaxWindowBytes = 256 * MiB;
const MaxConcurrency = 32;

export interface RangeOptions {
    concurrency?: number;
    blockBytes?: number;
    idleTimeoutMs?: number;
    signal?: AbortSignal;
}

interface ContentRange {
    start: number;
    end: number;
    total: number;
}

function parseContentRange(value: string | null): ContentRange {
    const match = value ? /^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(value.trim()) : null;
    if (!match) {
        throw new Error("Range response has a missing or malformed Content-Range header");
    }
    const start = Number(match[1]);
    const end = Number(match[2]);
    const total = Number(match[3]);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || !Number.isSafeInteger(total)) {
        throw new Error("Range response has a non-numeric Content-Range header");
    }
    if (end < start || total <= end) {
        throw new Error(`Range response has an invalid Content-Range ${start}-${end}/${total}`);
    }
    return { start, end, total };
}

/**
 * One step of the adaptive window. If the consumer had to wait for a block it
 * is starved and the window grows; if the consumer takes much longer than the
 * download did, more in-flight ranges would only pile up and the window
 * shrinks. Bounded to [2, max].
 */
export function adaptWindow(limit: number, max: number, consumerMs: number, blockMs: number): number {
    if (blockMs > 50) {
        return Math.min(max, limit + 1);
    }
    if (consumerMs > 100 && consumerMs > blockMs * 2) {
        return Math.max(2, limit - 1);
    }
    return limit;
}

/** 8 workers use 2 MiB blocks; 2 and 4 use 4 MiB, keeping at most 16 MiB in flight. */
export function rangeBlockBytes(concurrency: number): number {
    const configured = Number(process.env["FAST_CACHE_RANGE_BLOCK_BYTES"]);
    if (Number.isInteger(configured) && configured >= 64 * 1024 && configured <= 128 * MiB) {
        return configured;
    }
    // A 25-condition sweep on a hosted runner put 8 MiB ahead at high
    // concurrency; small windows still use 4 MiB to keep pipelining.
    return concurrency >= 8 ? 8 * MiB : 4 * MiB;
}

export function parseDownloadConcurrency(raw: string | undefined): number {
    if (raw === undefined) return 1;
    const value = Number(raw);
    return Number.isInteger(value) && value >= 1 && value <= MaxConcurrency ? value : 1;
}

/**
 * Linux Bun only. An explicit FAST_CACHE_DOWNLOAD_CONCURRENCY (2, 4 or 8)
 * wins; otherwise GitHub-hosted runners use four requests, because the body
 * wait dominated a real 641 MiB restore there. Elsewhere one GET.
 */
export function downloadConcurrency(
    env: Record<string, string | undefined> = process.env,
    platform: NodeJS.Platform = process.platform,
    bun = typeof Bun !== "undefined"
): number {
    // Internal experiment switch: exercise the range path on any platform.
    if (env["FAST_CACHE_FORCE_RANGES"] === "1") {
        return parseDownloadConcurrency(env["FAST_CACHE_DOWNLOAD_CONCURRENCY"] ?? "4");
    }
    if (platform !== "linux" || !bun) {
        return 1;
    }
    const raw = env["FAST_CACHE_DOWNLOAD_CONCURRENCY"];
    if (raw !== undefined) {
        return parseDownloadConcurrency(raw);
    }
    return hostedLinuxRunner(env, platform) ? 16 : 1;
}

/** The cache service hands out signed Azure Blob URLs; other hosts stay single. */
export function isAzureBlobUrl(value: string): boolean {
    try {
        const url = new URL(value);
        return url.protocol === "https:" && url.hostname.endsWith(".blob.core.windows.net");
    } catch {
        return false;
    }
}

function fetchRange(
    url: string,
    start: number,
    end: number,
    ifMatch: string | undefined,
    controller: AbortController,
    timeoutMs: number
): Promise<Response> {
    const headers: Record<string, string> = {
        Range: `bytes=${start}-${end}`,
        "Accept-Encoding": "identity",
        "User-Agent": USER_AGENT
    };
    if (ifMatch) {
        headers["If-Match"] = ifMatch;
    }
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return fetch(url, { method: "GET", headers, redirect: "follow", signal: controller.signal })
        .finally(() => clearTimeout(timer));
}

/**
 * Open a ranged download. The initial response is streamed as-is; later
 * blocks are fetched through a window of at most `concurrency` outstanding
 * requests (including the block currently being consumed).
 */
export async function openRanges(url: string, options: RangeOptions = {}): Promise<DownloadStream> {
    const idleTimeoutMs = options.idleTimeoutMs ?? 30_000;
    const concurrency = Math.min(MaxConcurrency, Math.max(1, Math.floor(options.concurrency ?? 1)));
    const blockBytes = Math.max(1, Math.floor(options.blockBytes ?? rangeBlockBytes(concurrency)));
    const windowBytes = (() => {
        const configured = Number(process.env["FAST_CACHE_RANGE_WINDOW_BYTES"]);
        if (Number.isInteger(configured) && configured >= blockBytes && configured <= 1024 * MiB) {
            return configured;
        }
        // One block per request in flight, capped by the hard window limit.
        return Math.min(MaxWindowBytes, Math.max(blockBytes, concurrency * blockBytes));
    })();

    const controller = new AbortController();
    const onAbort = () => controller.abort();
    options.signal?.throwIfAborted();
    options.signal?.addEventListener("abort", onAbort, { once: true });
    let bytes = 0;
    const onChunk = (chunk: Uint8Array): void => {
        bytes += chunk.byteLength;
        addBytes("download", chunk.byteLength);
    };
    const fallback = async (): Promise<DownloadStream> => {
        options.signal?.removeEventListener("abort", onAbort);
        controller.abort();
        return openDownload(url, { idleTimeoutMs, signal: options.signal });
    };

    const initial = await fetchRange(url, 0, blockBytes - 1, undefined, controller, idleTimeoutMs);
    // A server that ignored Range is already the full response.
    if (initial.status === 200) {
        return streamResponse(url, initial, controller, { idleTimeoutMs, onChunk });
    }
    if (initial.status !== 206) {
        return fallback();
    }

    let range: ContentRange;
    try {
        range = parseContentRange(initial.headers.get("content-range"));
    } catch (err) {
        controller.abort();
        options.signal?.removeEventListener("abort", onAbort);
        throw err;
    }
    const total = range.total;
    const initialEnd = Math.min(blockBytes, total) - 1;
    if (range.start !== 0 || range.end !== initialEnd) {
        controller.abort();
        options.signal?.removeEventListener("abort", onAbort);
        throw new Error(
            `Range response ${range.start}-${range.end} does not match 0-${initialEnd}/${total}`
        );
    }
    const initialLength = initial.headers.get("content-length");
    if (initialLength !== null && Number(initialLength) !== range.end - range.start + 1) {
        controller.abort();
        options.signal?.removeEventListener("abort", onAbort);
        throw new Error("Range response Content-Length does not match Content-Range");
    }
    const etag = initial.headers.get("etag");
    // A weak or missing validator cannot make If-Match safe; use plain GET.
    if (!etag || etag.startsWith("W/")) {
        return fallback();
    }

    const totalBlocks = Math.ceil(total / blockBytes);
    const window = Math.max(
        1,
        Math.min(concurrency, totalBlocks, Math.floor(windowBytes / blockBytes) || 1)
    );
    // Fixed segment pool shared by every in-flight range. The consumer owns a
    // segment until it calls the chunk's release callback (the decompressor
    // does that after processing the chunk), so later ranges cannot starve the
    // head of the memory it needs to make progress.
    const segmentBytes = 256 * 1024;
    const poolBytes = (() => {
        const configured = Number(process.env["FAST_CACHE_SEGMENT_POOL_BYTES"]);
        // Default: the whole window fits, so ranges never starve each other.
        // A smaller pool is an experiment and has shown deadlocks.
        return Number.isInteger(configured) && configured >= 4 * segmentBytes && configured <= 1024 * MiB
            ? configured
            : Math.min(1024 * MiB, downloadConcurrency() * rangeBlockBytes(downloadConcurrency()));

    })();
    const segmentCount = Math.max(8, Math.floor(poolBytes / segmentBytes));
    const freeSegments: Uint8Array[] = Array.from({ length: segmentCount }, () => new Uint8Array(segmentBytes));
    const segmentWaiters: Array<() => void> = [];
    // The head range must be able to finish its whole range: otherwise the
    // consumer waits for it, it waits for segments, and later ranges that the
    // consumer cannot reach yet never return theirs (a real deadlock with a
    // pool smaller than the window).
    const reserve = Math.min(
        segmentCount,
        Math.max(4, Math.ceil(blockBytes / segmentBytes) + 1)
    );
    const acquireTimeoutMs = Number(process.env["FAST_CACHE_SEGMENT_TIMEOUT_MS"] ?? 60_000);
    let headIndex = 1;
    let heldSegments = 0;
    let peakHeldSegments = 0;
    let segmentsAcquired = 0;
    let poolWaits = 0;
    let quarantinedBytes = 0;
    const acquireSegment = (index: number): Promise<Uint8Array> => {
        const isHead = index === headIndex;
        if (freeSegments.length > (isHead ? 0 : reserve)) {
            segmentsAcquired++;
            heldSegments++;
            if (heldSegments > peakHeldSegments) peakHeldSegments = heldSegments;
            return Promise.resolve(freeSegments.pop()!);
        }
        if (quarantinedBytes >= segmentCount * segmentBytes) {
            // Every segment is quarantined after cancellations: reusing one
            // could overwrite a buffer the old consumer still holds.
            throw new Error("segment pool exhausted by repeated cancellation");
        }
        poolWaits++;
        return new Promise((resolve, reject) => {
            // The timer also keeps the event loop alive, so a stuck pool fails
            // instead of exiting successfully with nothing written.
            const timer = setTimeout(
                () =>
                    reject(
                        new Error(
                            `segment pool made no progress for ${acquireTimeoutMs} ms ` +
                                `(index=${index} head=${headIndex} free=${freeSegments.length} held=${heldSegments} waiters=${segmentWaiters.length})`
                        )
                    ),
                acquireTimeoutMs
            );
            segmentWaiters.push(() => {
                clearTimeout(timer);
                resolve(acquireSegment(index));
            });
        });
    };
    const releaseSegment = (segment: Uint8Array): void => {
        freeSegments.push(segment);
        heldSegments--;
        // Wake everyone: the head may be queued behind ranges that will only
        // re-wait, and a single wakeup can then stall forever.
        for (const waiter of segmentWaiters.splice(0)) waiter();
    };

    const blocks = new Map<number, Promise<Array<{ segment: Uint8Array; length: number }>>>();
    let next = 1;
    let failure: unknown;
    let closed = false;

    const start = (index: number): void => {
        if (failure !== undefined || closed) {
            return;
        }
        const startOffset = index * blockBytes;
        const endOffset = Math.min(startOffset + blockBytes, total) - 1;
        const expected = endOffset - startOffset + 1;
        const promise = (async (): Promise<Array<{ segment: Uint8Array; length: number }>> => {
            const response = await fetchRange(url, startOffset, endOffset, etag, controller, idleTimeoutMs);
            if (response.status === 412) {
                throw new Error("ETag changed while downloading; range request rejected");
            }
            if (response.status === 200) {
                throw new Error("Server ignored the Range header on a subsequent request");
            }
            if (response.status !== 206) {
                throw new HttpError(`Range request failed with ${response.status}`, response.status);
            }
            const got = parseContentRange(response.headers.get("content-range"));
            if (got.start !== startOffset || got.end !== endOffset) {
                throw new Error(
                    `Range response ${got.start}-${got.end} does not match requested ${startOffset}-${endOffset}`
                );
            }
            if (got.total !== total) {
                throw new Error(`Range response total ${got.total} does not match ${total}`);
            }
            if (response.headers.get("etag") !== etag) {
                throw new Error("ETag changed while downloading");
            }
            const length = response.headers.get("content-length");
            if (length !== null && Number(length) !== expected) {
                throw new Error("Range response Content-Length does not match Content-Range");
            }
            // Drain the body now, in parallel with the other blocks, into
            // pooled segments. No bytes are counted until delivery.
            const stream = await streamResponse(url, response, controller, { idleTimeoutMs });
            const parts: Array<{ segment: Uint8Array; length: number }> = [];
            let current: Uint8Array | undefined;
            let filled = 0;
            let received = 0;
            const write = async (chunk: Uint8Array): Promise<void> => {
                let data = chunk;
                while (data.byteLength > 0) {
                    if (!current) {
                        current = await acquireSegment(index);
                    }
                    const take = Math.min(data.byteLength, segmentBytes - filled);
                    current.set(data.subarray(0, take), filled);
                    data = data.subarray(take);
                    filled += take;
                    received += take;
                    if (filled === segmentBytes) {
                        parts.push({ segment: current, length: filled });
                        current = undefined;
                        filled = 0;
                    }
                }
            };
            try {
                if (stream.first.byteLength > 0) {
                    await write(stream.first);
                }
                for await (const chunk of stream.rest) {
                    await write(chunk);
                }
                if (received !== expected) {
                    throw new Error(`Range ${index} ended after ${received} of ${expected} bytes`);
                }
                if (current && filled > 0) {
                    parts.push({ segment: current, length: filled });
                }
                return parts;
            } catch (err) {
                if (current && filled > 0) releaseSegment(current);
                for (const part of parts) releaseSegment(part.segment);
                throw err;
            }
        })();
        // Handle the rejection here, but keep it for the consumer to observe:
        // the first failure aborts every other request.
        promise.catch(err => {
            if (failure === undefined) {
                failure = err;
            }
            controller.abort();
        });
        blocks.set(index, promise);
    };

    const fill = (limit: number): void => {
        while (failure === undefined && !closed && next < totalBlocks && blocks.size < limit) {
            start(next++);
        }
    };

    let initialStream: DownloadStream;
    try {
        initialStream = await streamResponse(url, initial, controller, { idleTimeoutMs, onChunk });
    } catch (err) {
        controller.abort();
        options.signal?.removeEventListener("abort", onAbort);
        throw failure ?? err;
    }
    const initialBytes = range.end - range.start + 1;
    if (initialStream.first.byteLength > initialBytes) {
        controller.abort();
        options.signal?.removeEventListener("abort", onAbort);
        throw new Error(`Initial range exceeded the expected ${initialBytes} bytes`);
    }
    const adaptive = process.env["FAST_CACHE_ADAPTIVE_DOWNLOAD"] !== "0";
    let limit = window;
    // The initial block occupies one slot until its body is consumed.
    fill(limit - 1);

    const check = async function* (
        chunks: AsyncIterable<Uint8Array>,
        expected: number,
        label: string
    ): AsyncGenerator<Uint8Array> {
        let got = 0;
        for await (const chunk of chunks) {
            got += chunk.byteLength;
            if (got > expected) {
                throw new Error(`${label} exceeded the expected ${expected} bytes`);
            }
            yield chunk;
        }
        if (got !== expected) {
            throw new Error(`${label} ended after ${got} of ${expected} bytes`);
        }
    };

    let outstanding: Array<Uint8Array & { release?: () => void }> = [];
    const outstandingStates: Array<{ done: boolean }> = [];
    let released = 0;
    const rest: AsyncIterable<Uint8Array> = {
        [Symbol.asyncIterator]() {
            return (async function* () {
                try {
                    try {
                        yield* check(
                            initialStream.rest,
                            initialBytes - initialStream.first.byteLength,
                            "Initial range"
                        );
                    } catch (err) {
                        throw failure ?? err;
                    }
                    fill(limit);
                    let lastYield = performance.now();
                    for (let index = 1; index < totalBlocks; index++) {
                        const pending = blocks.get(index);
                        if (!pending) {
                            throw failure ?? new Error("Range request was not started");
                        }
                        const waitStart = performance.now();
                        let parts: Array<{ segment: Uint8Array; length: number }>;
                        try {
                            parts = await pending;
                        } catch (err) {
                            throw failure ?? err;
                        }
                        const blockMs = performance.now() - waitStart;
                        const consumerMs = waitStart - lastYield;
                        if (adaptive) {
                            limit = adaptWindow(limit, window, consumerMs, blockMs);
                        }
                        // Refill as soon as a block is ready, before the consumer
                        // has handled it, so the next body drains in parallel.
                        blocks.delete(index);
                        headIndex = index + 1;
                        // The next head may already be waiting behind ranges
                        // that can only re-wait; re-check every waiter.
                        for (const waiter of segmentWaiters.splice(0)) waiter();
                        fill(limit);
                        outstanding = parts.map(part => {
                            const view = part.segment.subarray(0, part.length) as Uint8Array & { release?: () => void };
                            const state = { done: false };
                            outstandingStates.push(state);
                            view.release = () => {
                                if (state.done) return;
                                state.done = true;
                                releaseSegment(part.segment);
                            };
                            return view;
                        });
                        released = 0;
                        for (const view of outstanding) {
                            onChunk(view);
                            lastYield = performance.now();
                            yield view;
                            view.release?.();
                            released++;
                        }
                        outstanding = [];
                    }
                } finally {
                    setMeta("downloadWindowFinal", limit);
                    setMeta("segmentPoolPeakBytes", peakHeldSegments * segmentBytes);
                    setMeta("segmentPoolBytes", poolBytes);
                    setMeta("segmentPoolSegments", segmentCount);
                    setMeta("segmentAcquired", segmentsAcquired);
                    setMeta("segmentPoolWaits", poolWaits);
                    setMeta("quarantinedBytes", quarantinedBytes);
                    // After an error the old consumer may still hold these
                    // buffers, so they are quarantined: the shared flag makes a
                    // late callback a no-op and the segments are never returned
                    // to the pool. This leaks pool memory only for the failing
                    // process, which is preferable to overwriting a live view.
                    for (let i = released; i < outstanding.length; i++) {
                        outstandingStates[i].done = true;
                        quarantinedBytes += segmentBytes;
                    }
                    outstanding = [];
                    outstandingStates.length = 0;
                    closed = true;
                    options.signal?.removeEventListener("abort", onAbort);
                    if (blocks.size) {
                        controller.abort();
                        await Promise.allSettled(blocks.values());
                        blocks.clear();
                    }
                }
            })();
        }
    };

    return {
        status: 206,
        contentLength: total,
        first: initialStream.first,
        rest,
        bytesRead: () => bytes,
        url,
        concurrency: window
    };
}
