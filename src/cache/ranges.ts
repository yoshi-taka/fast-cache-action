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
import { addBytes, markOnce, metricsEnabled, setMeta } from "../metrics";
import { openDownload, streamResponse, type DownloadStream } from "./http";
import { hostedLinuxRunner, hostedMacRunner, hostedWindowsRunner } from "./config";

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
 * Bun only. An explicit FAST_CACHE_DOWNLOAD_CONCURRENCY value wins.
 * GitHub-hosted Linux runners use sixteen requests, because the body wait
 * dominated a real 641 MiB restore there. On GitHub-hosted macOS runners
 * eight ranges halved a 705 MiB download (8.8 s to 4.5 s). On GitHub-hosted
 * Windows runners eight ranges took a 705 MiB restore from 16.4 s to 11.7 s.
 * Elsewhere one GET.
 */
export function downloadConcurrency(
    env: Record<string, string | undefined> = process.env,
    platform: NodeJS.Platform = process.platform,
    bun = typeof Bun !== "undefined"
): number {
    if (!bun) {
        return 1;
    }
    const raw = env["FAST_CACHE_DOWNLOAD_CONCURRENCY"];
    if (raw !== undefined) {
        return parseDownloadConcurrency(raw);
    }
    if (hostedLinuxRunner(env, platform)) {
        return 16;
    }
    if (hostedMacRunner(env, platform)) {
        return 8;
    }
    if (hostedWindowsRunner(env, platform)) {
        return 8;
    }
    return 1;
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

    const telemetryEnabled = metricsEnabled();
    const telemetryOrigin = performance.now();
    const telemetryEvents: any[] | null = telemetryEnabled ? [] : null;
    const telemetry = (index: number, fields: Record<string, unknown>): void => {
        if (!telemetryEvents) return;
        telemetryEvents[index] = { index, ...fields };
    };
    const nowOffset = (): number => Math.round((performance.now() - telemetryOrigin) * 10) / 10;
    markOnce("downloadRequestStart");
    const initial = await fetchRange(url, 0, blockBytes - 1, undefined, controller, idleTimeoutMs);
    markOnce("downloadResponseHeaders");
    if (telemetryEvents) {
        telemetry(0, {
            bytes: 0,
            startMs: 0,
            headersMs: nowOffset(),
            firstChunkMs: null,
            bodyDoneMs: null,
            yieldMs: null,
            consumerWaitMs: null
        });
    }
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
    // The initial range covered 0..initialEnd. For a small archive the default
    // block size leaves fewer ranges than the window allows, so the remaining
    // bytes are split into smaller ranges instead of running one or two.
    const firstBlock = initialEnd + 1;
    const followBlockBytes = (() => {
        const remaining = total - firstBlock;
        if (remaining <= 0 || totalBlocks >= concurrency) {
            return blockBytes;
        }
        const wanted = Math.ceil(remaining / concurrency);
        const step = 64 * 1024;
        return Math.max(step, Math.min(blockBytes, Math.ceil(wanted / step) * step));
    })();
    const followBlocks = firstBlock >= total ? 0 : Math.ceil((total - firstBlock) / followBlockBytes);
    const window = Math.max(
        1,
        Math.min(concurrency, followBlocks || 1, Math.floor(windowBytes / followBlockBytes) || 1)
    );
    const blocks = new Map<number, Promise<Uint8Array>>();
    let next = 1;
    let failure: unknown;
    let closed = false;

    const start = (index: number): void => {
        if (failure !== undefined || closed) {
            return;
        }
        const startOffset =
            index === 1 ? firstBlock : firstBlock + (index - 1) * followBlockBytes;
        const endOffset = Math.min(startOffset + followBlockBytes, total) - 1;
        const expected = endOffset - startOffset + 1;
        if (telemetryEvents) {
            telemetry(index, {
                bytes: expected,
                startMs: nowOffset(),
                headersMs: null,
                bodyDoneMs: null,
                yieldMs: null,
                consumerWaitMs: null,
                consumerWaitStartMs: null
            });
        }
        const promise = (async (): Promise<Uint8Array> => {
            const response = await fetchRange(url, startOffset, endOffset, etag, controller, idleTimeoutMs);
            if (telemetryEvents && telemetryEvents[index]) {
                telemetryEvents[index].headersMs = nowOffset();
            }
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
            // Drain the body now, in parallel with the other blocks, straight
            // into its final buffer. No bytes are counted until delivery.
            const stream = await streamResponse(url, response, controller, { idleTimeoutMs });
            const buffer = new Uint8Array(expected);
            let offset = 0;
            const write = (chunk: Uint8Array): void => {
                if (offset + chunk.byteLength > expected) {
                    throw new Error(`Range ${index} exceeded the expected ${expected} bytes`);
                }
                buffer.set(chunk, offset);
                offset += chunk.byteLength;
            };
            if (stream.first.byteLength > 0) {
                write(stream.first);
            }
            for await (const chunk of stream.rest) {
                write(chunk);
            }
            if (offset !== expected) {
                throw new Error(`Range ${index} ended after ${offset} of ${expected} bytes`);
            }
            if (index === followBlocks) markOnce("downloadNetworkLastByte");
            if (telemetryEvents && telemetryEvents[index]) {
                telemetryEvents[index].bodyDoneMs = nowOffset();
            }
            return buffer;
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
        while (failure === undefined && !closed && next <= followBlocks && blocks.size < limit) {
            start(next++);
        }
    };

    let initialStream: DownloadStream;
    try {
        initialStream = await streamResponse(url, initial, controller, { idleTimeoutMs, onChunk });
        if (telemetryEvents && telemetryEvents[0]) {
            telemetryEvents[0].firstChunkMs = nowOffset();
        }
    } catch (err) {
        controller.abort();
        options.signal?.removeEventListener("abort", onAbort);
        throw failure ?? err;
    }
    const initialBytes = range.end - range.start + 1;
    if (telemetryEvents && telemetryEvents[0]) {
        telemetryEvents[0].bytes = initialBytes;
    }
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
                        if (telemetryEvents && telemetryEvents[0]) {
                            telemetryEvents[0].bodyDoneMs = nowOffset();
                            telemetryEvents[0].yieldMs = nowOffset();
                            telemetryEvents[0].consumerWaitMs = 0;
                        }
                    } catch (err) {
                        throw failure ?? err;
                    }
                    fill(limit);
                    let lastYield = performance.now();
                    for (let index = 1; index <= followBlocks; index++) {
                        const pending = blocks.get(index);
                        if (!pending) {
                            throw failure ?? new Error("Range request was not started");
                        }
                        const waitStart = performance.now();
                        if (telemetryEvents && telemetryEvents[index]) {
                            telemetryEvents[index].consumerWaitStartMs = nowOffset();
                        }
                        let block: Uint8Array;
                        try {
                            block = await pending;
                        } catch (err) {
                            throw failure ?? err;
                        }
                        const blockMs = performance.now() - waitStart;
                        if (telemetryEvents && telemetryEvents[index]) {
                            telemetryEvents[index].consumerWaitMs = Math.round(blockMs * 10) / 10;
                            telemetryEvents[index].yieldMs = nowOffset();
                        }
                        const consumerMs = waitStart - lastYield;
                        if (adaptive) {
                            limit = adaptWindow(limit, window, consumerMs, blockMs);
                        }
                        // Refill as soon as a block is ready, before the consumer
                        // has handled it, so the next body drains in parallel.
                        blocks.delete(index);
                        fill(limit);
                        onChunk(block);
                        lastYield = performance.now();
                        yield block;
                    }
                } finally {
                    setMeta("downloadWindowFinal", limit);
                    if (telemetryEvents) {
                        setMeta("downloadRangeEvents", telemetryEvents);
                        setMeta("downloadRangeCount", telemetryEvents.length);
                    }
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
