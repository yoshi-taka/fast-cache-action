/**
 * Benchmark worker. Each mode runs in its own process so peak RSS is isolated.
 */
import { createReadStream, createWriteStream } from "node:fs";
import {
    closeSync,
    lstatSync,
    openSync,
    readdirSync,
    readSync
} from "node:fs";
import { mkdir, readFile, stat } from "node:fs/promises";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { createArchiveStream } from "../src/archive/writer";
import { createFramedArchiveStream, isSkippableMagic } from "../src/archive/framed";
import { feedFramedStream } from "../src/archive/framedRestore";
import { compressIterable, createDecompressor, createSaveCompressor, waitForDrain } from "../src/archive/compression";
import { TarExtractor } from "../src/archive/reader";
import { resolvePaths } from "../src/archive/paths";
import {
    createNativeWalker,
    decodeWalkBatch,
    WALK_COUNTERS,
    type NativeWalker
} from "../src/archive/nativeWalk";
import { openDownload } from "../src/cache/http";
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
    // Native-compressed chunks are views of one reused walker buffer. The
    // production sinks copy synchronously, so the bench file sink does the
    // same here; an async fs write would retain the view past the next call.
    const copy = process.env["FAST_CACHE_NATIVE_COMPRESS"] === "1";
    for await (const chunk of iterable) {
        bytes += chunk.byteLength;
        if (!stream.write(copy ? Buffer.from(chunk) : chunk)) {
            await new Promise<void>(resolve => stream.once("drain", resolve));
        }
    }
    await new Promise<void>((resolve, reject) => stream.end(err => (err ? reject(err) : resolve())));
    return bytes;
}

async function saveOurs(workspace: string, archive: string, method: CompressionMethod, rootName: string): Promise<void> {
    const roots = (await resolvePaths([rootName], workspace)).roots;
    metrics.start("save.pack");
    const options = { workspace, roots };
    const nativeCompress = process.env["FAST_CACHE_NATIVE_COMPRESS"] === "1";
    const framed = nativeCompress ? undefined : createFramedArchiveStream(options, method);
    const source = framed ?? (nativeCompress
        ? createArchiveStream({ ...options, compress: true })
        : compressIterable(
              createArchiveStream(options),
              method,
              bytes => metrics.addBytes("archive.uncompressed", bytes),
              createSaveCompressor
          ));
    metrics.start("save.write");
    try {
        const size = await writeAll(source, archive);
        metrics.end("save.write", { bytes: size });
        metrics.setMeta("archiveBytes", size);
        metrics.setMeta("framedArchive", !!framed);
    } finally {
        metrics.end("save.pack");
    }
}

interface WalkSample {
    ms: number;
    entries: number;
    bytes: number;
    parts: Record<string, number>;
}

function median(values: number[]): number {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

/** The same readdir/lstat recursion as the writer fallback, with a breakdown. */
function measureJsWalk(roots: string[]): WalkSample {
    let entries = 0;
    let bytes = 0;
    let readdirMs = 0;
    let lstatMs = 0;
    let sortMs = 0;
    let joinMs = 0;
    const walk = (dir: string): void => {
        const listStart = performance.now();
        const names = readdirSync(dir);
        readdirMs += performance.now() - listStart;
        const sortStart = performance.now();
        names.sort();
        sortMs += performance.now() - sortStart;
        for (const name of names) {
            const joinStart = performance.now();
            const item = path.join(dir, name);
            joinMs += performance.now() - joinStart;
            const statStart = performance.now();
            const info = lstatSync(item);
            lstatMs += performance.now() - statStart;
            entries++;
            if (info.isDirectory()) {
                walk(item);
            } else if (info.isFile()) {
                bytes += info.size;
            }
        }
    };
    const start = performance.now();
    for (const root of roots) {
        const info = lstatSync(root);
        if (info.isDirectory()) {
            walk(root);
        } else if (info.isFile()) {
            bytes += info.size;
        }
    }
    return {
        ms: performance.now() - start,
        entries,
        bytes,
        parts: { readdirMs, lstatMs, sortMs, joinMs }
    };
}

/** Walker + record decode, counting children like measureJsWalk. */
function measureNativeWalk(native: NativeWalker, roots: string[], readers = 0): WalkSample {
    const buffer = Buffer.allocUnsafe(256 * 1024);
    let entries = 0;
    let bytes = 0;
    let ffiMs = 0;
    let decodeMs = 0;
    const parts: Record<string, number> = {};
    const start = performance.now();
    for (const root of roots) {
        const handle = native.symbols.walkOpen(root, true, readers);
        if (handle < 0) {
            throw new Error(`native walk cannot open ${root} (${handle})`);
        }
        let first = true;
        try {
            for (;;) {
                const callStart = performance.now();
                const length = native.symbols.walkNext(handle, buffer, buffer.length);
                ffiMs += performance.now() - callStart;
                if (length === 0) {
                    break;
                }
                if (length < 0) {
                    throw new Error(`native walk failed (${length})`);
                }
                const decodeStart = performance.now();
                const decoded = decodeWalkBatch(buffer, length);
                decodeMs += performance.now() - decodeStart;
                for (const entry of decoded) {
                    if (first) {
                        // The walker emits the root; the JS walk counts children
                        // but still adds a file root's bytes.
                        first = false;
                        if (entry.kind === "file") bytes += entry.size;
                        continue;
                    }
                    entries++;
                    if (entry.kind === "file") bytes += entry.size;
                }
            }
        } finally {
            for (const [name, index] of Object.entries(WALK_COUNTERS)) {
                parts[name] = (parts[name] ?? 0) + native.symbols.walkCounter(handle, index);
            }
            native.symbols.walkClose(handle);
        }
    }
    parts["ffiMs"] = ffiMs;
    parts["decodeMs"] = decodeMs;
    return { ms: performance.now() - start, entries, bytes, parts };
}

function publishWalk(label: string, sample: WalkSample): void {
    metrics.setMeta("entries", sample.entries);
    metrics.setMeta("bytes", sample.bytes);
    for (const [name, value] of Object.entries(sample.parts)) {
        metrics.setMeta(`${label}.${name}`, value);
    }
}

async function walkOnly(workspace: string): Promise<void> {
    const roots = (await resolvePaths([arg("root", "tree")], workspace)).roots.sort();
    publishWalk("jsWalk", measureJsWalk(roots));
}

async function walkNative(workspace: string): Promise<void> {
    const native = createNativeWalker();
    if (!native) {
        throw new Error("native walker unavailable");
    }
    const roots = (await resolvePaths([arg("root", "tree")], workspace)).roots.sort();
    const readers = parseInt(process.env["FAST_CACHE_NATIVE_READERS"] ?? "0", 10);
    publishWalk("nativeWalk", measureNativeWalk(native, roots, readers));
}

/** Alternating JS/native walk samples in one process, medians in `walkAb`. */
async function walkAb(workspace: string): Promise<void> {
    const native = createNativeWalker();
    if (!native) {
        throw new Error("native walker unavailable");
    }
    const roots = (await resolvePaths([arg("root", "tree")], workspace)).roots.sort();
    const rounds = parseInt(arg("rounds", "5"), 10);
    const readerCounts = [0];
    // Warm every path before the alternating samples.
    measureJsWalk(roots);
    for (const readers of readerCounts) measureNativeWalk(native, roots, readers);
    const js: WalkSample[] = [];
    const nativeSamples = new Map<number, WalkSample[]>(readerCounts.map(readers => [readers, []]));
    const order: Array<"js" | number> = ["js", ...readerCounts];
    for (let round = 0; round < rounds; round++) {
        for (const item of round % 2 === 0 ? order : [...order].reverse()) {
            if (item === "js") {
                js.push(measureJsWalk(roots));
            } else {
                nativeSamples.get(item)!.push(measureNativeWalk(native, roots, item));
            }
        }
    }
    const summarize = (samples: WalkSample[]) => {
        const keys = new Set(samples.flatMap(sample => Object.keys(sample.parts)));
        const parts: Record<string, number> = {};
        for (const key of keys) {
            parts[key] = median(samples.map(sample => sample.parts[key] ?? 0));
        }
        return {
            ms: median(samples.map(sample => sample.ms)),
            entries: median(samples.map(sample => sample.entries)),
            bytes: median(samples.map(sample => sample.bytes)),
            parts
        };
    };
    metrics.setMeta("walkAb", {
        rounds,
        js: summarize(js),
        native: readerCounts.map(readers => ({ readers, ...summarize(nativeSamples.get(readers)!) }))
    });
}

/** Traversal plus reading every file's bytes into a reused buffer. */
async function readOnly(workspace: string): Promise<void> {
    const roots = (await resolvePaths([arg("root", "tree")], workspace)).roots;
    const buffer = Buffer.allocUnsafe(1024 * 1024);
    let entries = 0;
    let bytes = 0;
    const read = (file: string): void => {
        const fd = openSync(file, "r");
        try {
            let position = 0;
            while (true) {
                const n = readSync(fd, buffer, 0, buffer.length, position);
                if (n <= 0) break;
                position += n;
                bytes += n;
            }
        } finally {
            closeSync(fd);
        }
    };
    const walk = (dir: string): void => {
        for (const name of readdirSync(dir)) {
            const item = path.join(dir, name);
            const info = lstatSync(item);
            entries++;
            if (info.isDirectory()) {
                walk(item);
            } else if (info.isFile()) {
                read(item);
            }
        }
    };
    for (const root of roots) {
        const info = lstatSync(root);
        if (info.isDirectory()) {
            walk(root);
        } else if (info.isFile()) {
            read(root);
        }
    }
    metrics.setMeta("entries", entries);
    metrics.setMeta("bytes", bytes);
}

async function tarOnly(workspace: string, archive: string, writeFile: boolean): Promise<void> {
    const roots = (await resolvePaths([arg("root", "tree")], workspace)).roots;
    metrics.start("save.pack");
    const options = {
        workspace,
        roots,
        compress: process.env["FAST_CACHE_NATIVE_COMPRESS"] === "1"
    };
    let bytes = 0;
    if (!writeFile) {
        // Pure walk + encode: no output write, which the production pipeline
        // never does for the uncompressed tar.
        for await (const chunk of createArchiveStream(options)) {
            bytes += chunk.byteLength;
        }
    } else {
        const stream = createWriteStream(archive, { highWaterMark: 1024 * 1024 });
        for await (const chunk of createArchiveStream(options)) {
            bytes += chunk.byteLength;
            if (!stream.write(chunk)) {
                await new Promise<void>(resolve => stream.once("drain", resolve));
            }
        }
        await new Promise<void>((resolve, reject) => stream.end(err => (err ? reject(err) : resolve())));
    }
    metrics.end("save.pack", { bytes });
    metrics.setMeta("archiveBytes", bytes);
}

async function compressOnly(archive: string): Promise<void> {
    metrics.start("save.pack");
    let bytes = 0;
    for await (const chunk of compressIterable(createReadStream(archive), CompressionMethod.ZstdWithoutLong, undefined, createSaveCompressor)) {
        bytes += chunk.byteLength;
    }
    metrics.end("save.pack", { bytes });
    metrics.setMeta("compressedBytes", bytes);
}

/** Production extractor fed by an uncompressed tar, for L2 comparisons. */
async function extractOnly(workspace: string, archive: string): Promise<void> {
    const extractor = new TarExtractor({
        destination: workspace,
        concurrency: parseInt(Bun.env["FAST_CACHE_EXTRACT_CONCURRENCY"] ?? "64", 10)
    });
    const source = createReadStream(archive, { highWaterMark: 1024 * 1024 });
    for await (const chunk of source) {
        await extractor.write(chunk);
    }
    const stats = await extractor.finish();
    metrics.setMeta("entries", stats.entries);
    metrics.setMeta("files", stats.files);
}

async function restoreOurs(workspace: string, archive: string, format: "zstd" | "gzip", pipelined = false): Promise<void> {
    const destination = path.join(workspace, "out");
    await mkdir(destination, { recursive: true });
    const extractor = new TarExtractor({ destination, concurrency: parseInt(Bun.env["FAST_CACHE_EXTRACT_CONCURRENCY"] ?? "64", 10) });
    extractor.setArchiveBytes((await stat(archive)).size);
    metrics.start("restore.stream");
    const source = createReadStream(archive, { highWaterMark: 1024 * 1024 });
    const decompressor = createDecompressor(format, pipelined);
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
            let first = true;
            while (true) {
                const waitStart = performance.now();
                const next = await iterator.next();
                readWaitMs += performance.now() - waitStart;
                if (next.done) break;
                if (first) {
                    extractor.setFastTar(isSkippableMagic(next.value));
                    first = false;
                }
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

async function restoreFramed(workspace: string, archive: string): Promise<void> {
    const destination = path.join(workspace, "out");
    await mkdir(destination, { recursive: true });
    const extractor = new TarExtractor({
        destination,
        fastTar: true,
        concurrency: parseInt(Bun.env["FAST_CACHE_EXTRACT_CONCURRENCY"] ?? "64", 10)
    });
    extractor.setArchiveBytes((await stat(archive)).size);
    metrics.start("restore.frames");
    await feedFramedStream(new Uint8Array(0), createReadStream(archive), extractor);
    const stats = await extractor.finish();
    metrics.end("restore.frames");
    metrics.setMeta("entries", stats.entries);
    metrics.setMeta("files", stats.files);
}

async function saveHttp(workspace: string, rootName: string): Promise<void> {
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
        await saveCache([rootName], `bench-${Date.now()}`);
    } finally {
        server.stop(true);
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
    extractor.setFastTar(isSkippableMagic(stream.first));
    extractor.setArchiveBytes(stream.contentLength);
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
            await saveOurs(workspace, archive, method, arg("root", "tree"));
            break;
        case "restore-ours":
            await restoreOurs(workspace, archive, method === CompressionMethod.Gzip ? "gzip" : "zstd");
            break;
        case "restore-framed":
            await restoreFramed(workspace, archive);
            break;
        case "extract-only":
            await extractOnly(workspace, archive);
            break;
        case "walk-only":
            await walkOnly(workspace);
            break;
        case "walk-native":
            await walkNative(workspace);
            break;
        case "walk-ab":
            await walkAb(workspace);
            break;
        case "read-only":
            await readOnly(workspace);
            break;
        case "tar-only":
            await tarOnly(workspace, archive, process.argv.includes("--write"));
            break;
        case "compress-only":
            await compressOnly(archive);
            break;
        case "restore-pipelined":
            await restoreOurs(workspace, archive, method === CompressionMethod.Gzip ? "gzip" : "zstd", true);
            break;
        case "download-ours":
            await downloadOurs(workspace, archive, method === CompressionMethod.Gzip ? "gzip" : "zstd");
            break;
        case "save-http":
            await saveHttp(workspace, arg("root", "tree"));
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
