/**
 * Internal save-fragment worker.
 *
 * The parent spawns the same executable/bundle with `--write-fragment` for a
 * disjoint set of top-level children. Each child writes a tar fragment with no
 * end-of-archive blocks; the parent concatenates them in order.
 */
import { createWriteStream, writeFileSync } from "node:fs";

import {
    createIterativeTarStream,
    nativeCompressionEnabled,
    type TarCreateOptions,
    type TarCreateStats
} from "./writer";
import { compressIterable } from "./compression";
import { CompressionMethod } from "../constants";

export async function writeFragment(
    output: string,
    workspace: string,
    roots: string[]
): Promise<void> {
    const started = performance.now();
    const cpuStart = process.cpuUsage();
    const stream = createWriteStream(output, { highWaterMark: 1024 * 1024 });
    const sidecar = process.env["FAST_CACHE_DEFERRED_HARDLINKS"];
    const linkedPaths: string[] = [];
    let stats: TarCreateStats | undefined;
    let zstdMemory = 0;
    const options: TarCreateOptions = {
        workspace,
        roots,
        disjointRoots: true,
        deferLinkedPath: sidecar ? file => linkedPaths.push(file) : undefined,
        emitEnd: false,
        onStats: value => { stats = value; },
        onNativeCounters: counters => {
            // Handles run one at a time in this child, so the peak is the live
            // context; the parent sums it across fragments.
            zstdMemory = Math.max(zstdMemory, counters["zstdMemoryPeak"] ?? counters["zstdMemory"] ?? 0);
        }
    };
    const compression = process.env["FAST_CACHE_FRAGMENT_COMPRESSION"];
    // E1 inside the fragment: the child walker compresses its own tar frame,
    // so the parent only concatenates skippable headers and bodies. Fall back
    // to the JS compressor when native compression is not usable here.
    const nativeCompress =
        compression === "native" && nativeCompressionEnabled(options);
    const source = createIterativeTarStream({ ...options, compress: nativeCompress });
    const outputChunks = nativeCompress
        ? source
        : compression === "zstd" || compression === "gzip"
          ? compressIterable(
                source,
                compression === "gzip" ? CompressionMethod.Gzip : CompressionMethod.ZstdWithoutLong
            )
          : source;
    try {
        for await (const chunk of outputChunks) {
            // Native-compressed chunks are views of one reused walker buffer.
            // The file stream keeps a chunk until its write completes, so copy
            // it before the next walkNext call can overwrite it.
            const data = nativeCompress ? Buffer.from(chunk) : chunk;
            if (!stream.write(data)) {
                await new Promise<void>((resolve, reject) => {
                    stream.once("drain", resolve);
                    stream.once("error", reject);
                });
            }
        }
    } finally {
        await new Promise<void>((resolve, reject) =>
            stream.end(error => (error ? reject(error) : resolve()))
        );
    }
    if (sidecar) {
        const cpu = process.cpuUsage(cpuStart);
        writeFileSync(
            sidecar,
            JSON.stringify({
                linkedPaths,
                zstdMemory,
                nativeCompress,
                cpuUserMs: cpu.user / 1000,
                cpuSystemMs: cpu.system / 1000,
                wallMs: performance.now() - started,
                stats: stats ?? {
                    entries: 0,
                    files: 0,
                    directories: 0,
                    symlinks: 0,
                    hardlinks: 0,
                    uncompressedBytes: 0
                }
            })
        );
    }
}
