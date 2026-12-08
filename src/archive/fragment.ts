/**
 * Internal save-fragment worker.
 *
 * The parent spawns the same executable/bundle with `--write-fragment` for a
 * disjoint set of top-level children. Each child writes a tar fragment with no
 * end-of-archive blocks; the parent concatenates them in order.
 */
import { createWriteStream, readFileSync, writeFileSync } from "node:fs";

import { batchChunks, createIterativeTarStream } from "./writer";
import type { TarEntry } from "./tar";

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
    try {
        for await (const chunk of batchChunks(
            createIterativeTarStream({
                workspace,
                roots,
                emitEnd: false,
                hardlinkMap: hardlinkMap.size > 0 ? hardlinkMap : undefined,
                onDeferredHardlink: entry => deferred.push(entry)
            })
        )) {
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
        writeFileSync(sidecar, JSON.stringify(deferred));
    }
}
