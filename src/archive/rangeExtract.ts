import { createReadStream, readFileSync, writeFileSync } from "node:fs";

import { TarExtractor } from "./reader";

export async function extractRange(
    start: number,
    end: number,
    tarPath: string,
    destination: string,
    allowedRoots: string[],
    sidecar: string
): Promise<void> {
    process.env["FAST_CACHE_WRITE_WORKERS"] = "0";
    const symlinkFile = process.env["FAST_CACHE_BLOCKED_SYMLINKS_FILE"];
    let blockedSymlinks: string[] = [];
    if (symlinkFile) {
        try {
            blockedSymlinks = readFileSync(symlinkFile, "utf8").split("\0").filter(Boolean);
        } catch {
            blockedSymlinks = [];
        }
    }
    const deferred: Array<[string, string]> = [];
    const extractor = new TarExtractor({
        destination,
        allowedRoots,
        deferDirectoryMetadata: true,
        blockedSymlinks,
        onDeferredHardlink: (target, linkTarget) => deferred.push([target, linkTarget]),
        concurrency: parseInt(process.env["FAST_CACHE_RANGE_CONCURRENCY"] ?? "16", 10)
    });
    const source = createReadStream(tarPath, {
        start,
        end: Math.max(start, end - 1),
        highWaterMark: 1024 * 1024
    });
    for await (const chunk of source) {
        await extractor.write(chunk);
    }
    await extractor.finish();
    if (deferred.length > 0) {
        writeFileSync(
            sidecar,
            deferred.map(([target, link]) => `${target}\0${link}`).join("\0") + "\0"
        );
    }
}
