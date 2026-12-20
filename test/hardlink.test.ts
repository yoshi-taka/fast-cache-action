import { afterEach, expect, test } from "bun:test";
import { lstat, mkdir, readFile, stat } from "node:fs/promises";
import * as path from "node:path";

import { TarExtractor } from "../src/archive/reader";
import { cleanup, rawTar, tempDir } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) await cleanup(dir);
});

async function extract(destination: string, archive: Buffer): Promise<void> {
    const extractor = new TarExtractor({ destination });
    await extractor.write(archive);
    await extractor.finish();
}

test("parallel hardlink resolution keeps the last duplicate target", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const out = path.join(workspace, "out");
    await mkdir(out);
    const archive = rawTar([
        { name: "first.txt", data: "first" },
        { name: "second.txt", data: "second" },
        { name: "copy.txt", type: "hardlink", linkname: "first.txt" },
        { name: "copy.txt", type: "hardlink", linkname: "second.txt" }
    ]);
    await extract(out, archive);
    const copy = await stat(path.join(out, "copy.txt"));
    const second = await stat(path.join(out, "second.txt"));
    expect(copy.ino).toBe(second.ino);
    expect(await readFile(path.join(out, "copy.txt"), "utf8")).toBe("second");
});

test("parallel hardlink resolution resolves forward hardlink chains", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const out = path.join(workspace, "out");
    await mkdir(out);
    const archive = rawTar([
        { name: "a.txt", type: "hardlink", linkname: "b.txt" },
        { name: "b.txt", type: "hardlink", linkname: "c.txt" },
        { name: "c.txt", data: "shared" }
    ]);
    await extract(out, archive);
    const c = await stat(path.join(out, "c.txt"));
    const b = await stat(path.join(out, "b.txt"));
    const a = await stat(path.join(out, "a.txt"));
    expect(b.ino).toBe(c.ino);
    expect(a.ino).toBe(c.ino);
    expect(await readFile(path.join(out, "a.txt"), "utf8")).toBe("shared");
});

test("parallel hardlink resolution handles many independent links", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const out = path.join(workspace, "out");
    await mkdir(out);
    const entries = [{ name: "source.txt", data: "payload" }];
    for (let i = 0; i < 200; i++) {
        entries.push({
            name: `links/${String(i).padStart(3, "0")}.txt`,
            type: "hardlink",
            linkname: "source.txt"
        });
    }
    await extract(out, rawTar(entries));
    const source = await lstat(path.join(out, "source.txt"));
    for (let i = 0; i < 200; i++) {
        const linked = await lstat(path.join(out, "links", `${String(i).padStart(3, "0")}.txt`));
        expect(linked.ino).toBe(source.ino);
        expect(linked.nlink).toBe(201);
    }
});
