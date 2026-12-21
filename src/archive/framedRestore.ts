/**
 * Frame-aware streaming for self-describing archives.
 *
 * Each tar fragment is a separate zstd frame preceded by a skippable length
 * header. Node's zstd decoder stops after the first concatenated frame, so
 * falling back to one decompressor for the whole stream would silently lose
 * later fragments. This reader decompresses exactly one frame at a time.
 */
import * as metrics from "../metrics";
import { createDecompressor, waitForDrain } from "./compression";
import type { TarExtractor } from "./reader";

export class ByteReader {
    private buffer = Buffer.alloc(0);
    private readonly iterator: AsyncIterator<Uint8Array>;

    constructor(first: Uint8Array, rest: AsyncIterable<Uint8Array>) {
        this.iterator = (async function* () {
            if (first.byteLength > 0) {
                yield first;
            }
            yield* rest;
        })()[Symbol.asyncIterator]();
    }

    async read(length: number): Promise<Buffer> {
        while (this.buffer.byteLength < length) {
            const next = await this.iterator.next();
            if (next.done) {
                throw new Error(`Framed archive ended ${length - this.buffer.byteLength} bytes early`);
            }
            this.buffer = Buffer.concat([this.buffer, Buffer.from(next.value)]);
        }
        const result = this.buffer.subarray(0, length);
        this.buffer = this.buffer.subarray(length);
        return result;
    }

    /** Yield exactly `length` bytes without buffering the whole frame. */
    async *take(length: number): AsyncGenerator<Uint8Array> {
        let remaining = length;
        while (remaining > 0) {
            if (this.buffer.byteLength === 0) {
                const next = await this.iterator.next();
                if (next.done) {
                    throw new Error(`Framed archive ended ${remaining} bytes early`);
                }
                this.buffer = Buffer.from(next.value);
            }
            const take = Math.min(remaining, this.buffer.byteLength);
            yield this.buffer.subarray(0, take);
            this.buffer = this.buffer.subarray(take);
            remaining -= take;
        }
    }

    /** Read exactly `length` bytes into one exact-sized Buffer (transfarable). */
    async readExact(length: number): Promise<Buffer> {
        const output = Buffer.allocUnsafe(length);
        let filled = 0;
        while (filled < length) {
            if (this.buffer.byteLength === 0) {
                const next = await this.iterator.next();
                if (next.done) {
                    throw new Error(`Framed archive ended ${length - filled} bytes early`);
                }
                this.buffer = Buffer.from(next.value);
            }
            const take = Math.min(length - filled, this.buffer.byteLength);
            this.buffer.copy(output, filled, 0, take);
            this.buffer = this.buffer.subarray(take);
            filled += take;
        }
        return output;
    }

    /** Consume the rest of the source so an HTTP body or file stream closes. */
    async drain(): Promise<void> {
        this.buffer = Buffer.alloc(0);
        while (!(await this.iterator.next()).done) {
            // Discard trailing bytes.
        }
    }
}

export async function readSkippable(reader: ByteReader): Promise<{ t?: string; n?: number }> {
    const head = await reader.read(8);
    const magic = head.readUInt32LE(0);
    if (magic < 0x184d2a50 || magic > 0x184d2a5f) {
        throw new Error(`Expected a skippable frame, got magic 0x${magic.toString(16)}`);
    }
    const size = head.readUInt32LE(4);
    if (size > 16 * 1024 * 1024) {
        throw new Error(`Framed archive metadata is too large: ${size} bytes`);
    }
    const payload = await reader.read(size);
    return JSON.parse(payload.toString("utf8")) as { t?: string; n?: number };
}

async function decompressFrames(
    source: AsyncIterable<Uint8Array>,
    extractor: TarExtractor
): Promise<void> {
    const decompressor = createDecompressor("zstd");
    if (!decompressor) {
        throw new Error("Frame is not zstd compressed");
    }
    const consumer = (async () => {
        for await (const chunk of decompressor) {
            metrics.addBytes("decompressed", chunk.byteLength);
            await extractor.write(chunk as Uint8Array);
        }
    })();
    consumer.catch(error => decompressor.destroy(error as Error));
    try {
        for await (const chunk of source) {
            if (!decompressor.write(chunk)) {
                await waitForDrain(decompressor);
            }
        }
        decompressor.end();
        await consumer;
    } catch (error) {
        decompressor.destroy(error as Error);
        await consumer.catch(() => undefined);
        throw error;
    }
}

/** Stream a framed archive through one decompressor per frame. */
export async function feedFramedStream(
    first: Uint8Array,
    rest: AsyncIterable<Uint8Array>,
    extractor: TarExtractor
): Promise<void> {
    const reader = new ByteReader(first, rest);
    while (true) {
        const header = await readSkippable(reader);
        if (header.t === "f") {
            if (typeof header.n !== "number" || header.n < 0) {
                throw new Error("Framed archive has an invalid frame length");
            }
            await decompressFrames(reader.take(header.n), extractor);
            continue;
        }
        if (header.t === "FCA") {
            continue;
        }
        // The end marker (or an unknown metadata frame) ends the stream.
        await reader.drain();
        return;
    }
}
