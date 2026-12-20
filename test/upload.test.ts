import { afterAll, expect, test } from "bun:test";

import { AzureBlockSink, ChunkUploadSink } from "../src/cache/http";

const blocks = new Map<string, Map<string, Buffer>>();
const blobs = new Map<string, Buffer>();
let lastBlockList = "";
let flakyFailures = 0;

const server = Bun.serve({
    port: 0,
    async fetch(request) {
        const url = new URL(request.url);
        const id = url.pathname.split("/").pop() ?? "default";
        const comp = url.searchParams.get("comp");
        if (comp === "block") {
            const blockId = url.searchParams.get("blockid")!;
            let map = blocks.get(id);
            if (!map) {
                map = new Map<string, Buffer>();
                blocks.set(id, map);
            }
            map.set(blockId, Buffer.from(await request.arrayBuffer()));
            return new Response(null, { status: 201 });
        }
        if (comp === "blocklist") {
            lastBlockList = await request.text();
            const ids = [...lastBlockList.matchAll(/<Latest>([^<]+)<\/Latest>/g)].map(m => m[1]);
            const map = blocks.get(id)!;
            blobs.set(id, Buffer.concat(ids.map(blockId => map.get(blockId)!)));
            return new Response(null, { status: 201 });
        }
        if (request.method === "PATCH") {
            if (id.startsWith("flaky") && flakyFailures < 1) {
                flakyFailures++;
                return new Response("try again", { status: 503 });
            }
            const range = request.headers.get("content-range")!;
            const start = Number(/bytes (\d+)-/.exec(range)![1]);
            let map = blocks.get(id);
            if (!map) {
                map = new Map<string, Buffer>();
                blocks.set(id, map);
            }
            map.set(String(start).padStart(16, "0"), Buffer.from(await request.arrayBuffer()));
            return new Response(null, { status: 204 });
        }
        if (request.method === "PUT") {
            blobs.set(id, Buffer.from(await request.arrayBuffer()));
            return new Response(null, { status: 201 });
        }
        return new Response("unexpected", { status: 500 });
    }
});

afterAll(() => server.stop(true));

test("AzureBlockSink uses a single Put Blob for small payloads", async () => {
    const data = Buffer.from("small payload");
    const sink = new AzureBlockSink(`http://127.0.0.1:${server.port}/blob/single`, {
        blockSize: 1024 * 1024
    });
    await sink.write(data);
    const result = await sink.finish();
    expect(result.size).toBe(data.byteLength);
    expect(blobs.get("single")).toEqual(data);
});

test("AzureBlockSink uploads and commits an ordered block list", async () => {
    const data = Buffer.alloc(9 * 1024 * 1024);
    for (let i = 0; i < data.length; i++) {
        data[i] = i % 251;
    }
    const sink = new AzureBlockSink(`http://127.0.0.1:${server.port}/blob/blocks`, {
        blockSize: 4 * 1024 * 1024,
        concurrency: 2
    });
    await sink.write(data);
    const result = await sink.finish();
    expect(result.size).toBe(data.byteLength);
    expect(blobs.get("blocks")).toEqual(data);
    expect(lastBlockList.match(/<Latest>/g)?.length).toBe(3);
});

test("ChunkUploadSink uploads ranged PATCH chunks in order", async () => {
    const data = Buffer.alloc(200 * 1024);
    for (let i = 0; i < data.length; i++) {
        data[i] = (i * 7) % 256;
    }
    const sink = new ChunkUploadSink(`http://127.0.0.1:${server.port}/chunks`, {
        uploadChunkSize: 64 * 1024,
        concurrency: 2
    });
    await sink.write(data);
    const result = await sink.finish();
    expect(result.size).toBe(data.byteLength);
    const parts = blocks.get("chunks")!;
    const ordered = [...parts.entries()]
        .sort((a, b) => Number(a[0]) - Number(b[0]))
        .map(([, value]) => value);
    expect(Buffer.concat(ordered)).toEqual(data);
});

test("ChunkUploadSink retries a transient server error", async () => {
    flakyFailures = 0;
    const data = Buffer.alloc(64 * 1024, 7);
    const sink = new ChunkUploadSink(`http://127.0.0.1:${server.port}/flaky`, {
        uploadChunkSize: 64 * 1024,
        concurrency: 1
    });
    await sink.write(data);
    const result = await sink.finish();
    expect(result.size).toBe(data.byteLength);
    expect(flakyFailures).toBe(1);
    const stored = [...blocks.get("flaky")!.entries()]
        .sort((a, b) => Number(a[0]) - Number(b[0]))
        .map(([, value]) => value);
    expect(Buffer.concat(stored)).toEqual(data);
});

test("ChunkUploadSink retries with the same owned buffer", async () => {
    flakyFailures = 0;
    const data = Buffer.alloc(64 * 1024, 9);
    const sink = new ChunkUploadSink(`http://127.0.0.1:${server.port}/flaky-owned`, {
        uploadChunkSize: 64 * 1024,
        concurrency: 1
    });
    await sink.write(data, { owned: true });
    const result = await sink.finish();
    expect(result.size).toBe(data.byteLength);
    expect(flakyFailures).toBe(1);
    const stored = [...blocks.get("flaky-owned")!.entries()]
        .sort((a, b) => Number(a[0]) - Number(b[0]))
        .map(([, value]) => value);
    expect(Buffer.concat(stored)).toEqual(data);
});

test("AzureBlockSink streams owned chunks across block boundaries", async () => {
    const chunks: Buffer[] = [];
    for (let i = 0; i < 10; i++) {
        chunks.push(Buffer.alloc(900 * 1024, i + 1));
    }
    const expected = Buffer.concat(chunks);
    const sink = new AzureBlockSink(`http://127.0.0.1:${server.port}/blob/owned`, {
        blockSize: 4 * 1024 * 1024,
        concurrency: 2
    });
    for (const chunk of chunks) {
        await sink.write(chunk, { owned: true });
    }
    const result = await sink.finish();
    expect(result.size).toBe(expected.byteLength);
    expect(blobs.get("owned")).toEqual(expected);
});

test("AzureBlockSink copies borrowed chunks before the writer reuses them", async () => {
    const original = Buffer.alloc(100 * 1024, 0x33);
    const expected = Buffer.from(original);
    const sink = new AzureBlockSink(`http://127.0.0.1:${server.port}/blob/borrowed`, {
        blockSize: 4 * 1024 * 1024
    });
    await sink.write(original);
    original.fill(0x44);
    await sink.finish();
    expect(blobs.get("borrowed")).toEqual(expected);
});

test("AzureBlockSink copies small owned slices that would pin a large buffer", async () => {
    const large = Buffer.alloc(1024 * 1024, 0x11);
    const slice = large.subarray(4096, 4096 + 256);
    const expected = Buffer.from(slice);
    const sink = new AzureBlockSink(`http://127.0.0.1:${server.port}/blob/compacted`, {
        blockSize: 4 * 1024 * 1024
    });
    await sink.write(slice, { owned: true });
    large.fill(0x22);
    await sink.finish();
    expect(blobs.get("compacted")).toEqual(expected);
});

test("early HTTP responses do not recycle borrowed block buffers", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => new Response(null, { status: 201 })) as typeof fetch;
    try {
        const data = Buffer.alloc(64 * 1024, 7);
        const sink = new ChunkUploadSink("http://127.0.0.1:1/early", {
            uploadChunkSize: 64 * 1024,
            concurrency: 1
        });
        await sink.write(data);
        await sink.write(data);
        await sink.finish();
        const stats = (
            sink as unknown as { builder: { stats(): Record<string, number> } }
        ).builder.stats();
        expect(stats.uploadBufferPoolCapacity).toBe(2);
        expect(stats.uploadBufferPoolAllocated).toBe(2);
        expect(stats.uploadBufferPoolQuarantined).toBe(2);
        // Repeated quarantines consume the fixed pool instead of growing it.
        await expect(sink.write(data)).rejects.toThrow(/pool exhausted/);
        const after = (
            sink as unknown as { builder: { stats(): Record<string, number> } }
        ).builder.stats();
        expect(after.uploadBufferPoolAllocated).toBe(2);
        expect(after.uploadBufferPoolQuarantined).toBe(2);
    } finally {
        globalThis.fetch = originalFetch;
    }
});

test("slow uploads keep at most concurrency blocks in flight and recycle the pool", async () => {
    const originalFetch = globalThis.fetch;
    let active = 0;
    let maxActive = 0;
    globalThis.fetch = ((_input: RequestInfo | URL, init?: RequestInit) => {
        active++;
        maxActive = Math.max(maxActive, active);
        const reader = (init!.body as ReadableStream<Uint8Array>).getReader();
        return (async () => {
            while (!(await reader.read()).done) {
                // Drain the streamed body slowly.
            }
            await Bun.sleep(15);
            active--;
            return new Response(null, { status: 204 });
        })();
    }) as typeof fetch;
    try {
        const sink = new ChunkUploadSink("http://127.0.0.1:1/slow", {
            uploadChunkSize: 64 * 1024,
            concurrency: 2
        });
        for (let i = 0; i < 8; i++) {
            await sink.write(Buffer.alloc(64 * 1024, i + 1));
        }
        await sink.finish();
        const stats = (
            sink as unknown as { builder: { stats(): Record<string, number> } }
        ).builder.stats();
        expect(maxActive).toBeLessThanOrEqual(2);
        expect(stats.uploadBufferPoolAllocated).toBeLessThanOrEqual(3);
        expect(stats.uploadBufferPoolQuarantined).toBe(0);
    } finally {
        globalThis.fetch = originalFetch;
    }
});

test("aborting an upload rejects and quarantines its in-flight block", async () => {
    const originalFetch = globalThis.fetch;
    const controller = new AbortController();
    globalThis.fetch = ((_input: RequestInfo | URL, init?: RequestInit) => {
        return new Promise<Response>((_, reject) => {
            const fail = () => reject(new DOMException("aborted", "AbortError"));
            if (init?.signal?.aborted) {
                fail();
                return;
            }
            init?.signal?.addEventListener("abort", fail, { once: true });
        });
    }) as typeof fetch;
    try {
        const sink = new ChunkUploadSink("http://127.0.0.1:1/abort", {
            uploadChunkSize: 64 * 1024,
            concurrency: 1,
            signal: controller.signal
        });
        const writing = sink.write(Buffer.alloc(64 * 1024, 3));
        controller.abort();
        await expect(writing).rejects.toThrow();
        const stats = (
            sink as unknown as { builder: { stats(): Record<string, number> } }
        ).builder.stats();
        expect(stats.uploadBufferPoolAllocated).toBe(1);
        expect(stats.uploadBufferPoolQuarantined).toBe(1);
    } finally {
        globalThis.fetch = originalFetch;
    }
});
