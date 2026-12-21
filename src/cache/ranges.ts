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
function rangeNumberEnv(name: string, fallback: number): number {
    const raw = process.env[name];
    if (raw === undefined || raw === "") return fallback;
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? value : fallback;
}

function linkedAbortController(parent: AbortController): AbortController {
    const child = new AbortController();
    if (parent.signal.aborted) {
        child.abort();
    } else {
        parent.signal.addEventListener("abort", () => child.abort(), { once: true });
    }
    return child;
}

interface ScheduledEntry {
    index: number;
    start: number;
    end: number;
    size: number;
    buffer: Uint8Array;
    received: number;
    settled: boolean;
    hedgeAttempts: number;
    splitStarted: boolean;
    controllers: Set<AbortController>;
    promise: Promise<Uint8Array>;
    resolve: (value: Uint8Array) => void;
    reject: (error: unknown) => void;
}

/**
 * Experimental scheduled ranged download (variants B/C/D/E/F). The default
 * openRanges path is unchanged unless FAST_CACHE_RANGE_VARIANT is set:
 *   B - small initial range (default 512 KiB; FAST_CACHE_RANGE_INITIAL_BYTES)
 *   C - small prefix ranges (FAST_CACHE_RANGE_PREFIX_RANGES/PREFIX_BYTES)
 *   D - consumer-priority lookahead (FAST_CACHE_RANGE_PRIORITY_AHEAD)
 *   E - split the unreceived remainder of a blocked range
 *   F - one bounded hedged GET for the unreceived remainder of a blocked range
 */
async function openRangesScheduled(
    url: string,
    options: RangeOptions = {}
): Promise<DownloadStream> {
    const variant = (process.env["FAST_CACHE_RANGE_VARIANT"] ?? "").trim().toUpperCase();
    const has = (flag: string): boolean => variant.includes(flag);
    const idleTimeoutMs = options.idleTimeoutMs ?? 30_000;
    const concurrency = Math.min(MaxConcurrency, Math.max(1, Math.floor(options.concurrency ?? 1)));
    const blockBytes = Math.max(1, Math.floor(options.blockBytes ?? rangeBlockBytes(concurrency)));
    const configuredInitial = Math.floor(
        rangeNumberEnv("FAST_CACHE_RANGE_INITIAL_BYTES", 512 * 1024)
    );
    const initialTarget = has("B")
        ? Math.max(1, Math.min(blockBytes, configuredInitial))
        : blockBytes;
    const prefixCount = has("C")
        ? Math.floor(rangeNumberEnv("FAST_CACHE_RANGE_PREFIX_RANGES", 2))
        : 0;
    const prefixBytes = has("C")
        ? Math.max(
              1,
              Math.min(
                  blockBytes,
                  Math.floor(rangeNumberEnv("FAST_CACHE_RANGE_PREFIX_BYTES", 1024 * 1024))
              )
          )
        : blockBytes;
    const enablePriority = has("D");
    const priorityAhead = Math.max(
        1,
        Math.floor(rangeNumberEnv("FAST_CACHE_RANGE_PRIORITY_AHEAD", 4))
    );
    const enableSplit = has("E");
    const enableHedge = has("F");
    const slowMs = Math.max(20, Math.floor(rangeNumberEnv("FAST_CACHE_RANGE_SLOW_MS", 400)));
    const maxHedges = enableHedge
        ? Math.floor(rangeNumberEnv("FAST_CACHE_RANGE_MAX_HEDGES", 4))
        : 0;
    const maxConcurrentHedges = enableHedge
        ? Math.max(1, Math.floor(rangeNumberEnv("FAST_CACHE_RANGE_MAX_CONCURRENT_HEDGES", 2)))
        : 0;
    const splitParts = Math.max(
        2,
        Math.floor(rangeNumberEnv("FAST_CACHE_RANGE_SPLIT_PARTS", 2))
    );
    const requestedReserve = Math.floor(
        rangeNumberEnv("FAST_CACHE_RANGE_RESERVE_CONNECTIONS", 2)
    );
    const reserve =
        (enableSplit || enableHedge) && concurrency > 1
            ? Math.min(concurrency - 1, Math.max(1, requestedReserve))
            : 0;
    const helperCapacity = reserve;
    const regularLimit = Math.max(1, concurrency - reserve);

    const parentController = new AbortController();
    const onParentAbort = (): void => parentController.abort();
    options.signal?.throwIfAborted();
    options.signal?.addEventListener("abort", onParentAbort, { once: true });

    const counters = {
        wireBytes: 0,
        logicalBytes: 0,
        requests: 0,
        hedges: 0,
        splits: 0,
        splitParts: 0,
        hedgeReservedBytes: 0,
        duplicateBytes: 0
    };
    const deliverChunk = (chunk: Uint8Array): void => {
        counters.logicalBytes += chunk.byteLength;
        addBytes("download", chunk.byteLength);
    };

    const telemetryEvents: any[] | null = metricsEnabled() ? [] : null;
    const telemetryOrigin = performance.now();
    const nowOffset = (): number =>
        Math.round((performance.now() - telemetryOrigin) * 10) / 10;
    const telemetry = (index: number, fields: Record<string, unknown>): void => {
        if (!telemetryEvents) return;
        telemetryEvents[index] = { index, ...fields };
    };
    const telemetryField = (index: number, key: string, value: unknown): void => {
        if (telemetryEvents && telemetryEvents[index]) {
            telemetryEvents[index][key] = value;
        }
    };

    const abortEarly = (): void => {
        options.signal?.removeEventListener("abort", onParentAbort);
        parentController.abort();
    };
    const fallback = async (): Promise<DownloadStream> => {
        abortEarly();
        return openDownload(url, { idleTimeoutMs, signal: options.signal });
    };

    markOnce("downloadRequestStart");
    const initialController = linkedAbortController(parentController);
    counters.requests++;
    const initial = await fetchRange(
        url,
        0,
        initialTarget - 1,
        undefined,
        initialController,
        idleTimeoutMs
    );
    markOnce("downloadResponseHeaders");
    telemetry(0, {
        bytes: 0,
        startMs: 0,
        headersMs: nowOffset(),
        firstChunkMs: null,
        bodyDoneMs: null,
        yieldMs: null,
        consumerWaitMs: null
    });
    const initialOnChunk = (chunk: Uint8Array): void => {
        counters.wireBytes += chunk.byteLength;
        deliverChunk(chunk);
    };
    if (initial.status === 200) {
        options.signal?.removeEventListener("abort", onParentAbort);
        return streamResponse(url, initial, initialController, {
            idleTimeoutMs,
            onChunk: initialOnChunk
        });
    }
    if (initial.status !== 206) {
        initialController.abort();
        return fallback();
    }

    let range: ContentRange;
    try {
        range = parseContentRange(initial.headers.get("content-range"));
    } catch (error) {
        initialController.abort();
        abortEarly();
        throw error;
    }
    const total = range.total;
    const initialEnd = Math.min(initialTarget, total) - 1;
    if (range.start !== 0 || range.end !== initialEnd) {
        initialController.abort();
        abortEarly();
        throw new Error(
            `Range response ${range.start}-${range.end} does not match 0-${initialEnd}/${total}`
        );
    }
    const initialLength = initial.headers.get("content-length");
    if (initialLength !== null && Number(initialLength) !== range.end - range.start + 1) {
        initialController.abort();
        abortEarly();
        throw new Error("Range response Content-Length does not match Content-Range");
    }
    const etag = initial.headers.get("etag");
    if (!etag || etag.startsWith("W/")) {
        initialController.abort();
        return fallback();
    }
    const initialBytes = range.end - range.start + 1;
    telemetryField(0, "bytes", initialBytes);

    let initialStream: DownloadStream;
    try {
        initialStream = await streamResponse(url, initial, initialController, {
            idleTimeoutMs,
            onChunk: initialOnChunk
        });
        telemetryField(0, "firstChunkMs", nowOffset());
    } catch (error) {
        initialController.abort();
        abortEarly();
        throw error;
    }
    if (initialStream.first.byteLength > initialBytes) {
        initialController.abort();
        abortEarly();
        throw new Error("Initial range exceeded the expected bytes");
    }

    const plan: Array<{ start: number; end: number; size: number }> = [];
    let planOffset = initialEnd + 1;
    let followOrdinal = 0;
    while (planOffset < total) {
        const targetSize = followOrdinal < prefixCount ? prefixBytes : blockBytes;
        const end = Math.min(planOffset + targetSize, total) - 1;
        plan.push({ start: planOffset, end, size: end - planOffset + 1 });
        planOffset = end + 1;
        followOrdinal++;
    }

    const dupPctRaw = Number(process.env["FAST_CACHE_RANGE_MAX_DUPLICATE_PCT"] ?? "5");
    const dupPct = Number.isFinite(dupPctRaw) ? Math.max(0, Math.min(100, dupPctRaw)) : 5;
    const dupAbsCap = Math.floor(
        rangeNumberEnv("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES", 16 * 1024 * 1024)
    );
    const maxDuplicateBytes = Math.min(
        Math.floor((total * dupPct) / 100),
        dupAbsCap
    );

    const entries: Array<ScheduledEntry | undefined> = [];
    const activeIndices = new Set<number>();
    let nextIndex = 0;
    let consumerIndex = -1;
    let completedEntries = 0;
    let failure: unknown;
    let closed = false;

    // Helper slots are reserved out of the normal prefetch window so a
    // split/hedge never exceeds the configured request concurrency.
    let helperActive = 0;
    let activeHedges = 0;
    let activeHedgeReserved = 0;
    const helperWaiters: Array<(granted: boolean) => void> = [];
    const acquireHelper = (): Promise<boolean> =>
        new Promise(resolve => {
            if (parentController.signal.aborted || closed) {
                resolve(false);
                return;
            }
            if (helperActive < helperCapacity) {
                helperActive++;
                resolve(true);
                return;
            }
            helperWaiters.push(resolve);
        });
    const releaseHelper = (): void => {
        helperActive = Math.max(0, helperActive - 1);
        while (helperActive < helperCapacity && helperWaiters.length > 0) {
            const next = helperWaiters.shift()!;
            helperActive++;
            next(true);
        }
    };
    const cancelHelperWaiters = (): void => {
        while (helperWaiters.length > 0) {
            helperWaiters.shift()!(false);
        }
    };

    const validateResponse = (response: Response, startOffset: number, endOffset: number): void => {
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
        if (got.start !== startOffset || got.end !== endOffset || got.total !== total) {
            throw new Error(
                `Range response ${got.start}-${got.end}/${got.total} does not match requested ${startOffset}-${endOffset}/${total}`
            );
        }
        if (response.headers.get("etag") !== etag) {
            throw new Error("ETag changed while downloading");
        }
        const length = response.headers.get("content-length");
        const expected = endOffset - startOffset + 1;
        if (length !== null && Number(length) !== expected) {
            throw new Error("Range response Content-Length does not match Content-Range");
        }
    };

    const markHeaders = (entry: ScheduledEntry): void => {
        const event = telemetryEvents?.[entry.index + 1];
        if (event && event.headersMs === null) event.headersMs = nowOffset();
    };
    const markFirstChunk = (entry: ScheduledEntry): void => {
        const event = telemetryEvents?.[entry.index + 1];
        if (event && event.firstChunkMs === null) event.firstChunkMs = nowOffset();
    };

    const finishEntry = (entry: ScheduledEntry): void => {
        if (entry.settled) return;
        entry.settled = true;
        telemetryField(entry.index + 1, "bodyDoneMs", nowOffset());
        for (const controller of entry.controllers) controller.abort();
        entry.controllers.clear();
        completedEntries++;
        if (completedEntries === plan.length) markOnce("downloadNetworkLastByte");
        entry.resolve(entry.buffer);
    };

    const failEntry = (entry: ScheduledEntry, error: unknown): void => {
        if (failure === undefined) failure = error;
        for (const candidate of entries) {
            if (!candidate || candidate.settled) continue;
            candidate.settled = true;
            for (const controller of candidate.controllers) controller.abort();
            candidate.controllers.clear();
            candidate.reject(failure);
        }
        parentController.abort();
    };

    const runPrimary = async (entry: ScheduledEntry): Promise<void> => {
        const controller = linkedAbortController(parentController);
        entry.controllers.add(controller);
        counters.requests++;
        try {
            const response = await fetchRange(
                url,
                entry.start,
                entry.end,
                etag,
                controller,
                idleTimeoutMs
            );
            if (entry.settled || controller.signal.aborted) return;
            markHeaders(entry);
            validateResponse(response, entry.start, entry.end);
            const stream = await streamResponse(url, response, controller, { idleTimeoutMs });
            let local = 0;
            const write = (chunk: Uint8Array): void => {
                if (entry.settled || controller.signal.aborted) return;
                if (local + chunk.byteLength > entry.size) {
                    throw new Error(`Range ${entry.index} exceeded the expected ${entry.size} bytes`);
                }
                entry.buffer.set(chunk, local);
                local += chunk.byteLength;
                entry.received = local;
                counters.wireBytes += chunk.byteLength;
                markFirstChunk(entry);
            };
            if (stream.first.byteLength > 0) write(stream.first);
            for await (const chunk of stream.rest) {
                if (entry.settled || controller.signal.aborted) break;
                write(chunk);
            }
            if (entry.settled || controller.signal.aborted) return;
            if (local !== entry.size) {
                throw new Error(
                    `Range ${entry.index} ended after ${local} of ${entry.size} bytes`
                );
            }
            finishEntry(entry);
        } catch (error) {
            if (controller.signal.aborted || entry.settled) return;
            failEntry(entry, error);
        } finally {
            entry.controllers.delete(controller);
            if (!controller.signal.aborted) controller.abort();
        }
    };

    const runSplitPart = async (
        entry: ScheduledEntry,
        startOffset: number,
        endOffset: number,
        destOffset: number
    ): Promise<boolean> => {
        const granted = await acquireHelper();
        if (!granted) return false;
        const controller = linkedAbortController(parentController);
        entry.controllers.add(controller);
        counters.requests++;
        let completed = false;
        try {
            const response = await fetchRange(
                url,
                startOffset,
                endOffset,
                etag,
                controller,
                idleTimeoutMs
            );
            if (entry.settled || controller.signal.aborted) return false;
            markHeaders(entry);
            validateResponse(response, startOffset, endOffset);
            const stream = await streamResponse(url, response, controller, { idleTimeoutMs });
            const expected = endOffset - startOffset + 1;
            let local = 0;
            const write = (chunk: Uint8Array): void => {
                if (entry.settled || controller.signal.aborted) return;
                if (local + chunk.byteLength > expected) {
                    throw new Error(
                        `Range ${entry.index} split part exceeded the expected ${expected} bytes`
                    );
                }
                entry.buffer.set(chunk, destOffset + local);
                local += chunk.byteLength;
                counters.wireBytes += chunk.byteLength;
                markFirstChunk(entry);
            };
            if (stream.first.byteLength > 0) write(stream.first);
            for await (const chunk of stream.rest) {
                if (entry.settled || controller.signal.aborted) break;
                write(chunk);
            }
            if (entry.settled || controller.signal.aborted) return false;
            if (local !== expected) {
                throw new Error(
                    `Range ${entry.index} split part ended after ${local} of ${expected} bytes`
                );
            }
            completed = true;
            return true;
        } catch (error) {
            if (controller.signal.aborted || entry.settled) return false;
            failEntry(entry, error);
            return false;
        } finally {
            entry.controllers.delete(controller);
            if (!controller.signal.aborted) controller.abort();
            releaseHelper();
        }
    };

    const triggerSplit = (entry: ScheduledEntry): boolean => {
        if (!enableSplit || entry.splitStarted || entry.settled) return false;
        entry.splitStarted = true;
        entry.hedgeAttempts = maxHedges;
        counters.splits++;
        const snapshot = entry.received;
        for (const controller of [...entry.controllers]) controller.abort();
        entry.controllers.clear();
        const remaining = entry.size - snapshot;
        if (remaining <= 0) {
            finishEntry(entry);
            return true;
        }
        const partCount = Math.min(splitParts, remaining);
        const partSize = Math.ceil(remaining / partCount);
        const jobs: Array<Promise<boolean>> = [];
        for (let partOffset = snapshot; partOffset < entry.size; partOffset += partSize) {
            const partEnd = Math.min(entry.size, partOffset + partSize) - 1;
            counters.splitParts++;
            jobs.push(
                runSplitPart(
                    entry,
                    entry.start + partOffset,
                    entry.start + partEnd,
                    partOffset
                )
            );
        }
        void Promise.all(jobs)
            .then(results => {
                if (entry.settled) return;
                if (results.every(Boolean)) {
                    entry.received = entry.size;
                    finishEntry(entry);
                }
            })
            .catch(error => {
                if (!entry.settled) failEntry(entry, error);
            });
        return true;
    };

    const triggerHedge = (entry: ScheduledEntry): boolean => {
        if (!enableHedge || entry.splitStarted || entry.settled) return false;
        if (entry.hedgeAttempts > 0 || counters.hedges >= maxHedges) return false;
        if (activeHedges >= maxConcurrentHedges) return false;
        if (helperActive >= helperCapacity) return false;
        const snapshot = entry.received;
        const remaining = entry.size - snapshot;
        if (remaining <= 0) return false;
        if (
            counters.duplicateBytes + activeHedgeReserved + remaining >
            maxDuplicateBytes
        ) {
            return false;
        }
        entry.hedgeAttempts++;
        counters.hedges++;
        counters.hedgeReservedBytes += remaining;
        activeHedgeReserved += remaining;
        activeHedges++;
        helperActive++;
        const startOffset = entry.start + snapshot;
        const endOffset = entry.end;
        const controller = linkedAbortController(parentController);
        entry.controllers.add(controller);
        counters.requests++;
        const hedgeBuffer = new Uint8Array(remaining);
        let hedgeReceived = 0;
        let accounted = false;
        let won = false;
        const concludeHedge = (duplicate: number): void => {
            if (accounted) return;
            accounted = true;
            activeHedgeReserved = Math.max(0, activeHedgeReserved - remaining);
            activeHedges = Math.max(0, activeHedges - 1);
            counters.duplicateBytes += Math.max(0, duplicate);
        };
        void (async () => {
            try {
                const response = await fetchRange(
                    url,
                    startOffset,
                    endOffset,
                    etag,
                    controller,
                    idleTimeoutMs
                );
                if (entry.settled || controller.signal.aborted) return;
                validateResponse(response, startOffset, endOffset);
                const stream = await streamResponse(url, response, controller, {
                    idleTimeoutMs
                });
                let local = 0;
                const write = (chunk: Uint8Array): void => {
                    if (entry.settled || controller.signal.aborted) return;
                    if (local + chunk.byteLength > remaining) {
                        throw new Error(
                            `Range ${entry.index} hedge exceeded the expected ${remaining} bytes`
                        );
                    }
                    hedgeBuffer.set(chunk, local);
                    local += chunk.byteLength;
                    hedgeReceived += chunk.byteLength;
                    counters.wireBytes += chunk.byteLength;
                };
                if (stream.first.byteLength > 0) write(stream.first);
                for await (const chunk of stream.rest) {
                    if (entry.settled || controller.signal.aborted) break;
                    write(chunk);
                }
                if (entry.settled || controller.signal.aborted) return;
                if (local !== remaining) {
                    throw new Error(
                        `Range ${entry.index} hedge ended after ${local} of ${remaining} bytes`
                    );
                }
                for (const other of [...entry.controllers]) {
                    if (other !== controller) other.abort();
                }
                const current = entry.received;
                const overlap = current - snapshot;
                if (overlap < remaining) {
                    entry.buffer.set(hedgeBuffer.subarray(overlap), current);
                }
                entry.received = entry.size;
                won = true;
                concludeHedge(Math.max(0, current - snapshot));
                finishEntry(entry);
            } catch {
                // A hedged request is optional; the primary attempt continues.
            } finally {
                if (!won) concludeHedge(hedgeReceived);
                entry.controllers.delete(controller);
                if (!controller.signal.aborted) controller.abort();
                releaseHelper();
            }
        })();
        return true;
    };

    const startEntry = (index: number): ScheduledEntry => {
        const existing = entries[index];
        if (existing) return existing;
        const spec = plan[index];
        let resolve!: (value: Uint8Array) => void;
        let reject!: (error: unknown) => void;
        const promise = new Promise<Uint8Array>((res, rej) => {
            resolve = res;
            reject = rej;
        });
        promise.catch(() => undefined);
        const entry: ScheduledEntry = {
            index,
            start: spec.start,
            end: spec.end,
            size: spec.size,
            buffer: new Uint8Array(spec.size),
            received: 0,
            settled: false,
            hedgeAttempts: 0,
            splitStarted: false,
            controllers: new Set(),
            promise,
            resolve,
            reject
        };
        entries[index] = entry;
        activeIndices.add(index);
        telemetry(index + 1, {
            bytes: spec.size,
            startMs: nowOffset(),
            headersMs: null,
            firstChunkMs: null,
            bodyDoneMs: null,
            yieldMs: null,
            consumerWaitMs: null,
            consumerWaitStartMs: null
        });
        void runPrimary(entry);
        return entry;
    };

    const fill = (limit: number): void => {
        while (
            failure === undefined &&
            nextIndex < plan.length &&
            activeIndices.size < limit &&
            (!enablePriority || nextIndex <= consumerIndex + priorityAhead)
        ) {
            startEntry(nextIndex++);
        }
    };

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

    const waitWithTimeout = (
        promise: Promise<Uint8Array>,
        ms: number
    ): Promise<Uint8Array | null> =>
        new Promise((resolve, reject) => {
            let settled = false;
            const timer = setTimeout(() => {
                if (settled) return;
                settled = true;
                resolve(null);
            }, ms);
            (timer as { unref?: () => void }).unref?.();
            promise.then(
                value => {
                    if (settled) return;
                    settled = true;
                    clearTimeout(timer);
                    resolve(value);
                },
                error => {
                    if (settled) return;
                    settled = true;
                    clearTimeout(timer);
                    reject(error);
                }
            );
        });

    fill(Math.max(1, regularLimit - 1));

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
                        telemetryField(0, "bodyDoneMs", nowOffset());
                        telemetryField(0, "yieldMs", nowOffset());
                        telemetryField(0, "consumerWaitMs", 0);
                        if (plan.length === 0) markOnce("downloadNetworkLastByte");
                    } catch (error) {
                        throw failure ?? error;
                    }
                    fill(regularLimit);
                    for (let index = 0; index < plan.length; index++) {
                        if (failure !== undefined) throw failure;
                        consumerIndex = index;
                        fill(regularLimit);
                        const entry = startEntry(index);
                        const waitStarted = performance.now();
                        telemetryField(index + 1, "consumerWaitStartMs", nowOffset());
                        let block: Uint8Array | null = null;
                        for (;;) {
                            block = await waitWithTimeout(entry.promise, slowMs).catch(error => {
                                throw failure ?? error;
                            });
                            if (block !== null) break;
                            let acted = false;
                            if (enableSplit && !entry.splitStarted && !entry.settled) {
                                acted = triggerSplit(entry);
                            } else if (
                                enableHedge &&
                                !entry.splitStarted &&
                                entry.hedgeAttempts === 0 &&
                                !entry.settled
                            ) {
                                acted = triggerHedge(entry);
                            }
                            if (!acted) {
                                block = await entry.promise.catch(error => {
                                    throw failure ?? error;
                                });
                                break;
                            }
                        }
                        telemetryField(
                            index + 1,
                            "consumerWaitMs",
                            Math.round((performance.now() - waitStarted) * 10) / 10
                        );
                        telemetryField(index + 1, "yieldMs", nowOffset());
                        activeIndices.delete(index);
                        // Drop the consumed block so its buffer can be reclaimed
                        // while later ranges are still downloading.
                        entries[index] = undefined;
                        fill(regularLimit);
                        deliverChunk(block);
                        yield block;
                    }
                } finally {
                    closed = true;
                    options.signal?.removeEventListener("abort", onParentAbort);
                    for (const entry of entries) {
                        if (!entry) continue;
                        for (const controller of entry.controllers) controller.abort();
                        entry.controllers.clear();
                    }
                    cancelHelperWaiters();
                    parentController.abort();
                    if (!initialController.signal.aborted) initialController.abort();
                    setMeta("rangeVariant", variant);
                    setMeta("rangeLogicalBytes", counters.logicalBytes);
                    setMeta("rangeWireBytes", counters.wireBytes);
                    setMeta("rangeDuplicateBytes", Math.max(0, counters.wireBytes - counters.logicalBytes));
                    setMeta("rangeHedgeDuplicateBytes", counters.duplicateBytes);
                    setMeta("rangeHedgeReservedBytes", counters.hedgeReservedBytes);
                    setMeta("rangeMaxDuplicateBytes", maxDuplicateBytes);
                    setMeta("rangeRequestCount", counters.requests);
                    setMeta("rangeHedgeCount", counters.hedges);
                    setMeta("rangeSplitCount", counters.splits);
                    setMeta("rangeSplitParts", counters.splitParts);
                    if (telemetryEvents) {
                        setMeta("downloadRangeEvents", telemetryEvents);
                        setMeta("downloadRangeCount", telemetryEvents.length);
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
        bytesRead: () => counters.logicalBytes,
        url,
        concurrency: regularLimit
    };
}

export interface AdaptiveHedgeInput {
    isBlocking: boolean;
    remainingBytes: number;
    minRemainingBytes: number;
    targetBytesPerMs: number;
    normalBytesPerMs: number;
    headerCostMs: number;
    margin: number;
    activePumps: number;
    concurrency: number;
    activeHedges: number;
    maxConcurrentHedges: number;
    totalHedges: number;
    maxHedges: number;
    duplicateSoFarBytes: number;
    activeHedgeReservedBytes: number;
    maxDuplicateBytes: number;
}

/**
 * Decide whether a hedged GET is worthwhile for the range currently blocking
 * decompression. The decision uses observed transfer speed and measured
 * request header latency rather than a fixed wait threshold:
 *   primary finish time = remaining / targetRate
 *   hedge finish time   = headerCost + remaining / normalRate
 * Hedge only when the primary is clearly slower and there is an idle request
 * slot, enough remaining bytes, and duplicate-budget room.
 */
export function adaptiveHedgeDecision(input: AdaptiveHedgeInput): boolean {
    if (!input.isBlocking) return false;
    if (input.remainingBytes <= 0 || input.remainingBytes < input.minRemainingBytes) return false;
    if (input.activePumps >= input.concurrency) return false;
    if (input.activeHedges >= input.maxConcurrentHedges) return false;
    if (input.totalHedges >= input.maxHedges) return false;
    if (
        input.duplicateSoFarBytes + input.activeHedgeReservedBytes + input.remainingBytes >
        input.maxDuplicateBytes
    ) {
        return false;
    }
    if (!(input.normalBytesPerMs > 0)) return false;
    const primaryRemainingMs =
        input.targetBytesPerMs > 0
            ? input.remainingBytes / input.targetBytesPerMs
            : Number.POSITIVE_INFINITY;
    const hedgeEstimateMs = Math.max(0, input.headerCostMs) + input.remainingBytes / input.normalBytesPerMs;
    return primaryRemainingMs > hedgeEstimateMs * input.margin;
}

interface HeadRangeEntry {
    index: number;
    start: number;
    end: number;
    size: number;
    chunks: Uint8Array[];
    chunkHead: number;
    received: number;
    delivered: number;
    done: boolean;
    error: unknown;
    cancelled: boolean;
    hedgeWon: boolean;
    controllers: Set<AbortController>;
    waiters: Array<() => void>;
    startedAt: number;
    headersAt: number | null;
    firstByteAt: number | null;
    lastProgressAt: number | null;
    completedAt: number | null;
    progress: Array<{ t: number; bytes: number }>;
    retries: number;
    hedgeAttempts: number;
    pending: Uint8Array | null;
    pendingUsed: number;
}

function medianOf(values: number[]): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    return sorted.length % 2
        ? sorted[(sorted.length - 1) / 2]
        : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
}

function rangeBodyRetryable(error: unknown): boolean {
    if (error instanceof HttpError && typeof error.statusCode === "number") {
        return error.statusCode === 408 || error.statusCode === 429 || error.statusCode >= 500;
    }
    const message = error instanceof Error ? error.message : String(error);
    if (/ETag|Content-Range|Content-Length|Range response|Server ignored|exceeded|does not match|changed while downloading/.test(message)) {
        return false;
    }
    return true;
}

function abortReasonOf(signal: AbortSignal): Error {
    const reason = (signal as { reason?: unknown }).reason;
    return reason instanceof Error ? reason : new Error("Download aborted");
}

function sleepAbortable(ms: number, signal: AbortSignal): Promise<void> {
    if (ms <= 0 || signal.aborted) return Promise.resolve();
    return new Promise(resolve => {
        let settled = false;
        const finish = () => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            signal.removeEventListener("abort", finish);
            resolve();
        };
        const timer = setTimeout(finish, ms);
        (timer as { unref?: () => void }).unref?.();
        signal.addEventListener("abort", finish, { once: true });
    });
}

/**
 * Sequential head-range consumption (H) and adaptive hedge (HF). Every range
 * request produces owned chunks as they arrive; the consumer receives the
 * currently needed range chunk-by-chunk instead of waiting for its entire
 * block. Non-head ranges still prefetch in parallel into their own chunk
 * lists. Chunks are never reused or overwritten after hand-off.
 */
async function openRangesHeadStream(
    url: string,
    options: RangeOptions,
    adaptiveHedge: boolean
): Promise<DownloadStream> {
    const idleTimeoutMs = options.idleTimeoutMs ?? 30_000;
    const concurrency = Math.min(MaxConcurrency, Math.max(1, Math.floor(options.concurrency ?? 1)));
    const blockBytes = Math.max(1, Math.floor(options.blockBytes ?? rangeBlockBytes(concurrency)));
    const windowBytes = (() => {
        const configured = Number(process.env["FAST_CACHE_RANGE_WINDOW_BYTES"]);
        if (Number.isInteger(configured) && configured >= blockBytes && configured <= 1024 * MiB) {
            return configured;
        }
        return Math.min(MaxWindowBytes, Math.max(blockBytes, concurrency * blockBytes));
    })();

    const maxRetries = Math.floor(rangeNumberEnv("FAST_CACHE_RANGE_MAX_RETRIES", 1));
    const streamChunkBytes = Math.max(
        1,
        Math.floor(rangeNumberEnv("FAST_CACHE_RANGE_STREAM_CHUNK_BYTES", 256 * 1024))
    );
    const retryDelayMs = Math.floor(rangeNumberEnv("FAST_CACHE_RANGE_RETRY_DELAY_MS", 50));
    const hedgeMargin = rangeNumberEnv("FAST_CACHE_ADAPTIVE_HEDGE_MARGIN", 1.5);
    const hedgeMinRemaining = Math.floor(
        rangeNumberEnv("FAST_CACHE_ADAPTIVE_HEDGE_MIN_REMAINING_BYTES", 1024 * 1024)
    );
    const hedgeRateWindowMs = Math.max(
        10,
        rangeNumberEnv("FAST_CACHE_ADAPTIVE_HEDGE_RATE_WINDOW_MS", 500)
    );
    const hedgePollMs = Math.max(5, rangeNumberEnv("FAST_CACHE_ADAPTIVE_HEDGE_POLL_MS", 50));
    const maxHedges = adaptiveHedge
        ? Math.floor(rangeNumberEnv("FAST_CACHE_ADAPTIVE_HEDGE_MAX_HEDGES", 4))
        : 0;
    const maxConcurrentHedges = adaptiveHedge
        ? Math.max(
              1,
              Math.floor(rangeNumberEnv("FAST_CACHE_ADAPTIVE_HEDGE_MAX_CONCURRENT", 1))
          )
        : 0;
    const dupPctRaw = Number(process.env["FAST_CACHE_RANGE_MAX_DUPLICATE_PCT"] ?? "5");
    const dupPct = Number.isFinite(dupPctRaw) ? Math.max(0, Math.min(100, dupPctRaw)) : 5;
    const dupAbsCap = Math.floor(
        rangeNumberEnv("FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES", 16 * 1024 * 1024)
    );

    const entries = new Map<number, HeadRangeEntry>();
    const tasks = new Set<Promise<void>>();
    const wake = (entry: HeadRangeEntry): void => {
        if (entry.waiters.length === 0) return;
        const waiters = entry.waiters.splice(0);
        for (const waiter of waiters) waiter();
    };
    const parentController = new AbortController();
    let closed = false;
    const onParentAbort = (): void => {
        parentController.abort();
        for (const entry of entries.values()) {
            entry.cancelled = true;
            for (const controller of entry.controllers) controller.abort();
            wake(entry);
        }
    };
    options.signal?.throwIfAborted();
    options.signal?.addEventListener("abort", onParentAbort, { once: true });

    let bytes = 0;
    const counters = {
        wireBytes: 0,
        logicalBytes: 0,
        requests: 0,
        retries: 0,
        hedges: 0,
        duplicateBytes: 0
    };
    const telemetryEnabled = metricsEnabled();
    const telemetryOrigin = performance.now();
    const telemetryEvents: any[] | null = telemetryEnabled ? [] : null;
    const telemetry = (index: number, fields: Record<string, unknown>): void => {
        if (!telemetryEvents) return;
        telemetryEvents[index] = { index, ...fields };
    };
    const telemetryField = (index: number, key: string, value: unknown): void => {
        if (telemetryEvents && telemetryEvents[index]) telemetryEvents[index][key] = value;
    };
    const nowOffset = (): number => Math.round((performance.now() - telemetryOrigin) * 10) / 10;
    const onChunk = (chunk: Uint8Array): void => {
        bytes += chunk.byteLength;
        counters.logicalBytes += chunk.byteLength;
        addBytes("download", chunk.byteLength);
    };

    markOnce("downloadRequestStart");
    const initialController = linkedAbortController(parentController);
    counters.requests++;
    const initialRequestStart = performance.now();
    const initial = await fetchRange(
        url,
        0,
        blockBytes - 1,
        undefined,
        initialController,
        idleTimeoutMs
    );
    markOnce("downloadResponseHeaders");
    const headerLatencies: number[] = [Math.max(0.1, performance.now() - initialRequestStart)];
    telemetry(0, {
        bytes: 0,
        startMs: 0,
        headersMs: nowOffset(),
        firstChunkMs: null,
        bodyDoneMs: null,
        yieldMs: null,
        consumerWaitMs: null,
        streamed: true
    });
    const initialOnChunk = (chunk: Uint8Array): void => {
        counters.wireBytes += chunk.byteLength;
        onChunk(chunk);
    };
    if (initial.status === 200) {
        return streamResponse(url, initial, initialController, {
            idleTimeoutMs,
            onChunk: initialOnChunk
        });
    }
    if (initial.status !== 206) {
        initialController.abort();
        parentController.abort();
        options.signal?.removeEventListener("abort", onParentAbort);
        return openDownload(url, { idleTimeoutMs, signal: options.signal });
    }

    let range: ContentRange;
    try {
        range = parseContentRange(initial.headers.get("content-range"));
    } catch (error) {
        initialController.abort();
        parentController.abort();
        options.signal?.removeEventListener("abort", onParentAbort);
        throw error;
    }
    const total = range.total;
    const initialEnd = Math.min(blockBytes, total) - 1;
    if (range.start !== 0 || range.end !== initialEnd) {
        initialController.abort();
        parentController.abort();
        options.signal?.removeEventListener("abort", onParentAbort);
        throw new Error(
            `Range response ${range.start}-${range.end} does not match 0-${initialEnd}/${total}`
        );
    }
    const initialLength = initial.headers.get("content-length");
    if (initialLength !== null && Number(initialLength) !== range.end - range.start + 1) {
        initialController.abort();
        parentController.abort();
        options.signal?.removeEventListener("abort", onParentAbort);
        throw new Error("Range response Content-Length does not match Content-Range");
    }
    const etag = initial.headers.get("etag");
    if (!etag || etag.startsWith("W/")) {
        initialController.abort();
        parentController.abort();
        options.signal?.removeEventListener("abort", onParentAbort);
        return openDownload(url, { idleTimeoutMs, signal: options.signal });
    }
    const initialBytes = range.end - range.start + 1;
    telemetryField(0, "bytes", initialBytes);

    let initialStream: DownloadStream;
    try {
        initialStream = await streamResponse(url, initial, initialController, {
            idleTimeoutMs,
            onChunk: initialOnChunk
        });
        telemetryField(0, "firstChunkMs", nowOffset());
    } catch (error) {
        initialController.abort();
        parentController.abort();
        options.signal?.removeEventListener("abort", onParentAbort);
        throw error;
    }
    if (initialStream.first.byteLength > initialBytes) {
        initialController.abort();
        parentController.abort();
        options.signal?.removeEventListener("abort", onParentAbort);
        throw new Error(`Initial range exceeded the expected ${initialBytes} bytes`);
    }

    const totalBlocks = Math.ceil(total / blockBytes);
    const firstBlock = initialEnd + 1;
    const followBlockBytes = (() => {
        const remaining = total - firstBlock;
        if (remaining <= 0 || totalBlocks >= concurrency) return blockBytes;
        const wanted = Math.ceil(remaining / concurrency);
        const step = 64 * 1024;
        return Math.max(step, Math.min(blockBytes, Math.ceil(wanted / step) * step));
    })();
    const followBlocks =
        firstBlock >= total ? 0 : Math.ceil((total - firstBlock) / followBlockBytes);
    const window = Math.max(
        1,
        Math.min(concurrency, followBlocks || 1, Math.floor(windowBytes / followBlockBytes) || 1)
    );
    const maxDuplicateBytes = Math.min(Math.floor((total * dupPct) / 100), dupAbsCap);

    const completedRateSamples: number[] = [];
    let next = 1;
    let failure: unknown;
    let activePumps = 0;
    let activeHedges = 0;
    let hedgeReserved = 0;
    let completedBodies = 0;

    // Coalesce network fragments into fresh owned chunks. A chunk is never
    // rewritten after it is queued for the consumer; no buffer is reused.
    const appendOwnedChunk = (entry: HeadRangeEntry, chunk: Uint8Array): void => {
        let offset = 0;
        while (offset < chunk.byteLength) {
            if (entry.pending === null) {
                entry.pending = new Uint8Array(streamChunkBytes);
                entry.pendingUsed = 0;
            }
            const take = Math.min(
                chunk.byteLength - offset,
                entry.pending.byteLength - entry.pendingUsed
            );
            entry.pending.set(chunk.subarray(offset, offset + take), entry.pendingUsed);
            entry.pendingUsed += take;
            offset += take;
            if (entry.pendingUsed === entry.pending.byteLength) {
                entry.chunks.push(entry.pending);
                entry.pending = null;
                entry.pendingUsed = 0;
                wake(entry);
            }
        }
    };
    const flushPending = (entry: HeadRangeEntry): void => {
        if (entry.pending !== null && entry.pendingUsed > 0) {
            entry.chunks.push(entry.pending.subarray(0, entry.pendingUsed));
            wake(entry);
        }
        entry.pending = null;
        entry.pendingUsed = 0;
    };

    const failAll = (error: unknown): void => {
        if (failure === undefined) failure = error;
        parentController.abort();
        for (const entry of entries.values()) {
            entry.error = failure;
            for (const controller of entry.controllers) controller.abort();
            wake(entry);
        }
    };

    const recentRate = (entry: HeadRangeEntry, now: number): number => {
        if (entry.progress.length === 0) return 0;
        const last = entry.progress[entry.progress.length - 1];
        if (now - last.t > hedgeRateWindowMs) return 0;
        let base = entry.progress[0];
        for (const sample of entry.progress) {
            if (sample.t <= now - hedgeRateWindowMs) base = sample;
            else break;
        }
        const dt = now - base.t;
        if (dt < 1) return 0;
        return Math.max(0, (entry.received - base.bytes) / dt);
    };

    const recordRate = (rate: number): void => {
        if (!(rate > 0) || !Number.isFinite(rate)) return;
        completedRateSamples.push(rate);
        if (completedRateSamples.length > 16) completedRateSamples.shift();
    };

    const completeBody = (entry: HeadRangeEntry, rateOverride?: number): void => {
        if (entry.done) return;
        flushPending(entry);
        entry.done = true;
        entry.completedAt = performance.now();
        telemetryField(entry.index + 1, "bodyDoneMs", nowOffset());
        if (rateOverride !== undefined) {
            recordRate(rateOverride);
        } else {
            const started = entry.firstByteAt ?? entry.headersAt ?? entry.startedAt;
            recordRate(entry.received / Math.max(1, entry.completedAt - started));
        }
        completedBodies++;
        if (completedBodies === followBlocks) markOnce("downloadNetworkLastByte");
        for (const controller of entry.controllers) controller.abort();
        entry.controllers.clear();
        wake(entry);
    };

    const validateResponse = (response: Response, startOffset: number, endOffset: number): void => {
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
        if (got.start !== startOffset || got.end !== endOffset || got.total !== total) {
            throw new Error(
                `Range response ${got.start}-${got.end}/${got.total} does not match requested ${startOffset}-${endOffset}/${total}`
            );
        }
        if (response.headers.get("etag") !== etag) {
            throw new Error("ETag changed while downloading");
        }
        const length = response.headers.get("content-length");
        const expected = endOffset - startOffset + 1;
        if (length !== null && Number(length) !== expected) {
            throw new Error("Range response Content-Length does not match Content-Range");
        }
    };

    const pumpEntry = async (entry: HeadRangeEntry): Promise<void> => {
        let retries = 0;
        while (entry.received < entry.size) {
            if (closed || entry.cancelled || entry.hedgeWon || failure !== undefined) return;
            if (options.signal?.aborted) {
                onParentAbort();
                return;
            }
            const controller = linkedAbortController(parentController);
            entry.controllers.add(controller);
            activePumps++;
            counters.requests++;
            const attemptStart = performance.now();
            let local = entry.received;
            const attemptOffset = entry.received;
            try {
                const response = await fetchRange(
                    url,
                    entry.start + attemptOffset,
                    entry.end,
                    etag,
                    controller,
                    idleTimeoutMs
                );
                if (closed || entry.cancelled || entry.hedgeWon || failure !== undefined || parentController.signal.aborted) {
                    return;
                }
                headerLatencies.push(Math.max(0.1, performance.now() - attemptStart));
                if (headerLatencies.length > 16) headerLatencies.shift();
                if (entry.headersAt === null) {
                    entry.headersAt = performance.now();
                    telemetryField(entry.index + 1, "headersMs", nowOffset());
                }
                validateResponse(response, entry.start + attemptOffset, entry.end);
                const stream = await streamResponse(url, response, controller, { idleTimeoutMs });
                const accept = (chunk: Uint8Array): void => {
                    if (closed || entry.cancelled || entry.hedgeWon || failure !== undefined) return;
                    if (chunk.byteLength === 0) return;
                    if (local + chunk.byteLength > entry.size) {
                        throw new Error(
                            `Range ${entry.index} exceeded the expected ${entry.size} bytes`
                        );
                    }
                    const now = performance.now();
                    if (entry.firstByteAt === null) {
                        entry.firstByteAt = now;
                        entry.progress.push({ t: now, bytes: local });
                        telemetryField(entry.index + 1, "firstChunkMs", nowOffset());
                    }
                    // Copy fragments into a fresh owned chunk. This code never
                    // reuses or mutates a chunk after hand-off to the consumer.
                    local += chunk.byteLength;
                    entry.received = local;
                    counters.wireBytes += chunk.byteLength;
                    entry.lastProgressAt = now;
                    entry.progress.push({ t: now, bytes: local });
                    if (entry.progress.length > 128) entry.progress.shift();
                    appendOwnedChunk(entry, chunk);
                };
                if (stream.first.byteLength > 0) accept(stream.first);
                for await (const chunk of stream.rest) {
                    if (closed || entry.cancelled || entry.hedgeWon || failure !== undefined) break;
                    accept(chunk);
                }
                if (closed || entry.cancelled || entry.hedgeWon || failure !== undefined) return;
                if (local !== entry.size) {
                    throw new Error(
                        `Range ${entry.index} ended after ${local} of ${entry.size} bytes`
                    );
                }
                completeBody(entry);
                return;
            } catch (error) {
                if (closed || entry.cancelled || entry.hedgeWon || failure !== undefined || parentController.signal.aborted) {
                    return;
                }
                const retryable = rangeBodyRetryable(error);
                if (retryable && retries < maxRetries) {
                    retries++;
                    entry.retries = retries;
                    counters.retries++;
                    if (retryDelayMs > 0) await sleepAbortable(retryDelayMs, parentController.signal);
                    if (closed || entry.cancelled || entry.hedgeWon || failure !== undefined || parentController.signal.aborted) {
                        return;
                    }
                    continue;
                }
                failAll(error);
                return;
            } finally {
                entry.controllers.delete(controller);
                activePumps--;
                if (!controller.signal.aborted) controller.abort();
            }
        }
    };

    const startEntry = (index: number): HeadRangeEntry => {
        const existing = entries.get(index);
        if (existing) return existing;
        const startOffset =
            index === 1 ? firstBlock : firstBlock + (index - 1) * followBlockBytes;
        const endOffset = Math.min(startOffset + followBlockBytes, total) - 1;
        const size = endOffset - startOffset + 1;
        const entry: HeadRangeEntry = {
            index,
            start: startOffset,
            end: endOffset,
            size,
            chunks: [],
            chunkHead: 0,
            received: 0,
            delivered: 0,
            done: false,
            error: undefined,
            cancelled: false,
            hedgeWon: false,
            controllers: new Set(),
            waiters: [],
            startedAt: performance.now(),
            headersAt: null,
            firstByteAt: null,
            lastProgressAt: null,
            completedAt: null,
            progress: [],
            retries: 0,
            hedgeAttempts: 0,
            pending: null,
            pendingUsed: 0
        };
        entries.set(index, entry);
        telemetry(index + 1, {
            bytes: size,
            startMs: nowOffset(),
            headersMs: null,
            firstChunkMs: null,
            bodyDoneMs: null,
            yieldMs: null,
            consumerWaitMs: null,
            consumerWaitStartMs: null,
            streamed: true
        });
        const task = pumpEntry(entry);
        tasks.add(task);
        void task.then(() => tasks.delete(task), () => tasks.delete(task));
        return entry;
    };

    const fill = (limit: number): void => {
        while (
            failure === undefined &&
            !closed &&
            next <= followBlocks &&
            entries.size < limit
        ) {
            startEntry(next++);
        }
    };

    const startHedge = (entry: HeadRangeEntry): boolean => {
        if (!adaptiveHedge || entry.hedgeAttempts > 0 || entry.hedgeWon || entry.done) return false;
        const snapshot = entry.received;
        const remaining = entry.size - snapshot;
        if (remaining <= 0) return false;
        const headerCost = medianOf(headerLatencies);
        const now = performance.now();
        const targetRate = recentRate(entry, now);
        const rates: number[] = [];
        for (const other of entries.values()) {
            if (other === entry || other.received === 0) continue;
            const rate = recentRate(other, now);
            if (rate > 0) rates.push(rate);
        }
        for (const rate of completedRateSamples.slice(-8)) {
            if (rate > 0) rates.push(rate);
        }
        const normalRate = medianOf(rates);
        const allowed = adaptiveHedgeDecision({
            isBlocking: true,
            remainingBytes: remaining,
            minRemainingBytes: hedgeMinRemaining,
            targetBytesPerMs: targetRate,
            normalBytesPerMs: normalRate,
            headerCostMs: headerCost,
            margin: hedgeMargin,
            activePumps,
            concurrency: window,
            activeHedges,
            maxConcurrentHedges,
            totalHedges: counters.hedges,
            maxHedges,
            duplicateSoFarBytes: counters.duplicateBytes,
            activeHedgeReservedBytes: hedgeReserved,
            maxDuplicateBytes
        });
        if (!allowed) return false;

        entry.hedgeAttempts++;
        counters.hedges++;
        hedgeReserved += remaining;
        activeHedges++;
        activePumps++;
        const startOffset = entry.start + snapshot;
        const endOffset = entry.end;
        const controller = linkedAbortController(parentController);
        entry.controllers.add(controller);
        counters.requests++;
        const hedgeChunks: Uint8Array[] = [];
        let hedgeReceived = 0;
        let accounted = false;
        let won = false;
        const conclude = (duplicate: number): void => {
            if (accounted) return;
            accounted = true;
            hedgeReserved = Math.max(0, hedgeReserved - remaining);
            activeHedges = Math.max(0, activeHedges - 1);
            counters.duplicateBytes += Math.max(0, duplicate);
        };
        const task = (async () => {
            const hedgeStart = performance.now();
            try {
                const response = await fetchRange(
                    url,
                    startOffset,
                    endOffset,
                    etag,
                    controller,
                    idleTimeoutMs
                );
                if (
                    closed ||
                    entry.cancelled ||
                    entry.done ||
                    entry.hedgeWon ||
                    failure !== undefined ||
                    parentController.signal.aborted
                ) {
                    return;
                }
                headerLatencies.push(Math.max(0.1, performance.now() - hedgeStart));
                if (headerLatencies.length > 16) headerLatencies.shift();
                validateResponse(response, startOffset, endOffset);
                const stream = await streamResponse(url, response, controller, { idleTimeoutMs });
                let local = 0;
                const accept = (chunk: Uint8Array): void => {
                    if (
                        closed ||
                        entry.cancelled ||
                        entry.done ||
                        entry.hedgeWon ||
                        failure !== undefined ||
                        controller.signal.aborted
                    ) {
                        return;
                    }
                    if (chunk.byteLength === 0) return;
                    if (local + chunk.byteLength > remaining) {
                        throw new Error(
                            `Range ${entry.index} hedge exceeded the expected ${remaining} bytes`
                        );
                    }
                    hedgeChunks.push(chunk);
                    local += chunk.byteLength;
                    hedgeReceived += chunk.byteLength;
                    counters.wireBytes += chunk.byteLength;
                };
                if (stream.first.byteLength > 0) accept(stream.first);
                for await (const chunk of stream.rest) {
                    if (
                        closed ||
                        entry.cancelled ||
                        entry.done ||
                        entry.hedgeWon ||
                        failure !== undefined ||
                        controller.signal.aborted
                    ) {
                        break;
                    }
                    accept(chunk);
                }
                if (
                    closed ||
                    entry.cancelled ||
                    entry.done ||
                    entry.hedgeWon ||
                    failure !== undefined ||
                    controller.signal.aborted
                ) {
                    return;
                }
                if (local !== remaining) {
                    throw new Error(
                        `Range ${entry.index} hedge ended after ${local} of ${remaining} bytes`
                    );
                }
                const current = entry.received;
                const overlap = Math.max(0, current - snapshot);
                for (const other of [...entry.controllers]) {
                    if (other !== controller) other.abort();
                }
                flushPending(entry);
                let skip = Math.min(overlap, remaining);
                for (const chunk of hedgeChunks) {
                    if (skip >= chunk.byteLength) {
                        skip -= chunk.byteLength;
                        continue;
                    }
                    const piece = skip > 0 ? chunk.subarray(skip) : chunk;
                    skip = 0;
                    if (piece.byteLength > 0) appendOwnedChunk(entry, piece);
                }
                entry.received = entry.size;
                entry.hedgeWon = true;
                won = true;
                conclude(overlap);
                const hedgeDuration = Math.max(1, performance.now() - hedgeStart);
                completeBody(entry, remaining / hedgeDuration);
            } catch {
                // A hedged GET is optional; the primary request continues.
            } finally {
                if (!won) conclude(hedgeReceived);
                entry.controllers.delete(controller);
                if (!controller.signal.aborted) controller.abort();
                activePumps--;
            }
        })();
        tasks.add(task);
        void task.then(() => tasks.delete(task), () => tasks.delete(task));
        return true;
    };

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

    const waitForEntry = (
        entry: HeadRangeEntry,
        timeoutMs: number | undefined
    ): Promise<"signal" | "timeout"> =>
        new Promise(resolve => {
            let settled = false;
            let timer: ReturnType<typeof setTimeout> | undefined;
            const finish = (result: "signal" | "timeout"): void => {
                if (settled) return;
                settled = true;
                if (timer) clearTimeout(timer);
                resolve(result);
            };
            const waiter = (): void => finish("signal");
            entry.waiters.push(waiter);
            if (timeoutMs !== undefined) {
                timer = setTimeout(() => {
                    const at = entry.waiters.indexOf(waiter);
                    if (at >= 0) entry.waiters.splice(at, 1);
                    finish("timeout");
                }, timeoutMs);
                (timer as { unref?: () => void }).unref?.();
            }
        });

    const adaptive = process.env["FAST_CACHE_ADAPTIVE_DOWNLOAD"] !== "0";
    let limit = window;
    fill(limit - 1);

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
                        telemetryField(0, "bodyDoneMs", nowOffset());
                        telemetryField(0, "yieldMs", nowOffset());
                        telemetryField(0, "consumerWaitMs", 0);
                        if (followBlocks === 0) markOnce("downloadNetworkLastByte");
                    } catch (error) {
                        if (failure === undefined) failure = error;
                        parentController.abort();
                        throw failure ?? error;
                    }
                    fill(limit);
                    for (let index = 1; index <= followBlocks; index++) {
                        if (failure !== undefined) throw failure;
                        if (options.signal?.aborted) throw abortReasonOf(options.signal);
                        const entry = entries.get(index) ?? startEntry(index);
                        let totalWait = 0;
                        let consumeMs = 0;
                        let firstWaitRecorded = false;
                        let resumeAt = performance.now();
                        while (entry.delivered < entry.size) {
                            if (failure !== undefined) throw failure;
                            if (options.signal?.aborted) throw abortReasonOf(options.signal);
                            if (entry.chunkHead < entry.chunks.length) {
                                const chunk = entry.chunks[entry.chunkHead++]!;
                                if (entry.chunkHead >= entry.chunks.length) {
                                    entry.chunks = [];
                                    entry.chunkHead = 0;
                                }
                                entry.delivered += chunk.byteLength;
                                telemetryField(index + 1, "yieldMs", nowOffset());
                                consumeMs += Math.max(0, performance.now() - resumeAt);
                                try {
                                    onChunk(chunk);
                                    yield chunk;
                                } finally {
                                    resumeAt = performance.now();
                                }
                                continue;
                            }
                            if (entry.done) {
                                if (entry.delivered !== entry.size) {
                                    throw new Error(
                                        `Range ${index} ended after ${entry.delivered} of ${entry.size} bytes`
                                    );
                                }
                                break;
                            }
                            if (entry.error !== undefined) throw entry.error;
                            const waitStart = performance.now();
                            if (!firstWaitRecorded) {
                                firstWaitRecorded = true;
                                telemetryField(index + 1, "consumerWaitStartMs", nowOffset());
                            }
                            const result = await waitForEntry(
                                entry,
                                adaptiveHedge ? hedgePollMs : undefined
                            );
                            totalWait += performance.now() - waitStart;
                            if (result === "timeout") {
                                if (entry.chunkHead < entry.chunks.length || entry.done) continue;
                                if (failure !== undefined) throw failure;
                                if (options.signal?.aborted) throw abortReasonOf(options.signal);
                                startHedge(entry);
                                continue;
                            }
                            if (entry.chunkHead < entry.chunks.length || entry.done) continue;
                        }
                        telemetryField(
                            index + 1,
                            "consumerWaitMs",
                            Math.round(totalWait * 10) / 10
                        );
                        telemetryField(index + 1, "yieldMs", nowOffset());
                        if (adaptive) {
                            limit = adaptWindow(limit, window, consumeMs, totalWait);
                        }
                        entries.delete(index);
                        fill(limit);
                        resumeAt = performance.now();
                    }
                } finally {
                    closed = true;
                    options.signal?.removeEventListener("abort", onParentAbort);
                    for (const entry of entries.values()) {
                        entry.cancelled = true;
                        for (const controller of entry.controllers) controller.abort();
                        wake(entry);
                    }
                    if (!initialController.signal.aborted) initialController.abort();
                    if (!parentController.signal.aborted) parentController.abort();
                    await Promise.allSettled([...tasks]);
                    setMeta("rangeVariant", (process.env["FAST_CACHE_RANGE_VARIANT"] ?? "").toUpperCase());
                    setMeta("rangeStreaming", 1);
                    setMeta("rangeLogicalBytes", counters.logicalBytes);
                    setMeta("rangeWireBytes", counters.wireBytes);
                    setMeta("rangeDuplicateBytes", Math.max(0, counters.wireBytes - counters.logicalBytes));
                    setMeta("rangeHedgeDuplicateBytes", counters.duplicateBytes);
                    setMeta("rangeMaxDuplicateBytes", maxDuplicateBytes);
                    setMeta("rangeRequestCount", counters.requests);
                    setMeta("rangeRetryCount", counters.retries);
                    setMeta("rangeHedgeCount", counters.hedges);
                    setMeta("downloadWindowFinal", limit);
                    if (telemetryEvents) {
                        setMeta("downloadRangeEvents", telemetryEvents);
                        setMeta("downloadRangeCount", telemetryEvents.length);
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

export async function openRanges(url: string, options: RangeOptions = {}): Promise<DownloadStream> {
    const variant = (process.env["FAST_CACHE_RANGE_VARIANT"] ?? "").trim().toUpperCase();
    if (variant.includes("H")) {
        return openRangesHeadStream(url, options, variant.includes("F"));
    }
    if (variant) {
        return openRangesScheduled(url, options);
    }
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
