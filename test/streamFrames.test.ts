import { afterEach, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { link, mkdir, symlink, utimes, writeFile } from "node:fs/promises";
import * as path from "node:path";

import { CompressionMethod } from "../src/constants";
import { createDecompressor, detectArchiveFormat } from "../src/archive/compression";
import { encodeSkippableJson, isSkippableMagic } from "../src/archive/framed";
import { feedFramedStream } from "../src/archive/framedRestore";
import { TarExtractor } from "../src/archive/reader";
import {
    createStreamFramedArchive,
    selectStreamFrameBytes,
    streamFrameConcurrency
} from "../src/archive/streamFrames";
import { FrameDecoderPool, feedFramedStreamParallel } from "../src/archive/parallelFrames";
import { createArchiveStream } from "../src/archive/writer";
import { cleanup, tempDir, treeManifest } from "./helpers";

const dirs: string[] = [];
const savedEnv = {
    bytes: process.env["FAST_CACHE_STREAM_FRAME_BYTES"],
    mib: process.env["FAST_CACHE_STREAM_FRAME_MIB"],
    concurrency: process.env["FAST_CACHE_STREAM_FRAME_CONCURRENCY"],
    zstdProcess: process.env["FAST_CACHE_ZSTD_PROCESS"]
};

afterEach(async () => {
    for (const dir of dirs.splice(0)) {
        await cleanup(dir);
    }
    for (const [key, value] of Object.entries({
        FAST_CACHE_STREAM_FRAME_BYTES: savedEnv.bytes,
        FAST_CACHE_STREAM_FRAME_MIB: savedEnv.mib,
        FAST_CACHE_STREAM_FRAME_CONCURRENCY: savedEnv.concurrency,
        FAST_CACHE_ZSTD_PROCESS: savedEnv.zstdProcess
    })) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
    }
});

function fakePlan(overrides: Record<string, unknown> = {}): any {
    return {
        enabled: true,
        level: 3,
        threads: "default",
        entriesScanned: 1024,
        observedBytes: 0,
        largeFileFraction: 0,
        sampledFiles: 0,
        sampleBytes: 0,
        ratioL1: 1,
        ratioL3: 1,
        compressMsL1: 0,
        compressMsL3: 0,
        predictedMsL1: 0,
        predictedMsL3: 0,
        scanMs: 0,
        readMs: 0,
        compressMs: 0,
        totalMs: 0,
        truncated: false,
        ...overrides
    };
}

test("stream frame selection supports fixed MiB, byte target and dynamic policy", () => {
    delete process.env["FAST_CACHE_STREAM_FRAME_BYTES"];
    process.env["FAST_CACHE_STREAM_FRAME_MIB"] = "32";
    expect(selectStreamFrameBytes(CompressionMethod.ZstdWithoutLong, null)).toBe(32 * 1024 * 1024);
    expect(selectStreamFrameBytes(CompressionMethod.Gzip, null)).toBeNull();

    process.env["FAST_CACHE_STREAM_FRAME_MIB"] = "0";
    expect(selectStreamFrameBytes(CompressionMethod.ZstdWithoutLong, null)).toBeNull();

    process.env["FAST_CACHE_STREAM_FRAME_BYTES"] = "8192";
    expect(selectStreamFrameBytes(CompressionMethod.ZstdWithoutLong, null)).toBe(8192);
    delete process.env["FAST_CACHE_STREAM_FRAME_BYTES"];

    process.env["FAST_CACHE_STREAM_FRAME_MIB"] = "dynamic";
    expect(
        selectStreamFrameBytes(
            CompressionMethod.ZstdWithoutLong,
            fakePlan({ observedBytes: 8 * 1024 * 1024 })
        )
    ).toBeNull();
    expect(
        selectStreamFrameBytes(
            CompressionMethod.ZstdWithoutLong,
            fakePlan({ observedBytes: 32 * 1024 * 1024 })
        )
    ).toBe(16 * 1024 * 1024);
    expect(
        selectStreamFrameBytes(
            CompressionMethod.ZstdWithoutLong,
            fakePlan({ observedBytes: 1024 * 1024 * 1024 })
        )
    ).toBe(128 * 1024 * 1024);
    expect(
        selectStreamFrameBytes(
            CompressionMethod.ZstdWithoutLong,
            fakePlan({ truncated: true, largeFileFraction: 0.3, observedBytes: 64 * 1024 * 1024 })
        )
    ).toBe(16 * 1024 * 1024);
    expect(
        selectStreamFrameBytes(
            CompressionMethod.ZstdWithoutLong,
            fakePlan({ truncated: true, largeFileFraction: 0.1, observedBytes: 64 * 1024 * 1024 })
        )
    ).toBe(32 * 1024 * 1024);
    expect(
        selectStreamFrameBytes(
            CompressionMethod.ZstdWithoutLong,
            fakePlan({ truncated: true, largeFileFraction: 0.01, observedBytes: 64 * 1024 * 1024 })
        )
    ).toBe(64 * 1024 * 1024);
});

test("long29 window frames decode with default decompressor and worker pool", async () => {
    const zstd = Bun.which("zstd");
    if (!zstd) return;
    const input = Buffer.alloc(4 * 1024 * 1024);
    for (let i = 0; i < input.length; i++) input[i] = (i * 31) & 255;
    const proc = spawnSync(zstd, ["-q", "-3", "-T1", "--long=29"], {
        input,
        maxBuffer: 16 * 1024 * 1024
    });
    expect(proc.status).toBe(0);
    const compressed = Buffer.from(proc.stdout);
    const decompressor = createDecompressor("zstd")!;
    const chunks: Buffer[] = [];
    decompressor.on("data", (chunk: Buffer) => chunks.push(chunk));
    await new Promise<void>((resolve, reject) => {
        decompressor.on("end", resolve);
        decompressor.on("error", reject);
        decompressor.end(compressed);
    });
    expect(Buffer.concat(chunks).equals(input)).toBe(true);
    const pool = new FrameDecoderPool(1);
    try {
        const decoded = await pool.decode(compressed, false);
        expect(Buffer.from(decoded.output!).equals(input)).toBe(true);
    } finally {
        await pool.close();
    }
});

test("parallel worker decode emits ordered decompressed frames into TarExtractor", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeFrameTree(workspace);
    const options = { workspace, roots: [tree] };
    const archiveParts: Buffer[] = [];
    for await (const chunk of createStreamFramedArchive(
        createArchiveStream(options, null),
        CompressionMethod.ZstdWithoutLong,
        96 * 1024,
        2
    )) {
        archiveParts.push(Buffer.from(chunk));
    }
    const archive = Buffer.concat(archiveParts);
    const expectedRawBytes = (await decompressArchive(archive)).byteLength;
    const out = path.join(workspace, "parallel-out");
    await mkdir(out);
    const pool = new FrameDecoderPool(3);
    try {
        const extractor = new TarExtractor({ destination: out, fastTar: true });
        const result = await feedFramedStreamParallel(
            archive,
            (async function* () {})(),
            extractor,
            pool
        );
        await extractor.finish();
        expect(result.frames).toBeGreaterThan(1);
        expect(result.decompressedBytes).toBe(expectedRawBytes);
        expect(await treeManifest(path.join(out, "tree"))).toEqual(await treeManifest(tree));
    } finally {
        await pool.close();
    }
    const discardPool = new FrameDecoderPool(2);
    try {
        const result = await feedFramedStreamParallel(
            archive,
            (async function* () {})(),
            undefined,
            discardPool,
            { discard: true }
        );
        expect(result.decompressedBytes).toBe(expectedRawBytes);
        expect(result.frames).toBeGreaterThan(1);
    } finally {
        await discardPool.close();
    }
});

test("parallel frame decode rejects a corrupt frame without hanging", async () => {
    const archive = Buffer.concat([
        encodeSkippableJson({ t: "FCA", v: 1 }),
        encodeSkippableJson({ t: "f", k: "chunk", n: 5 }),
        Buffer.from("xxxxx"),
        encodeSkippableJson({ t: "end" })
    ]);
    const pool = new FrameDecoderPool(2);
    try {
        await expect(
            feedFramedStreamParallel(
                archive,
                (async function* () {})(),
                { write() {} },
                pool
            )
        ).rejects.toThrow();
    } finally {
        await pool.close();
    }
});

test("stream frame concurrency defaults to a bounded CPU count and honors override", () => {
    delete process.env["FAST_CACHE_STREAM_FRAME_CONCURRENCY"];
    expect(streamFrameConcurrency()).toBeGreaterThanOrEqual(1);
    expect(streamFrameConcurrency()).toBeLessThanOrEqual(4);
    process.env["FAST_CACHE_STREAM_FRAME_CONCURRENCY"] = "2";
    expect(streamFrameConcurrency()).toBe(2);
    process.env["FAST_CACHE_STREAM_FRAME_CONCURRENCY"] = "99";
    expect(streamFrameConcurrency()).toBe(8);
});

async function makeFrameTree(workspace: string): Promise<string> {
    const tree = path.join(workspace, "tree");
    await mkdir(path.join(tree, "alpha"), { recursive: true });
    await mkdir(path.join(tree, "beta", "nested"), { recursive: true });
    const mtime = new Date("2024-01-02T03:04:05Z");
    const pattern = "fast-cache-frame-payload-0123456789abcdef\n".repeat(4096);
    for (let i = 0; i < 8; i++) {
        const file = path.join(tree, "alpha", `file-${i}.txt`);
        await writeFile(file, `${i}:${pattern}`);
        await utimes(file, mtime, mtime);
    }
    const longName = `${"long-".repeat(30)}.txt`;
    await writeFile(path.join(tree, "beta", "nested", longName), "long path\n");
    await link(
        path.join(tree, "alpha", "file-0.txt"),
        path.join(tree, "beta", "hardlink.txt")
    );
    await symlink("../alpha/file-1.txt", path.join(tree, "beta", "link.txt"));
    await utimes(path.join(tree, "alpha"), mtime, mtime);
    await utimes(path.join(tree, "beta"), mtime, mtime);
    await utimes(path.join(tree, "beta", "nested"), mtime, mtime);
    return tree;
}

async function decompressArchive(archive: Uint8Array): Promise<Buffer> {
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

test("stream frames reconstruct the exact tar bytes, order, hardlinks and PAX names", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeFrameTree(workspace);
    const options = { workspace, roots: [tree] };

    const raw: Buffer[] = [];
    for await (const chunk of createArchiveStream(options, null)) {
        raw.push(Buffer.from(chunk));
    }
    const expectedTar = Buffer.concat(raw);

    const frames: Buffer[] = [];
    for await (const chunk of createStreamFramedArchive(
        createArchiveStream(options, null),
        CompressionMethod.ZstdWithoutLong,
        128 * 1024,
        2
    )) {
        frames.push(Buffer.from(chunk));
    }
    const archive = Buffer.concat(frames);
    expect(isSkippableMagic(archive)).toBe(true);
    expect(detectArchiveFormat(archive)).toBe("zstd");
    const headers = archive.toString("latin1").match(/"k":"chunk"/g) ?? [];
    expect(headers.length).toBeGreaterThan(1);

    expect((await decompressArchive(archive)).equals(expectedTar)).toBe(true);

    // Stream the archive in deliberately awkward chunks to exercise headers
    // and tar data split across frame boundaries.
    const out = path.join(workspace, "out");
    await mkdir(out);
    const extractor = new TarExtractor({ destination: out, fastTar: true });
    const rest = (async function* () {
        for (let offset = 3; offset < archive.byteLength; offset += 17) {
            yield archive.subarray(offset, Math.min(offset + 17, archive.byteLength));
        }
    })();
    await feedFramedStream(archive.subarray(0, 3), rest, extractor);
    await extractor.finish();
    expect(await treeManifest(path.join(out, "tree"))).toEqual(await treeManifest(tree));
});

test("large multi-chunk frames compress without stalling (Bun pipeline regression)", async () => {
    const chunks = Array.from({ length: 64 }, () => randomBytes(256 * 1024));
    const source = (async function* () {
        for (const chunk of chunks) yield new Uint8Array(chunk);
    })();
    const archive: Buffer[] = [];
    for await (const chunk of createStreamFramedArchive(
        source,
        CompressionMethod.ZstdWithoutLong,
        16 * 1024 * 1024,
        2
    )) {
        archive.push(Buffer.from(chunk));
    }
    const decoded = await decompressArchive(Buffer.concat(archive));
    expect(decoded.byteLength).toBe(16 * 1024 * 1024);
    expect(decoded.equals(Buffer.concat(chunks))).toBe(true);
});

test("stream frames fall back to in-process compression when zstd process is disabled", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = await makeFrameTree(workspace);
    process.env["FAST_CACHE_ZSTD_PROCESS"] = "0";
    const archive: Buffer[] = [];
    for await (const chunk of createStreamFramedArchive(
        createArchiveStream({ workspace, roots: [tree] }, null),
        CompressionMethod.ZstdWithoutLong,
        128 * 1024,
        2
    )) {
        archive.push(Buffer.from(chunk));
    }
    expect((await decompressArchive(Buffer.concat(archive))).byteLength).toBeGreaterThan(0);
});
