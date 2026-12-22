/**
 * Internal save-fragment worker.
 *
 * The parent spawns the same executable/bundle with `--write-fragment` for a
 * disjoint set of top-level children. Each child writes a tar fragment with no
 * end-of-archive blocks; the parent concatenates them in order.
 */
import { createWriteStream, writeFileSync } from "node:fs";

import {
  createSingleTarStream,
  type TarCreateOptions,
  type TarCreateStats,
} from "./writer";
import { compressIterable } from "./compression";
import { compressParallelFrames } from "./parallelFrames";
import { CompressionMethod } from "../constants";

function fragmentZstdLevel(): number {
  const raw = process.env["FAST_CACHE_ZSTD_LEVEL"];
  const parsed = raw === undefined ? NaN : parseInt(raw, 10);
  return Number.isFinite(parsed) ? Math.max(1, Math.min(22, parsed)) : 3;
}

/** One stream per child by default: the fragment processes already run N-wide. */
function fragmentZstdWorkers(): number {
  const raw = process.env["FAST_CACHE_ZSTD_WORKERS"];
  const parsed = raw === undefined ? 0 : parseInt(raw, 10) || 0;
  return parsed > 0 ? Math.min(8, parsed) : 1;
}

export async function writeFragment(
  output: string,
  workspace: string,
  roots: string[],
): Promise<void> {
  const started = performance.now();
  const cpuStart = process.cpuUsage();
  const stream = createWriteStream(output, { highWaterMark: 1024 * 1024 });
  const sidecar = process.env["FAST_CACHE_DEFERRED_HARDLINKS"];
  const linkedPaths: string[] = [];
  let stats: TarCreateStats | undefined;
  const options: TarCreateOptions = {
    workspace,
    roots,
    disjointRoots: true,
    deferLinkedPath: sidecar ? (file) => linkedPaths.push(file) : undefined,
    emitEnd: false,
    onStats: (value) => {
      stats = value;
    },
  };
  const compression = process.env["FAST_CACHE_FRAGMENT_COMPRESSION"];
  const source = createSingleTarStream(options);
  const outputChunks =
    compression === "zstd"
      ? compressParallelFrames(
          source,
          fragmentZstdLevel(),
          fragmentZstdWorkers(),
          { endMarker: false },
        )
      : compression === "gzip"
        ? compressIterable(source, CompressionMethod.Gzip)
        : source;
  try {
    for await (const chunk of outputChunks) {
      // Every source yields an exclusive chunk here; the file stream can
      // retain it until its write completes.
      if (!stream.write(chunk)) {
        await new Promise<void>((resolve, reject) => {
          stream.once("drain", resolve);
          stream.once("error", reject);
        });
      }
    }
  } finally {
    await new Promise<void>((resolve, reject) =>
      stream.end((error) => (error ? reject(error) : resolve())),
    );
  }
  if (sidecar) {
    const cpu = process.cpuUsage(cpuStart);
    writeFileSync(
      sidecar,
      JSON.stringify({
        linkedPaths,
        cpuUserMs: cpu.user / 1000,
        cpuSystemMs: cpu.system / 1000,
        wallMs: performance.now() - started,
        stats: stats ?? {
          entries: 0,
          files: 0,
          directories: 0,
          symlinks: 0,
          hardlinks: 0,
          uncompressedBytes: 0,
        },
      }),
    );
  }
}
