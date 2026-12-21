import { afterEach, expect, test } from "bun:test";
import { closeSync, openSync, readFileSync, writeSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import * as path from "node:path";

import { scanTarFile } from "../src/archive/placement";
import { TarExtractor } from "../src/archive/reader";
import { createArchiveStream } from "../src/archive/writer";
import { cleanup, makeSampleTree, tempDir, treeManifest } from "./helpers";

const dirs: string[] = [];
const previousPlacement = process.env.FAST_CACHE_PLACEMENT;
const previousWindow = process.env.FAST_CACHE_PLACEMENT_WINDOW;
const previousLarge = process.env.FAST_CACHE_PLACEMENT_LARGE_MIB;

afterEach(async () => {
    if (previousPlacement === undefined) delete process.env.FAST_CACHE_PLACEMENT;
    else process.env.FAST_CACHE_PLACEMENT = previousPlacement;
    if (previousWindow === undefined) delete process.env.FAST_CACHE_PLACEMENT_WINDOW;
    else process.env.FAST_CACHE_PLACEMENT_WINDOW = previousWindow;
    if (previousLarge === undefined) delete process.env.FAST_CACHE_PLACEMENT_LARGE_MIB;
    else process.env.FAST_CACHE_PLACEMENT_LARGE_MIB = previousLarge;
    for (const dir of dirs.splice(0)) await cleanup(dir);
});

async function buildRaw(workspace: string, roots: string[]): Promise<Buffer> {
    const chunks: Buffer[] = [];
    for await (const chunk of createArchiveStream({ workspace, roots }, null)) {
        chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
}

function writeRaw(file: string, data: Buffer): void {
    const fd = openSync(file, "w");
    try {
        writeSync(fd, data);
    } finally {
        closeSync(fd);
    }
}

test("ordered writer single-pass modes preserve tree, hardlinks, PAX names and order dependencies", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    await makeSampleTree(workspace);
    const tree = path.join(workspace, "tree");
    const baseline = await buildRaw(workspace, [tree]);
    const baselineManifest = await treeManifest(tree);
    const modes: Array<[string, Record<string, string>]> = [
        ["pass", {}],
        ["dir", {}],
        ["window", { FAST_CACHE_PLACEMENT_WINDOW: "8" }],
        ["large", { FAST_CACHE_PLACEMENT_LARGE_MIB: "0.25" }],
        ["path", {}],
        ["ext", {}],
        ["sizeext", {}],
        ["basename", {}]
    ];
    for (const [mode, env] of modes) {
        process.env.FAST_CACHE_PLACEMENT = mode;
        delete process.env.FAST_CACHE_PLACEMENT_WINDOW;
        delete process.env.FAST_CACHE_PLACEMENT_LARGE_MIB;
        Object.assign(process.env, env);
        const raw = await buildRaw(workspace, [tree]);
        const rawFile = path.join(workspace, `ordered-${mode}.tar`);
        writeRaw(rawFile, raw);
        const index = scanTarFile(rawFile);
        const firstIndexByName = new Map<string, number>();
        for (const record of index.records) {
            if (record.type === "dir") {
                const parent = path.posix.dirname(record.name.replace(/\/+$/, ""));
                if (parent !== "." && parent !== "/") {
                    const parentIndex = firstIndexByName.get(parent) ?? firstIndexByName.get(`${parent}/`);
                    if (parentIndex !== undefined) expect(parentIndex).toBeLessThan(record.index);
                }
            }
            if (record.type === "hardlink") {
                const target = firstIndexByName.get(record.linkname);
                if (target !== undefined) expect(target).toBeLessThan(record.index);
            }
            if (!firstIndexByName.has(record.name)) firstIndexByName.set(record.name, record.index);
        }
        const outDir = path.join(workspace, `out-${mode}`);
        await mkdir(outDir);
        const extractor = new TarExtractor({ destination: outDir, fastTar: true });
        await extractor.write(raw);
        await extractor.finish();
        expect(await treeManifest(path.join(outDir, "tree"))).toEqual(baselineManifest);
        if (mode === "pass") {
            const baselineIndex = scanTarFile((() => {
                const file = path.join(workspace, "baseline.tar");
                writeRaw(file, baseline);
                return file;
            })());
            expect(index.records.map(record => record.name)).toEqual(
                baselineIndex.records.map(record => record.name)
            );
        }
    }
});

test("large-file similarity classification groups similar large files", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = path.join(workspace, "tree");
    await mkdir(tree, { recursive: true });
    const size = 400 * 1024;
    const similar = Buffer.alloc(size, 7);
    const different = Buffer.alloc(size, 201);
    await writeFile(path.join(tree, "a.bin"), similar);
    await writeFile(path.join(tree, "m.bin"), different);
    await writeFile(path.join(tree, "z.bin"), similar);
    const baselineFile = path.join(workspace, "baseline-modes.tar");
    writeRaw(baselineFile, await buildRaw(workspace, [tree]));
    const baselineBinNames = scanTarFile(baselineFile)
        .records.filter(record => record.type === "file")
        .map(record => path.posix.basename(record.name));
    expect(baselineBinNames.indexOf("z.bin") - baselineBinNames.indexOf("a.bin")).toBeGreaterThan(1);
    process.env.FAST_CACHE_PLACEMENT = "large";
    process.env.FAST_CACHE_PLACEMENT_LARGE_MIB = "0.25";
    const largeFile = path.join(workspace, "large-modes.tar");
    writeRaw(largeFile, await buildRaw(workspace, [tree]));
    const largeBinNames = scanTarFile(largeFile)
        .records.filter(record => record.type === "file")
        .map(record => path.posix.basename(record.name));
    expect(largeBinNames.indexOf("z.bin") - largeBinNames.indexOf("a.bin")).toBe(1);
});
