/**
 * Local synthetic delayed-range comparison for the scheduled range variants.
 * Run: bun run bench/range-variants-local.ts
 *
 * The server delays the first request that covers each configured "slow"
 * byte anchor (after sending 25% of the body), and streams every response in
 * 256 KiB chunks with a tiny per-chunk delay. Later requests for the same
 * anchor (split/hedge/retry) are fast, modelling a slow connection rather
 * than permanently slow data. The consumer adds a small per-chunk delay to
 * model decompression/extraction.
 */
process.env["FAST_CACHE_METRICS"] = "1";
const { begin, finish } = await import("../src/metrics");
const { openRanges } = await import("../src/cache/ranges");

const PayloadBytes = 32 * 1024 * 1024;
const BlockBytes = 2 * 1024 * 1024;
const Concurrency = 8;
const ChunkBytes = 256 * 1024;
const HeaderDelayMs = 15;
const ChunkDelayMs = 1;
const SlowDelayMs = 300;
const ConsumerDelayPerChunkMs = 1;
const slowAnchors = [9 * 1024 * 1024, 21 * 1024 * 1024];

const payload = new Uint8Array(PayloadBytes);
for (let i = 0; i < payload.length; i++) payload[i] = (i * 17 + 3) % 256;
const expectedHash = Bun.hash(payload);

const envKeys = [
    "FAST_CACHE_RANGE_VARIANT",
    "FAST_CACHE_RANGE_INITIAL_BYTES",
    "FAST_CACHE_RANGE_PREFIX_RANGES",
    "FAST_CACHE_RANGE_PREFIX_BYTES",
    "FAST_CACHE_RANGE_PRIORITY_AHEAD",
    "FAST_CACHE_RANGE_SLOW_MS",
    "FAST_CACHE_RANGE_MAX_HEDGES",
    "FAST_CACHE_RANGE_SPLIT_PARTS",
    "FAST_CACHE_RANGE_RESERVE_CONNECTIONS",
    "FAST_CACHE_RANGE_MAX_DUPLICATE_PCT",
    "FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES"
];

const variants = ["A", "B", "C", "D", "E", "F", "BDE", "BDF", "BCDE", "BCDF"];

function clearEnv(): void {
    for (const key of envKeys) delete process.env[key];
}

function configureVariant(variant: string): void {
    clearEnv();
    if (variant !== "A") {
        process.env.FAST_CACHE_RANGE_VARIANT = variant;
        process.env.FAST_CACHE_RANGE_INITIAL_BYTES = String(512 * 1024);
        process.env.FAST_CACHE_RANGE_PREFIX_RANGES = "2";
        process.env.FAST_CACHE_RANGE_PREFIX_BYTES = String(1024 * 1024);
        process.env.FAST_CACHE_RANGE_PRIORITY_AHEAD = "4";
        process.env.FAST_CACHE_RANGE_SLOW_MS = "60";
        process.env.FAST_CACHE_RANGE_MAX_HEDGES = "2";
        process.env.FAST_CACHE_RANGE_SPLIT_PARTS = "2";
        process.env.FAST_CACHE_RANGE_RESERVE_CONNECTIONS = "2";
        process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT = "5";
        process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES = String(16 * 1024 * 1024);
    }
}

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function parseRangeHeader(value: string | null): { start: number; end: number } {
    const match = /bytes=(\d+)-(\d+)/.exec(value ?? "");
    if (!match) throw new Error(`bad range ${value}`);
    return { start: Number(match[1]), end: Number(match[2]) };
}

async function runVariant(variant: string): Promise<any> {
    configureVariant(variant);
    const triggered = new Set<number>();
    let activeRequests = 0;
    let peakRequests = 0;
    const server = Bun.serve({
        port: 0,
        fetch: async request => {
            const { start, end } = parseRangeHeader(request.headers.get("range"));
            activeRequests++;
            peakRequests = Math.max(peakRequests, activeRequests);
            const length = end - start + 1;
            const anchor = slowAnchors.find(a => a >= start && a <= end && !triggered.has(a));
            if (anchor !== undefined) triggered.add(anchor);
            const slow = anchor !== undefined;
            const headers = {
                "Content-Range": `bytes ${start}-${end}/${payload.byteLength}`,
                "Content-Length": String(length),
                ETag: '"v1"'
            };
            let closed = false;
            request.signal.addEventListener("abort", () => {
                closed = true;
            });
            const stream = new ReadableStream<Uint8Array>({
                async start(controller) {
                    try {
                        await sleep(HeaderDelayMs);
                        const firstPart = slow ? Math.max(1, Math.floor(length / 4)) : length;
                        let offset = 0;
                        const push = (until: number) => {
                            while (!closed && offset < until) {
                                const size = Math.min(ChunkBytes, until - offset);
                                controller.enqueue(payload.subarray(start + offset, start + offset + size));
                                offset += size;
                            }
                        };
                        push(firstPart);
                        if (slow && offset < length) {
                            const deadline = performance.now() + SlowDelayMs;
                            while (!closed && performance.now() < deadline) {
                                await sleep(10);
                            }
                        }
                        while (!closed && offset < length) {
                            const size = Math.min(ChunkBytes, length - offset);
                            controller.enqueue(payload.subarray(start + offset, start + offset + size));
                            offset += size;
                            await sleep(ChunkDelayMs);
                        }
                        if (!closed) controller.close();
                    } catch {
                        try {
                            controller.error(new Error("closed"));
                        } catch {
                            // already closed
                        }
                    } finally {
                        activeRequests--;
                    }
                },
                cancel() {
                    closed = true;
                }
            });
            return new Response(stream, { status: 206, headers });
        }
    });
    const url = `http://127.0.0.1:${server.port}/object`;
    begin();
    const started = performance.now();
    let stream;
    try {
        stream = await openRanges(url, { concurrency: Concurrency, blockBytes: BlockBytes });
        const out = new Uint8Array(stream.contentLength ?? PayloadBytes);
        let offset = 0;
        const consume = async (chunk: Uint8Array) => {
            out.set(chunk, offset);
            offset += chunk.byteLength;
            await sleep(ConsumerDelayPerChunkMs);
        };
        await consume(stream.first);
        for await (const chunk of stream.rest) {
            await consume(chunk);
        }
        const elapsedMs = performance.now() - started;
        const timing = finish()!;
        const ok = offset === payload.byteLength && Bun.hash(out) === expectedHash;
        const events = (timing.meta["downloadRangeEvents"] as any[]) ?? [];
        const sorted = events.filter(Boolean);
        let waitSum = 0;
        let holSum = 0;
        let netSum = 0;
        let stallEvents = 0;
        for (let i = 1; i < events.length; i++) {
            const event = events[i];
            if (!event || !(event.consumerWaitMs > 5)) continue;
            const waitStart = event.consumerWaitStartMs ?? 0;
            const done = event.bodyDoneMs;
            const wait = event.consumerWaitMs;
            stallEvents++;
            waitSum += wait;
            const later = sorted.filter(
                other =>
                    other.index > event.index &&
                    other.bodyDoneMs !== null &&
                    other.bodyDoneMs < done
            );
            const earliest = later.length ? Math.min(...later.map(item => item.bodyDoneMs)) : null;
            const hol = earliest !== null ? Math.max(0, done - Math.max(waitStart, earliest)) : 0;
            holSum += hol;
            netSum += Math.max(0, wait - hol);
        }
        return {
            variant,
            ok,
            elapsedMs,
            stallWaitMs: waitSum,
            stallHolMs: holSum,
            stallNetMs: netSum,
            stallEvents,
            duplicateBytes: timing.meta["rangeDuplicateBytes"] ?? 0,
            wireBytes: timing.meta["rangeWireBytes"] ?? 0,
            logicalBytes: timing.meta["rangeLogicalBytes"] ?? 0,
            hedges: timing.meta["rangeHedgeCount"] ?? 0,
            splits: timing.meta["rangeSplitCount"] ?? 0,
            arrayBuffers: timing.meta["memoryEnd"]?.arrayBuffers ?? 0,
            rss: timing.meta["memoryEnd"]?.rss ?? 0,
            peakRequests
        };
    } finally {
        server.stop(true);
    }
}

const repeats = 3;
const results: any[] = [];
for (const variant of variants) {
    for (let run = 0; run < repeats; run++) {
        results.push(await runVariant(variant));
    }
}

const median = (values: number[]): number => {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] ?? 0;
};

console.log(
    "variant ok medMs stallWait stallHol stallNet events dupBytes wireBytes hedges splits rssMB peakReq"
);
for (const variant of variants) {
    const runs = results.filter(item => item.variant === variant);
    const ok = runs.every(item => item.ok);
    console.log(
        [
            variant.padEnd(7),
            ok ? "yes" : "NO",
            median(runs.map(item => item.elapsedMs)).toFixed(1),
            median(runs.map(item => item.stallWaitMs)).toFixed(0),
            median(runs.map(item => item.stallHolMs)).toFixed(0),
            median(runs.map(item => item.stallNetMs)).toFixed(0),
            median(runs.map(item => item.stallEvents)).toFixed(0),
            median(runs.map(item => item.duplicateBytes)).toFixed(0),
            median(runs.map(item => item.wireBytes)).toFixed(0),
            median(runs.map(item => item.hedges)).toFixed(0),
            median(runs.map(item => item.splits)).toFixed(0),
            (median(runs.map(item => item.rss)) / 1048576).toFixed(0),
            median(runs.map(item => item.peakRequests)).toFixed(0)
        ].join(" ")
    );
}
for (const item of results) {
    if (!item.ok) {
        console.error("payload mismatch", item);
        process.exit(1);
    }
}
