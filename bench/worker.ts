/**
 * Benchmark worker. Each mode runs in its own process so peak RSS is isolated.
 */
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { createArchiveStream } from "../src/archive/writer";
import { compressIterable, createDecompressor, waitForDrain } from "../src/archive/compression";
import { TarExtractor } from "../src/archive/reader";
import { resolvePaths } from "../src/archive/paths";
import { openDownload } from "../src/cache/http";
import { extractTarShards } from "../src/archive/parallelRestore";
import { saveCache } from "../src/cache/save";
import { CompressionMethod } from "../src/constants";
import * as metrics from "../src/metrics";

if (!process.env["FAST_CACHE_FRAGMENT_READY"]) {
    process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
    process.env["FAST_CACHE_FRAGMENT_SCRIPT"] = fileURLToPath(
        new URL("../src/cli.ts", import.meta.url)
    );
}

function arg(name: string, fallback?: string): string {
    const index = process.argv.indexOf(`--${name}`);
    const value = index >= 0 ? process.argv[index + 1] : fallback;
    if (value === undefined) {
        throw new Error(`missing --${name}`);
    }
    return value;
}

async function writeAll(iterable: AsyncIterable<Uint8Array>, file: string): Promise<number> {
    const stream = createWriteStream(file, { highWaterMark: 1024 * 1024 });
    let bytes = 0;
    for await (const chunk of iterable) {
        bytes += chunk.byteLength;
        if (!stream.write(chunk)) {
            await new Promise<void>(resolve => stream.once("drain", resolve));
        }
    }
    await new Promise<void>((resolve, reject) => stream.end(err => (err ? reject(err) : resolve())));
    return bytes;
}

async function saveOurs(workspace: string, archive: string, method: CompressionMethod): Promise<void> {
    const roots = (await resolvePaths(["tree"], workspace)).roots;
    metrics.start("save.pack");
    const source = createArchiveStream({ workspace, roots });
    const compressed = compressIterable(source, method, bytes => metrics.addBytes("archive.uncompressed", bytes));
    metrics.start("save.write");
    try {
        const size = await writeAll(compressed, archive);
        metrics.end("save.write", { bytes: size });
        metrics.setMeta("archiveBytes", size);
    } finally {
        metrics.end("save.pack");
    }
}

async function restoreOurs(workspace: string, archive: string, format: "zstd" | "gzip"): Promise<void> {
    const destination = path.join(workspace, "out");
    await mkdir(destination, { recursive: true });
    const extractor = new TarExtractor({ destination, concurrency: parseInt(Bun.env["FAST_CACHE_EXTRACT_CONCURRENCY"] ?? "64", 10) });
    metrics.start("restore.stream");
    const source = createReadStream(archive, { highWaterMark: 1024 * 1024 });
    const decompressor = createDecompressor(format);
    let readWaitMs = 0;
    let decompressWaitMs = 0;
    let extractWriteMs = 0;
    if (!decompressor) {
        const iterator = source[Symbol.asyncIterator]();
        while (true) {
            const waitStart = performance.now();
            const next = await iterator.next();
            readWaitMs += performance.now() - waitStart;
            if (next.done) break;
            const extractStart = performance.now();
            await extractor.write(next.value);
            extractWriteMs += performance.now() - extractStart;
        }
    } else {
        const consumer = (async () => {
            const iterator = decompressor[Symbol.asyncIterator]();
            while (true) {
                const waitStart = performance.now();
                const next = await iterator.next();
                decompressWaitMs += performance.now() - waitStart;
                if (next.done) break;
                const extractStart = performance.now();
                await extractor.write(next.value as Uint8Array);
                extractWriteMs += performance.now() - extractStart;
            }
        })();
        consumer.catch(err => decompressor.destroy(err as Error));
        try {
            const iterator = source[Symbol.asyncIterator]();
            while (true) {
                const waitStart = performance.now();
                const next = await iterator.next();
                readWaitMs += performance.now() - waitStart;
                if (next.done) break;
                if (!decompressor.write(next.value)) {
                    await waitForDrain(decompressor);
                }
            }
            decompressor.end();
            await consumer;
        } finally {
            metrics.end("restore.stream");
        }
    }
    metrics.setMeta("readWaitMs", readWaitMs);
    metrics.setMeta("decompressWaitMs", decompressWaitMs);
    metrics.setMeta("extractWriteMs", extractWriteMs);
    const finishStart = performance.now();
    const stats = await extractor.finish();
    metrics.setMeta("finishMs", performance.now() - finishStart);
    metrics.setMeta("entries", stats.entries);
    metrics.setMeta("files", stats.files);
    metrics.setMeta("bufferPeak", stats.maxBufferedBytes);
    metrics.setMeta("maxActiveFiles", stats.maxActiveFiles);
}

async function saveHttp(workspace: string): Promise<void> {
    const base = () => `http://127.0.0.1:${server.port}`;
    const server = Bun.serve({
        port: 0,
        async fetch(request) {
            const url = new URL(request.url);
            if (url.pathname.endsWith("/CreateCacheEntry")) {
                return Response.json({ ok: true, signed_upload_url: `${base()}/blob` });
            }
            if (url.pathname.endsWith("/FinalizeCacheEntryUpload")) {
                return Response.json({ ok: true, entry_id: "1" });
            }
            if (url.pathname === "/blob") {
                await request.arrayBuffer();
                return new Response(null, { status: 201 });
            }
            return new Response("unexpected", { status: 500 });
        }
    });
    process.env["GITHUB_WORKSPACE"] = workspace;
    process.env["GITHUB_REF"] = "refs/heads/bench";
    process.env["GITHUB_SERVER_URL"] = "https://github.com";
    process.env["ACTIONS_CACHE_SERVICE_V2"] = "1";
    process.env["ACTIONS_RESULTS_URL"] = base();
    process.env["ACTIONS_RUNTIME_TOKEN"] = "bench";
    try {
        await saveCache(["tree"], `bench-${Date.now()}`);
    } finally {
        server.stop(true);
    }
}


async function restoreShards(workspace: string, archive: string, format: "zstd" | "gzip"): Promise<void> {
    const { mkdtemp, rm } = await import("node:fs/promises");
    const os = await import("node:os");
    const temp = await mkdtemp(path.join(os.tmpdir(), "fast-cache-bench-shards-"));
    const tarPath = path.join(temp, "cache.tar");
    const sink = createWriteStream(tarPath, { highWaterMark: 1024 * 1024 });
    const decompressor = createDecompressor(format)!;
    const source = createReadStream(archive, { highWaterMark: 1024 * 1024 });
    const consumer = (async () => {
        for await (const chunk of decompressor) {
            if (!sink.write(chunk as Uint8Array)) {
                await new Promise<void>((resolve, reject) => {
                    sink.once("drain", resolve);
                    sink.once("error", reject);
                });
            }
        }
    })();
    consumer.catch(err => decompressor.destroy(err as Error));
    try {
        for await (const chunk of source) {
            if (!decompressor.write(chunk)) {
                await waitForDrain(decompressor);
            }
        }
        decompressor.end();
        await consumer;
        await new Promise<void>((resolve, reject) =>
            sink.end(error => (error ? reject(error) : resolve()))
        );
        const destination = path.join(workspace, "out");
        await mkdir(destination, { recursive: true });
        metrics.start("restore.shards");
        await extractTarShards(tarPath, destination, [], 4);
        metrics.end("restore.shards");
    } finally {
        await rm(temp, { recursive: true, force: true });
    }
}

async function downloadOurs(workspace: string, archive: string, format: "zstd" | "gzip"): Promise<void> {
    const data = await readFile(archive);
    const server = Bun.serve({
        port: 0,
        fetch() {
            return new Response(data, { headers: { "content-length": String(data.byteLength) } });
        }
    });
    const destination = path.join(workspace, "out");
    await mkdir(destination, { recursive: true });
    const extractor = new TarExtractor({ destination, concurrency: parseInt(Bun.env["FAST_CACHE_EXTRACT_CONCURRENCY"] ?? "64", 10) });
    metrics.start("download.connect");
    const stream = await openDownload(`http://127.0.0.1:${server.port}/cache`);
    metrics.end("download.connect");
    const decompressor = createDecompressor(format)!;
    let downloadWaitMs = 0;
    let decompressWaitMs = 0;
    let extractWriteMs = 0;
    const consumer = (async () => {
        const iterator = decompressor[Symbol.asyncIterator]();
        while (true) {
            const waitStart = performance.now();
            const next = await iterator.next();
            decompressWaitMs += performance.now() - waitStart;
            if (next.done) break;
            const extractStart = performance.now();
            await extractor.write(next.value as Uint8Array);
            extractWriteMs += performance.now() - extractStart;
        }
    })();
    consumer.catch(err => decompressor.destroy(err as Error));
    metrics.start("download.stream");
    try {
        if (stream.first.byteLength > 0) {
            decompressor.write(stream.first);
        }
        const iterator = stream.rest[Symbol.asyncIterator]();
        while (true) {
            const waitStart = performance.now();
            const next = await iterator.next();
            downloadWaitMs += performance.now() - waitStart;
            if (next.done) break;
            if (!decompressor.write(next.value)) {
                await waitForDrain(decompressor);
            }
        }
        decompressor.end();
        await consumer;
    } finally {
        metrics.end("download.stream");
        server.stop(true);
    }
    metrics.setMeta("downloadWaitMs", downloadWaitMs);
    metrics.setMeta("decompressWaitMs", decompressWaitMs);
    metrics.setMeta("extractWriteMs", extractWriteMs);
    const stats = await extractor.finish();
}

const mode = arg("mode");
const workspace = path.resolve(arg("workspace"));
const archive = path.resolve(arg("archive"));
const method = (arg("method", "zstd") === "gzip" ? CompressionMethod.Gzip : CompressionMethod.ZstdWithoutLong);
metrics.begin();
try {
    switch (mode) {
        case "save-ours":
            await saveOurs(workspace, archive, method);
            break;
        case "restore-ours":
            await restoreOurs(workspace, archive, method === CompressionMethod.Gzip ? "gzip" : "zstd");
            break;
        case "restore-shards":
            await restoreShards(workspace, archive, method === CompressionMethod.Gzip ? "gzip" : "zstd");
            break;
        case "download-ours":
            await downloadOurs(workspace, archive, method === CompressionMethod.Gzip ? "gzip" : "zstd");
            break;
        case "save-http":
            await saveHttp(workspace);
            break;
        default:
            throw new Error(`unknown mode ${mode}`);
    }
} finally {
    if (Bun.env["FAST_CACHE_GC_AFTER"] === "1") {
        Bun.gc(true);
        console.error("after-gc", JSON.stringify(process.memoryUsage()));
    }
    metrics.finish();
}
