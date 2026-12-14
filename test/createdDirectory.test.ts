import { afterEach, expect, test } from "bun:test";
import { mkdir, readFile } from "node:fs/promises";
import * as path from "node:path";

import { TarExtractor } from "../src/archive/reader";
import { captureEnv, cleanup, rawTar, tempDir } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) await cleanup(dir);
});

async function extract(
    destination: string,
    archive: Buffer,
    onDirectoryCreated?: (absolutePath: string) => void
): Promise<void> {
    const extractor = new TarExtractor({ destination, umask: 0, onDirectoryCreated });
    await extractor.write(archive);
    await extractor.finish();
}

test("reports only newly created directories, once each (sync and async)", async () => {
    for (const limit of ["1048576", "0"]) {
        const restoreEnv = captureEnv(["FAST_CACHE_SYNC_EXTRACT_LIMIT"]);
        process.env["FAST_CACHE_SYNC_EXTRACT_LIMIT"] = limit;
        try {
            const destination = await tempDir();
            dirs.push(destination);
            await mkdir(path.join(destination, "existing"));
            const created: string[] = [];
            await extract(
                destination,
                rawTar([
                    { name: "existing", type: "dir", mode: 0o755 },
                    { name: "existing/file.txt", data: "x" },
                    { name: "a", type: "dir", mode: 0o755 },
                    { name: "a/b", type: "dir", mode: 0o755 },
                    { name: "a/b/file.txt", data: "y" },
                    { name: "a", type: "dir", mode: 0o755 },
                    { name: "a/b/other.txt", data: "z" }
                ]),
                absolutePath => created.push(absolutePath)
            );
            expect(created).toEqual([
                path.join(destination, "a"),
                path.join(destination, "a", "b")
            ]);
        } finally {
            restoreEnv();
        }
    }
});

test("a throwing callback cannot break restore (sync and async)", async () => {
    for (const limit of ["1048576", "0"]) {
        const restoreEnv = captureEnv(["FAST_CACHE_SYNC_EXTRACT_LIMIT"]);
        process.env["FAST_CACHE_SYNC_EXTRACT_LIMIT"] = limit;
        try {
            const destination = await tempDir();
            dirs.push(destination);
            let calls = 0;
            await extract(
                destination,
                rawTar([
                    { name: "tree", type: "dir", mode: 0o755 },
                    { name: "tree/sub", type: "dir", mode: 0o755 },
                    { name: "tree/sub/file.txt", data: "kept" }
                ]),
                () => {
                    calls++;
                    throw new Error("callback boom");
                }
            );
            expect(calls).toBe(2);
            expect(await readFile(path.join(destination, "tree", "sub", "file.txt"), "utf8")).toBe(
                "kept"
            );
        } finally {
            restoreEnv();
        }
    }
});
