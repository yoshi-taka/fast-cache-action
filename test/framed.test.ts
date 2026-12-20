import { afterEach, expect, test } from "bun:test";
import { link, lstat, mkdir, readFile, stat, symlink, utimes, writeFile } from "node:fs/promises";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { CompressionMethod } from "../src/constants";
import { createFramedArchiveStream, isSkippableMagic } from "../src/archive/framed";
import { feedFramedStream } from "../src/archive/framedRestore";
import { createDecompressor, detectArchiveFormat } from "../src/archive/compression";
import { createNativeWalker } from "../src/archive/nativeWalk";
import { TarExtractor } from "../src/archive/reader";
import { isZeroBlock, parseHeader, type TarEntry } from "../src/archive/tar";
import { linkedFileStream, type TarCreateStats } from "../src/archive/writer";
import { cleanup, tempDir, treeManifest } from "./helpers";

const dirs: string[] = [];
const saved = {
    ready: process.env["FAST_CACHE_FRAGMENT_READY"],
    script: process.env["FAST_CACHE_FRAGMENT_SCRIPT"],
    workers: process.env["FAST_CACHE_PARALLEL_WORKERS"],
    concurrency: process.env["FAST_CACHE_FRAGMENT_CONCURRENCY"],
    nativeWalk: process.env["FAST_CACHE_NATIVE_WALK"],
    nativeEncode: process.env["FAST_CACHE_NATIVE_ENCODE"],
    nativeCompress: process.env["FAST_CACHE_NATIVE_COMPRESS"],
    zstdWorkers: process.env["FAST_CACHE_ZSTD_WORKERS"]
};

afterEach(async () => {
    for (const dir of dirs.splice(0)) {
        await cleanup(dir);
    }
    for (const [key, value] of Object.entries({
        FAST_CACHE_FRAGMENT_READY: saved.ready,
        FAST_CACHE_FRAGMENT_SCRIPT: saved.script,
        FAST_CACHE_PARALLEL_WORKERS: saved.workers,
        FAST_CACHE_FRAGMENT_CONCURRENCY: saved.concurrency,
        FAST_CACHE_NATIVE_WALK: saved.nativeWalk,
        FAST_CACHE_NATIVE_ENCODE: saved.nativeEncode,
        FAST_CACHE_NATIVE_COMPRESS: saved.nativeCompress,
        FAST_CACHE_ZSTD_WORKERS: saved.zstdWorkers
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
    await writeFile(path.join(tree, "pkg-00", `${"long-".repeat(30)}.txt`), "long path\n");
    // Pin times so a millisecond rounding difference at a second boundary
    // cannot make the source and restored manifests disagree.
    const mtime = new Date("2024-01-02T03:04:05Z");
    for (const dir of directories) {
        await utimes(dir, mtime, mtime);
    }
    for (let i = 0; i < count; i++) {
        await utimes(path.join(tree, `pkg-${String(i).padStart(2, "0")}`, "file.txt"), mtime, mtime);
    }
    await utimes(path.join(tree, "pkg-00", `${"long-".repeat(30)}.txt`), mtime, mtime);
    return tree;
}

function enableFragments(): void {
    process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
    process.env["FAST_CACHE_FRAGMENT_SCRIPT"] = fileURLToPath(
        new URL("../src/cli.ts", import.meta.url)
    );
    process.env["FAST_CACHE_PARALLEL_WORKERS"] = "2";
}

async function framedArchive(
    workspace: string,
    tree: string,
    onEntry?: (entry: TarEntry) => void,
    onStats?: (stats: TarCreateStats) => void
): Promise<Buffer> {
    const chunks: Buffer[] = [];
    const stream = createFramedArchiveStream(
        { workspace, roots: [tree], onEntry, onStats },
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

    expect(isSkippableMagic(archive)).toBe(true);
    expect(detectArchiveFormat(archive)).toBe("zstd");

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

test("deferred hardlinks re-announce their parent directory first", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeLinkedTree(workspace);
    enableFragments();
    // onEntry only sees the trailer: fragments are child processes and the
    // root header is written directly.
    const entries: TarEntry[] = [];
    await framedArchive(workspace, tree, entry => entries.push(entry));

    const seen = new Set<string>();
    let currentDir = "";
    let hardlinks = 0;
    for (const entry of entries) {
        if (entry.type === "dir") {
            currentDir = entry.name.replace(/\/$/, "");
            continue;
        }
        // A tar reader may finalize a directory as soon as the stream leaves
        // it, so each trailer group must be preceded by its parent header.
        expect(path.posix.dirname(entry.name)).toBe(currentDir);
        if (entry.type === "hardlink") {
            expect(seen.has(entry.linkname)).toBe(true);
            hardlinks++;
        }
        seen.add(entry.name);
    }
    expect(hardlinks).toBeGreaterThan(0);
});

function tallyEntries(tar: Buffer): Record<string, number> {
    const counts: Record<string, number> = {};
    let offset = 0;
    while (offset + 512 <= tar.byteLength) {
        const block = tar.subarray(offset, offset + 512);
        if (isZeroBlock(block)) {
            break;
        }
        const { entry } = parseHeader(block, offset);
        counts[entry.type] = (counts[entry.type] ?? 0) + 1;
        offset += 512 + Math.ceil(entry.size / 512) * 512;
    }
    return counts;
}

test("re-emitted parent headers are real directories and do not inflate file counts", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeLinkedTree(workspace);
    enableFragments();
    const entries: TarEntry[] = [];
    let stats: TarCreateStats | undefined;
    const archive = await framedArchive(
        workspace,
        tree,
        entry => entries.push(entry),
        value => {
            stats = value;
        }
    );
    expect(stats).toBeDefined();

    for (const entry of entries.filter(value => value.type === "dir")) {
        // Only planner descendants, and only real directories: never the
        // target of a symlink.
        expect(entry.name === "tree/" || entry.name.startsWith("tree/")).toBe(true);
        expect((await lstat(path.join(workspace, entry.name))).isDirectory()).toBe(true);
    }

    const counts = tallyEntries(await decompress(archive));
    expect(counts["dir"] ?? 0).toBe(stats!.directories);
    expect(counts["file"] ?? 0).toBe(stats!.files);
    expect(counts["hardlink"] ?? 0).toBe(stats!.hardlinks);
    expect(counts["symlink"] ?? 0).toBe(stats!.symlinks);
    expect(
        (counts["dir"] ?? 0) +
            (counts["file"] ?? 0) +
            (counts["hardlink"] ?? 0) +
            (counts["symlink"] ?? 0)
    ).toBe(stats!.entries);
});

test("parent re-emission refuses a symlinked parent", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = path.join(workspace, "tree");
    const outside = path.join(workspace, "outside");
    await mkdir(tree);
    await mkdir(outside);
    await writeFile(path.join(outside, "file.txt"), "payload\n");
    await symlink(outside, path.join(tree, "link"));

    const entries: TarEntry[] = [];
    const stats: TarCreateStats = {
        entries: 0,
        files: 0,
        directories: 0,
        symlinks: 0,
        hardlinks: 0,
        uncompressedBytes: 0
    };
    const stream = linkedFileStream(
        { workspace, onEntry: entry => entries.push(entry) },
        [path.join(tree, "link", "file.txt")],
        stats
    );
    for await (const _chunk of stream) {
        // Drain the archive.
    }

    expect(entries.filter(entry => entry.type === "dir")).toEqual([]);
    expect(entries.filter(entry => entry.type === "file").map(entry => entry.name)).toEqual([
        "tree/link/file.txt"
    ]);
    expect(stats.files).toBe(1);
    expect(stats.directories).toBe(0);
});

test("frame-aware streaming works without concatenated-frame decoding", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeLinkedTree(workspace);
    enableFragments();
    const archive = await framedArchive(workspace, tree);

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
});

test("frames can compress one at a time", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeLinkedTree(workspace);
    enableFragments();
    process.env["FAST_CACHE_PARALLEL_WORKERS"] = "3";
    process.env["FAST_CACHE_FRAGMENT_CONCURRENCY"] = "1";
    const archive = await framedArchive(workspace, tree);

    const out = path.join(workspace, "serial-out");
    await mkdir(out);
    const extractor = new TarExtractor({ destination: out });
    await feedFramedStream(
        archive,
        (async function* (): AsyncGenerator<Uint8Array> {})(),
        extractor
    );
    await extractor.finish();
    expect(await treeManifest(path.join(out, "tree"))).toEqual(await treeManifest(tree));
});

test("fast tar mode reads our PAX paths", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeLinkedTree(workspace);
    enableFragments();
    const archive = await framedArchive(workspace, tree);

    const out = path.join(workspace, "fast-out");
    await mkdir(out);
    const extractor = new TarExtractor({ destination: out, fastTar: true });
    await feedFramedStream(
        archive,
        (async function* (): AsyncGenerator<Uint8Array> {})(),
        extractor
    );
    await extractor.finish();
    expect(await treeManifest(path.join(out, "tree"))).toEqual(
        await treeManifest(tree)
    );
});

test("skippable detection rejects ordinary data", async () => {
    expect(isSkippableMagic(Buffer.from("not an archive"))).toBe(false);
    expect(isSkippableMagic(Buffer.alloc(128))).toBe(false);
});

test("native fragment compression restores through the frame reader", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeLinkedTree(workspace);
    enableFragments();
    process.env["FAST_CACHE_NATIVE_WALK"] = "1";
    process.env["FAST_CACHE_NATIVE_ENCODE"] = "1";
    process.env["FAST_CACHE_NATIVE_COMPRESS"] = "1";
    const native = createNativeWalker();
    if (!native || !native.symbols.walkZstdAvailable()) {
        return;
    }
    const archive = await framedArchive(workspace, tree);
    expect(isSkippableMagic(archive)).toBe(true);

    // Each skippable frame body is an independent zstd stream (a fragment
    // may hold several concatenated frames, one per walker handle).
    const out = path.join(workspace, "native-framed-out");
    await mkdir(out);
    const extractor = new TarExtractor({ destination: out });
    await feedFramedStream(
        archive,
        (async function* (): AsyncGenerator<Uint8Array> {})(),
        extractor
    );
    await extractor.finish();
    expect(await treeManifest(path.join(out, "tree"))).toEqual(await treeManifest(tree));
});

test("framed archive with native walker preserves every entry", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeLinkedTree(workspace);
    enableFragments();
    process.env["FAST_CACHE_NATIVE_WALK"] = "1";
    process.env["FAST_CACHE_NATIVE_ENCODE"] = "1";
    delete process.env["FAST_CACHE_NATIVE_COMPRESS"];
    const native = createNativeWalker();
    if (!native) {
        return;
    }
    // Fragment children feed several roots through one walker while the
    // compressor may still hold slices from the previous root.
    const archive = await framedArchive(workspace, tree);
    const out = path.join(workspace, "native-plain-framed-out");
    await mkdir(out);
    const extractor = new TarExtractor({ destination: out });
    await feedFramedStream(
        archive,
        (async function* (): AsyncGenerator<Uint8Array> {})(),
        extractor
    );
    await extractor.finish();
    expect(await treeManifest(path.join(out, "tree"))).toEqual(await treeManifest(tree));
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
