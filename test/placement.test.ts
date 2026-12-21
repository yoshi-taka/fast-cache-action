import { afterEach, expect, test } from "bun:test";
import { closeSync, openSync, readFileSync, writeSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import * as path from "node:path";

import { applyPlacement, PLACEMENT_METHODS, scanTarFile } from "../src/archive/placement";
import { TarExtractor } from "../src/archive/reader";
import { createArchiveStream } from "../src/archive/writer";
import { cleanup, makeSampleTree, tempDir, treeManifest } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) await cleanup(dir);
});

test("placement methods preserve entries, hardlinks, symlinks and PAX names", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    await makeSampleTree(workspace);
    const tree = path.join(workspace, "tree");
    const rawFile = path.join(workspace, "raw.tar");
    const fd = openSync(rawFile, "w");
    try {
        for await (const chunk of createArchiveStream({ workspace, roots: [tree] }, null)) {
            writeSync(fd, chunk);
        }
    } finally {
        closeSync(fd);
    }
    const baselineManifest = await treeManifest(tree);
    for (const method of PLACEMENT_METHODS) {
        if (method === "A") continue;
        const outTar = path.join(workspace, `placed-${method}.tar`);
        const plan = applyPlacement(rawFile, outTar, method);
        expect(plan.recordCount).toBeGreaterThan(0);
        const index = scanTarFile(outTar);
        const firstIndexByName = new Map<string, number>();
        for (const record of index.records) {
            if (record.type === "hardlink") {
                const target = firstIndexByName.get(record.linkname);
                if (target !== undefined) expect(target).toBeLessThan(record.index);
            }
            if (!firstIndexByName.has(record.name)) {
                firstIndexByName.set(record.name, record.index);
            }
        }
        const outDir = path.join(workspace, `out-${method}`);
        await mkdir(outDir);
        const extractor = new TarExtractor({ destination: outDir, fastTar: true });
        await extractor.write(readFileSync(outTar));
        await extractor.finish();
        expect(await treeManifest(path.join(outDir, "tree"))).toEqual(baselineManifest);
    }
});
