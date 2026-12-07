/**
 * Internal save-fragment worker.
 *
 * The parent spawns the same executable/bundle with `--write-fragment` for a
 * disjoint set of top-level children. Each child writes a tar fragment with no
 * end-of-archive blocks; the parent concatenates them in order.
 */
import { createWriteStream } from "node:fs";

import { batchChunks, createIterativeTarStream } from "./writer";

export async function writeFragment(
    output: string,
    workspace: string,
    roots: string[]
): Promise<void> {
    const stream = createWriteStream(output, { highWaterMark: 1024 * 1024 });
    try {
        for await (const chunk of batchChunks(
            createIterativeTarStream({
                workspace,
                roots,
                emitEnd: false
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
}
