/**
 * Internal save-fragment worker.
 *
 * The parent spawns the same executable/bundle with `--write-fragment` for a
 * disjoint set of top-level children. Each child writes a tar fragment with no
 * end-of-archive blocks; the parent concatenates them in order.
 */
import { createWriteStream, readFileSync, writeFileSync } from "node:fs";

import {
    batchChunks,
    createIterativeTarStream,
    type TarCreateStats
} from "./writer";
import { compressIterable } from "./compression";
import type { TarEntry } from "./tar";
import { CompressionMethod } from "../constants";

export async function writeFragment(
    output: string,
    workspace: string,
    roots: string[]
): Promise<void> {
    const hardlinkMap = new Map<string, string>();
    const mapFile = process.env["FAST_CACHE_HARDLINK_MAP"];
    if (mapFile) {
        const parts = readFileSync(mapFile, "utf8").split("\0");
        for (let i = 0; i + 1 < parts.length; i += 2) {
            if (parts[i]) {
                hardlinkMap.set(parts[i], parts[i + 1]);
            }
        }
    }
    const stream = createWriteStream(output, { highWaterMark: 1024 * 1024 });
    const deferred: TarEntry[] = [];
    let stats: TarCreateStats | undefined;
    const source = batchChunks(
        createIterativeTarStream({
            workspace,
            roots,
            emitEnd: false,
            hardlinkMap: hardlinkMap.size > 0 ? hardlinkMap : undefined,
            onDeferredHardlink: entry => deferred.push(entry),
            onStats: value => {
                stats = value;
            }
        })
    );
    const compression = process.env["FAST_CACHE_FRAGMENT_COMPRESSION"];
    const outputChunks =
        compression === "zstd" || compression === "gzip"
            ? compressIterable(
                  source,
                  compression === "gzip" ? CompressionMethod.Gzip : CompressionMethod.ZstdWithoutLong
              )
            : source;
    try {
        for await (const chunk of outputChunks) {
            if (!stream.write(chunk)) {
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
    const sidecar = process.env["FAST_CACHE_DEFERRED_HARDLINKS"];
    if (sidecar) {
        writeFileSync(
            sidecar,
            JSON.stringify({
                deferred,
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
