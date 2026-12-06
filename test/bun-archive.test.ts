import { afterEach, expect, test } from "bun:test";
import { mkdir, readFile } from "node:fs/promises";
import * as path from "node:path";

import { CompressionMethod } from "../src/constants";
import { archiveToBuffer, cleanup, extractBuffer, makeSampleTree, tempDir } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) {
        await cleanup(dir);
    }
});

test("Bun.Archive can read our gzip tar output", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    await makeSampleTree(workspace);
    const archive = await archiveToBuffer(
        workspace,
        [path.join(workspace, "tree")],
        CompressionMethod.Gzip
    );
    const parsed = new Bun.Archive(archive);
    const files = await parsed.files();
    expect(files.has("tree/a.txt")).toBe(true);
    expect(await files.get("tree/a.txt")!.text()).toBe("hello world\n");
    expect(files.has("tree/link-relative")).toBe(false); // symlinks are not regular files
});

test("we can extract a Bun.Archive-produced tar.gz", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const out = path.join(workspace, "out");
    await mkdir(out);
    const archive = new Bun.Archive(
        {
            "tree/bun.txt": "from bun\n",
            "tree/nested/value.txt": "nested\n"
        },
        { compress: "gzip" }
    );
    const bytes = await archive.bytes();
    await extractBuffer(out, bytes, CompressionMethod.Gzip);
    expect(await readFile(path.join(out, "tree/bun.txt"), "utf8")).toBe("from bun\n");
    expect(await readFile(path.join(out, "tree/nested/value.txt"), "utf8")).toBe("nested\n");
});
