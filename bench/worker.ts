/**
 * Benchmark worker. Each mode runs in its own process so peak RSS is isolated.
 */
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import * as path from "node:path";

import { createTarStream } from "../src/archive/writer";
import { compressIterable, createDecompressor } from "../src/archive/compression";
import { TarExtractor } from "../src/archive/reader";
import { resolvePaths } from "../src/archive/paths";
import { openDownload } from "../src/cache/http";
import { CompressionMethod } from "../src/constants";
import * as metrics from "../src/metrics";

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
    const source = createTarStream({ workspace, roots });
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
    if (!decompressor) {
        for await (const chunk of source) {
            await extractor.write(chunk);
        }
    } else {
        const consumer = (async () => {
            for await (const chunk of decompressor) {
                await extractor.write(chunk as Uint8Array);
            }
        })();
        consumer.catch(err => decompressor.destroy(err as Error));
        try {
            for await (const chunk of source) {
                if (!decompressor.write(chunk)) {
                    await new Promise<void>((resolve, reject) => {
                        decompressor.once("drain", resolve);
                        decompressor.once("error", reject);
                    });
                }
            }
            decompressor.end();
            await consumer;
        } finally {
            metrics.end("restore.stream");
        }
    }
    const stats = await extractor.finish();
    metrics.setMeta("entries", stats.entries);
    metrics.setMeta("files", stats.files);
    metrics.setMeta("bufferPeak", stats.maxBufferedBytes);
    metrics.setMeta("maxActiveFiles", stats.maxActiveFiles);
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
    const consumer = (async () => {
        for await (const chunk of decompressor) {
            await extractor.write(chunk as Uint8Array);
        }
    })();
    consumer.catch(err => decompressor.destroy(err as Error));
    metrics.start("download.stream");
    try {
        if (stream.first.byteLength > 0) {
            decompressor.write(stream.first);
        }
        for await (const chunk of stream.rest) {
            if (!decompressor.write(chunk)) {
                await new Promise<void>((resolve, reject) => {
                    decompressor.once("drain", resolve);
                    decompressor.once("error", reject);
                });
            }
        }
        decompressor.end();
        await consumer;
    } finally {
        metrics.end("download.stream");
        server.stop(true);
    }
    await extractor.finish();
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
        case "download-ours":
            await downloadOurs(workspace, archive, method === CompressionMethod.Gzip ? "gzip" : "zstd");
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
