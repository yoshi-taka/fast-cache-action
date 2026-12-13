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
    type TarCreateStats
} from "./writer";
import { compressIterable } from "./compression";
import { CompressionMethod } from "../constants";

export async function writeFragment(
    output: string,
    workspace: string,
    roots: string[]
): Promise<void> {
    const stream = createWriteStream(output, { highWaterMark: 1024 * 1024 });
    const sidecar = process.env["FAST_CACHE_DEFERRED_HARDLINKS"];
    const linkedPaths: string[] = [];
    let stats: TarCreateStats | undefined;
    const source = createIterativeTarStream({
        workspace,
        roots,
        disjointRoots: true,
        deferLinkedPath: sidecar ? file => linkedPaths.push(file) : undefined,
        emitEnd: false,
        onStats: value => { stats = value; }
    });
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
    if (sidecar) {
        writeFileSync(
            sidecar,
            JSON.stringify({
                linkedPaths,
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
