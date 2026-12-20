/**
 * Self-describing archive frames.
 *
 * Large trees are written as one compressed frame per tar fragment. Each frame
 * is preceded by a skippable length header and the stream ends with a skippable
 * end marker. Concatenated zstd frames decode as one stream, so GNU tar and
 * upstream actions/cache can still read the archive unchanged. Frame-aware
 * restore can split the stream without a full scan, which also keeps Node's
 * single-frame zstd decoder correct.
 */
import { createReadStream, createWriteStream, mkdtempSync, rmSync, statSync } from "node:fs";
import { pipeline } from "node:stream/promises";
import { spawn, type ChildProcess } from "node:child_process";
import * as path from "node:path";
import { tmpdir } from "node:os";

import { CompressionMethod } from "../constants";
import * as metrics from "../metrics";
import { compressIterable } from "./compression";
import { encodeEntry, TAR_END, type TarEntry } from "./tar";
import {
    addStats,
    linkedFileStream,
    mtimeOf,
    planParallelFragments,
    readFragmentSidecar,
    toArchiveName,
    type TarCreateOptions,
    type TarCreateStats
} from "./writer";

function emptyStats(): TarCreateStats {
    return {
        entries: 0,
        files: 0,
        directories: 0,
        symlinks: 0,
        hardlinks: 0,
        uncompressedBytes: 0
    };
}

function encodeSkippableFrame(payload: Uint8Array): Buffer {
    const frame = Buffer.allocUnsafe(8 + payload.byteLength);
    frame.writeUInt32LE(0x184d2a50, 0);
    frame.writeUInt32LE(payload.byteLength, 4);
    Buffer.from(payload).copy(frame, 8);
    return frame;
}

function encodeSkippableJson(value: object): Buffer {
    return encodeSkippableFrame(Buffer.from(JSON.stringify(value), "utf8"));
}

/** True when the first bytes start a zstd skippable frame. */
export function isSkippableMagic(prefix: Uint8Array): boolean {
    return (
        prefix.byteLength >= 4 &&
        prefix[0] >= 0x50 &&
        prefix[0] <= 0x5f &&
        prefix[1] === 0x2a &&
        prefix[2] === 0x4d &&
        prefix[3] === 0x18
    );
}

/**
 * Our own zstd archives start with a skippable marker: 0x50 for the framed
 * format and 0x51 for a single concatenated stream. Recognizing it lets the
 * restore use the fast tar parser, which skips checksums and GNU-only types
 * our writer never emits. A zero-length payload keeps the prefix at 8 bytes.
 */
export const SINGLE_STREAM_MARKER = new Uint8Array([0x51, 0x2a, 0x4d, 0x18, 0, 0, 0, 0]);

export function isFramedArchiveMagic(prefix: Uint8Array): boolean {
    return (
        prefix.byteLength >= 4 &&
        prefix[0] === 0x50 &&
        prefix[1] === 0x2a &&
        prefix[2] === 0x4d &&
        prefix[3] === 0x18
    );
}

export function isOwnArchiveMagic(prefix: Uint8Array): boolean {
    return (
        isFramedArchiveMagic(prefix) ||
        (prefix.byteLength >= 4 &&
            prefix[0] === 0x51 &&
            prefix[1] === 0x2a &&
            prefix[2] === 0x4d &&
            prefix[3] === 0x18)
    );
}

async function compressChunks(
    chunks: Uint8Array[],
    method: CompressionMethod
): Promise<Buffer> {
    async function* source(): AsyncGenerator<Uint8Array> {
        yield* chunks;
    }
    const out: Buffer[] = [];
    for await (const chunk of compressIterable(source(), method)) {
        out.push(Buffer.from(chunk));
    }
    return Buffer.concat(out);
}

function rootEntryFor(
    options: TarCreateOptions,
    plan: NonNullable<ReturnType<typeof planParallelFragments>>
): TarEntry {
    const name = toArchiveName(plan.root, options.workspace);
    return {
        name: name.endsWith("/") ? name : `${name}/`,
        mode: plan.rootStat.mode & 0o7777,
        uid: plan.rootStat.uid,
        gid: plan.rootStat.gid,
        size: 0,
        mtime: mtimeOf(plan.rootStat),
        type: "dir",
        linkname: "",
        uname: "",
        gname: "",
        devmajor: 0,
        devminor: 0
    };
}

function encodedEntry(entry: TarEntry): Uint8Array[] {
    const encoded = encodeEntry(entry, {
        paxPrefix: path.basename(entry.name) || "entry"
    });
    return [...encoded.preamble, encoded.header];
}

export function createFramedArchiveStream(
    options: TarCreateOptions,
    method: CompressionMethod,
    providedPlan?: ReturnType<typeof planParallelFragments>
): AsyncGenerator<Uint8Array> | undefined {
    if (method === CompressionMethod.Gzip) {
        return undefined;
    }
    const plan = providedPlan === undefined ? planParallelFragments(options) : providedPlan;
    if (!plan) {
        return undefined;
    }
    return generateFramedArchive(options, plan);
}

async function* generateFramedArchive(
    options: TarCreateOptions,
    plan: NonNullable<ReturnType<typeof planParallelFragments>>
): AsyncGenerator<Uint8Array> {
    const rootEntry = rootEntryFor(options, plan);
    const tmp = mkdtempSync(path.join(tmpdir(), "fast-cache-frame-"));
    const script = process.env["FAST_CACHE_FRAGMENT_SCRIPT"] || "";
    const prefix = script ? [script, "--write-fragment"] : ["--write-fragment"];
    // E1: compress inside each fragment's walker and keep the parent as the
    // frame assembler. The zstd worker count is inherited so inter-frame and
    // intra-frame parallelism can be compared; fragment workers otherwise
    // force it to 0 so N children do not each spawn N threads.
    const nativeFragments = process.env["FAST_CACHE_NATIVE_COMPRESS"] === "1";
    interface FragmentItem {
        index: number;
        group: string[];
        output: string;
        sidecar: string;
        child?: ChildProcess;
        exited?: Promise<number>;
        stderr: Buffer[];
        settledBytes: number;
        readBytes: number;
        removed: boolean;
        started: boolean;
    }
    const items: FragmentItem[] = plan.groups.map((group, index) => ({
        index,
        group,
        output: path.join(tmp, `${index}.zst`),
        sidecar: path.join(tmp, `${index}.json`),
        stderr: [],
        settledBytes: 0,
        readBytes: 0,
        removed: false,
        started: false
    }));

    const totalStats = emptyStats();
    const linkedPaths: string[] = [];
    let zstdMemory = 0;
    let workerCpuMs = 0;
    // Compressed bytes that a finished fragment has written to its spool file
    // while an earlier fragment is still running or uploading. This is the
    // frame-order wait; it lives on disk, not in the process heap.
    let waitingBytes = 0;
    let maxWaitingBytes = 0;
    // Spool attribution. Written bytes are the final file sizes at child exit,
    // read bytes are what createReadStream hands back, and the maximum is
    // sampled from actual file sizes (4 MiB of reads between samples plus one
    // sample per exit and frame boundary). The heap snapshot at the maximum
    // shows whether any of that data was ever resident in this process.
    const SPOOL_SAMPLE_BYTES = 4 * 1024 * 1024;
    let spoolWrittenBytes = 0;
    let spoolReadBytes = 0;
    let spoolMaxBytes = 0;
    let spoolSamples = 0;
    let spoolMaxHeapUsed = 0;
    let spoolMaxArrayBuffers = 0;
    let spoolMaxExternal = 0;
    let spoolMaxRss = 0;
    let spoolMaxReadChunk = 0;
    const spoolFragmentBytes: number[] = [];

    function sampleSpool(): void {
        if (!metrics.metricsEnabled()) {
            return;
        }
        let total = 0;
        for (const item of items) {
            if (item.removed) continue;
            try {
                total += statSync(item.output).size;
            } catch {
                // The child has not created the file yet, or it was removed.
            }
        }
        spoolSamples++;
        if (total <= spoolMaxBytes) {
            return;
        }
        spoolMaxBytes = total;
        try {
            const memory = process.memoryUsage();
            spoolMaxHeapUsed = memory.heapUsed;
            spoolMaxArrayBuffers = memory.arrayBuffers;
            spoolMaxExternal = memory.external;
            spoolMaxRss = memory.rss;
        } catch {
            // Memory reporting is unavailable; the byte counters still stand.
        }
    }

    // Total frames and concurrently compressing frames are separate knobs:
    // every group stays a frame in archive order, while at most `concurrency`
    // child processes run at once. The default (all frames) preserves the
    // previous behaviour.
    const concurrency = Math.max(
        1,
        Math.min(
            items.length,
            parseInt(process.env["FAST_CACHE_FRAGMENT_CONCURRENCY"] ?? "0", 10) || items.length
        )
    );
    let running = 0;
    let maxRunning = 0;
    let nextToStart = 0;
    let failed = false;

    function startNext(): void {
        while (!failed && nextToStart < items.length && running < concurrency) {
            const item = items[nextToStart++];
            item.started = true;
            running++;
            if (running > maxRunning) maxRunning = running;
            const child = spawn(
                process.execPath,
                [...prefix, item.output, options.workspace, ...item.group],
                {
                    env: {
                        ...process.env,
                        FAST_CACHE_FRAGMENT_COMPRESSION: nativeFragments ? "native" : "zstd",
                        ...(nativeFragments ? {} : { FAST_CACHE_ZSTD_WORKERS: "0" }),
                        FAST_CACHE_DEFERRED_HARDLINKS: item.sidecar
                    },
                    stdio: ["ignore", "ignore", "pipe"]
                }
            );
            item.child = child;
            child.stderr?.on("data", chunk => item.stderr.push(chunk));
            const exited = new Promise<number>((resolve, reject) => {
                child.on("error", reject);
                child.on("exit", code => resolve(code ?? 1));
            });
            item.exited = exited;
            exited
                .then(code => {
                    running--;
                    if (code !== 0) {
                        failed = true;
                    } else {
                        try {
                            item.settledBytes = statSync(item.output).size;
                        } catch {
                            item.settledBytes = 0;
                        }
                        spoolWrittenBytes += item.settledBytes;
                        spoolFragmentBytes.push(item.settledBytes);
                        waitingBytes += item.settledBytes;
                        if (waitingBytes > maxWaitingBytes) maxWaitingBytes = waitingBytes;
                        sampleSpool();
                    }
                    startNext();
                })
                .catch(() => {
                    running--;
                    failed = true;
                    startNext();
                });
        }
    }
    startNext();

    try {
        const marker = encodeSkippableJson({ t: "FCA", v: 1 });
        yield marker;

        const head = await compressChunks(encodedEntry(rootEntry), CompressionMethod.ZstdWithoutLong);
        const headHeader = encodeSkippableJson({ t: "f", k: "root", n: head.byteLength });
        yield headHeader;
        yield head;

        for (const item of items) {
            startNext();
            const exited = item.exited;
            if (!exited) {
                throw new Error(`Save fragment ${item.index} was never started`);
            }
            const code = await exited;
            if (code !== 0) {
                throw new Error(
                    `Save fragment failed (${code}): ${Buffer.concat(item.stderr).toString("utf8").slice(-2000)}`
                );
            }
            const sidecar = readFragmentSidecar(item.sidecar);
            addStats(totalStats, sidecar.stats);
            zstdMemory += sidecar.zstdMemory ?? 0;
            workerCpuMs += (sidecar.cpuUserMs ?? 0) + (sidecar.cpuSystemMs ?? 0);
            for (const file of sidecar.linkedPaths) linkedPaths.push(file);

            waitingBytes -= item.settledBytes;
            item.settledBytes = 0;
            const length = statSync(item.output).size;
            const header = encodeSkippableJson({ t: "f", k: "fragment", n: length });
            yield header;
            sampleSpool();
            const stream = createReadStream(item.output);
            let sinceSample = 0;
            for await (const chunk of stream) {
                spoolReadBytes += chunk.byteLength;
                item.readBytes += chunk.byteLength;
                if (chunk.byteLength > spoolMaxReadChunk) spoolMaxReadChunk = chunk.byteLength;
                sinceSample += chunk.byteLength;
                if (sinceSample >= SPOOL_SAMPLE_BYTES) {
                    sinceSample = 0;
                    sampleSpool();
                }
                yield chunk as Buffer;
            }
            item.removed = true;
            rmSync(item.output, { force: true });
            sampleSpool();
        }

        // Only multiply-linked files require global inode tracking. Spool one
        // complete frame (not individual compressor chunks) for their data.
        if (linkedPaths.length) {
            const linked = linkedFileStream(options, linkedPaths, totalStats);
            const output = path.join(tmp, "linked.zst");
            await pipeline(compressIterable(linked, CompressionMethod.ZstdWithoutLong), createWriteStream(output));
            yield encodeSkippableJson({ t: "f", k: "links", n: statSync(output).size });
            yield* createReadStream(output);
        }
        const tail = await compressChunks([TAR_END], CompressionMethod.ZstdWithoutLong);
        const tailHeader = encodeSkippableJson({ t: "f", k: "tail", n: tail.byteLength });
        yield tailHeader;
        yield tail;

        totalStats.entries++;
        totalStats.directories += 1;
        metrics.addBytes("archive.uncompressed", totalStats.uncompressedBytes);
        options.onFileBytes?.(totalStats.uncompressedBytes);

        // Explicit end marker so frame-aware restore can finish cleanly.
        yield encodeSkippableJson({ t: "end" });

        metrics.setMeta("parallelFragments", plan.groups.length);
        metrics.setMeta("frameEstimatedBytes", plan.estimatedBytes);
        metrics.setMeta("frameConcurrencyLimit", concurrency);
        metrics.setMeta("frameConcurrencyMax", maxRunning);
        metrics.setMeta("deferredHardlinks", totalStats.hardlinks);
        metrics.setMeta("framedArchive", true);
        metrics.setMeta("frameZstdMemory", zstdMemory);
        metrics.setMeta("frameWorkerCpuMs", workerCpuMs);
        metrics.setMeta("frameOrderWaitMaxBytes", maxWaitingBytes);
        // Order-wait attribution: all fragment output is spooled to disk by the
        // children and read back one stream chunk at a time. The heap figures
        // are sampled at the moment the on-disk spool peaked.
        metrics.setMeta("frameSpoolWrittenBytes", spoolWrittenBytes);
        metrics.setMeta("frameSpoolReadBytes", spoolReadBytes);
        metrics.setMeta("frameSpoolMaxBytes", spoolMaxBytes);
        metrics.setMeta("frameSpoolSamples", spoolSamples);
        metrics.setMeta("frameSpoolMaxHeapUsedBytes", spoolMaxHeapUsed);
        metrics.setMeta("frameSpoolMaxArrayBuffersBytes", spoolMaxArrayBuffers);
        metrics.setMeta("frameSpoolMaxExternalBytes", spoolMaxExternal);
        metrics.setMeta("frameSpoolMaxRssBytes", spoolMaxRss);
        metrics.setMeta("frameSpoolMaxReadChunkBytes", spoolMaxReadChunk);
        metrics.setMeta("frameSpoolFragmentBytes", spoolFragmentBytes);
        options.onStats?.(totalStats);
    } finally {
        for (const item of items) {
            if (item.child && item.child.exitCode === null) {
                item.child.kill("SIGKILL");
            }
        }
        rmSync(tmp, { recursive: true, force: true });
    }
}
