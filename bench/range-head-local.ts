/**
 * Local synthetic A/H/HF comparison.
 * Run: bun run bench/range-head-local.ts
 *
 * Every ranged response streams 128 KiB chunks with a small per-chunk delay;
 * the first request covering each slow anchor pauses 300 ms after 25% of the
 * body. The consumer adds byte-proportional processing delay, so whole-range
 * buffering (A) serializes that work after the range arrives while head
 * streaming (H) overlaps it with the body; HF adds the adaptive hedge.
 */
process.env["FAST_CACHE_METRICS"] = "1";
const { begin, finish } = await import("../src/metrics");
const { openRanges } = await import("../src/cache/ranges");

const PayloadBytes = 32 * 1024 * 1024;
const BlockBytes = 2 * 1024 * 1024;
const Concurrency = 8;
const ChunkBytes = 128 * 1024;
const HeaderDelayMs = 15;
const ChunkDelayMs = 5;
const SlowDelayMs = 300;
const ConsumerDelayPerChunkMs = 4;
const slowAnchors = [9 * 1024 * 1024, 21 * 1024 * 1024];
const variants = ["A", "H", "HF"];

const payload = new Uint8Array(PayloadBytes);
for (let i = 0; i < payload.length; i++) payload[i] = (i * 19 + 5) % 256;
const expectedHash = Bun.hash(payload);

const envKeys = [
    "FAST_CACHE_RANGE_VARIANT",
    "FAST_CACHE_RANGE_MAX_RETRIES",
    "FAST_CACHE_RANGE_MAX_DUPLICATE_PCT",
    "FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",
    "FAST_CACHE_ADAPTIVE_HEDGE_MIN_REMAINING_BYTES",
    "FAST_CACHE_ADAPTIVE_HEDGE_RATE_WINDOW_MS",
    "FAST_CACHE_ADAPTIVE_HEDGE_POLL_MS",
    "FAST_CACHE_ADAPTIVE_HEDGE_MARGIN",
    "FAST_CACHE_ADAPTIVE_HEDGE_MAX_HEDGES",
    "FAST_CACHE_ADAPTIVE_HEDGE_MAX_CONCURRENT"
];

function configure(variant: string): void {
    for (const key of envKeys) delete process.env[key];
    if (variant === "A") return;
    process.env.FAST_CACHE_RANGE_VARIANT = variant;
    if (variant === "HF") {
        process.env.FAST_CACHE_ADAPTIVE_HEDGE_MIN_REMAINING_BYTES = String(512 * 1024);
        process.env.FAST_CACHE_ADAPTIVE_HEDGE_RATE_WINDOW_MS = "100";
        process.env.FAST_CACHE_ADAPTIVE_HEDGE_POLL_MS = "20";
        process.env.FAST_CACHE_ADAPTIVE_HEDGE_MARGIN = "1.2";
        process.env.FAST_CACHE_ADAPTIVE_HEDGE_MAX_HEDGES = "4";
        process.env.FAST_CACHE_ADAPTIVE_HEDGE_MAX_CONCURRENT = "1";
        process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_PCT = "5";
        process.env.FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES = String(16 * 1024 * 1024);
    }
}

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function parseRange(value: string | null): { start: number; end: number } {
    const match = /bytes=(\d+)-(\d+)/.exec(value ?? "");
    if (!match) throw new Error(`bad range ${value}`);
    return { start: Number(match[1]), end: Number(match[2]) };
}

const sleepConsumer = async (chunk: Uint8Array): Promise<void> => {
    await sleep((chunk.byteLength / ChunkBytes) * ConsumerDelayPerChunkMs);
};

async function run(variant: string): Promise<any> {
    configure(variant);
    const triggered = new Set<number>();
    let maxActive = 0;
    let active = 0;
    const server = Bun.serve({
        port: 0,
        fetch: async request => {
            const { start, end } = parseRange(request.headers.get("range"));
            active++;
            maxActive = Math.max(maxActive, active);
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
            let cleaned = false;
            const finishRequest = () => {
                if (cleaned) return;
                cleaned = true;
                active--;
            };
            request.signal.addEventListener("abort", () => {
                closed = true;
                finishRequest();
            });
            const stream = new ReadableStream<Uint8Array>({
                async start(controller) {
                    try {
                        await sleep(HeaderDelayMs);
                        let offset = 0;
                        while (!closed && offset < length) {
                            const size = Math.min(ChunkBytes, length - offset);
                            controller.enqueue(payload.subarray(start + offset, start + offset + size));
                            offset += size;
                            if (slow && offset >= Math.ceil(length / 4) && offset - size < Math.ceil(length / 4)) {
                                await Promise.race([sleep(SlowDelayMs), sleep(1000)]).then(() => undefined);
                            } else {
                                await sleep(ChunkDelayMs);
                            }
                        }
                        if (!closed) controller.close();
                    } catch {
                        // aborted after a hedge won
                    } finally {
                        finishRequest();
                    }
                },
                cancel() {
                    closed = true;
                    finishRequest();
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
            await sleepConsumer(chunk);
        };
        await consume(stream.first);
        for await (const chunk of stream.rest) {
            await consume(chunk);
        }
        const elapsedMs = performance.now() - started;
        const timing = finish()!;
        const events = ((timing.meta["downloadRangeEvents"] as any[]) ?? []).filter(Boolean);
        let wait = 0;
        let eventsCount = 0;
        for (const event of events) {
            if (event.consumerWaitMs > 5) {
                wait += event.consumerWaitMs;
                eventsCount++;
            }
        }
        return {
            variant,
            ok: offset === payload.byteLength && Bun.hash(out) === expectedHash,
            elapsedMs,
            wait,
            eventsCount,
            hedges: timing.meta["rangeHedgeCount"] ?? 0,
            retries: timing.meta["rangeRetryCount"] ?? 0,
            duplicateBytes: timing.meta["rangeDuplicateBytes"] ?? 0,
            wireBytes: timing.meta["rangeWireBytes"] ?? 0,
            logicalBytes: timing.meta["rangeLogicalBytes"] ?? 0,
            rss: timing.meta["memoryEnd"]?.rss ?? 0,
            maxActive
        };
    } finally {
        server.stop(true);
    }
}

const results: any[] = [];
for (const variant of variants) {
    for (let i = 0; i < 3; i++) results.push(await run(variant));
}
const median = (values: number[]): number => {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted.length % 2
        ? sorted[(sorted.length - 1) / 2]
        : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
};
console.log("variant ok medMs waitMs events hedges retries dupBytes rssMB maxActive");
for (const variant of variants) {
    const list = results.filter(item => item.variant === variant);
    console.log(
        [
            variant.padEnd(7),
            list.every(item => item.ok) ? "yes" : "NO",
            median(list.map(item => item.elapsedMs)).toFixed(1),
            median(list.map(item => item.wait)).toFixed(0),
            median(list.map(item => item.eventsCount)).toFixed(0),
            median(list.map(item => item.hedges)).toFixed(1),
            median(list.map(item => item.retries)).toFixed(1),
            median(list.map(item => item.duplicateBytes)).toFixed(0),
            (median(list.map(item => item.rss)) / 1048576).toFixed(0),
            median(list.map(item => item.maxActive)).toFixed(0)
        ].join(" ")
    );
}
if (results.some(item => !item.ok)) {
    console.error("payload mismatch", results.filter(item => !item.ok));
    process.exit(1);
}
