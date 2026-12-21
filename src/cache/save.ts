/**
 * Save lifecycle: create a streaming tar, compress it, and upload while both
 * are still running. v2 finalizes after the block list is committed; v1
 * reserves first and commits after the last PATCH.
 */
import * as core from "../runtime/core";
import { CacheFileSizeLimit, CompressionMethod } from "../constants";
import { ValidationError } from "../errors";
import * as metrics from "../metrics";
import { createArchiveStream, estimateArchiveWithinLimit, planParallelFragments, type TarCreateStats } from "../archive/writer";
import { createFramedArchiveStream, SINGLE_STREAM_MARKER } from "../archive/framed";
import {
    createStreamFramedArchive,
    selectStreamFrameBytes,
    streamFrameConcurrency
} from "../archive/streamFrames";
import { recordAdaptiveMetrics, sampleAdaptiveCompression, type AdaptiveCompressionPlan } from "../archive/adaptive";
import { resolvePaths, workspacePath } from "../archive/paths";
import { compressSaveIterable, setAdaptiveCompressionPolicy } from "../archive/compression";
import {
    getCacheMode,
    getCacheServiceVersion,
    getRuntimeToken,
    isCacheWritable,
    type CacheOptions
} from "./config";
import { detectCompressionMethod } from "./version";
import { AzureBlockSink, ChunkUploadSink } from "./http";
import { armUploadPreconnect, releaseUploadPreconnect } from "./uploadPreconnect";
import { chunkUploadUrl, commitCacheV1, reserveCacheV1 } from "./v1";
import { createCacheEntryV2, finalizeCacheEntryV2 } from "./v2";

const MiB = 1024 * 1024;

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

function uploadChunkSize(explicit?: number): number {
    const env = Number(process.env["CACHE_UPLOAD_CHUNK_SIZE"]);
    let size = explicit;
    if (Number.isFinite(env) && env > 0) {
        size = Math.min(128 * MiB, env * MiB);
    }
    return Math.max(1, size ?? 32 * MiB);
}

function uploadConcurrency(): number {
    const env = Number(process.env["CACHE_UPLOAD_CONCURRENCY"]);
    if (Number.isFinite(env) && env > 0) {
        return Math.min(64, Math.floor(env));
    }
    // Upload-only sweep: 16 in-flight 4 MiB blocks cut upload wall by ~30%
    // versus 8 on Linux without the extra tail/memory of 32-64. Keep Windows
    // unchanged until measured there.
    return process.platform === "win32" ? 8 : 16;
}

export interface SaveTiming {
    cacheId: number;
    compressedBytes: number;
    tarStats: TarCreateStats;
    method: CompressionMethod;
}

export async function saveCache(
    paths: string[],
    key: string,
    options: CacheOptions = {},
    enableCrossOsArchive = false
): Promise<number> {
    try {
        return await saveCacheInner(paths, key, options, enableCrossOsArchive);
    } finally {
        releaseUploadPreconnect();
    }
}

async function saveCacheInner(
    paths: string[],
    key: string,
    options: CacheOptions,
    enableCrossOsArchive: boolean
): Promise<number> {
    metrics.start("save.setup");
    checkPaths(paths);
    checkKey(key);
    const cacheMode = getCacheMode();
    if (!isCacheWritable(cacheMode)) {
        core.info(`Cache save skipped: the effective cache-mode '${cacheMode}' does not permit writes.`);
        core.debug(`Skipped save for paths [${paths.join(", ")}] with key '${key}'.`);
        return -1;
    }

    const serviceVersion = getCacheServiceVersion();
    core.debug(`Cache service version: ${serviceVersion}`);
    const compressionMethod = detectCompressionMethod();
    const workspace = workspacePath();
    metrics.end("save.setup");
    metrics.start("save.resolve");
    const resolved = await resolvePaths(paths, workspace);
    metrics.end("save.resolve");
    core.debug("Cache Paths:");
    core.debug(JSON.stringify(resolved.names));
    if (resolved.roots.length === 0) {
        throw new Error(
            "Path Validation Error: Path(s) specified in the action for caching do(es) not exist, hence no cache is being saved."
        );
    }

    const started = performance.now();
    let cacheId = -1;
    let tarStats: TarCreateStats = {
        entries: 0,
        files: 0,
        directories: 0,
        symlinks: 0,
        hardlinks: 0,
        uncompressedBytes: 0
    };

    if (serviceVersion === "v2") {
        const requestedBlockSize = parseInt(
            process.env["FAST_CACHE_UPLOAD_BLOCK_SIZE"] ?? String(4 * MiB),
            10
        );
        const uploadBlockSize = Math.max(
            4 * MiB,
            Number.isFinite(requestedBlockSize) ? requestedBlockSize : 4 * MiB
        );
        let predictedSingleBlock = false;
        try {
            predictedSingleBlock = estimateArchiveWithinLimit(
                resolved.roots,
                Math.floor(uploadBlockSize * 0.9)
            );
        } catch {
            predictedSingleBlock = false;
        }
        metrics.setMeta("uploadPreconnectEligible", predictedSingleBlock);
        if (predictedSingleBlock || process.env["FAST_CACHE_PRECONNECT_ALL"] === "1") {
            armUploadPreconnect();
        }
        metrics.start("save.reserve");
        const reservation = createCacheEntryV2(
            key,
            paths,
            compressionMethod,
            enableCrossOsArchive
        );
        const sink = reservation.then(entry => {
            metrics.end("save.reserve");
            // Fragment workers keep packing while the reservation is in flight.
            return new AzureBlockSink(entry.uploadUrl, {
                blockSize: uploadBlockSize,
                concurrency: uploadConcurrency(),
                startedAt: started
            });
        });
        const result = await streamArchive(resolved.roots, workspace, compressionMethod, sink, stats => {
            tarStats = stats;
        });
        const entry = await reservation;
        metrics.start("save.finalize");
        cacheId = await finalizeCacheEntryV2(key, entry.version, result.size);
        metrics.end("save.finalize");
        core.info(`Cache Size: ~${Math.round(result.size / MiB)} MB (${result.size} B)`);
    } else {
        metrics.start("save.reserve");
        const reservation = await reserveCacheV1(
            key,
            paths,
            compressionMethod,
            enableCrossOsArchive
        );
        metrics.end("save.reserve");
        const sink = new ChunkUploadSink(chunkUploadUrl(reservation.cacheId), {
            token: getRuntimeToken(),
            uploadChunkSize: uploadChunkSize(options.uploadChunkSize),
            concurrency: uploadConcurrency()
        });
        const result = await streamArchive(resolved.roots, workspace, compressionMethod, sink, stats => {
            tarStats = stats;
        });
        metrics.start("save.commit");
        await commitCacheV1(reservation.cacheId, result.size);
        metrics.end("save.commit");
        core.info(`Cache Size: ~${Math.round(result.size / MiB)} MB (${result.size} B)`);
        core.info("Cache saved successfully");
        cacheId = reservation.cacheId;
    }

    metrics.setMeta("cacheId", cacheId);
    metrics.setMeta("compression", compressionMethod);
    metrics.setMeta("tarEntries", tarStats.entries);
    metrics.setMeta("tarFiles", tarStats.files);
    metrics.setMeta("tarSymlinks", tarStats.symlinks);
    metrics.setMeta("tarHardlinks", tarStats.hardlinks);
    metrics.setMeta("saveWallMs", performance.now() - started);
    return cacheId;
}

export interface UploadSink {
    write(chunk: Uint8Array, options?: { owned?: boolean }): Promise<void>;
    finish(): Promise<{ size: number }>;
}

export async function streamArchive(
    roots: string[],
    workspace: string,
    method: CompressionMethod,
    destination: UploadSink | Promise<UploadSink>,
    onStats: (stats: TarCreateStats) => void
): Promise<{ size: number }> {
    const archiveOptions = {
        workspace,
        roots,
        onEntry: core.isDebug()
            ? (() => {
                  // Per-entry lines are 225k rows for a large cache and the log
                  // write itself becomes measurable. Aggregate them instead.
                  let entries = 0;
                  return () => {
                      if (++entries % 10_000 === 0) core.debug(`Packing ${entries} entries so far`);
                  };
              })()
            : undefined,
        onFileBytes: (bytes: number) => metrics.addBytes("archive.read", bytes),
        onStats
    };
    let adaptivePlan: AdaptiveCompressionPlan | null = null;
    if (method === CompressionMethod.Gzip) {
        setAdaptiveCompressionPolicy(null);
        recordAdaptiveMetrics(null, method);
    } else {
        metrics.start("save.adaptiveSample");
        adaptivePlan = sampleAdaptiveCompression(roots);
        metrics.end("save.adaptiveSample");
        recordAdaptiveMetrics(adaptivePlan, method);
        setAdaptiveCompressionPolicy(adaptivePlan);
    }
    // Start producing archive bytes before the reservation settles: walking,
    // reading and compression overlap the CreateCacheEntry round trip instead
    // of serializing behind it. On reservation failure for-await closes the
    // generator and its children.
    let sink: UploadSink | undefined;
    if (destination instanceof Promise) {
        // Observe an early failure even if planning throws before the first yield.
        destination.catch(() => undefined);
    }
    // Plan once per save: framing and the single-stream fallback share the
    // same top-level listing / size estimate. An explicit experimental stream
    // frame target bypasses the top-level fragment planner and splits the
    // ordinary tar byte stream instead.
    const streamFrameBytes =
        method === CompressionMethod.Gzip ? null : selectStreamFrameBytes(method, adaptivePlan);
    let plan: ReturnType<typeof planParallelFragments> = null;
    let framed: AsyncGenerator<Uint8Array> | undefined;
    if (streamFrameBytes !== null) {
        framed = createStreamFramedArchive(
            createArchiveStream(archiveOptions, null),
            method,
            streamFrameBytes,
            streamFrameConcurrency()
        );
    } else {
        plan = method === CompressionMethod.Gzip ? null : planParallelFragments(archiveOptions);
        framed = createFramedArchiveStream(archiveOptions, method, plan);
    }
    const rawSource: AsyncIterable<Uint8Array> =
        framed ??
        compressSaveIterable(
            createArchiveStream(archiveOptions, plan),
            method,
            bytes => metrics.addBytes("archive.uncompressed", bytes)
        );
    const source: AsyncIterable<Uint8Array> =
        framed || method === CompressionMethod.Gzip
            ? rawSource
            : (async function* () {
                  // Start walking/reading/compressing before yielding the
                  // marker: the marker must not make the caller wait for the
                  // reservation before archive production begins.
                  const iterator = rawSource[Symbol.asyncIterator]();
                  let done = false;
                  try {
                      const first = await iterator.next();
                      done = first.done === true;
                      yield SINGLE_STREAM_MARKER;
                      if (!first.done) {
                          yield first.value;
                          for (;;) {
                              const next = await iterator.next();
                              if (next.done) {
                                  done = true;
                                  break;
                              }
                              yield next.value;
                          }
                      }
                  } finally {
                      if (!done) {
                          await iterator.return?.().catch(() => undefined);
                      }
                  }
              })();
    metrics.start("save.upload");
    let uploaded = 0;
    try {
        for await (const chunk of source) {
            sink ??= await destination;
            uploaded += chunk.byteLength;
            if (uploaded > CacheFileSizeLimit) {
                throw new Error(
                    `Cache size of ~${Math.round(uploaded / MiB)} MB (${uploaded} B) is over the 10GB limit, not saving cache.`
                );
            }
            // Every archive source hands over exclusive chunks: framed archive
            // headers/spool reads, compressor output buffers, and per-call
            // native encoder buffers are not reused after being yielded.
            await sink.write(chunk, { owned: true });
        }
        return await (sink ?? await destination).finish();
    } finally {
        metrics.end("save.upload", { bytes: uploaded });
        if (uploaded > 0) {
            metrics.setMeta("uploadedBytes", uploaded);
        }
    }
}
