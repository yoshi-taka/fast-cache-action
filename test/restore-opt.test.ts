import { afterEach, expect, test } from "bun:test";
import { lstatSync, readFileSync } from "node:fs";
import { mkdir, stat, utimes, writeFile } from "node:fs/promises";
import * as path from "node:path";

import { TarExtractor } from "../src/archive/reader";
import { createArchiveStream } from "../src/archive/writer";
import { cleanup, makeSampleTree, tempDir, treeManifest } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) await cleanup(dir);
});

async function buildRaw(workspace: string, roots: string[]): Promise<Buffer> {
    const chunks: Buffer[] = [];
    for await (const chunk of createArchiveStream({ workspace, roots }, null)) {
        chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
}

async function extract(options: ConstructorParameters<typeof TarExtractor>[0], data: Buffer) {
    const extractor = new TarExtractor(options);
    await extractor.write(data);
    await extractor.finish();
    return extractor.stats;
}

test("skipIdentical avoids rewriting identical files and still restores changed ones", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    await makeSampleTree(workspace);
    const tree = path.join(workspace, "tree");
    const raw = await buildRaw(workspace, [tree]);
    const manifest = await treeManifest(tree);

    const destination = path.join(workspace, "dst");
    await mkdir(destination);
    const first = await extract({ destination, fastTar: true }, raw);
    expect(first.identicalSkipped).toBe(0);
    expect(first.files).toBeGreaterThan(0);

    const second = await extract({ destination, fastTar: true, skipIdentical: true }, raw);
    expect(second.identicalSkipped).toBe(second.files);
    expect(await treeManifest(path.join(destination, "tree"))).toEqual(manifest);

    const target = path.join(destination, "tree", "a.txt");
    await writeFile(target, "hello world\n");
    const changedTime = new Date("2020-01-02T03:04:05Z");
    await utimes(target, changedTime, changedTime);
    const third = await extract({ destination, fastTar: true, skipIdentical: true }, raw);
    expect(third.identicalSkipped).toBe(third.files - 1);
    expect(Math.floor((await stat(target)).mtimeMs / 1000)).toBe(1704164645);
});

test("cloneHardlinks restores identical content as independent files and fastParent preserves tree", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    await makeSampleTree(workspace);
    const tree = path.join(workspace, "tree");
    const raw = await buildRaw(workspace, [tree]);
    const manifest = await treeManifest(tree);
    const destination = path.join(workspace, "clone-dst");
    await mkdir(destination);
    const stats = await extract(
        { destination, fastTar: true, cloneHardlinks: true, fastParent: true },
        raw
    );
    expect(stats.hardlinks).toBeGreaterThan(0);
    const stripInode = (entries: Awaited<ReturnType<typeof treeManifest>>) =>
        entries.map(entry => {
            const { inodeGroup: _inodeGroup, ...rest } = entry;
            return rest;
        });
    const cloned = await treeManifest(path.join(destination, "tree"));
    expect(stripInode(cloned)).toEqual(stripInode(manifest));
    expect(cloned.every(entry => entry.inodeGroup === undefined)).toBe(true);
    const target = path.join(destination, "tree", "hard-target");
    const link = path.join(destination, "tree", "hard-link");
    expect(readFileSync(link)).toEqual(readFileSync(target));
    if (process.platform !== "win32") {
        expect(lstatSync(link).ino).not.toBe(lstatSync(target).ino);
    }
});
