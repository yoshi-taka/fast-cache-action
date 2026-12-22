/**
 * Single-stream selection: platform read policy and the small-tree heuristic.
 */
import { opendirSync } from "node:fs";
import * as path from "node:path";

import { type TarCreateOptions, syncReadPreferred } from "./shared";
import { createIterativeTarStream } from "./iterative";
import { createTarStream } from "./raw";

function isSmallTree(roots: string[], limit: number): boolean {
  let entries = 0;
  const stack = [...roots];
  while (stack.length > 0) {
    const dir = stack.pop()!;
    let handle;
    try {
      handle = opendirSync(dir);
    } catch {
      continue;
    }
    try {
      for (;;) {
        const item = handle.readSync();
        if (!item) {
          break;
        }
        entries++;
        if (entries > limit) {
          return false;
        }
        if (item.isDirectory()) {
          stack.push(path.join(dir, item.name));
        }
      }
    } catch {
      // Match the walker: unreadable directories are skipped.
    } finally {
      try {
        handle.closeSync();
      } catch {
        // already closed
      }
    }
  }
  return true;
}

/**
 * Single-root archive stream that respects the platform read policy: async
 * read-ahead on macOS/Windows (or FAST_CACHE_SYNC_READ=0), slab reads on
 * Linux. On macOS, tiny trees skip promise allocation and use the synchronous
 * iterative path.
 */
export function createSingleTarStream(
  options: TarCreateOptions,
): AsyncGenerator<Uint8Array> {
  if (options.linkedFilesOnly || options.reemitParentDirs) {
    return createIterativeTarStream(options);
  }
  if (
    !syncReadPreferred() &&
    process.platform === "darwin" &&
    (process.env["FAST_CACHE_SYNC_READ"] === undefined ||
      process.env["FAST_CACHE_SYNC_READ"] === "auto") &&
    isSmallTree(options.roots, 1024)
  ) {
    return createIterativeTarStream(options);
  }
  return createTarStream(options);
}
