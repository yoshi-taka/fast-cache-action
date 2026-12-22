/**
 * Parallel zstd frames for the save stream.
 *
 * The input is split into segments and up to `workers` segments are compressed
 * at a time with independent single-threaded zstd streams. Each compressed
 * segment is emitted as a length-prefixed skippable frame: Node's zstd decoder
 * stops after one concatenated frame, so the framed restore feeds exactly one
 * frame per decoder. GNU tar and the zstd CLI ignore the length headers and
 * decode the concatenated frames as one stream.
 */
import { constants as zlibConstants, createZstdCompress } from "node:zlib";

const DefaultSegmentBytes = 8 * 1024 * 1024;

function encodeSkippableJson(value: object): Buffer {
  const payload = Buffer.from(JSON.stringify(value), "utf8");
  const frame = Buffer.allocUnsafe(8 + payload.byteLength);
  frame.writeUInt32LE(0x184d2a50, 0);
  frame.writeUInt32LE(payload.byteLength, 4);
  payload.copy(frame, 8);
  return frame;
}

function compressSegment(data: Buffer, level: number): Promise<Buffer> {
  // Bun's native one-shot zstd is faster than driving a node:zlib stream
  // per segment, and the segments are already whole buffers.
  if (typeof Bun !== "undefined" && typeof Bun.zstdCompress === "function") {
    return Bun.zstdCompress(data, { level });
  }
  return new Promise((resolve, reject) => {
    const compressor = createZstdCompress({
      params: { [zlibConstants.ZSTD_c_compressionLevel]: level },
    });
    const chunks: Buffer[] = [];
    compressor.on("data", (chunk: Buffer) => chunks.push(chunk));
    compressor.on("end", () => resolve(Buffer.concat(chunks)));
    compressor.on("error", reject);
    compressor.end(data);
  });
}

export async function* compressParallelFrames(
  source: AsyncIterable<Uint8Array>,
  level: number,
  workers: number,
  options: {
    segmentBytes?: number;
    onBytes?: (bytes: number) => void;
    /** Emit the end marker (off when the frames are embedded in a larger archive). */
    endMarker?: boolean;
  } = {},
): AsyncGenerator<Uint8Array> {
  const segmentBytes = options.segmentBytes ?? DefaultSegmentBytes;
  yield encodeSkippableJson({ t: "FCA", v: 1 });
  const limit = Math.max(1, workers);
  const iterator = source[Symbol.asyncIterator]();
  const queue: Promise<Buffer>[] = [];
  let parts: Uint8Array[] = [];
  let bytes = 0;

  async function* emitOne(): AsyncGenerator<Uint8Array> {
    const frame = await queue.shift()!;
    yield encodeSkippableJson({ t: "f", k: "segment", n: frame.length });
    yield frame;
  }

  const dispatch = (): void => {
    if (bytes === 0) return;
    const data = Buffer.concat(parts, bytes);
    parts = [];
    bytes = 0;
    queue.push(compressSegment(data, level));
  };

  try {
    for (;;) {
      const next = await iterator.next();
      if (next.done) break;
      const chunk = next.value;
      options.onBytes?.(chunk.byteLength);
      let offset = 0;
      while (offset < chunk.length) {
        const take = Math.min(chunk.length - offset, segmentBytes - bytes);
        parts.push(chunk.subarray(offset, offset + take));
        bytes += take;
        offset += take;
        if (bytes === segmentBytes) {
          dispatch();
          if (queue.length >= limit) {
            yield* emitOne();
          }
        }
      }
    }
    dispatch();
    while (queue.length > 0) {
      yield* emitOne();
    }
    if (options.endMarker !== false) {
      yield encodeSkippableJson({ t: "end" });
    }
  } finally {
    await iterator.return?.();
  }
}
