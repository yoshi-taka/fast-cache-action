/**
 * Restore lifecycle: lookup, download, decompress and extract as one stream.
 *
 * The archive never touches the filesystem: network bytes go straight through
 * libzstd and into the tar extractor. This removes the download temp file and
 * the second read that upstream's tar pipeline performs.
 */
import { createWriteStream } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { cpus, tmpdir } from "node:os";
import * as path from "node:path";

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
import { extractTarShards } from "../archive/parallelRestore";
import { allowedRootsForPatterns, workspacePath } from "../archive/paths";
import { detectCompressionMethod } from "./version";
import {
    getCacheMode,
    getCacheServiceVersion,
    isCacheReadable,
    type CacheOptions,
    type RestoreResult
} from "./config";
import { v1Client } from "./v1";
import { v2Client } from "./v2";
import { openDownload, type DownloadStream } from "./http";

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

async function feedPlain(
    stream: DownloadStream,
    extractor: TarExtractor
): Promise<{ downloadMs: number; extractMs: number }> {
    const downloadStart = performance.now();
    let extractMs = 0;
    let downloaded = stream.first.byteLength;
    const firstBytes = stream.first.byteLength;
    if (firstBytes > 0) {
        const t = performance.now();
        await extractor.write(stream.first);
        extractMs += performance.now() - t;
    }
    for await (const chunk of stream.rest) {
        downloaded += chunk.byteLength;
        const t = performance.now();
        await extractor.write(chunk);
        extractMs += performance.now() - t;
    }
    if (stream.contentLength !== undefined && downloaded !== stream.contentLength) {
        throw new Error(
            `Incomplete download. Expected ${stream.contentLength} bytes, got ${downloaded}`
        );
    }
    const downloadMs = performance.now() - downloadStart;
    metrics.addBytes("decompressed", firstBytes);
    return { downloadMs, extractMs };
}

async function feedCompressed(
    stream: DownloadStream,
    format: ArchiveFormat,
    extractor: TarExtractor,
    signal?: AbortSignal
): Promise<{ downloadMs: number; extractMs: number; decompressMs: number }> {
    const decompressor = createDecompressor(format);
    if (!decompressor) {
        const plain = await feedPlain(stream, extractor);
        return { ...plain, decompressMs: 0 };
    }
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
            if (!decompressor.write(first)) {
                await waitForDrain(decompressor);
            }
            decompressMs += performance.now() - t;
        }
        for await (const chunk of stream.rest) {
            signal?.throwIfAborted();
            downloaded += chunk.byteLength;
            const t = performance.now();
            if (!decompressor.write(chunk)) {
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


async function decompressToFile(
    stream: DownloadStream,
    format: ArchiveFormat,
    file: string
): Promise<number> {
    const sink = createWriteStream(file, { highWaterMark: 1024 * 1024 });
    const write = async (chunk: Uint8Array) => {
        if (!sink.write(chunk)) {
            await new Promise<void>((resolve, reject) => {
                sink.once("drain", resolve);
                sink.once("error", reject);
            });
        }
    };
    let downloaded = stream.first.byteLength;
    let decompressed = 0;
    const decompressor = createDecompressor(format);
    if (!decompressor) {
        if (stream.first.byteLength > 0) {
            decompressed += stream.first.byteLength;
            await write(stream.first);
        }
        for await (const chunk of stream.rest) {
            downloaded += chunk.byteLength;
            decompressed += chunk.byteLength;
            await write(chunk);
        }
    } else {
        const consumer = (async () => {
            for await (const chunk of decompressor) {
                decompressed += chunk.byteLength;
                await write(chunk as Uint8Array);
            }
        })();
        consumer.catch(error => decompressor.destroy(error as Error));
        try {
            if (stream.first.byteLength > 0 && !decompressor.write(stream.first)) {
                await waitForDrain(decompressor);
            }
            for await (const chunk of stream.rest) {
                downloaded += chunk.byteLength;
                if (!decompressor.write(chunk)) {
                    await waitForDrain(decompressor);
                }
            }
            decompressor.end();
            await consumer;
        } catch (error) {
            decompressor.destroy(error as Error);
            await consumer.catch(() => undefined);
            throw error;
        }
    }
    await new Promise<void>((resolve, reject) => sink.end(error => (error ? reject(error) : resolve())));
    if (stream.contentLength !== undefined && downloaded !== stream.contentLength) {
        throw new Error(
            `Incomplete download. Expected ${stream.contentLength} bytes, got ${downloaded}`
        );
    }
    metrics.setMeta("decompressedBytes", decompressed);
    return decompressed;
}

function shouldExtractShards(contentLength: number | undefined): boolean {
    if (process.platform === "win32") {
        return false;
    }
    // Opt-in only: four shard processes re-parse the whole uncompressed tar.
    // On the measured runners that lost to the single streaming extractor.
    if (process.env["FAST_CACHE_PARALLEL_RESTORE"] !== "1") {
        return false;
    }
    if (process.env["FAST_CACHE_FRAGMENT_READY"] !== "1") {
        return false;
    }
    if (contentLength === undefined) {
        return false;
    }
    const min = parseInt(process.env["FAST_CACHE_PARALLEL_RESTORE_MIN"] ?? String(4 * 1024 * 1024), 10);
    const max = parseInt(process.env["FAST_CACHE_PARALLEL_RESTORE_MAX"] ?? String(512 * 1024 * 1024), 10);
    return contentLength >= min && contentLength <= max;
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
    const extractor = new TarExtractor({
        destination: workspace,
        allowedRoots,
        concurrency: parseInt(process.env["FAST_CACHE_EXTRACT_CONCURRENCY"] ?? "64", 10),
        maxBufferedBytes: parseInt(process.env["FAST_CACHE_MAX_BUFFERED_BYTES"] ?? String(128 * 1024 * 1024), 10),
        onWarning: message => core.debug(message)
    });

    let stream: DownloadStream | undefined;
    try {
        metrics.start("restore.connect");
        stream = await openDownload(entry.archiveLocation, {
            idleTimeoutMs: parseInt(process.env["FAST_CACHE_SOCKET_TIMEOUT_MS"] ?? "30000", 10)
        });
        metrics.end("restore.connect");
        metrics.setMeta("downloadBytes", stream.contentLength ?? 0);
        if (stream.contentLength !== undefined) {
            core.info(`Cache Size: ~${Math.round(stream.contentLength / (1024 * 1024))} MB (${stream.contentLength} B)`);
        }
        if (stream.first.byteLength === 0) {
            throw new Error("Downloaded cache archive is empty");
        }
        const format = detectArchiveFormat(stream.first);

        if (shouldExtractShards(stream.contentLength)) {
            const temp = await mkdtemp(path.join(tmpdir(), "fast-cache-restore-"));
            const tarPath = path.join(temp, "cache.tar");
            try {
                metrics.start("restore.decompress");
                const decompressed = await decompressToFile(stream, format, tarPath);
                metrics.end("restore.decompress", { meta: { bytes: decompressed, format } });
                metrics.start("restore.shards");
                const workers = Math.min(
                    4,
                    Math.max(1, parseInt(process.env["FAST_CACHE_SHARD_WORKERS"] ?? "4", 10))
                );
                const result = await extractTarShards(tarPath, workspace, allowedRoots, workers);
                metrics.end("restore.shards", { meta: { workers: result.workers } });
                core.info("Cache restored successfully");
                return entry.cacheKey;
            } finally {
                await rm(temp, { recursive: true, force: true });
            }
        }

        metrics.start("restore.extract");
        const result = await feedCompressed(stream, format, extractor);
        const stats = await extractor.finish();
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
        core.info("Cache restored successfully");
        return entry.cacheKey;
    } catch (err) {
        // Best effort: close any file handles opened before the failure.
        await extractor.finish().catch(() => undefined);
        logRestoreFailure(err);
        return undefined;
    }
}
