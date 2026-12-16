import { expect, test } from "bun:test";
import { Transform } from "node:stream";

import { compressIterable } from "../src/archive/compression";
import { CompressionMethod } from "../src/constants";

/** Emits one chunk and then EOF while the producer still has input left. */
class EndsEarly extends Transform {
    private writes = 0;

    _transform(_chunk: Buffer, _encoding: BufferEncoding, callback: () => void): void {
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
            await new Promise(resolve => setTimeout(resolve, 5));
            yield Buffer.alloc(1024, i);
        }
    }

    const consume = async (): Promise<void> => {
        for await (const _chunk of compressIterable(
            source(),
            CompressionMethod.ZstdWithoutLong,
            undefined,
            () => new EndsEarly()
        )) {
            // Drain the compressed output.
        }
    };
    await expect(consume()).rejects.toThrow(/ended before the input/);
});
