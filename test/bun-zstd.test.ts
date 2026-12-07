import { afterEach, expect, test } from "bun:test";
import { mkdir, readFile } from "node:fs/promises";
import * as path from "node:path";

import { CompressionMethod } from "../src/constants";
import { archiveToBuffer, cleanup, extractBuffer, makeSampleTree, rawTar, tempDir } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) {
        await cleanup(dir);
    }
});

test("Bun.zstdCompressSync output can be extracted by our streaming reader", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const out = path.join(workspace, "out");
    await mkdir(out);
    const tar = rawTar([
        { name: "hello.txt", data: "hello from bun zstd\n" },
        { name: "nested/value.txt", data: "nested\n" }
    ]);
    const compressed = Bun.zstdCompressSync(tar);
    await extractBuffer(out, compressed, CompressionMethod.ZstdWithoutLong);
    expect(await readFile(path.join(out, "hello.txt"), "utf8")).toBe("hello from bun zstd\n");
    expect(await readFile(path.join(out, "nested/value.txt"), "utf8")).toBe("nested\n");
});

test("Bun.zstdDecompressSync and Bun.Archive can read our zstd archive", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    await makeSampleTree(workspace);
    const archive = await archiveToBuffer(
        workspace,
        [path.join(workspace, "tree")],
        CompressionMethod.ZstdWithoutLong
    );
    const tar = Bun.zstdDecompressSync(archive);
    const parsed = new Bun.Archive(tar);
    const files = await parsed.files();
    expect(files.has("tree/a.txt")).toBe(true);
    expect(await files.get("tree/a.txt")!.text()).toBe("hello world\n");
    expect(files.has("tree/link-relative")).toBe(false);
});
