import { createReadStream, readFileSync, writeFileSync } from "node:fs";

import { TarExtractor } from "./reader";

export async function extractShard(
    index: number,
    count: number,
    tarPath: string,
    destination: string,
    allowedRoots: string[],
    sidecar: string
): Promise<void> {
    // Shard processes already provide parallelism; nested write workers would
    // multiply the thread count (4 shards x 4 writers).
    process.env["FAST_CACHE_WRITE_WORKERS"] = "0";
    const symlinkFile = process.env["FAST_CACHE_BLOCKED_SYMLINKS_FILE"];
    const blockedSymlinks = symlinkFile
        ? readFileSync(symlinkFile, "utf8").split("\0").filter(Boolean)
        : [];
    const deferred: Array<[string, string]> = [];
    const extractor = new TarExtractor({
        destination,
        allowedRoots,
        blockedSymlinks,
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
