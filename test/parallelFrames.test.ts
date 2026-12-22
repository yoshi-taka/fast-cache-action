import { expect, test } from "bun:test";
import { zstdDecompressSync } from "node:zlib";

import { compressParallelFrames } from "../src/archive/parallelFrames";

function payload(size: number): Buffer {
  const buffer = Buffer.alloc(size);
  for (let i = 0; i < size; i++) {
    buffer[i] = (i * 37 + (i >> 9)) & 0xff;
  }
  return buffer;
}

async function* chunks(
  input: Buffer,
  size: number,
): AsyncGenerator<Uint8Array> {
  for (let offset = 0; offset < input.length; offset += size) {
    yield input.subarray(offset, offset + size);
  }
}

test("parallel frames keep every segment in order and decode one at a time", async () => {
  const input = payload(20 * 1024 * 1024 + 123);
  const output: Buffer[] = [];
  for await (const chunk of compressParallelFrames(
    chunks(input, 300_000),
    3,
    4,
    { segmentBytes: 1024 * 1024 },
  )) {
    output.push(Buffer.from(chunk));
  }
  const archive = Buffer.concat(output);
  expect(archive[0]).toBe(0x50);

  const decoded: Buffer[] = [];
  let frames = 0;
  let ended = false;
  let offset = 0;
  while (offset < archive.length) {
    expect(archive.readUInt32LE(offset)).toBe(0x184d2a50);
    const size = archive.readUInt32LE(offset + 4);
    const meta = JSON.parse(
      archive.subarray(offset + 8, offset + 8 + size).toString(),
    ) as { t?: string; n?: number };
    offset += 8 + size;
    if (meta.t === "f") {
      expect(typeof meta.n).toBe("number");
      const frame = archive.subarray(offset, offset + meta.n!);
      offset += meta.n!;
      // Node's zstd decoder stops after one concatenated frame, so every
      // frame is decoded on its own, as framedRestore does.
      decoded.push(zstdDecompressSync(frame));
      frames++;
    } else if (meta.t === "end") {
      ended = true;
    }
  }
  expect(frames).toBeGreaterThan(3);
  expect(ended).toBe(true);
  expect(Buffer.concat(decoded).equals(input)).toBe(true);
});

test("a short input still produces a framed stream", async () => {
  const input = Buffer.from("short input");
  const output: Buffer[] = [];
  for await (const chunk of compressParallelFrames(chunks(input, 4), 3, 2)) {
    output.push(Buffer.from(chunk));
  }
  const archive = Buffer.concat(output);
  expect(archive[0]).toBe(0x50);
  let offset = 0;
  const readMeta = (): { t?: string; n?: number } => {
    const size = archive.readUInt32LE(offset + 4);
    const meta = JSON.parse(
      archive.subarray(offset + 8, offset + 8 + size).toString(),
    ) as { t?: string; n?: number };
    offset += 8 + size;
    return meta;
  };
  expect(readMeta().t).toBe("FCA");
  const meta = readMeta();
  expect(meta.t).toBe("f");
  const frame = archive.subarray(offset, offset + meta.n!);
  expect(zstdDecompressSync(frame).equals(input)).toBe(true);
});
