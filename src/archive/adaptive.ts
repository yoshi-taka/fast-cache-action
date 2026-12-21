/**
 * Bounded data sampling for adaptive save compression.
 *
 * Samples a small, size-weighted mix of file slices (largest files plus a
 * spread across the observed list), estimates level-1/level-3 compression
 * ratios and throughput in-process, and predicts the streaming completion
 * time as max(compress, upload) rather than compression ratio alone. The
 * sampler performs no full-tree walk; metadata scanning stops at a bounded
 * entry count so the I/O cost stays measurable and small.
 */
import {
    closeSync,
    constants as fsConstants,
    lstatSync,
    openSync,
    readdirSync,
    readSync
} from "node:fs";
import * as path from "node:path";
import { constants as zlibConstants, zstdCompressSync } from "node:zlib";

import * as metrics from "../metrics";

export type AdaptiveThreads = "default" | "all";

export interface AdaptiveCompressionPlan {
    enabled: boolean;
    level: number;
    threads: AdaptiveThreads;
    skipped?: string;
    entriesScanned: number;
    observedBytes: number;
    largeFileFraction: number;
    sampledFiles: number;
    sampleBytes: number;
    ratioL1: number;
    ratioL3: number;
    compressMsL1: number;
    compressMsL3: number;
    predictedMsL1: number;
    predictedMsL3: number;
    scanMs: number;
    readMs: number;
    compressMs: number;
    totalMs: number;
    truncated: boolean;
}

const LARGE_FILE_BYTES = 1024 * 1024;
const MIN_SAMPLE_BYTES = 8 * 1024 * 1024;
const NOFOLLOW = fsConstants.O_NOFOLLOW ?? 0;

function numberEnv(name: string, fallback: number): number {
    const raw = process.env[name];
    if (raw === undefined) return fallback;
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? value : fallback;
}

function defaultPlan(
    skipped: string,
    fields: Partial<AdaptiveCompressionPlan> = {}
): AdaptiveCompressionPlan {
    return {
        enabled: false,
        level: 3,
        threads: "default",
        skipped,
        entriesScanned: 0,
        observedBytes: 0,
        largeFileFraction: 0,
        sampledFiles: 0,
        sampleBytes: 0,
        ratioL1: 1,
        ratioL3: 1,
        compressMsL1: 0,
        compressMsL3: 0,
        predictedMsL1: 0,
        predictedMsL3: 0,
        scanMs: 0,
        readMs: 0,
        compressMs: 0,
        totalMs: 0,
        truncated: false,
        ...fields
    };
}

function compressSample(chunks: Uint8Array[], level: number): { bytes: number; ms: number } {
    if (chunks.length === 0) return { bytes: 0, ms: 0 };
    const buffer = chunks.length === 1 ? chunks[0] : Buffer.concat(chunks);
    const started = performance.now();
    const squeeze = zstdCompressSync(buffer, {
        params: { [zlibConstants.ZSTD_c_compressionLevel]: level }
    });
    return { bytes: squeeze.byteLength, ms: performance.now() - started };
}

export function sampleAdaptiveCompression(roots: string[]): AdaptiveCompressionPlan {
    if (process.env["FAST_CACHE_ADAPTIVE_COMPRESSION"] === "0") {
        return defaultPlan("disabled");
    }
    if (roots.length === 0) {
        return defaultPlan("no-roots");
    }
    const scanLimit = Math.floor(numberEnv("FAST_CACHE_ADAPTIVE_SCAN_LIMIT", 1024));
    const maxFiles = Math.max(1, Math.floor(numberEnv("FAST_CACHE_ADAPTIVE_SAMPLE_FILES", 8)));
    const sliceBytes = Math.max(4096, Math.floor(numberEnv("FAST_CACHE_ADAPTIVE_SAMPLE_BYTES", 128 * 1024)));
    const uploadMBps = numberEnv("FAST_CACHE_ADAPTIVE_UPLOAD_MBPS", 60);
    const totalStart = performance.now();
    const scanStart = performance.now();

    const files: Array<{ path: string; size: number }> = [];
    const stack = [...roots].reverse();
    let entries = 0;
    let observedBytes = 0;
    let largeBytes = 0;
    let truncated = false;
    while (stack.length > 0 && entries < scanLimit) {
        const dir = stack.pop()!;
        let names: string[];
        try {
            names = readdirSync(dir);
        } catch {
            continue;
        }
        for (const name of names) {
            if (entries >= scanLimit) {
                truncated = true;
                break;
            }
            const full = path.join(dir, name);
            let stat;
            try {
                stat = lstatSync(full);
            } catch {
                continue;
            }
            entries++;
            if (stat.isDirectory()) {
                stack.push(full);
            } else if (stat.isFile()) {
                files.push({ path: full, size: stat.size });
                observedBytes += stat.size;
                if (stat.size >= LARGE_FILE_BYTES) largeBytes += stat.size;
            }
        }
    }
    if (stack.length > 0) truncated = true;
    const scanMs = performance.now() - scanStart;

    if (files.length === 0 || observedBytes < MIN_SAMPLE_BYTES) {
        return defaultPlan("small-or-empty", {
            entriesScanned: entries,
            observedBytes,
            largeFileFraction: observedBytes ? largeBytes / observedBytes : 0,
            scanMs,
            totalMs: performance.now() - totalStart,
            truncated
        });
    }

    // Size-weighted mix: the largest files plus an even spread over the rest
    // of the bounded scan, so large binaries and typical small files both
    // contribute to the estimate.
    files.sort((a, b) => b.size - a.size);
    const selected: Array<{ path: string; size: number }> = [];
    if (files.length <= maxFiles) {
        selected.push(...files);
    } else {
        const largeSlots = Math.max(1, Math.ceil(maxFiles / 2));
        for (let i = 0; i < largeSlots; i++) selected.push(files[i]);
        const remaining = maxFiles - selected.length;
        const start = largeSlots;
        const pool = files.length - start;
        for (let i = 0; i < remaining && pool > 0; i++) {
            const index = start + Math.min(pool - 1, Math.floor((i + 0.5) * pool / remaining));
            selected.push(files[index]);
        }
    }

    const readStart = performance.now();
    const samples: Array<{ size: number; chunks: Uint8Array[]; bytes: number }> = [];
    let sampleBytes = 0;
    for (const file of selected) {
        if (file.size <= 0) continue;
        const chunks: Uint8Array[] = [];
        const offsets =
            file.size <= sliceBytes
                ? [0]
                : file.size <= sliceBytes * 3
                    ? [0, Math.max(0, file.size - sliceBytes)]
                    : [0, Math.floor(file.size / 2 - sliceBytes / 2), Math.max(0, file.size - sliceBytes)];
        const seen = new Set<number>();
        let fd = -1;
        try {
            fd = openSync(file.path, fsConstants.O_RDONLY | NOFOLLOW);
            for (const offset of offsets) {
                if (seen.has(offset) || offset < 0 || offset >= file.size) continue;
                seen.add(offset);
                const want = Math.min(sliceBytes, file.size - offset);
                if (want <= 0) continue;
                const buffer = Buffer.allocUnsafe(want);
                let got = 0;
                try {
                    while (got < want) {
                        const count = readSync(fd, buffer, got, want - got, offset + got);
                        if (count <= 0) break;
                        got += count;
                    }
                } catch {
                    continue;
                }
                if (got > 0) {
                    chunks.push(got === buffer.length ? buffer : buffer.subarray(0, got));
                    sampleBytes += got;
                }
            }
        } catch {
            // A file may vanish or reject O_NOFOLLOW; just skip that sample.
        } finally {
            if (fd >= 0) closeSync(fd);
        }
        if (chunks.length > 0) {
            samples.push({ size: file.size, chunks, bytes: chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0) });
        }
    }
    const readMs = performance.now() - readStart;

    if (sampleBytes === 0 || samples.length === 0) {
        return defaultPlan("no-samples", {
            entriesScanned: entries,
            observedBytes,
            largeFileFraction: observedBytes ? largeBytes / observedBytes : 0,
            scanMs,
            readMs,
            totalMs: performance.now() - totalStart,
            truncated
        });
    }

    const compressStart = performance.now();
    let outL1 = 0;
    let outL3 = 0;
    let weightedL1 = 0;
    let weightedL3 = 0;
    let weightedTotal = 0;
    let compressMsL1 = 0;
    let compressMsL3 = 0;
    for (const sample of samples) {
        const l1 = compressSample(sample.chunks, 1);
        const l3 = compressSample(sample.chunks, 3);
        compressMsL1 += l1.ms;
        compressMsL3 += l3.ms;
        outL1 += l1.bytes;
        outL3 += l3.bytes;
        const weight = Math.max(1, sample.size);
        weightedL1 += (l1.bytes / sample.bytes) * weight;
        weightedL3 += (l3.bytes / sample.bytes) * weight;
        weightedTotal += weight;
    }
    const compressMs = performance.now() - compressStart;
    const ratioL1 = weightedL1 / weightedTotal;
    const ratioL3 = weightedL3 / weightedTotal;
    const throughputL1 = sampleBytes / Math.max(compressMsL1, 0.05); // bytes/ms
    const throughputL3 = sampleBytes / Math.max(compressMsL3, 0.05);
    const uploadBytesPerMs = (uploadMBps * 1024 * 1024) / 1000;
    // Streaming completion is bounded by the slower of compression and
    // transfer, not their sum. Use the observed bytes as a common scale for
    // relative policy selection; the ratio of predicted times is what matters.
    const predictedMsL1 = Math.max(observedBytes / throughputL1, (observedBytes * ratioL1) / uploadBytesPerMs);
    const predictedMsL3 = Math.max(observedBytes / throughputL3, (observedBytes * ratioL3) / uploadBytesPerMs);
    const largeFileFraction = observedBytes ? largeBytes / observedBytes : 0;
    const largeDominated = largeFileFraction >= 0.7;
    // Timing-based L1/L3 predictions flipped across samples on the same tree
    // (and grew the Rust archive by 12%). Keep selection deterministic: use
    // level 1 only when both levels produce essentially the same ratio;
    // otherwise default to level 2.
    const chooseL1 = ratioL3 >= 0.95;
    const levels: AdaptiveCompressionPlan = {
        enabled: true,
        level: chooseL1 ? 1 : 2,
        threads: largeDominated ? "all" : "default",
        entriesScanned: entries,
        observedBytes,
        largeFileFraction,
        sampledFiles: samples.length,
        sampleBytes,
        ratioL1,
        ratioL3,
        compressMsL1,
        compressMsL3,
        predictedMsL1,
        predictedMsL3,
        scanMs,
        readMs,
        compressMs,
        totalMs: performance.now() - totalStart,
        truncated
    };
    return levels;
}

export function recordAdaptiveMetrics(plan: AdaptiveCompressionPlan | null, saveMethod?: string): void {
    if (!metrics.metricsEnabled()) return;
    if (!plan) {
        metrics.setMeta("adaptiveCompression", "disabled");
        return;
    }
    metrics.setMeta("adaptiveCompression", plan.enabled ? "sampled" : plan.skipped ?? "skipped");
    metrics.setMeta("adaptiveSamplingMs", plan.totalMs);
    metrics.setMeta("adaptiveScanMs", plan.scanMs);
    metrics.setMeta("adaptiveReadMs", plan.readMs);
    metrics.setMeta("adaptiveCompressMs", plan.compressMs);
    metrics.setMeta("adaptiveEntriesScanned", plan.entriesScanned);
    metrics.setMeta("adaptiveTruncated", plan.truncated);
    metrics.setMeta("adaptiveObservedBytes", plan.observedBytes);
    metrics.setMeta("adaptiveLargeFileFraction", plan.largeFileFraction);
    metrics.setMeta("adaptiveSampledFiles", plan.sampledFiles);
    metrics.setMeta("adaptiveSampleBytes", plan.sampleBytes);
    if (plan.enabled) {
        metrics.setMeta("adaptiveRatioL1", plan.ratioL1);
        metrics.setMeta("adaptiveRatioL3", plan.ratioL3);
        metrics.setMeta("adaptiveCompressMsL1", plan.compressMsL1);
        metrics.setMeta("adaptiveCompressMsL3", plan.compressMsL3);
        metrics.setMeta("adaptivePredictedMsL1", plan.predictedMsL1);
        metrics.setMeta("adaptivePredictedMsL3", plan.predictedMsL3);
        metrics.setMeta("adaptiveChosenLevel", plan.level);
        metrics.setMeta("adaptiveChosenThreads", plan.threads);
    }
    if (saveMethod) metrics.setMeta("adaptiveCompressionMethod", saveMethod);
}
