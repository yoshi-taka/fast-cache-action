import { afterEach, expect, test } from "bun:test";
import { link, mkdir, readFile, stat, utimes, writeFile } from "node:fs/promises";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { CompressionMethod } from "../src/constants";
import { createFramedArchiveStream, parseFrameIndex, isSkippableMagic } from "../src/archive/framed";
import { feedFramedBuffer, feedFramedStream, tryExtractFramed } from "../src/archive/framedRestore";
import { createDecompressor, detectArchiveFormat } from "../src/archive/compression";
import { TarExtractor } from "../src/archive/reader";
import { cleanup, tempDir, treeManifest } from "./helpers";

const dirs: string[] = [];
const saved = {
    ready: process.env["FAST_CACHE_FRAGMENT_READY"],
    script: process.env["FAST_CACHE_FRAGMENT_SCRIPT"],
    workers: process.env["FAST_CACHE_PARALLEL_WORKERS"]
};

afterEach(async () => {
    for (const dir of dirs.splice(0)) {
        await cleanup(dir);
    }
    for (const [key, value] of Object.entries({
        FAST_CACHE_FRAGMENT_READY: saved.ready,
        FAST_CACHE_FRAGMENT_SCRIPT: saved.script,
        FAST_CACHE_PARALLEL_WORKERS: saved.workers
    })) {
        if (value === undefined) {
            delete process.env[key];
        } else {
            process.env[key] = value;
        }
    }
});

async function makeLinkedTree(workspace: string): Promise<string> {
    const tree = path.join(workspace, "tree");
    await mkdir(tree);
    const count = 70;
    const directories: string[] = [tree];
    for (let i = 0; i < count; i++) {
        const dir = path.join(tree, `pkg-${String(i).padStart(2, "0")}`);
        await mkdir(dir);
        directories.push(dir);
        await writeFile(path.join(dir, "file.txt"), `payload ${i}\n`);
    }
    for (let i = 0; i < count; i++) {
        const dir = path.join(tree, `pkg-${String(i).padStart(2, "0")}`);
        const target = path.join(
            tree,
            `pkg-${String((i + 35) % count).padStart(2, "0")}`,
            "file.txt"
        );
        await link(target, path.join(dir, "link.txt"));
    }
    // Pin times so a millisecond rounding difference at a second boundary
    // cannot make the source and restored manifests disagree.
    const mtime = new Date("2024-01-02T03:04:05Z");
    for (const dir of directories) {
        await utimes(dir, mtime, mtime);
    }
    for (let i = 0; i < count; i++) {
        await utimes(path.join(tree, `pkg-${String(i).padStart(2, "0")}`, "file.txt"), mtime, mtime);
    }
    return tree;
}

function enableFragments(): void {
    process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
    process.env["FAST_CACHE_FRAGMENT_SCRIPT"] = fileURLToPath(
        new URL("../src/cli.ts", import.meta.url)
    );
    process.env["FAST_CACHE_PARALLEL_WORKERS"] = "2";
}

async function framedArchive(workspace: string, tree: string): Promise<Buffer> {
    const chunks: Buffer[] = [];
    const stream = createFramedArchiveStream(
        { workspace, roots: [tree] },
        CompressionMethod.ZstdWithoutLong
    );
    expect(stream).toBeDefined();
    for await (const chunk of stream!) {
        chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
}

async function decompress(archive: Uint8Array): Promise<Buffer> {
    const decompressor = createDecompressor("zstd")!;
    const chunks: Buffer[] = [];
    decompressor.on("data", (chunk: Buffer) => chunks.push(chunk));
    const done = new Promise<void>((resolve, reject) => {
        decompressor.on("end", resolve);
        decompressor.on("error", reject);
    });
    decompressor.end(archive);
    await done;
    return Buffer.concat(chunks);
}

test("framed archive decompresses to a valid tar and keeps hardlinks", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeLinkedTree(workspace);
    enableFragments();
    const archive = await framedArchive(workspace, tree);

    const index = parseFrameIndex(archive);
    expect(index).toBeDefined();
    expect(index!.hardlinks.length).toBe(70);
    expect(index!.stats.files).toBe(70);
    expect(index!.stats.hardlinks).toBe(70);
    expect(isSkippableMagic(archive)).toBe(true);
    expect(detectArchiveFormat(archive)).toBe("zstd");
    for (let i = 1; i < index!.frames.length; i++) {
        expect(index!.frames[i].offset).toBeGreaterThan(index!.frames[i - 1].offset);
        expect(index!.frames[i].offset).toBeGreaterThan(
            index!.frames[i - 1].offset + index!.frames[i - 1].length
        );
    }
    // The skippable index frame follows the last tar frame.
    const last = index!.frames[index!.frames.length - 1];
    expect(last.offset + last.length).toBeLessThan(archive.byteLength);

    const tar = await decompress(archive);
    const out = path.join(workspace, "out");
    await mkdir(out);
    const extractor = new TarExtractor({ destination: out });
    await extractor.write(tar);
    await extractor.finish();

    expect(await treeManifest(path.join(out, "tree"))).toEqual(
        await treeManifest(tree)
    );
    const a = await stat(path.join(out, "tree", "pkg-00", "file.txt"));
    const b = await stat(path.join(out, "tree", "pkg-35", "link.txt"));
    expect(a.ino).toBe(b.ino);
    expect(await readFile(path.join(out, "tree", "pkg-00", "link.txt"), "utf8")).toBe(
        "payload 35\n"
    );
});

test("restores frame fragments in parallel children", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeLinkedTree(workspace);
    enableFragments();
    const archive = await framedArchive(workspace, tree);
    const index = parseFrameIndex(archive)!;

    const out = path.join(workspace, "parallel-out");
    await mkdir(out);
    const result = await tryExtractFramed(archive, index, out, [out]);
    expect(result).toBeDefined();
    expect(result!.workers).toBeGreaterThanOrEqual(2);

    expect(await treeManifest(path.join(out, "tree"))).toEqual(
        await treeManifest(tree)
    );
    const a = await stat(path.join(out, "tree", "pkg-00", "file.txt"));
    const b = await stat(path.join(out, "tree", "pkg-35", "link.txt"));
    expect(a.ino).toBe(b.ino);
});

test("frame-aware streaming works without concatenated-frame decoding", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeLinkedTree(workspace);
    enableFragments();
    const archive = await framedArchive(workspace, tree);
    const index = parseFrameIndex(archive)!;

    const streamed = path.join(workspace, "stream-out");
    await mkdir(streamed);
    const streamExtractor = new TarExtractor({ destination: streamed });
    await feedFramedStream(
        archive,
        (async function* (): AsyncGenerator<Uint8Array> {})(),
        streamExtractor
    );
    await streamExtractor.finish();
    expect(await treeManifest(path.join(streamed, "tree"))).toEqual(
        await treeManifest(tree)
    );

    const split = path.join(workspace, "split-out");
    await mkdir(split);
    const splitExtractor = new TarExtractor({ destination: split });
    async function* tinyChunks(): AsyncGenerator<Uint8Array> {
        for (let offset = 0; offset < archive.byteLength; offset += 7) {
            yield archive.subarray(offset, offset + 7);
        }
    }
    await feedFramedStream(new Uint8Array(0), tinyChunks(), splitExtractor);
    await splitExtractor.finish();
    expect(await treeManifest(path.join(split, "tree"))).toEqual(
        await treeManifest(tree)
    );

    const buffered = path.join(workspace, "buffer-out");
    await mkdir(buffered);
    const bufferExtractor = new TarExtractor({ destination: buffered });
    await feedFramedBuffer(archive, index, bufferExtractor);
    await bufferExtractor.finish();
    expect(await treeManifest(path.join(buffered, "tree"))).toEqual(
        await treeManifest(tree)
    );
});

test("plain archives have no frame index", async () => {
    expect(parseFrameIndex(Buffer.from("not an archive"))).toBeUndefined();
    expect(parseFrameIndex(Buffer.alloc(128))).toBeUndefined();
});

test("small trees stay on the single-stream path", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = path.join(workspace, "tree");
    await mkdir(tree);
    for (let i = 0; i < 5; i++) {
        await writeFile(path.join(tree, `file-${i}.txt`), `payload ${i}\n`);
    }
    enableFragments();
    expect(
        createFramedArchiveStream(
            { workspace, roots: [tree] },
            CompressionMethod.ZstdWithoutLong
        )
    ).toBeUndefined();
});
