/**
 * Restore lifecycle: lookup, download, decompress and extract as one stream.
 *
 * The archive never touches the filesystem: network bytes go straight through
 * libzstd and into the tar extractor. This removes the download temp file and
 * the second read that upstream's tar pipeline performs.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import * as core from "../runtime/core";
import { CacheReadDeniedMessagePrefix, CompressionMethod } from "../constants";
import { CacheReadDeniedError, HttpError, ValidationError } from "../errors";
import * as metrics from "../metrics";
import {
    createDecompressor,
    detectArchiveFormat,
    waitForDrain,
    type ArchiveFormat
} from "../archive/compression";
import { TarExtractor } from "../archive/reader";
import { allowedRootsForPatterns, workspacePath } from "../archive/paths";
import {
    isFramedArchiveMagic,
    isOwnArchiveMagic,
    SINGLE_STREAM_MARKER
} from "../archive/framed";
import { feedFramedStream } from "../archive/framedRestore";
import { detectCompressionMethod } from "./version";
import {
    getCacheMode,
    getCacheServiceVersion,
    hostedLinuxRunner,
    isCacheReadable,
    type CacheOptions,
    type RestoreResult
} from "./config";
import { v1Client } from "./v1";
import { v2Client } from "./v2";
import { openDownload, type DownloadStream } from "./http";
import { downloadConcurrency, isAzureBlobUrl, openRanges } from "./ranges";
import { startInodePrefetch } from "./inodePrefetch";

/** The action root, both from src/ and from the bundled dist/ layout. */
function actionRoot(): string {
    return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
}

/**
 * Native extraction path: stream the archive into the native streaming
 * engine instead of the JS parser and write pool. Used by default on Linux
 * x64 when the binary exists; FAST_CACHE_NATIVE_STREAM=0 falls back.
 */
async function feedNativeStream(
    binary: string,
    stream: DownloadStream,
    format: ArchiveFormat,
    destination: string,
    allowedRoots: string[]
): Promise<void> {
    const args = [destination, "4", "batch"];
    if (format === "zstd") {
        args.push("--zstd");
    }
    for (const root of allowedRoots) {
        args.push("--allow", root);
    }
    const child = spawn(binary, args, { stdio: ["pipe", "inherit", "inherit"] });
    const exited = new Promise<number>((resolve, reject) => {
        child.on("error", reject);
        child.on("exit", code => resolve(code ?? 1));
    });
    const send = (chunk: Uint8Array): Promise<void> | undefined => {
        // The segment returns only once the child consumed the chunk.
        if (!child.stdin!.write(chunk, () => releaseChunk(chunk))) {
            return new Promise(resolve => child.stdin!.once("drain", () => resolve()));
        }
        return undefined;
    };
    try {
        await send(stream.first);
        for await (const chunk of stream.rest) {
            await send(chunk);
        }
        child.stdin!.end();
        const code = await exited;
        if (code !== 0) {
            throw new Error(`native extractor exited with ${code}`);
        }
    } catch (error) {
        child.kill("SIGTERM");
        throw error;
    }
}

/** Pooled download chunks carry a release callback for their segment. */
type Releasable = Uint8Array & { release?: () => void };

function releaseChunk(chunk: Uint8Array): void {
    (chunk as Releasable).release?.();
}

function checkPaths(paths: string[]): void {
    if (!paths || paths.length === 0) {
        throw new ValidationError("Path Validation Error: At least one directory or file path is required");
    }
}

function checkKey(key: string): void {
    if (key.length > 512) {
        throw new ValidationError(`Key Validation Error: ${key} cannot be larger than 512 characters.`);
    }
    if (!/^[^,]*$/.test(key)) {
        throw new ValidationError(`Key Validation Error: ${key} cannot contain commas.`);
    }
}

/**
 * Literal positive cache roots eligible for directory optimizations. Globs, negations, the
 * filesystem root and the workspace itself are excluded, and no parent
 * directory is added. `~` uses the same expansion as the path matcher.
 */
export function noatimeRootsForPaths(paths: string[], workspace: string): string[] {
    const resolvedWorkspace = path.resolve(workspace);
    // Reject globs before resolving: their literal prefixes are not cache roots.
    const literals = paths.filter(value => !/[*?[]/.test(value));
    return allowedRootsForPatterns(literals, resolvedWorkspace).filter(
        root => root !== resolvedWorkspace && root !== path.parse(root).root
    );
}

/**
 * The no-atime roots. FAST_CACHE_NOATIME=1 forces them on, 0 turns them off,
 * and unset means "on for a GitHub-hosted Linux runner".
 */
export function noatimeRootsFromEnv(
    paths: string[],
    workspace: string,
    env: Record<string, string | undefined> = process.env,
    platform: NodeJS.Platform = process.platform
): string[] {
    if (platform !== "linux") {
        return [];
    }
    const setting = env["FAST_CACHE_NOATIME"];
    const enabled = setting === "1" || (setting === undefined && hostedLinuxRunner(env, platform));
    if (!enabled) {
        return [];
    }
    return noatimeRootsForPaths(paths, workspace);
}

interface BodyTiming {
    connectStart: number;
    waitMs: number;
    lastByteAt?: number;
    eofAt?: number;
}

export interface PipelinedZstdGate {
    bun: boolean;
    platform: string;
    arch: string;
    concurrency: number | undefined;
    contentLength: number | undefined;
    format: ArchiveFormat;
    framed: boolean;
    connectMs: number;
}

const PipelinedZstdMinBytes = 16 * 1024 * 1024;
const PipelinedZstdMaxBytes = 64 * 1024 * 1024;
const PipelinedZstdMaxConnectMs = 100;

/**
 * Measure before changing zstd buffers: only Linux x64 Bun, an actual 8-wide
 * range window, a known 16..64 MiB archive, framed zstd, and a first chunk
 * within 100 ms of restore.connect qualify. Everything else keeps the default.
 */
export function shouldPipelineZstd(gate: PipelinedZstdGate): boolean {
    return (
        gate.bun &&
        gate.platform === "linux" &&
        gate.arch === "x64" &&
        gate.concurrency === 8 &&
        gate.contentLength !== undefined &&
        gate.contentLength >= PipelinedZstdMinBytes &&
        gate.contentLength <= PipelinedZstdMaxBytes &&
        gate.format === "zstd" &&
        gate.framed &&
        gate.connectMs <= PipelinedZstdMaxConnectMs
    );
}

/**
 * Instrument the HTTP body exactly once, after openDownload and for every
 * restore format (plain tar, framed archive, concatenated compressed stream).
 *
 * bodyWaitMs is the cumulative time spent awaiting the next body chunk. The
 * first chunk was already read during restore.connect, so it is excluded.
 * bodyLastMs is when the last body byte arrived relative to the start of
 * restore.connect. Because the consumer only asks for the next chunk after it
 * has processed the previous one, it includes decompressor/extractor
 * backpressure. finishAfterBodyMs (after EOF until extractor.finish returns)
 * is reported separately by reportBodyTiming.
 */
function instrumentBody(
    rest: AsyncIterable<Uint8Array>,
    connectStart: number
): { rest: AsyncIterable<Uint8Array>; timing: BodyTiming } {
    // The first chunk can contain the entire archive.
    const timing: BodyTiming = { connectStart, waitMs: 0, lastByteAt: performance.now() };
    const instrumented: AsyncIterable<Uint8Array> = {
        [Symbol.asyncIterator]() {
            const iterator = rest[Symbol.asyncIterator]();
            return {
                async next(): Promise<IteratorResult<Uint8Array>> {
                    const waitStart = performance.now();
                    try {
                        const next = await iterator.next();
                        if (next.done) {
                            timing.eofAt = performance.now();
                        } else {
                            timing.lastByteAt = performance.now();
                        }
                        return next;
                    } finally {
                        timing.waitMs += performance.now() - waitStart;
                    }
                },
                async return(value?: unknown): Promise<IteratorResult<Uint8Array>> {
                    if (iterator.return) {
                        return iterator.return(value);
                    }
                    return { value: undefined, done: true };
                },
                async throw(error?: unknown): Promise<IteratorResult<Uint8Array>> {
                    if (iterator.throw) {
                        return iterator.throw(error);
                    }
                    throw error;
                }
            };
        }
    };
    return { rest: instrumented, timing };
}

/**
 * Remove our 8-byte single-stream skippable marker before decompression.
 * Node's zstd decoder stops after the first frame, so a leading skippable
 * frame would hide the real archive frame there; stripping keeps both Bun
 * and Node on the same single-frame input. The marker is usually in `first`.
 */
function stripSingleStreamMarker(stream: DownloadStream): DownloadStream {
    const markerLength = SINGLE_STREAM_MARKER.byteLength;
    const contentLength =
        stream.contentLength === undefined ? undefined : stream.contentLength - markerLength;
    if (stream.first.byteLength >= markerLength) {
        return { ...stream, first: stream.first.subarray(markerLength), contentLength };
    }
    let remaining = markerLength - stream.first.byteLength;
    const rest: AsyncIterable<Uint8Array> = {
        [Symbol.asyncIterator]() {
            return (async function* () {
                for await (const chunk of stream.rest) {
                    if (remaining > 0) {
                        if (chunk.byteLength <= remaining) {
                            remaining -= chunk.byteLength;
                            releaseChunk(chunk);
                            continue;
                        }
                        const release = (chunk as Releasable).release;
                        const view = chunk.subarray(remaining);
                        if (release) (view as Releasable).release = release;
                        remaining = 0;
                        yield view;
                        continue;
                    }
                    yield chunk;
                }
            })();
        }
    };
    return { ...stream, first: new Uint8Array(0), rest, contentLength };
}

function reportBodyTiming(timing: BodyTiming): void {
    metrics.setMeta("bodyWaitMs", timing.waitMs);
    if (timing.lastByteAt !== undefined) {
        metrics.setMeta("bodyLastMs", timing.lastByteAt - timing.connectStart);
    }
    if (timing.eofAt !== undefined) {
        metrics.setMeta("finishAfterBodyMs", performance.now() - timing.eofAt);
    }
}

async function feedPlain(
    stream: DownloadStream,
    extractor: TarExtractor
): Promise<{ downloadMs: number; extractMs: number }> {
    // Compatibility metric: wall time of the whole feed pipeline after
    // openDownload (body wait + extraction, including backpressure), not pure
    // network time. bodyWaitMs/bodyLastMs describe the HTTP body itself.
    const downloadStart = performance.now();
    let extractMs = 0;
    let downloaded = stream.first.byteLength;
    const firstBytes = stream.first.byteLength;
    if (firstBytes > 0) {
        const t = performance.now();
        await extractor.write(stream.first);
        extractMs += performance.now() - t;
        releaseChunk(stream.first);
    }
    for await (const chunk of stream.rest) {
        downloaded += chunk.byteLength;
        const t = performance.now();
        await extractor.write(chunk);
        extractMs += performance.now() - t;
        releaseChunk(chunk);
    }
    if (stream.contentLength !== undefined && downloaded !== stream.contentLength) {
        throw new Error(
            `Incomplete download. Expected ${stream.contentLength} bytes, got ${downloaded}`
        );
    }
    const downloadMs = performance.now() - downloadStart;
    metrics.addBytes("decompressed", downloaded);
    return { downloadMs, extractMs };
}

async function feedCompressed(
    stream: DownloadStream,
    format: ArchiveFormat,
    extractor: TarExtractor,
    signal?: AbortSignal,
    pipelinedZstd = false
): Promise<{ downloadMs: number; extractMs: number; decompressMs: number }> {
    const decompressor = createDecompressor(format, pipelinedZstd);
    if (!decompressor) {
        const plain = await feedPlain(stream, extractor);
        return { ...plain, decompressMs: 0 };
    }
    // Compatibility metric: wall time of the whole feed pipeline after
    // openDownload (body wait + decompression + extraction, including
    // backpressure), not pure network time. bodyWaitMs/bodyLastMs describe the
    // HTTP body itself.
    const downloadStart = performance.now();
    let decompressMs = 0;
    let extractMs = 0;
    let decompressedBytes = 0;
    let downloaded = stream.first.byteLength;

    const consumer = (async () => {
        for await (const chunk of decompressor) {
            decompressedBytes += chunk.byteLength;
            metrics.addBytes("decompressed", chunk.byteLength);
            const t = performance.now();
            await extractor.write(chunk as Uint8Array);
            extractMs += performance.now() - t;
        }
    })();
    consumer.catch(err => decompressor.destroy(err as Error));

    try {
        const first = stream.first;
        if (first.byteLength > 0) {
            const t = performance.now();
            const release = (first as Releasable).release;
            if (!(release ? decompressor.write(first, release) : decompressor.write(first))) {
                await waitForDrain(decompressor);
            }
            decompressMs += performance.now() - t;
        }
        for await (const chunk of stream.rest) {
            signal?.throwIfAborted();
            downloaded += chunk.byteLength;
            const t = performance.now();
            const release = (chunk as Releasable).release;
            if (!(release ? decompressor.write(chunk, release) : decompressor.write(chunk))) {
                await waitForDrain(decompressor);
            }
            decompressMs += performance.now() - t;
        }
        decompressor.end();
        await consumer;
        if (stream.contentLength !== undefined && downloaded !== stream.contentLength) {
            throw new Error(
                `Incomplete download. Expected ${stream.contentLength} bytes, got ${downloaded}`
            );
        }
    } catch (err) {
        decompressor.destroy(err as Error);
        await consumer.catch(() => undefined);
        throw err;
    }
    const downloadMs = performance.now() - downloadStart;
    metrics.setMeta("decompressedBytes", decompressedBytes);
    return { downloadMs, extractMs, decompressMs };
}

function logRestoreFailure(error: unknown): void {
    const typed = error as { name?: string; message?: string; statusCode?: number };
    if (
        typed.name === "HttpError" &&
        typeof typed.statusCode === "number" &&
        typed.statusCode >= 500
    ) {
        core.error(`Failed to restore: ${typed.message}`);
    } else {
        core.warning(`Failed to restore: ${typed.message ?? String(error)}`);
    }
}


/**
 * Restore the first matching cache entry.
 */
export async function restoreCache(
    paths: string[],
    primaryKey: string,
    restoreKeys: string[] = [],
    options: CacheOptions = {},
    enableCrossOsArchive = false
): Promise<string | undefined> {
    checkPaths(paths);
    const cacheMode = getCacheMode();
    if (!isCacheReadable(cacheMode)) {
        core.info(`Cache restore skipped: the effective cache-mode '${cacheMode}' does not permit reads.`);
        core.debug(`Skipped restore for paths [${paths.join(", ")}] with primary key '${primaryKey}'.`);
        return undefined;
    }
    const keys = [primaryKey, ...restoreKeys];
    if (keys.length > 10) {
        throw new ValidationError("Key Validation Error: Keys are limited to a maximum of 10.");
    }
    for (const key of keys) {
        checkKey(key);
    }

    const serviceVersion = getCacheServiceVersion();
    core.debug(`Cache service version: ${serviceVersion}`);
    const compressionMethod: CompressionMethod = detectCompressionMethod();
    const client = serviceVersion === "v2" ? v2Client : v1Client;

    let entry: RestoreResult | null;
    metrics.start("restore.lookup");
    try {
        entry = await client.getCacheEntry(
            primaryKey,
            restoreKeys,
            paths,
            compressionMethod,
            enableCrossOsArchive
        );
    } catch (err) {
        const message = (err as Error).message ?? "";
        if (message.includes(CacheReadDeniedMessagePrefix)) {
            logRestoreFailure(new CacheReadDeniedError(message));
            return undefined;
        }
        logRestoreFailure(err);
        return undefined;
    } finally {
        metrics.end("restore.lookup");
    }

    if (!entry) {
        core.debug(`Cache not found for version of keys: ${keys.join(", ")}`);
        return undefined;
    }

    if (serviceVersion === "v2") {
        if (entry.cacheKey !== primaryKey) {
            core.info(`Cache hit for restore-key: ${entry.cacheKey}`);
        } else {
            core.info(`Cache hit for: ${entry.cacheKey}`);
        }
    }

    if (options.lookupOnly) {
        core.info("Lookup only - skipping download");
        return entry.cacheKey;
    }

    const workspace = workspacePath();
    const allowedRoots = allowedRootsForPatterns(paths, workspace);
    const noatimeRoots = noatimeRootsFromEnv(paths, workspace);
    // startInodePrefetch applies the hosted-runner gate itself and honors an
    // explicit FAST_CACHE_INODE_PREFETCH=0. Start it only for larger archives
    // once the content length is known: the helper teardown can outlast a
    // tiny restore by hundreds of milliseconds.
    const InodePrefetchMinBytes = 16 * 1024 * 1024;
    let prefetch: ReturnType<typeof startInodePrefetch>;
    const extractor = new TarExtractor({
        destination: workspace,
        allowedRoots,
        noatimeRoots,
        onDirectoryCreated: createdPath => prefetch?.created(createdPath),
        concurrency: parseInt(process.env["FAST_CACHE_EXTRACT_CONCURRENCY"] ?? "64", 10),
        maxBufferedBytes: parseInt(process.env["FAST_CACHE_MAX_BUFFERED_BYTES"] ?? String(128 * 1024 * 1024), 10),
        onWarning: message => core.debug(message)
    });

    let stream: DownloadStream | undefined;
    try {
        const connectStart = performance.now();
        metrics.start("restore.connect");
        const idleTimeoutMs = parseInt(process.env["FAST_CACHE_SOCKET_TIMEOUT_MS"] ?? "30000", 10);
        const concurrency = downloadConcurrency();
        // Decide once, before any request: signed URLs can use non-Azure hosts.
        const parallel = concurrency > 1 && isAzureBlobUrl(entry.archiveLocation);
        stream = parallel
            ? await openRanges(entry.archiveLocation, { concurrency, idleTimeoutMs })
            : await openDownload(entry.archiveLocation, { idleTimeoutMs });
        metrics.end("restore.connect");
        const connectMs = performance.now() - connectStart;
        metrics.setMeta("downloadMode", stream.concurrency !== undefined ? "ranges" : "single");
        metrics.setMeta("downloadConcurrency", stream.concurrency ?? 1);
        const body = metrics.metricsEnabled() ? instrumentBody(stream.rest, connectStart) : undefined;
        const download = body ? { ...stream, rest: body.rest } : stream;
        metrics.setMeta("downloadBytes", stream.contentLength ?? 0);
        if (stream.contentLength !== undefined) {
            core.info(`Cache Size: ~${Math.round(stream.contentLength / (1024 * 1024))} MB (${stream.contentLength} B)`);
        }
        if (stream.first.byteLength === 0) {
            throw new Error("Downloaded cache archive is empty");
        }
        if (process.env["FAST_CACHE_DOWNLOAD_ONLY"] === "1") {
            const hashing = process.env["FAST_CACHE_DOWNLOAD_HASH"] === "1";
            const hash = hashing ? createHash("sha256") : undefined;
            let bytes = stream.first.byteLength;
            hash?.update(stream.first);
            releaseChunk(stream.first);
            for await (const chunk of stream.rest) {
                bytes += chunk.byteLength;
                hash?.update(chunk);
                releaseChunk(chunk);
            }
            if (stream.contentLength !== undefined && bytes !== stream.contentLength) {
                throw new Error(`Incomplete download. Expected ${stream.contentLength} bytes, got ${bytes}`);
            }
            metrics.setMeta("downloadOnlyBytes", bytes);
            core.info(`Downloaded ${bytes} bytes (download only)`);
            if (hash) {
                core.info(`Download sha256: ${hash.digest("hex")}`);
            }
            return entry.cacheKey;
        }
        const prefetchSetting = process.env["FAST_CACHE_INODE_PREFETCH"];
        if (
            prefetchSetting === "1" ||
            stream.contentLength === undefined ||
            stream.contentLength >= InodePrefetchMinBytes
        ) {
            prefetch = startInodePrefetch(noatimeRootsForPaths(paths, workspace));
        }
        const format = detectArchiveFormat(stream.first);
        const framed = isFramedArchiveMagic(stream.first);
        const ownArchive = isOwnArchiveMagic(stream.first);
        const payload =
            ownArchive && !framed ? stripSingleStreamMarker(download) : download;
        const nativeBinary =
            process.env["FAST_CACHE_NATIVE_STREAM_BIN"] ??
            path.join(actionRoot(), "bin", `${process.platform}-${process.arch}`, "fast-cache-stream");
        if (
            process.env["FAST_CACHE_NATIVE_STREAM"] !== "0" &&
            process.platform === "linux" &&
            format !== "gzip" &&
            existsSync(nativeBinary)
        ) {
            metrics.start("restore.extract");
            await feedNativeStream(nativeBinary, payload, format, workspace, allowedRoots);
            if (body) reportBodyTiming(body.timing);
            metrics.end("restore.extract", { meta: { format, native: true } });
            core.info("Cache restored successfully (native streaming engine)");
            return entry.cacheKey;
        }
        if (ownArchive && process.env["FAST_CACHE_FAST_TAR"] !== "0") {
            extractor.setFastTar(true);
        }
        // The HTTP content length is free; no extra filesystem stats.
        extractor.setArchiveBytes(stream.contentLength);
        // Node needs frame-aware decoding because its zstd decoder stops after
        // the first frame. Bun can decode the concatenated stream, which is
        // faster on macOS too in the measured samples.
        // FAST_CACHE_FRAME_STREAM=0/1 overrides the choice for measurements.
        const frameOverride = process.env["FAST_CACHE_FRAME_STREAM"];
        const frameStream =
            framed &&
            (frameOverride !== undefined
                ? frameOverride !== "0"
                : typeof Bun === "undefined");
        const pipelinedZstd =
            !frameStream &&
            shouldPipelineZstd({
                bun: typeof Bun !== "undefined",
                platform: process.platform,
                arch: process.arch,
                concurrency: stream.concurrency,
                contentLength: stream.contentLength,
                format,
                framed,
                connectMs
            });
        metrics.setMeta("pipelinedZstd", pipelinedZstd);
        if (frameStream) {
            metrics.start("restore.extract");
            await feedFramedStream(download.first, download.rest, extractor);
            const stats = await extractor.finish();
            if (body) reportBodyTiming(body.timing);
            metrics.end("restore.extract", { meta: { format, framed: true } });
            metrics.setMeta("entries", stats.entries);
            metrics.setMeta("files", stats.files);
            metrics.setMeta("directories", stats.directories);
            metrics.setMeta("symlinks", stats.symlinks);
            metrics.setMeta("hardlinks", stats.hardlinks);
            metrics.setMeta("peakExtractBuffer", stats.maxBufferedBytes);
            metrics.setMeta("inlineNativeFiles", stats.inlineNativeFiles);
            metrics.setMeta("noatimeRoots", stats.noatimeRoots);
            core.info("Cache restored successfully");
            return entry.cacheKey;
        }

        metrics.start("restore.extract");
        const result = await feedCompressed(payload, format, extractor, undefined, pipelinedZstd);
        const stats = await extractor.finish();
        if (body) reportBodyTiming(body.timing);
        metrics.end("restore.extract", {
            meta: {
                format,
                downloadMs: result.downloadMs,
                decompressMs: result.decompressMs,
                extractorMs: result.extractMs
            }
        });
        metrics.setMeta("entries", stats.entries);
        metrics.setMeta("files", stats.files);
        metrics.setMeta("directories", stats.directories);
        metrics.setMeta("symlinks", stats.symlinks);
        metrics.setMeta("hardlinks", stats.hardlinks);
        metrics.setMeta("peakExtractBuffer", stats.maxBufferedBytes);
        if (framed) metrics.setMeta("inlineNativeFiles", stats.inlineNativeFiles);
        metrics.setMeta("noatimeRoots", stats.noatimeRoots);
        metrics.setMeta("openFileHandles", extractor.openFileHandles);
        if (extractor.openFileHandles > 0) {
            core.warning(`${extractor.openFileHandles} file handle(s) were left open`);
        }
        core.info("Cache restored successfully");
        return entry.cacheKey;
    } catch (err) {
        // Best effort: close any file handles opened before the failure.
        await extractor.finish().catch(() => undefined);
        logRestoreFailure(err);
        return undefined;
    } finally {
        if (prefetch) {
            const advised = await prefetch.stop().catch(() => 0);
            metrics.setMeta("inodePrefetchBytes", advised);
            if (!advised) core.debug("No inode table prefetch advice was issued");
        }
    }
}
