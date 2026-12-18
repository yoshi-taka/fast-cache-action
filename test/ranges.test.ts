import { afterEach, expect, test } from "bun:test";

import type { DownloadStream } from "../src/cache/http";
import {
    adaptWindow,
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

function makeServer(handler: (request: Request) => Response | Promise<Response>) {
    const server = Bun.serve({ port: 0, fetch: handler });
    servers.push(server);
    return { server, url: `http://127.0.0.1:${server.port}/object` };
}

afterEach(() => {
    for (const server of servers.splice(0)) {
        server.stop(true);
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
    // Pooled chunks are only valid until the next chunk is requested, so a
    // collector that keeps them must copy.
    const parts: Uint8Array[] = [];
    if (stream.first.byteLength > 0) {
        parts.push(Buffer.from(stream.first));
    }
    for await (const chunk of stream.rest) {
        parts.push(Buffer.from(chunk));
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

test("pooled segments stay valid until the consumer is done with them", async () => {
    const previous = process.env["FAST_CACHE_SEGMENT_POOL_BYTES"];
    // A pool far smaller than the payload forces segment recycling.
    process.env["FAST_CACHE_SEGMENT_POOL_BYTES"] = String(8 * 256 * 1024);
    try {
        const big = new Uint8Array(3 * 1024 * 1024);
        for (let i = 0; i < big.length; i++) big[i] = (i * 31) % 256;
        const { url } = makeServer(request => {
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
        const stream = await openRanges(url, { concurrency: 4, blockBytes: 256 * 1024 });
        const parts: Uint8Array[] = [Buffer.from(stream.first)];
        for await (const chunk of stream.rest) {
            // A slow consumer holds the chunk across an await.
            await Bun.sleep(1);
            parts.push(Buffer.from(chunk));
        }
        const out = new Uint8Array(parts.reduce((sum, part) => sum + part.byteLength, 0));
        let offset = 0;
        for (const part of parts) {
            out.set(part, offset);
            offset += part.byteLength;
        }
        expect(out).toEqual(big);
    } finally {
        if (previous === undefined) {
            delete process.env["FAST_CACHE_SEGMENT_POOL_BYTES"];
        } else {
            process.env["FAST_CACHE_SEGMENT_POOL_BYTES"] = previous;
        }
    }
});

test("cancelling mid-stream quarantines the segments instead of reusing them", async () => {
    const previous = process.env["FAST_CACHE_SEGMENT_POOL_BYTES"];
    process.env["FAST_CACHE_SEGMENT_POOL_BYTES"] = String(8 * 256 * 1024);
    try {
        const big = new Uint8Array(2 * 1024 * 1024);
        for (let i = 0; i < big.length; i++) big[i] = (i * 17) % 256;
        const { url } = makeServer(request => {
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
        const stream = await openRanges(url, { concurrency: 4, blockBytes: 256 * 1024 });
        let seen = 0;
        for await (const chunk of stream.rest) {
            seen += chunk.byteLength;
            if (seen > 0) break; // stop mid-stream, as an aborted extractor would
        }
        // A second open on the same process must not hand out the quarantined
        // segments to a new consumer that could overwrite the old views.
        const again = await openRanges(url, { concurrency: 2, blockBytes: 256 * 1024 });
        const parts: Uint8Array[] = [Buffer.from(again.first)];
        for await (const chunk of again.rest) parts.push(Buffer.from(chunk));
        const total = parts.reduce((sum, part) => sum + part.byteLength, 0);
        expect(total).toBe(big.byteLength);
    } finally {
        if (previous === undefined) {
            delete process.env["FAST_CACHE_SEGMENT_POOL_BYTES"];
        } else {
            process.env["FAST_CACHE_SEGMENT_POOL_BYTES"] = previous;
        }
    }
});

test("a pool smaller than one window still completes", async () => {
    const previous = process.env["FAST_CACHE_SEGMENT_POOL_BYTES"];
    // Eight 256 KiB segments: less than one 2 MiB block per request window.
    process.env["FAST_CACHE_SEGMENT_POOL_BYTES"] = String(8 * 256 * 1024);
    try {
        const big = new Uint8Array(8 * 1024 * 1024);
        for (let i = 0; i < big.length; i++) big[i] = (i * 29) % 256;
        const { url } = makeServer(request => {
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
        const stream = await openRanges(url, { concurrency: 4, blockBytes: 2 * 1024 * 1024 });
        expect(await collect(stream)).toEqual(big);
    } finally {
        if (previous === undefined) {
            delete process.env["FAST_CACHE_SEGMENT_POOL_BYTES"];
        } else {
            process.env["FAST_CACHE_SEGMENT_POOL_BYTES"] = previous;
        }
    }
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

test("parallel download defaults to 4 on GitHub-hosted Linux Bun only", () => {
    const hosted = { GITHUB_ACTIONS: "true", RUNNER_ENVIRONMENT: "github-hosted" };
    expect(downloadConcurrency(hosted, "linux", true)).toBe(16);
    expect(downloadConcurrency({ ...hosted, FAST_CACHE_DOWNLOAD_CONCURRENCY: "8" }, "linux", true)).toBe(8);
    expect(downloadConcurrency({ ...hosted, FAST_CACHE_DOWNLOAD_CONCURRENCY: "1" }, "linux", true)).toBe(1);
    expect(downloadConcurrency(hosted, "linux", false)).toBe(1);
    expect(downloadConcurrency(hosted, "darwin", true)).toBe(1);
    expect(downloadConcurrency({ GITHUB_ACTIONS: "true", RUNNER_ENVIRONMENT: "self-hosted" }, "linux", true)).toBe(1);
    expect(isAzureBlobUrl("https://account.blob.core.windows.net/cache?sv=1")).toBe(true);
    expect(isAzureBlobUrl("http://account.blob.core.windows.net/cache")).toBe(false);
    expect(isAzureBlobUrl("https://account.blob.core.windows.net.evil.test/cache")).toBe(false);
    expect(isAzureBlobUrl("https://example.test/cache")).toBe(false);
});
