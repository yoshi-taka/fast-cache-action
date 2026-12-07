import { afterEach, expect, test } from "bun:test";
import { mkdir, readFile, stat } from "node:fs/promises";
import * as path from "node:path";

import { CompressionMethod } from "../src/constants";
import {
    archiveToBuffer,
    cleanup,
    extractBuffer,
    makeSampleTree,
    tempDir,
    treeManifest
} from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) {
        await cleanup(dir);
    }
});

async function saveAndRestore(method: CompressionMethod) {
    const workspace = await tempDir();
    dirs.push(workspace);
    await makeSampleTree(workspace);
    const archive = await archiveToBuffer(workspace, [path.join(workspace, "tree")], method);
    const out = path.join(workspace, "out");
    await mkdir(out);
    await extractBuffer(out, archive, method);
    return { workspace, out };
}

for (const method of [CompressionMethod.ZstdWithoutLong, CompressionMethod.Gzip]) {
    test(`round-trips files, links, modes and mtimes (${method})`, async () => {
        const { workspace, out } = await saveAndRestore(method);
        const expected = await treeManifest(path.join(workspace, "tree"));
        const actual = await treeManifest(path.join(out, "tree"));
        expect(actual).toEqual(expected);

        const executable = await stat(path.join(out, "tree", "executable"));
        expect(executable.mode & 0o111).not.toBe(0);
        const run = await stat(path.join(out, "tree", "sub", "run.sh"));
        expect(run.mode & 0o777).toBe(0o750);

        const a = await stat(path.join(out, "tree", "hard-target"));
        const b = await stat(path.join(out, "tree", "hard-link"));
        expect(a.ino).toBe(b.ino);
        expect(await readFile(path.join(out, "tree", "hard-link"), "utf8")).toBe("hardlinked\n");
    });
}

test("round-trips an empty directory", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    await mkdir(path.join(workspace, "tree", "empty"), { recursive: true });
    const archive = await archiveToBuffer(workspace, [path.join(workspace, "tree")]);
    const out = path.join(workspace, "out");
    await mkdir(out);
    await extractBuffer(out, archive);
    const info = await stat(path.join(out, "tree", "empty"));
    expect(info.isDirectory()).toBe(true);
});

test("extracts a zero-byte file", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    await mkdir(path.join(workspace, "tree"));
    await Bun.write(path.join(workspace, "tree", "zero"), "");
    const archive = await archiveToBuffer(workspace, [path.join(workspace, "tree")]);
    const out = path.join(workspace, "out");
    await mkdir(out);
    await extractBuffer(out, archive);
    const info = await stat(path.join(out, "tree", "zero"));
    expect(info.size).toBe(0);
});

test("streams a file larger than the read-ahead threshold", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    await mkdir(path.join(workspace, "tree"));
    const data = Buffer.alloc(2 * 1024 * 1024 + 123);
    for (let i = 0; i < data.length; i++) {
        data[i] = (i * 31) % 251;
    }
    await Bun.write(path.join(workspace, "tree", "large.bin"), data);
    const archive = await archiveToBuffer(workspace, [path.join(workspace, "tree")]);
    const out = path.join(workspace, "out");
    await mkdir(out);
    await extractBuffer(out, archive);
    const actual = await readFile(path.join(out, "tree", "large.bin"));
    expect(actual.equals(data)).toBe(true);
});
