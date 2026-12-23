/**
 * Flat iterative tar stream used by the save path.
 */
import {
  closeSync,
  lstatSync,
  openSync,
  readdirSync,
  readlinkSync,
  readSync,
} from "node:fs";
import * as path from "node:path";
import * as metrics from "../../metrics";
import {
  createNativeWalker,
  decodeWalkBatch,
  WALK_COUNTERS,
} from "../nativeWalk";
import {
  BLOCK_SIZE,
  encodeEntry,
  encodeHeaderInto,
  needsPax,
  TAR_END,
  type TarEntry,
} from "../tar";
import {
  type TarCreateOptions,
  type TarCreateStats,
  toArchiveName,
  mtimeOf,
  isDirectoryMode,
  isRegularMode,
  isSymlinkMode,
  type WalkEntryInfo,
  walkError,
  READ_NOFOLLOW,
  fileStream,
  prefetchStream,
} from "./shared";

/**
 * Flat, iterative walk used on Linux. The recursive generator and the
 * producer/consumer queue both pay a per-file async-generator/promise cost;
 * this version fills a slab directly from one loop.
 */
export async function* createIterativeTarStream(
  options: TarCreateOptions,
): AsyncGenerator<Uint8Array> {
  const { workspace, roots, signal } = options;
  const visitedNames = new Set<string>();
  const visitedPaths = new Set<string>();
  const inodeToName = new Map<string, string>();
  const stats: TarCreateStats = {
    entries: 0,
    files: 0,
    directories: 0,
    symlinks: 0,
    hardlinks: 0,
    uncompressedBytes: 0,
  };
  const gcEvery = Math.max(
    0,
    parseInt(process.env["FAST_CACHE_GC_EVERY"] ?? "0", 10),
  );
  let completedFiles = 0;
  // The breakdown is only collected when metrics are enabled (benchmarks).
  const timing = metrics.metricsEnabled();
  let saveReadMs = 0;
  let saveLargeReadMs = 0;
  // Optional periodic full GC for the save path, in MiB of archive output.
  // Bun 1.5 returns freed memory to the OS inside gc(true).
  const saveGcEvery =
    Math.max(0, parseInt(process.env["FAST_CACHE_SAVE_GC"] ?? "0", 10)) *
    1024 *
    1024;
  let pendingGcBytes = 0;
  function noteOutput(bytes: number): void {
    if (saveGcEvery <= 0) return;
    pendingGcBytes += bytes;
    if (pendingGcBytes >= saveGcEvery) {
      pendingGcBytes = 0;
      const bun = (globalThis as { Bun?: { gc?: (force: boolean) => void } })
        .Bun;
      bun?.gc?.(true);
    }
  }

  // Common small records share zero-filled padding and one generator yield.
  const slabSize = 256 * 1024;
  let slab = Buffer.alloc(slabSize);
  let used = 0;
  function flush(): Buffer {
    const result = slab.subarray(0, used);
    noteOutput(result.length);
    slab = Buffer.alloc(slabSize);
    used = 0;
    return result;
  }
  function* emit(entry: TarEntry): Generator<Uint8Array> {
    const encoded = encodeEntry(entry, {
      paxPrefix: path.basename(entry.name) || "entry",
    });
    for (const block of [...encoded.preamble, encoded.header]) {
      if (used && used + block.length > slabSize) yield flush();
      if (block.length > slabSize) {
        yield block;
      } else {
        slab.set(block, used);
        used += block.length;
      }
    }
  }
  // Deferred trailers run after the fragments. A tar reader applies a
  // directory's pending metadata as soon as it leaves that directory, so a
  // later file in it would change the mtime again with nothing left to
  // restore it. Announcing the parent right before its group re-arms the
  // delayed metadata for the writes that follow.
  let announcedParent: string | undefined;
  function* announceParent(absolute: string): Generator<Uint8Array> {
    if (!options.reemitParentDirs) return;
    const parent = path.dirname(absolute);
    if (parent === announcedParent) return;
    announcedParent = parent;
    let parentStat;
    try {
      parentStat = lstatSync(parent);
    } catch {
      return;
    }
    if (!parentStat.isDirectory()) return;
    const parentName = toArchiveName(parent, workspace);
    const entry: TarEntry = {
      name: parentName.endsWith("/") ? parentName : `${parentName}/`,
      mode: parentStat.mode & 0o7777,
      uid: parentStat.uid,
      gid: parentStat.gid,
      size: 0,
      mtime: mtimeOf(parentStat),
      type: "dir",
      linkname: "",
      uname: "",
      gname: "",
      devmajor: 0,
      devminor: 0,
    };
    stats.entries++;
    stats.directories++;
    options.onEntry?.(entry);
    yield* emit(entry);
  }

  async function* streamLarge(
    absolute: string,
    size: number,
  ): AsyncGenerator<Uint8Array> {
    const stream = fileStream(absolute);
    const iterator = stream[Symbol.asyncIterator]();
    let remaining = size;
    for (;;) {
      const waitStart = timing ? performance.now() : 0;
      const next = await iterator.next();
      if (timing) saveLargeReadMs += performance.now() - waitStart;
      if (next.done) break;
      const chunk = next.value;
      signal?.throwIfAborted();
      const take = Math.min(chunk.length, remaining);
      if (take > 0) {
        remaining -= take;
        yield take === chunk.length ? chunk : chunk.subarray(0, take);
      }
      if (remaining <= 0) {
        break;
      }
    }
    stream.destroy?.();
    await (stream as { cancel?: () => Promise<void> })
      .cancel?.()
      .catch(() => undefined);
    if (remaining > 0) {
      const pad = Buffer.alloc(Math.min(remaining, 1024 * 1024));
      while (remaining > 0) {
        const take = Math.min(remaining, pad.length);
        remaining -= take;
        yield pad.subarray(0, take);
      }
    }
  }

  const dedupe = roots.length > 1 && !options.disjointRoots;

  // Chunks produced by the synchronous entry processor. Reused so the hot
  // path does not allocate a generator or result object per entry.
  const pending: Uint8Array[] = [];
  let pendingLarge: AsyncGenerator<Uint8Array> | undefined;
  let pendingLargePad = 0;

  /**
   * Process one entry and update the shared counters. Returns whether the
   * caller should descend into a directory (the fallback walk does; the
   * native walker descends itself). Emitted chunks land in `pending`; a
   * large file leaves its stream in `pendingLarge`.
   */
  function processEntry(key: string, info: WalkEntryInfo): boolean {
    pending.length = 0;
    pendingLarge = undefined;
    pendingLargePad = 0;
    if (options.linkedFilesOnly && !isRegularMode(info.mode)) {
      throw new Error(`Hardlinked file changed type during save: ${key}`);
    }
    if (options.deferLinkedPath && info.nlink > 1 && isRegularMode(info.mode)) {
      options.deferLinkedPath(key);
      return false;
    }
    const name = toArchiveName(key, workspace);
    if (dedupe) {
      if (visitedNames.has(name)) {
        return false;
      }
      visitedNames.add(name);
    }

    if (isDirectoryMode(info.mode)) {
      const entry: TarEntry = {
        name: name.endsWith("/") ? name : `${name}/`,
        mode: info.mode & 0o7777,
        uid: info.uid,
        gid: info.gid,
        size: 0,
        mtime: info.mtime,
        type: "dir",
        linkname: "",
        uname: "",
        gname: "",
        devmajor: 0,
        devminor: 0,
      };
      stats.entries++;
      stats.directories++;
      options.onEntry?.(entry);
      for (const block of emit(entry)) {
        pending.push(block);
      }
      return true;
    }

    if (isSymlinkMode(info.mode)) {
      const entry: TarEntry = {
        name,
        mode: 0o777,
        uid: info.uid,
        gid: info.gid,
        size: 0,
        mtime: info.mtime,
        type: "symlink",
        linkname: info.linkname ?? readlinkSync(key),
        uname: "",
        gname: "",
        devmajor: 0,
        devminor: 0,
      };
      stats.entries++;
      stats.symlinks++;
      options.onEntry?.(entry);
      for (const block of emit(entry)) {
        pending.push(block);
      }
      return false;
    }

    if (!isRegularMode(info.mode)) {
      return false;
    }

    if (info.nlink > 1) {
      const inodeKey = `${info.dev}:${info.ino}`;
      const existing = inodeToName.get(inodeKey);
      if (existing !== undefined && existing !== name) {
        const entry: TarEntry = {
          name,
          mode: info.mode & 0o7777,
          uid: info.uid,
          gid: info.gid,
          size: 0,
          mtime: info.mtime,
          type: "hardlink",
          linkname: existing,
          uname: "",
          gname: "",
          devmajor: 0,
          devminor: 0,
        };
        for (const block of announceParent(key)) {
          pending.push(block);
        }
        stats.entries++;
        stats.hardlinks++;
        options.onEntry?.(entry);
        for (const block of emit(entry)) {
          pending.push(block);
        }
        return false;
      }
      inodeToName.set(inodeKey, name);
    }

    const size = info.size;
    const entry: TarEntry = {
      name,
      mode: info.mode & 0o7777,
      uid: info.uid,
      gid: info.gid,
      size,
      mtime: info.mtime,
      type: "file",
      linkname: "",
      uname: "",
      gname: "",
      devmajor: 0,
      devminor: 0,
    };
    for (const block of announceParent(key)) {
      pending.push(block);
    }
    stats.entries++;
    stats.files++;
    options.onEntry?.(entry);
    options.onFileBytes?.(size);
    stats.uncompressedBytes += size;
    const padded = Math.ceil(size / BLOCK_SIZE) * BLOCK_SIZE;
    if (!needsPax(entry)) {
      if (used + BLOCK_SIZE > slabSize) pending.push(flush());
      encodeHeaderInto(entry, slab.subarray(used, used + BLOCK_SIZE));
      used += BLOCK_SIZE;
    } else {
      for (const block of emit(entry)) {
        pending.push(block);
      }
    }
    if (padded <= slabSize) {
      if (used + padded > slabSize) pending.push(flush());
      if (size) {
        // The walk already supplied the size. Read directly into the
        // slab, leaving zeros if the file shrank after lstat.
        const readStart = timing ? performance.now() : 0;
        const fd = openSync(key, READ_NOFOLLOW);
        try {
          let offset = 0;
          while (offset < size) {
            const bytes = readSync(
              fd,
              slab,
              used + offset,
              size - offset,
              null,
            );
            if (!bytes) break;
            offset += bytes;
          }
        } finally {
          closeSync(fd);
        }
        if (timing) saveReadMs += performance.now() - readStart;
      }
      used += padded;
    } else {
      if (used) pending.push(flush());
      pendingLarge = streamLarge(key, size);
      pendingLargePad = padded - size;
    }
    if (gcEvery > 0 && ++completedFiles % gcEvery === 0) {
      const bun = (globalThis as { Bun?: { gc?: (force: boolean) => void } })
        .Bun;
      if (typeof bun?.gc === "function") {
        bun.gc(true);
      }
    }
    return false;
  }

  interface StagedEntry {
    chunks: Uint8Array[];
    large?: AsyncIterable<Uint8Array> & { destroy: () => void };
    pad: number;
    tail?: Uint8Array;
  }
  // One entry drains while the next large file is already being read. Two is
  // enough to keep a read outstanding while the consumer compresses/uploads.
  const MaxStaged = 2;
  const staged: StagedEntry[] = [];

  function stageEntry(tail?: Uint8Array): void {
    staged.push({
      chunks: pending.slice(),
      large: pendingLarge ? prefetchStream(pendingLarge) : undefined,
      pad: pendingLargePad,
      tail,
    });
    pending.length = 0;
    pendingLarge = undefined;
    pendingLargePad = 0;
  }

  async function* drainStaged(stage: StagedEntry): AsyncGenerator<Uint8Array> {
    for (const chunk of stage.chunks) {
      yield chunk;
    }
    if (stage.large) {
      for await (const chunk of stage.large) {
        signal?.throwIfAborted();
        yield chunk;
      }
    }
    if (stage.pad) {
      yield Buffer.alloc(stage.pad);
    }
    if (stage.tail) {
      yield stage.tail;
    }
  }

  async function* drainQueue(): AsyncGenerator<Uint8Array> {
    let completed = false;
    try {
      while (staged.length >= MaxStaged) {
        yield* drainStaged(staged.shift()!);
      }
      completed = true;
    } finally {
      // An aborted consumer returns through this path. Close any prefetch
      // that was started but never drained.
      if (!completed) {
        for (const stage of staged.splice(0)) {
          stage.large?.destroy();
        }
      }
    }
  }

  async function* drainAll(): AsyncGenerator<Uint8Array> {
    while (staged.length > 0) {
      yield* drainStaged(staged.shift()!);
    }
  }

  const start = performance.now();
  const native = createNativeWalker(roots);
  metrics.setMeta("nativeWalk", native !== undefined);
  let ffiMs = 0;
  let decodeMs = 0;
  const nativeTotals: Record<string, number> = {};
  const counterIndexes = Object.entries(WALK_COUNTERS);
  if (native && encodeEligible(options)) {
    metrics.setMeta("nativeWalkEncode", true);
    // Each call gets a fresh output buffer. The yielded slices can pass
    // through an asynchronous compressor or directly to the upload sink
    // without a copy, and the next native call cannot overwrite them.
    const allocateOutput = (): Buffer => Buffer.allocUnsafe(1024 * 1024);
    const fallbackCount: Record<number, number> = {};
    const fallbackBytes: Record<number, number> = {};
    const fallbackMs: Record<number, number> = {};
    for (const root of [...roots].sort()) {
      signal?.throwIfAborted();
      if (dedupe) {
        if (visitedPaths.has(root)) {
          continue;
        }
        visitedPaths.add(root);
      }
      const handle = native.symbols.walkOpen(
        root,
        timing,
        true,
        options.deferLinkedPath !== undefined,
      );
      if (handle < 0) {
        if (handle === -2 || handle === -20) {
          continue;
        }
        throw walkError(handle, root);
      }
      native.symbols.walkWorkspace(handle, workspace);
      // Each call writes into a buffer that is not reused afterwards, so
      // the yielded slices are owned by the consumer.
      try {
        for (;;) {
          const buffer = allocateOutput();
          const bytes = native.symbols.walkNext(handle, buffer, buffer.length);
          if (bytes === 0) {
            break;
          }
          if (bytes < 0) {
            throw walkError(bytes, root);
          }
          noteOutput(bytes);
          let offset = 0;
          while (offset + 8 <= bytes) {
            const tag = buffer[offset];
            const length = buffer.readUInt32LE(offset + 4);
            const body = offset + 8;
            if (body + length > bytes) {
              throw new Error("Truncated native encode segment");
            }
            if (tag === 0) {
              yield* drainAll();
              if (length) {
                yield buffer.subarray(body, body + length);
              }
            } else {
              for (const entry of decodeWalkBatch(
                buffer.subarray(body, body + length),
                length,
              )) {
                const reason = entry.reason;
                const started = timing ? performance.now() : 0;
                processEntry(entry.path, entry);
                stageEntry(used ? flush() : undefined);
                yield* drainQueue();
                fallbackCount[reason] = (fallbackCount[reason] ?? 0) + 1;
                fallbackBytes[reason] =
                  (fallbackBytes[reason] ?? 0) + entry.size;
                if (timing) {
                  fallbackMs[reason] =
                    (fallbackMs[reason] ?? 0) + performance.now() - started;
                }
              }
            }
            offset = body + length;
          }
        }
      } finally {
        for (const [name, index] of counterIndexes) {
          const value = native.symbols.walkCounter(handle, index);
          nativeTotals[name] = (nativeTotals[name] ?? 0) + value;
        }
        native.symbols.walkClose(handle);
      }
    }
    const nativeBytes = nativeTotals["summaryBytes"] ?? 0;
    if (nativeBytes) {
      options.onFileBytes?.(nativeBytes);
    }
    stats.entries += nativeTotals["summaryEntries"] ?? 0;
    stats.files += nativeTotals["summaryFiles"] ?? 0;
    stats.directories += nativeTotals["summaryDirs"] ?? 0;
    stats.symlinks += nativeTotals["summarySymlinks"] ?? 0;
    stats.hardlinks += nativeTotals["summaryHardlinks"] ?? 0;
    stats.uncompressedBytes += nativeBytes;
    const reasonNames = ["none", "error", "type", "hardlink", "meta", "fd"];
    for (const [reason, count] of Object.entries(fallbackCount)) {
      const name = reasonNames[Number(reason)] ?? `reason${reason}`;
      metrics.setMeta(`fallback.${name}.count`, count);
      metrics.setMeta(
        `fallback.${name}.bytes`,
        fallbackBytes[Number(reason)] ?? 0,
      );
      metrics.setMeta(`fallback.${name}.ms`, fallbackMs[Number(reason)] ?? 0);
    }
  } else if (native) {
    const buffer = Buffer.allocUnsafe(256 * 1024);
    for (const root of [...roots].sort()) {
      signal?.throwIfAborted();
      if (dedupe) {
        if (visitedPaths.has(root)) {
          continue;
        }
        visitedPaths.add(root);
      }
      const handle = native.symbols.walkOpen(root, timing);
      if (handle < 0) {
        // A root that disappeared or changed type is skipped, as the
        // lstat path does.
        if (handle === -2 || handle === -20) {
          continue;
        }
        throw walkError(handle, root);
      }
      try {
        for (;;) {
          const callStart = timing ? performance.now() : 0;
          const bytes = native.symbols.walkNext(handle, buffer, buffer.length);
          if (timing) ffiMs += performance.now() - callStart;
          if (bytes === 0) {
            break;
          }
          if (bytes < 0) {
            throw walkError(bytes, root);
          }
          const decodeStart = timing ? performance.now() : 0;
          const decoded = decodeWalkBatch(buffer, bytes);
          if (timing) decodeMs += performance.now() - decodeStart;
          for (const entry of decoded) {
            signal?.throwIfAborted();
            if (entry.kind === "error") {
              throw walkError(-entry.errno, entry.path);
            }
            processEntry(entry.path, entry);
            for (const chunk of pending) {
              yield chunk;
            }
            if (pendingLarge) {
              yield* pendingLarge;
              if (pendingLargePad) {
                yield Buffer.alloc(pendingLargePad);
              }
            }
          }
        }
      } finally {
        if (timing) {
          for (const [name, index] of counterIndexes) {
            nativeTotals[name] =
              (nativeTotals[name] ?? 0) +
              native.symbols.walkCounter(handle, index);
          }
        }
        native.symbols.walkClose(handle);
      }
    }
  } else {
    const stack = [...roots].sort().reverse();
    while (stack.length > 0) {
      signal?.throwIfAborted();
      const key = stack.pop()!;
      if (dedupe) {
        if (visitedPaths.has(key)) {
          continue;
        }
        visitedPaths.add(key);
      }
      let stat;
      try {
        stat = lstatSync(key);
      } catch (err) {
        const code = (err as NodeJS.ErrnoException).code;
        if (code === "ENOENT" || code === "ENOTDIR") {
          continue;
        }
        throw err;
      }
      const descend = processEntry(key, {
        mode: stat.mode,
        size: stat.size,
        uid: stat.uid,
        gid: stat.gid,
        mtime: mtimeOf(stat),
        nlink: stat.nlink,
        ino: stat.ino,
        dev: stat.dev,
      });
      stageEntry();
      yield* drainQueue();
      if (!descend) {
        continue;
      }
      let children;
      try {
        children = readdirSync(key);
      } catch (err) {
        const code = (err as NodeJS.ErrnoException).code;
        if (code === "ENOENT" || code === "ENOTDIR" || code === "EACCES") {
          continue;
        }
        throw err;
      }
      children.sort();
      for (let i = children.length - 1; i >= 0; i--) {
        stack.push(
          path.sep === "/" && key !== "/"
            ? `${key}/${children[i]}`
            : path.join(key, children[i]),
        );
      }
    }
  }
  yield* drainAll();
  if (timing) {
    metrics.setMeta("nativeWalkFfiMs", ffiMs);
    metrics.setMeta("nativeWalkDecodeMs", decodeMs);
    metrics.setMeta("saveReadMs", saveReadMs);
    metrics.setMeta("saveLargeReadMs", saveLargeReadMs);
    for (const [name, value] of Object.entries(nativeTotals)) {
      metrics.setMeta(`nativeWalk.${name}`, value);
    }
  }
  if (used) {
    yield slab.subarray(0, used);
  }
  if (options.emitEnd !== false) {
    yield TAR_END;
  }
  if (metrics.metricsEnabled()) {
    metrics.setMeta("iterativeWalkMs", performance.now() - start);
  }
  options.onStats?.(stats);
}

function encodeEligible(options: TarCreateOptions): boolean {
  return (
    process.env["FAST_CACHE_NATIVE_ENCODE"] !== "0" &&
    !options.onEntry &&
    !options.linkedFilesOnly &&
    // Deferred hardlink identity is collected by the fragment parent. A
    // native child still emits every other entry itself and hands the
    // hardlinked ones back as records, so it may run in fragment mode.
    (!options.deferLinkedPath || options.disjointRoots === true) &&
    !options.reemitParentDirs &&
    // Overlapping roots rely on JS name deduplication.
    (options.roots.length === 1 || options.disjointRoots === true)
  );
}
