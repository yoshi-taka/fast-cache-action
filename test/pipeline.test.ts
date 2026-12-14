import { expect, test } from "bun:test";
import { createZstdCompress } from "node:zlib";

import { createDecompressor } from "../src/archive/compression";
import { shouldPipelineZstd, type PipelinedZstdGate } from "../src/cache/restore";

const MiB = 1024 * 1024;

function gate(overrides: Partial<PipelinedZstdGate> = {}): PipelinedZstdGate {
    return {
        bun: true,
        platform: "linux",
        arch: "x64",
        concurrency: 8,
        contentLength: 32 * MiB,
        format: "zstd",
        framed: true,
        connectMs: 50,
        ...overrides
    };
}

test("gate accepts the measured conditions", () => {
    expect(shouldPipelineZstd(gate())).toBe(true);
});

test("gate requires Linux x64 Bun", () => {
    expect(shouldPipelineZstd(gate({ bun: false }))).toBe(false);
    expect(shouldPipelineZstd(gate({ platform: "darwin" }))).toBe(false);
    expect(shouldPipelineZstd(gate({ platform: "win32" }))).toBe(false);
    expect(shouldPipelineZstd(gate({ arch: "arm64" }))).toBe(false);
});

test("gate requires a real 8-wide range window", () => {
    expect(shouldPipelineZstd(gate({ concurrency: 8 }))).toBe(true);
    for (const concurrency of [undefined, 1, 2, 4, 7, 9]) {
        expect(shouldPipelineZstd(gate({ concurrency }))).toBe(false);
    }
});

test("compressed size is inclusive 16..64 MiB and must be known", () => {
    expect(shouldPipelineZstd(gate({ contentLength: 16 * MiB }))).toBe(true);
    expect(shouldPipelineZstd(gate({ contentLength: 16 * MiB - 1 }))).toBe(false);
    expect(shouldPipelineZstd(gate({ contentLength: 64 * MiB }))).toBe(true);
    expect(shouldPipelineZstd(gate({ contentLength: 64 * MiB + 1 }))).toBe(false);
    expect(shouldPipelineZstd(gate({ contentLength: undefined }))).toBe(false);
});

test("gate requires framed zstd", () => {
    expect(shouldPipelineZstd(gate({ framed: false }))).toBe(false);
    expect(shouldPipelineZstd(gate({ format: "gzip" }))).toBe(false);
    expect(shouldPipelineZstd(gate({ format: "tar" }))).toBe(false);
});

test("connect to first chunk is at most 100ms inclusive", () => {
    expect(shouldPipelineZstd(gate({ connectMs: 0 }))).toBe(true);
    expect(shouldPipelineZstd(gate({ connectMs: 100 }))).toBe(true);
    expect(shouldPipelineZstd(gate({ connectMs: 100.01 }))).toBe(false);
});

function zstd(buffer: Uint8Array): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        const compressor = createZstdCompress();
        const chunks: Buffer[] = [];
        compressor.on("data", (chunk: Buffer) => chunks.push(chunk));
        compressor.on("error", reject);
        compressor.on("end", () => resolve(Buffer.concat(chunks)));
        compressor.end(buffer);
    });
}

async function decompress(archive: Uint8Array, pipelined: boolean): Promise<Buffer> {
    const decompressor = createDecompressor("zstd", pipelined)!;
    const chunks: Buffer[] = [];
    const done = new Promise<void>((resolve, reject) => {
        decompressor.on("data", (chunk: Buffer) => chunks.push(chunk));
        decompressor.on("end", resolve);
        decompressor.on("error", reject);
    });
    decompressor.end(archive);
    await done;
    return Buffer.concat(chunks);
}

test("pipelined options decode concatenated frames", async () => {
    const first = Buffer.from("first frame ".repeat(10_000));
    const second = Buffer.from("second frame ".repeat(10_000));
    const archive = Buffer.concat([await zstd(first), await zstd(second)]);
    const expected = Buffer.concat([first, second]);
    expect(await decompress(archive, true)).toEqual(expected);
    expect(await decompress(archive, false)).toEqual(expected);
});

test("pipelined options raise the stream water marks", () => {
    const decompressor = createDecompressor("zstd", true)!;
    expect(decompressor.readableHighWaterMark).toBe(512 * 1024);
    expect(decompressor.writableHighWaterMark).toBe(4 * MiB);
    decompressor.destroy();
});
