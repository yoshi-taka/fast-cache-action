import { afterEach, expect, test } from "bun:test";
import { createServer as createRawServer } from "node:net";

import type { DownloadStream } from "../src/cache/http";
import {
    adaptWindow,
    adaptiveHedgeDecision,
    downloadConcurrency,
    isAzureBlobUrl,
    openRanges,
    parseDownloadConcurrency,
    rangeBlockBytes
} from "../src/cache/ranges";

const etag = '"v1"';
const payload = new Uint8Array(1024);
for (let i = 0; i < payload.length; i++) {
    payload[i] = (i * 37) % 256;
}

const servers: ReturnType<typeof Bun.serve>[] = [];
const rawServers: ReturnType<typeof createRawServer>[] = [];
const variantEnv = [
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
    "FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES",
    "FAST_CACHE_RANGE_MAX_RETRIES",
    "FAST_CACHE_RANGE_RETRY_DELAY_MS",
    "FAST_CACHE_ADAPTIVE_HEDGE_MIN_REMAINING_BYTES",
    "FAST_CACHE_ADAPTIVE_HEDGE_RATE_WINDOW_MS",
    "FAST_CACHE_ADAPTIVE_HEDGE_POLL_MS",
    "FAST_CACHE_ADAPTIVE_HEDGE_MARGIN",
    "FAST_CACHE_ADAPTIVE_HEDGE_MAX_HEDGES",
    "FAST_CACHE_ADAPTIVE_HEDGE_MAX_CONCURRENT",
    "FAST_CACHE_RANGE_STREAM_CHUNK_BYTES"
];
const releases: Array<() => void> = [];
function setVariantEnv(variant: string, env: Record<string, string> = {}): void {
    for (const key of variantEnv) delete process.env[key];
    process.env.FAST_CACHE_RANGE_VARIANT = variant;
    for (const [key, value] of Object.entries(env)) process.env[key] = value;
}

function makeServer(handler: (request: Request) => Response | Promise<Response>) {
    const server = Bun.serve({ port: 0, fetch: handler });
    servers.push(server);
    return { server, url: `http://127.0.0.1:${server.port}/object` };
}

async function makeRawServer(
    bytes: Uint8Array,
    respond: (start: number, end: number, attempt: number) => { body: Uint8Array; etag?: string }
): Promise<{ url: string; requests: Array<{ start: number; end: number; ifMatch: string | null }> }> {
    const requests: Array<{ start: number; end: number; ifMatch: string | null }> = [];
    const seen = new Map<string, number>();
    const server = createRawServer(socket => {
        let buffer = "";
        socket.on("data", chunk => {
            buffer += chunk.toString("utf8");
            const headerEnd = buffer.indexOf("\r\n\r\n");
            if (headerEnd < 0) return;
            const head = buffer.slice(0, headerEnd);
            const rangeMatch = /Range: bytes=(\d+)-(\d+)/i.exec(head);
            if (!rangeMatch) {
                socket.end("HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
                return;
            }
            const start = Number(rangeMatch[1]);
            const end = Number(rangeMatch[2]);
            const ifMatch = /If-Match: ([^\r\n]+)/i.exec(head)?.[1] ?? null;
            requests.push({ start, end, ifMatch });
            const key = `${start}-${end}`;
            const attempt = (seen.get(key) ?? 0) + 1;
            seen.set(key, attempt);
            const result = respond(start, end, attempt);
            const tag = result.etag ?? etag;
            const headers = [
                "HTTP/1.1 206 Partial Content",
                `Content-Range: bytes ${start}-${end}/${bytes.byteLength}`,
                `Content-Length: ${end - start + 1}`,
                `ETag: ${tag}`,
                `Content-Type: application/octet-stream`,
                "Connection: close",
                "",
                ""
            ].join("\r\n");
            socket.write(headers);
            socket.write(result.body);
            if (result.body.byteLength < end - start + 1) {
                setTimeout(() => socket.end(), 80);
            } else {
                socket.end();
            }
        });
    });
    rawServers.push(server);
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("raw server has no port");
    return { url: `http://127.0.0.1:${address.port}/object`, requests };
}

afterEach(() => {
    for (const key of variantEnv) delete process.env[key];
    for (const release of releases.splice(0)) release();
    for (const server of servers.splice(0)) {
        server.stop(true);
    }
    for (const server of rawServers.splice(0)) {
        server.close();
    }
});

function rangeOf(request: Request): { start: number; end: number } {
    const match = /bytes=(\d+)-(\d+)/.exec(request.headers.get("range") ?? "");
    if (!match) {
        throw new Error("request has no usable Range header");
    }
    return { start: Number(match[1]), end: Number(match[2]) };
}

function blockResponse(request: Request, tag = etag): Response {
    const { start, end } = rangeOf(request);
    return new Response(payload.subarray(start, end + 1), {
        status: 206,
        headers: {
            "Content-Range": `bytes ${start}-${end}/${payload.byteLength}`,
            "Content-Length": String(end - start + 1),
            ETag: tag
        }
    });
}

function rangeHeaders(request: Request, tag = etag): Record<string, string> {
    const { start, end } = rangeOf(request);
    return {
        "Content-Range": `bytes ${start}-${end}/${payload.byteLength}`,
        "Content-Length": String(end - start + 1),
        ETag: tag
    };
}

async function collect(stream: DownloadStream): Promise<Uint8Array> {
    const parts: Uint8Array[] = [];
    if (stream.first.byteLength > 0) {
        parts.push(stream.first);
    }
    for await (const chunk of stream.rest) {
        parts.push(chunk);
    }
    const out = new Uint8Array(parts.reduce((sum, part) => sum + part.byteLength, 0));
    let offset = 0;
    for (const part of parts) {
        out.set(part, offset);
        offset += part.byteLength;
    }
    return out;
}

test("streams ranged blocks in order with bounded concurrency", async () => {
    const ranges: string[] = [];
    const ifMatches: (string | null)[] = [];
    let active = 0;
    let peak = 0;
    const { url } = makeServer(async request => {
        active++;
        peak = Math.max(peak, active);
        try {
            ranges.push(request.headers.get("range") ?? "");
            ifMatches.push(request.headers.get("if-match"));
            await Bun.sleep(5);
            return blockResponse(request);
        } finally {
            active--;
        }
    });

    const stream = await openRanges(url, { concurrency: 3, blockBytes: 128 });
    expect(stream.status).toBe(206);
    expect(stream.contentLength).toBe(payload.byteLength);
    expect(stream.concurrency).toBe(3);
    expect(await collect(stream)).toEqual(payload);
    expect(stream.bytesRead()).toBe(payload.byteLength);

    const firstIndex = ranges.indexOf("bytes=0-127");
    expect(firstIndex).toBeGreaterThanOrEqual(0);
    expect(ifMatches[firstIndex]).toBeNull();
    const starts = ranges
        .map(range => Number(/bytes=(\d+)-/.exec(range)![1]))
        .sort((a, b) => a - b);
    expect(starts).toEqual(
        Array.from({ length: Math.ceil(payload.byteLength / 128) }, (_, i) => i * 128)
    );
    for (let i = 0; i < ranges.length; i++) {
        if (i !== firstIndex) {
            expect(ifMatches[i]).toBe(etag);
        }
    }
    expect(peak).toBeLessThanOrEqual(3);
    expect(peak).toBeGreaterThan(1);
});

test("drains follow-up bodies in parallel before the consumer reads them", async () => {
    let active = 0;
    let peak = 0;
    let release!: () => void;
    const gate = new Promise<void>(resolve => {
        release = resolve;
    });
    let reached!: () => void;
    const parallel = new Promise<void>(resolve => {
        reached = resolve;
    });
    const { url } = makeServer(request => {
        const { start, end } = rangeOf(request);
        const headers = rangeHeaders(request);
        if (start === 0) {
            return new Response(payload.subarray(start, end + 1), { status: 206, headers });
        }
        return new Response(
            new ReadableStream<Uint8Array>({
                async pull(controller) {
                    active++;
                    peak = Math.max(peak, active);
                    if (active >= 2) {
                        reached();
                    }
                    await gate;
                    controller.enqueue(payload.subarray(start, end + 1));
                    controller.close();
                    active--;
                }
            }),
            { status: 206, headers }
        );
    });

    const stream = await openRanges(url, { concurrency: 4, blockBytes: 128 });
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        const timeout = new Promise<never>((_, reject) => {
            timer = setTimeout(
                () => reject(new Error("follow-up bodies were not drained in parallel")),
                2000
            );
        });
        await Promise.race([parallel, timeout]);
        expect(peak).toBeGreaterThanOrEqual(2);
        release();
        expect(await collect(stream)).toEqual(payload);
    } finally {
        if (timer) {
            clearTimeout(timer);
        }
        release();
    }
});

test("returns the first chunk before the initial range finishes", async () => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => {
        release = resolve;
    });
    const { url } = makeServer(request => {
        const { start, end } = rangeOf(request);
        const block = payload.subarray(start, end + 1);
        const headers = rangeHeaders(request);
        if (start !== 0) {
            return new Response(block, { status: 206, headers });
        }
        return new Response(
            new ReadableStream<Uint8Array>({
                async start(controller) {
                    controller.enqueue(block.subarray(0, 4));
                    await gate;
                    controller.enqueue(block.subarray(4));
                    controller.close();
                }
            }),
            { status: 206, headers }
        );
    });

    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        const opened = openRanges(url, { concurrency: 2, blockBytes: 128 });
        opened.catch(() => undefined);
        const timeout = new Promise<never>((_, reject) => {
            timer = setTimeout(
                () => reject(new Error("openRanges waited for the whole initial block")),
                500
            );
        });
        const stream = await Promise.race([opened, timeout]);
        expect(stream.first.byteLength).toBeGreaterThan(0);
        expect(stream.first.byteLength).toBeLessThan(128);
        expect(stream.first).toEqual(payload.subarray(0, stream.first.byteLength));
        expect(stream.contentLength).toBe(payload.byteLength);
        release();
        expect(await collect(stream)).toEqual(payload);
    } finally {
        if (timer) {
            clearTimeout(timer);
        }
        release();
    }
});

test("streams the whole response when the server ignores Range", async () => {
    const { url } = makeServer(
        () =>
            new Response(payload, {
                status: 200,
                headers: { "Content-Length": String(payload.byteLength) }
            })
    );
    const stream = await openRanges(url, { concurrency: 4, blockBytes: 128 });
    expect(stream.status).toBe(200);
    expect(stream.contentLength).toBe(payload.byteLength);
    expect(await collect(stream)).toEqual(payload);
});

test("falls back to plain GET when the range response has no validator", async () => {
    let requests = 0;
    const { url } = makeServer(request => {
        requests++;
        if (request.headers.get("range")) {
            const { start, end } = rangeOf(request);
            return new Response(payload.subarray(start, end + 1), {
                status: 206,
                headers: { "Content-Range": `bytes ${start}-${end}/${payload.byteLength}` }
            });
        }
        return new Response(payload, {
            status: 200,
            headers: { "Content-Length": String(payload.byteLength) }
        });
    });
    const stream = await openRanges(url, { concurrency: 4, blockBytes: 128 });
    expect(stream.status).toBe(200);
    expect(await collect(stream)).toEqual(payload);
    expect(requests).toBe(2);
});

test("rejects a malformed Content-Range", async () => {
    const { url } = makeServer(
        () =>
            new Response(payload.subarray(0, 128), {
                status: 206,
                headers: { "Content-Range": "bytes 0-127/*", ETag: etag }
            })
    );
    await expect(openRanges(url, { concurrency: 2, blockBytes: 128 })).rejects.toThrow(
        /Content-Range/
    );
});

test("rejects a short block instead of yielding short data", async () => {
    const { url } = makeServer(request => {
        const { start, end } = rangeOf(request);
        const block = payload.subarray(start, end + 1);
        const headers = rangeHeaders(request);
        if (start < 256) {
            return new Response(block, { status: 206, headers });
        }
        return new Response(
            new ReadableStream<Uint8Array>({
                start(controller) {
                    controller.enqueue(block.subarray(0, block.byteLength - 10));
                    controller.close();
                }
            }),
            { status: 206, headers }
        );
    });
    const stream = await openRanges(url, { concurrency: 2, blockBytes: 128 });
    await expect(collect(stream)).rejects.toThrow(/ended after|exceeded|Content-Length/);
});

test("fails closed when the ETag changes mid-download", async () => {
    const { url } = makeServer(request => {
        const { start } = rangeOf(request);
        return blockResponse(request, start === 0 ? etag : '"v2"');
    });
    const stream = await openRanges(url, { concurrency: 2, blockBytes: 128 });
    await expect(collect(stream)).rejects.toThrow(/ETag/);
});

test("bytesRead counts every downloaded byte exactly once", async () => {
    const { url } = makeServer(request => blockResponse(request));
    const stream = await openRanges(url, { concurrency: 2, blockBytes: 128 });
    let expected = stream.first.byteLength;
    expect(stream.bytesRead()).toBe(expected);
    for await (const chunk of stream.rest) {
        expected += chunk.byteLength;
        expect(stream.bytesRead()).toBe(expected);
    }
    expect(stream.bytesRead()).toBe(payload.byteLength);
});

test("cancelling the consumer stops new ranges", async () => {
    let requests = 0;
    const { url } = makeServer(async request => {
        requests++;
        const { start } = rangeOf(request);
        if (start > 0) {
            await Bun.sleep(50);
        }
        return blockResponse(request);
    });
    const stream = await openRanges(url, { concurrency: 4, blockBytes: 128 });
    const iterator = stream.rest[Symbol.asyncIterator]();
    const first = await iterator.next();
    expect(first.done).toBe(false);
    // A delivery can refill the window just before the yield; let it land.
    await Bun.sleep(150);
    const started = requests;
    await iterator.return?.();
    await Bun.sleep(100);
    expect(requests).toBe(started);
});

test("fills the window on a small archive with smaller follow-up ranges", async () => {
    const big = new Uint8Array(64 * 1024 * 1024);
    for (let i = 0; i < big.length; i++) big[i] = (i * 7) % 256;
    const requests: string[] = [];
    const { url } = makeServer(request => {
        requests.push(request.headers.get("range") ?? "");
        const { start, end } = rangeOf(request);
        return new Response(big.subarray(start, end + 1), {
            status: 206,
            headers: {
                "Content-Range": `bytes ${start}-${end}/${big.byteLength}`,
                "Content-Length": String(end - start + 1),
                ETag: etag
            }
        });
    });
    const stream = await openRanges(url, { concurrency: 16, blockBytes: 8 * 1024 * 1024 });
    expect(await collect(stream)).toEqual(big);
    // 8 MiB blocks would need eight requests; the remainder is split to fill 16.
    expect(requests.length).toBe(17);
});

test("range policy: explicit 2/4/8 on Linux Bun, Azure HTTPS hosts only", () => {
    expect(parseDownloadConcurrency(undefined)).toBe(1);
    expect(parseDownloadConcurrency("1")).toBe(1);
    expect(parseDownloadConcurrency("2")).toBe(2);
    expect(parseDownloadConcurrency("4")).toBe(4);
    expect(parseDownloadConcurrency("8")).toBe(8);
    expect(parseDownloadConcurrency("3")).toBe(3);
    expect(parseDownloadConcurrency("16")).toBe(16);
    expect(parseDownloadConcurrency("32")).toBe(32);
    expect(parseDownloadConcurrency("33")).toBe(1);
    expect(parseDownloadConcurrency("nope")).toBe(1);
    expect(rangeBlockBytes(8)).toBe(8 * 1024 * 1024);
    expect(rangeBlockBytes(4)).toBe(4 * 1024 * 1024);
    expect(rangeBlockBytes(2)).toBe(4 * 1024 * 1024);
});

test("the adaptive window grows when starved and shrinks when the consumer is the bottleneck", () => {
    expect(adaptWindow(8, 16, 5, 200)).toBe(9); // waited 200 ms for a block
    expect(adaptWindow(8, 16, 500, 20)).toBe(7); // consumer took 500 ms for 20 ms of download
    expect(adaptWindow(2, 16, 500, 20)).toBe(2); // never below two
    expect(adaptWindow(16, 16, 5, 200)).toBe(16); // capped at the window
    expect(adaptWindow(8, 16, 30, 30)).toBe(8); // balanced
});

test("parallel download defaults on GitHub-hosted Linux, macOS and Windows Bun", () => {
    const hosted = { GITHUB_ACTIONS: "true", RUNNER_ENVIRONMENT: "github-hosted" };
    expect(downloadConcurrency(hosted, "linux", true)).toBe(16);
    expect(downloadConcurrency({ ...hosted, FAST_CACHE_DOWNLOAD_CONCURRENCY: "8" }, "linux", true)).toBe(8);
    expect(downloadConcurrency({ ...hosted, FAST_CACHE_DOWNLOAD_CONCURRENCY: "1" }, "linux", true)).toBe(1);
    expect(downloadConcurrency(hosted, "linux", false)).toBe(1);
    expect(downloadConcurrency(hosted, "darwin", true)).toBe(8);
    expect(downloadConcurrency({ ...hosted, FAST_CACHE_DOWNLOAD_CONCURRENCY: "2" }, "darwin", true)).toBe(2);
    expect(downloadConcurrency(hosted, "win32", true)).toBe(8);
    expect(downloadConcurrency({ ...hosted, FAST_CACHE_DOWNLOAD_CONCURRENCY: "4" }, "win32", true)).toBe(4);
    expect(downloadConcurrency(hosted, "win32", false)).toBe(1);
    expect(downloadConcurrency({ GITHUB_ACTIONS: "true", RUNNER_ENVIRONMENT: "self-hosted" }, "darwin", true)).toBe(1);
    expect(downloadConcurrency({ GITHUB_ACTIONS: "true", RUNNER_ENVIRONMENT: "self-hosted" }, "linux", true)).toBe(1);
    expect(downloadConcurrency({ GITHUB_ACTIONS: "true", RUNNER_ENVIRONMENT: "self-hosted" }, "win32", true)).toBe(1);
    expect(isAzureBlobUrl("https://account.blob.core.windows.net/cache?sv=1")).toBe(true);
    expect(isAzureBlobUrl("http://account.blob.core.windows.net/cache")).toBe(false);
    expect(isAzureBlobUrl("https://account.blob.core.windows.net.evil.test/cache")).toBe(false);
    expect(isAzureBlobUrl("https://example.test/cache")).toBe(false);
});

function gatedBlockResponse(
    request: Request,
    buffer: Uint8Array,
    firstBytes: number,
    gate: Promise<void>
): Response {
    const { start, end } = rangeOf(request);
    const headers = {
        "Content-Range": `bytes ${start}-${end}/${buffer.byteLength}`,
        "Content-Length": String(end - start + 1),
        ETag: etag
    };
    return new Response(
        new ReadableStream<Uint8Array>({
            async start(controller) {
                const head = Math.min(firstBytes, end - start + 1);
                if (head > 0) {
                    controller.enqueue(buffer.subarray(start, start + head));
                }
                await gate;
                try {
                    if (head < end - start + 1) {
                        controller.enqueue(buffer.subarray(start + head, end + 1));
                    }
                    controller.close();
                } catch {
                    // The client aborted the slow attempt.
                }
            }
        }),
        { status: 206, headers }
    );
}

test("scheduled variants B and C use a small initial range and small prefix ranges", async () => {
    const ranges: string[] = [];
    const ifMatches: (string | null)[] = [];
    const { url } = makeServer(request => {
        ranges.push(request.headers.get("range") ?? "");
        ifMatches.push(request.headers.get("if-match"));
        return blockResponse(request);
    });
    setVariantEnv("BC", {
        FAST_CACHE_RANGE_INITIAL_BYTES: "64",
        FAST_CACHE_RANGE_PREFIX_RANGES: "1",
        FAST_CACHE_RANGE_PREFIX_BYTES: "64"
    });
    const stream = await openRanges(url, { concurrency: 4, blockBytes: 128 });
    expect(await collect(stream)).toEqual(payload);
    expect(stream.bytesRead()).toBe(payload.byteLength);
    expect(ranges[0]).toBe("bytes=0-63");
    expect(ifMatches[0]).toBeNull();
    expect(ranges).toContain("bytes=64-127");
    expect(ranges).toContain("bytes=128-255");
    for (let i = 1; i < ranges.length; i++) {
        expect(ifMatches[i]).toBe(etag);
    }
});

test("variant D prioritizes ranges near the consumer without dropping data", async () => {
    const starts: number[] = [];
    const { url } = makeServer(async request => {
        starts.push(rangeOf(request).start);
        return blockResponse(request);
    });
    setVariantEnv("D", { FAST_CACHE_RANGE_PRIORITY_AHEAD: "2" });
    const stream = await openRanges(url, { concurrency: 4, blockBytes: 128 });
    expect(await collect(stream)).toEqual(payload);
    expect(stream.bytesRead()).toBe(payload.byteLength);
    // With lookahead 2, the first request (start 0) starts only two follow-up
    // requests, not the full concurrency window of three.
    expect(starts.slice(0, 3).sort((a, b) => a - b)).toEqual([0, 128, 256]);
});

test("variant E splits only the unreceived remainder of a blocked range", async () => {
    const size = 16 * 1024;
    const big = new Uint8Array(size);
    for (let i = 0; i < big.length; i++) big[i] = (i * 29) % 256;
    let releaseSlow!: () => void;
    const gate = new Promise<void>(resolve => {
        releaseSlow = resolve;
    });
    releases.push(() => releaseSlow());
    const ranges: string[] = [];
    const { url } = makeServer(request => {
        const range = rangeOf(request);
        const label = `bytes=${range.start}-${range.end}`;
        ranges.push(label);
        if (range.start === 4096 && range.end === 5119 && ranges.filter(r => r === label).length === 1) {
            return gatedBlockResponse(request, big, 0, gate);
        }
        return new Response(big.subarray(range.start, range.end + 1), {
            status: 206,
            headers: {
                "Content-Range": `bytes ${range.start}-${range.end}/${big.byteLength}`,
                "Content-Length": String(range.end - range.start + 1),
                ETag: etag
            }
        });
    });
    setVariantEnv("E", {
        FAST_CACHE_RANGE_SLOW_MS: "20",
        FAST_CACHE_RANGE_SPLIT_PARTS: "2",
        FAST_CACHE_RANGE_RESERVE_CONNECTIONS: "1"
    });
    const stream = await openRanges(url, { concurrency: 3, blockBytes: 1024 });
    expect(await collect(stream)).toEqual(big);
    expect(stream.bytesRead()).toBe(big.byteLength);
    expect(ranges).toContain("bytes=4096-4607");
    expect(ranges).toContain("bytes=4608-5119");
    releaseSlow();
});

test("variant F hedges the unreceived remainder and adopts whichever completes", async () => {
    const size = 8 * 1024;
    const big = new Uint8Array(size);
    for (let i = 0; i < big.length; i++) big[i] = (i * 13) % 256;
    let releaseSlow!: () => void;
    const gate = new Promise<void>(resolve => {
        releaseSlow = resolve;
    });
    releases.push(() => releaseSlow());
    const requests: Array<{ range: string; ifMatch: string | null }> = [];
    const { url } = makeServer(request => {
        const range = rangeOf(request);
        requests.push({
            range: `bytes=${range.start}-${range.end}`,
            ifMatch: request.headers.get("if-match")
        });
        const slow =
            range.start === 2048 &&
            range.end === 4095 &&
            requests.filter(r => r.range === "bytes=2048-4095").length === 1;
        if (slow) {
            return gatedBlockResponse(request, big, 256, gate);
        }
        return new Response(big.subarray(range.start, range.end + 1), {
            status: 206,
            headers: {
                "Content-Range": `bytes ${range.start}-${range.end}/${big.byteLength}`,
                "Content-Length": String(range.end - range.start + 1),
                ETag: etag
            }
        });
    });
    setVariantEnv("F", {
        FAST_CACHE_RANGE_SLOW_MS: "20",
        FAST_CACHE_RANGE_MAX_HEDGES: "1",
        FAST_CACHE_RANGE_MAX_DUPLICATE_PCT: "50",
        FAST_CACHE_RANGE_RESERVE_CONNECTIONS: "1"
    });
    const stream = await openRanges(url, { concurrency: 3, blockBytes: 2048 });
    expect(await collect(stream)).toEqual(big);
    expect(stream.bytesRead()).toBe(big.byteLength);
    expect(requests).toContainEqual({
        range: "bytes=2304-4095",
        ifMatch: etag
    });
    releaseSlow();
});

test("variant E fails closed when a split part has a changed ETag", async () => {
    const size = 16 * 1024;
    const big = new Uint8Array(size);
    for (let i = 0; i < big.length; i++) big[i] = (i * 31) % 256;
    let releaseSlow!: () => void;
    const gate = new Promise<void>(resolve => {
        releaseSlow = resolve;
    });
    releases.push(() => releaseSlow());
    const seen = new Map<string, number>();
    const { url } = makeServer(request => {
        const range = rangeOf(request);
        const label = `bytes=${range.start}-${range.end}`;
        const count = (seen.get(label) ?? 0) + 1;
        seen.set(label, count);
        if (label === "bytes=2048-3071" && count === 1) {
            return gatedBlockResponse(request, big, 0, gate);
        }
        const changed = label.startsWith("bytes=2048-") || label.startsWith("bytes=2560-");
        return new Response(big.subarray(range.start, range.end + 1), {
            status: 206,
            headers: {
                "Content-Range": `bytes ${range.start}-${range.end}/${big.byteLength}`,
                "Content-Length": String(range.end - range.start + 1),
                ETag: changed ? `"v2"` : etag
            }
        });
    });
    setVariantEnv("E", {
        FAST_CACHE_RANGE_SLOW_MS: "20",
        FAST_CACHE_RANGE_SPLIT_PARTS: "2",
        FAST_CACHE_RANGE_RESERVE_CONNECTIONS: "1"
    });
    const stream = await openRanges(url, { concurrency: 3, blockBytes: 1024 });
    await expect(collect(stream)).rejects.toThrow(/ETag/);
    releaseSlow();
});

test("adaptive hedge decision uses transfer-time estimate, spare slot and duplicate budget", () => {
    const base = {
        isBlocking: true,
        remainingBytes: 4 * 1024 * 1024,
        minRemainingBytes: 1024 * 1024,
        targetBytesPerMs: 0,
        normalBytesPerMs: 8 * 1024,
        headerCostMs: 150,
        margin: 1.5,
        activePumps: 1,
        concurrency: 8,
        activeHedges: 0,
        maxConcurrentHedges: 1,
        totalHedges: 0,
        maxHedges: 4,
        duplicateSoFarBytes: 0,
        activeHedgeReservedBytes: 0,
        maxDuplicateBytes: 16 * 1024 * 1024
    };
    expect(adaptiveHedgeDecision(base)).toBe(true);
    expect(adaptiveHedgeDecision({ ...base, isBlocking: false })).toBe(false);
    expect(adaptiveHedgeDecision({ ...base, remainingBytes: 512 * 1024 })).toBe(false);
    expect(adaptiveHedgeDecision({ ...base, activePumps: 8 })).toBe(false);
    expect(adaptiveHedgeDecision({ ...base, activeHedges: 1 })).toBe(false);
    expect(adaptiveHedgeDecision({ ...base, duplicateSoFarBytes: 13 * 1024 * 1024 })).toBe(false);
    expect(adaptiveHedgeDecision({ ...base, maxHedges: 0 })).toBe(false);
    // At the normal rate the hedge can only add its connection/header cost.
    expect(
        adaptiveHedgeDecision({ ...base, targetBytesPerMs: 8 * 1024 })
    ).toBe(false);
    // Mildly slow but not enough to beat the measured GET cost.
    expect(
        adaptiveHedgeDecision({ ...base, targetBytesPerMs: 6 * 1024 })
    ).toBe(false);
    expect(
        adaptiveHedgeDecision({ ...base, targetBytesPerMs: 2 * 1024 })
    ).toBe(true);
});

test("variant H streams follow-range chunks before the whole range arrives", async () => {
    const big = new Uint8Array(1024);
    for (let i = 0; i < big.length; i++) big[i] = (i * 23) % 256;
    let release!: () => void;
    const gate = new Promise<void>(resolve => {
        release = resolve;
    });
    releases.push(() => release());
    const { url } = makeServer(request => {
        const range = rangeOf(request);
        if (range.start === 128 && range.end === 255) {
            return new Response(
                new ReadableStream<Uint8Array>({
                    async start(controller) {
                        controller.enqueue(big.subarray(128, 192));
                        await gate;
                        controller.enqueue(big.subarray(192, 256));
                        controller.close();
                    }
                }),
                {
                    status: 206,
                    headers: {
                        "Content-Range": "bytes 128-255/1024",
                        "Content-Length": "128",
                        ETag: etag
                    }
                }
            );
        }
        return new Response(big.subarray(range.start, range.end + 1), {
            status: 206,
            headers: {
                "Content-Range": `bytes ${range.start}-${range.end}/${big.byteLength}`,
                "Content-Length": String(range.end - range.start + 1),
                ETag: etag
            }
        });
    });
    setVariantEnv("H", { FAST_CACHE_RANGE_STREAM_CHUNK_BYTES: "64" });
    const stream = await openRanges(url, { concurrency: 3, blockBytes: 128 });
    const iterator = stream.rest[Symbol.asyncIterator]();
    // Drain any initial-range remainder first.
    let initialLeft = 128 - stream.first.byteLength;
    while (initialLeft > 0) {
        const next = await iterator.next();
        expect(next.done).toBe(false);
        initialLeft -= next.value.byteLength;
    }
    const firstFollow = await Promise.race([
        iterator.next(),
        new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("H waited for the full range")), 500)
        )
    ]);
    expect(firstFollow.done).toBe(false);
    expect(firstFollow.value).toEqual(big.subarray(128, 192));
    release();
    const parts: Uint8Array[] = [stream.first, firstFollow.value];
    for (;;) {
        const next = await iterator.next();
        if (next.done) break;
        parts.push(next.value);
    }
    const out = new Uint8Array(parts.reduce((sum, part) => sum + part.byteLength, 0));
    let offset = 0;
    for (const part of parts) {
        out.set(part, offset);
        offset += part.byteLength;
    }
    expect(out).toEqual(big);
});

test("variant H resumes a mid-range disconnect at the received offset with If-Match", async () => {
    const big = new Uint8Array(1024);
    for (let i = 0; i < big.length; i++) big[i] = (i * 41) % 256;
    const raw = await makeRawServer(big, (start, end, attempt) => {
        if (start === 256 && end === 511 && attempt === 1) {
            return { body: big.subarray(256, 356) };
        }
        return { body: big.subarray(start, end + 1) };
    });
    setVariantEnv("H", {
        FAST_CACHE_RANGE_MAX_RETRIES: "1",
        FAST_CACHE_RANGE_RETRY_DELAY_MS: "0"
    });
    const stream = await openRanges(raw.url, { concurrency: 2, blockBytes: 256 });
    expect(await collect(stream)).toEqual(big);
    expect(stream.bytesRead()).toBe(big.byteLength);
    expect(raw.requests).toContainEqual({ start: 356, end: 511, ifMatch: etag });
});

test("variant H fails closed when a retry sees a changed ETag", async () => {
    const big = new Uint8Array(1024);
    for (let i = 0; i < big.length; i++) big[i] = (i * 47) % 256;
    const raw = await makeRawServer(big, (start, end, attempt) => {
        if (start === 256 && end === 511 && attempt === 1) {
            return { body: big.subarray(256, 356) };
        }
        return {
            body: big.subarray(start, end + 1),
            etag: start === 356 ? '"v2"' : etag
        };
    });
    setVariantEnv("H", {
        FAST_CACHE_RANGE_MAX_RETRIES: "1",
        FAST_CACHE_RANGE_RETRY_DELAY_MS: "0"
    });
    const stream = await openRanges(raw.url, { concurrency: 2, blockBytes: 256 });
    await expect(collect(stream)).rejects.toThrow(/ETag/);
    expect(raw.requests.filter(r => r.start === 356)).toHaveLength(1);
});

test("variant H aborts in-flight ranges when the consumer fails after partial data", async () => {
    let requests = 0;
    const { url } = makeServer(async request => {
        requests++;
        const { start } = rangeOf(request);
        if (start > 0) await Bun.sleep(5);
        return blockResponse(request);
    });
    setVariantEnv("H");
    const stream = await openRanges(url, { concurrency: 4, blockBytes: 128 });
    let seen = 0;
    await expect(
        (async () => {
            for await (const chunk of stream.rest) {
                seen += chunk.byteLength;
                if (seen > 0) throw new Error("partial extraction failed");
            }
        })()
    ).rejects.toThrow("partial extraction failed");
    const after = requests;
    await Bun.sleep(80);
    expect(requests).toBe(after);
});

test("variant HF starts a cost-based hedge only when the slow range blocks", async () => {
    const big = new Uint8Array(4096);
    for (let i = 0; i < big.length; i++) big[i] = (i * 53) % 256;
    let release!: () => void;
    const gate = new Promise<void>(resolve => {
        release = resolve;
    });
    releases.push(() => release());
    const requests: Array<{ range: string; ifMatch: string | null }> = [];
    const { url } = makeServer(request => {
        const range = rangeOf(request);
        const label = `bytes=${range.start}-${range.end}`;
        requests.push({ range: label, ifMatch: request.headers.get("if-match") });
        if (range.start === 1024 && range.end === 2047) {
            return new Response(
                new ReadableStream<Uint8Array>({
                    async start(controller) {
                        controller.enqueue(big.subarray(1024, 1280));
                        await gate;
                        try {
                            controller.enqueue(big.subarray(1280, 2048));
                            controller.close();
                        } catch {
                            // primary was aborted after the hedge won
                        }
                    }
                }),
                {
                    status: 206,
                    headers: {
                        "Content-Range": "bytes 1024-2047/4096",
                        "Content-Length": "1024",
                        ETag: etag
                    }
                }
            );
        }
        return new Response(big.subarray(range.start, range.end + 1), {
            status: 206,
            headers: {
                "Content-Range": `bytes ${range.start}-${range.end}/${big.byteLength}`,
                "Content-Length": String(range.end - range.start + 1),
                ETag: etag
            }
        });
    });
    setVariantEnv("HF", {
        FAST_CACHE_RANGE_MAX_RETRIES: "0",
        FAST_CACHE_ADAPTIVE_HEDGE_MIN_REMAINING_BYTES: "256",
        FAST_CACHE_ADAPTIVE_HEDGE_RATE_WINDOW_MS: "20",
        FAST_CACHE_ADAPTIVE_HEDGE_POLL_MS: "10",
        FAST_CACHE_ADAPTIVE_HEDGE_MARGIN: "1.2",
        FAST_CACHE_RANGE_MAX_DUPLICATE_PCT: "50",
        FAST_CACHE_ADAPTIVE_HEDGE_MAX_HEDGES: "2",
        FAST_CACHE_ADAPTIVE_HEDGE_MAX_CONCURRENT: "1"
    });
    const stream = await openRanges(url, { concurrency: 3, blockBytes: 1024 });
    const out = await Promise.race([
        collect(stream),
        new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("HF did not hedge the blocked range")), 1000)
        )
    ]);
    expect(out).toEqual(big);
    expect(requests.some(r => r.range === "bytes=1280-2047" && r.ifMatch === etag)).toBe(true);
});

test("variant HF does not hedge when the remaining bytes are below the minimum", async () => {
    const big = new Uint8Array(4096);
    for (let i = 0; i < big.length; i++) big[i] = (i * 59) % 256;
    let release!: () => void;
    const gate = new Promise<void>(resolve => {
        release = resolve;
    });
    releases.push(() => release());
    const slowRequests: string[] = [];
    const { url } = makeServer(request => {
        const range = rangeOf(request);
        if (range.start >= 1024 && range.end <= 2047) {
            slowRequests.push(`bytes=${range.start}-${range.end}`);
        }
        if (range.start === 1024 && range.end === 2047) {
            return new Response(
                new ReadableStream<Uint8Array>({
                    async start(controller) {
                        controller.enqueue(big.subarray(1024, 1792));
                        await gate;
                        try {
                            controller.enqueue(big.subarray(1792, 2048));
                            controller.close();
                        } catch {
                            // aborted
                        }
                    }
                }),
                {
                    status: 206,
                    headers: {
                        "Content-Range": "bytes 1024-2047/4096",
                        "Content-Length": "1024",
                        ETag: etag
                    }
                }
            );
        }
        return new Response(big.subarray(range.start, range.end + 1), {
            status: 206,
            headers: {
                "Content-Range": `bytes ${range.start}-${range.end}/${big.byteLength}`,
                "Content-Length": String(range.end - range.start + 1),
                ETag: etag
            }
        });
    });
    setVariantEnv("HF", {
        FAST_CACHE_RANGE_MAX_RETRIES: "0",
        FAST_CACHE_ADAPTIVE_HEDGE_MIN_REMAINING_BYTES: "512",
        FAST_CACHE_ADAPTIVE_HEDGE_RATE_WINDOW_MS: "20",
        FAST_CACHE_ADAPTIVE_HEDGE_POLL_MS: "10",
        FAST_CACHE_ADAPTIVE_HEDGE_MARGIN: "1.2",
        FAST_CACHE_RANGE_MAX_DUPLICATE_PCT: "50"
    });
    const stream = await openRanges(url, { concurrency: 3, blockBytes: 1024 });
    const collecting = collect(stream);
    await Bun.sleep(120);
    expect(slowRequests).toEqual(["bytes=1024-2047"]);
    release();
    expect(await collecting).toEqual(big);
});
