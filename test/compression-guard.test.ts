import { expect, test } from "bun:test";
import { chmod, writeFile } from "node:fs/promises";
import * as path from "node:path";
import { Transform } from "node:stream";

import {
  compressIterable,
  createSaveCompressor,
} from "../src/archive/compression";
import { CompressionMethod } from "../src/constants";
import { cleanup, tempDir } from "./helpers";

/** Emits one chunk and then EOF while the producer still has input left. */
class EndsEarly extends Transform {
  private writes = 0;

  _transform(
    _chunk: Buffer,
    _encoding: BufferEncoding,
    callback: () => void,
  ): void {
    this.writes++;
    if (this.writes === 1) {
      this.push(Buffer.from("partial"));
    }
    if (this.writes === 2) {
      this.push(null);
    }
    callback();
  }

  _flush(callback: () => void): void {
    callback();
  }
}

test("a compressor that ends before the input is exhausted fails the save", async () => {
  async function* source(): AsyncGenerator<Uint8Array> {
    for (let i = 0; i < 5; i++) {
      // Keep the producer behind the readable side so EOF arrives first,
      // as it did when multithreaded zstd ended the stream early.
      await new Promise((resolve) => setTimeout(resolve, 5));
      yield Buffer.alloc(1024, i);
    }
  }

  const consume = async (): Promise<void> => {
    for await (const _chunk of compressIterable(
      source(),
      CompressionMethod.ZstdWithoutLong,
      undefined,
      () => new EndsEarly(),
    )) {
      // Drain the compressed output.
    }
  };
  await expect(consume()).rejects.toThrow(/ended before the input/);
});

test("a zstd process that exits non-zero fails the save", async () => {
  if (process.platform === "win32") return;
  const dir = await tempDir("fast-cache-zstd-");
  const oldPath = process.env["PATH"];
  try {
    const fake = path.join(dir, "zstd");
    await writeFile(
      fake,
      '#!/bin/sh\nif [ "$1" = "--version" ]; then echo "zstd v1.5.0"; exit 0; fi\ncat >/dev/null\nexit 1\n',
    );
    await chmod(fake, 0o755);
    process.env["PATH"] = `${dir}:${oldPath ?? ""}`;

    const compressor = createSaveCompressor(CompressionMethod.Zstd);
    const done = new Promise<void>((resolve, reject) => {
      compressor.on("data", () => {});
      compressor.on("end", resolve);
      compressor.on("error", reject);
    });
    compressor.end(Buffer.alloc(64 * 1024));
    await expect(done).rejects.toThrow(/zstd exited with code 1/);
  } finally {
    if (oldPath === undefined) {
      delete process.env["PATH"];
    } else {
      process.env["PATH"] = oldPath;
    }
    await cleanup(dir);
  }
});
