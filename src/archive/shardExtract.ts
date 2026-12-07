import { createReadStream, writeFileSync } from "node:fs";

import { TarExtractor } from "./reader";

export async function extractShard(
    index: number,
    count: number,
    tarPath: string,
    destination: string,
    allowedRoots: string[],
    sidecar: string
): Promise<void> {
    const deferred: Array<[string, string]> = [];
    const extractor = new TarExtractor({
        destination,
        allowedRoots,
        shard: { index, count },
        concurrency: parseInt(process.env["FAST_CACHE_SHARD_CONCURRENCY"] ?? "16", 10),
        onDeferredHardlink: (target, linkTarget) => deferred.push([target, linkTarget])
    });
    const source = createReadStream(tarPath, { highWaterMark: 1024 * 1024 });
    for await (const chunk of source) {
        await extractor.write(chunk);
    }
    await extractor.finish();
    if (deferred.length > 0) {
        writeFileSync(sidecar, deferred.map(([target, link]) => `${target}\0${link}`).join("\0") + "\0");
    }
}
