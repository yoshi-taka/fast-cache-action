/**
 * Streaming tar writer.
 *
 * Public entry points live here; the implementation is split across
 * writer/shared.ts, writer/iterative.ts, writer/raw.ts, writer/single.ts
 * and writer/parallel.ts.
 */
import { batchChunks, type TarCreateOptions } from "./writer/shared";
import { createParallelTarStream, type ParallelPlan } from "./writer/parallel";
import { createSingleTarStream } from "./writer/single";

/** Public selection point for save: parallel fragments for large Linux trees. */
export function createArchiveStream(
  options: TarCreateOptions,
  plan?: ParallelPlan | null,
): AsyncGenerator<Uint8Array> {
  if (
    (process.platform === "linux" || process.platform === "darwin") &&
    options.roots.length === 1 &&
    process.env["FAST_CACHE_PARALLEL_SAVE"] !== "0"
  ) {
    return batchChunks(createParallelTarStream(options, plan));
  }
  return createSingleTarStream(options);
}

export { toArchiveName, mtimeOf } from "./writer/shared";
export type { TarCreateOptions, TarCreateStats } from "./writer/shared";
export { createIterativeTarStream } from "./writer/iterative";
export { createTarStream } from "./writer/raw";
export { createSingleTarStream } from "./writer/single";
export {
  addStats,
  createParallelTarStream,
  estimateArchiveWithinLimit,
  linkedFileStream,
  planParallelFragments,
  readFragmentSidecar,
} from "./writer/parallel";
