/**
 * Raw producer/consumer tar stream.
 */
import { lstatSync, readdirSync, readlinkSync } from "node:fs";
import * as path from "node:path";
import * as metrics from "../../metrics";
import { BLOCK_SIZE, encodeEntry, TAR_END, type TarEntry } from "../tar";
import { createIterativeTarStream } from "./iterative";
import {
  batchChunks,
  type TarCreateOptions,
  type TarCreateStats,
  PREFETCH_LIMIT,
  DEFAULT_QUEUE_DEPTH,
  type QueuedEntry,
  AsyncQueue,
  toArchiveName,
  mtimeOf,
  readFileNoFollowSync,
  readFileNoFollow,
  fileStream,
  syncReadPreferred,
} from "./shared";

async function* createRawTarStream(
  options: TarCreateOptions,
): AsyncGenerator<Uint8Array> {
  const { workspace, roots, signal } = options;
  const queue = new AsyncQueue<QueuedEntry>(
    Math.max(
      1,
      parseInt(
        process.env["FAST_CACHE_PREFETCH"] ?? String(DEFAULT_QUEUE_DEPTH),
        10,
      ),
    ),
  );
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
  // Linux syscalls are cheap and the promise wrapper dominates small-file
  // reads; macOS/Windows benefit more from read-ahead. Both paths are kept
  // available through FAST_CACHE_SYNC_READ.
  const syncRead = syncReadPreferred();
  const timing = metrics.metricsEnabled();
  if (syncRead) {
    yield* createIterativeTarStream(options);
    return;
  }
  let completedFiles = 0;

  const producerStart = performance.now();
  let readMs = 0;
  const producer = (async () => {
    const visitedNames = new Set<string>();
    const visitedPaths = new Set<string>();
    const inodeToName = new Map<string, string>();

    const walk = async (absolute: string): Promise<void> => {
      signal?.throwIfAborted();
      const key = path.resolve(absolute);
      if (visitedPaths.has(key)) {
        return;
      }
      visitedPaths.add(key);

      let stat;
      try {
        // Metadata syscalls are cheap; in Bun the promise wrapper is
        // much more expensive than the syscall itself, so the walk
        // uses the synchronous API. File data is still read ahead
        // asynchronously below.
        stat = lstatSync(key);
      } catch (err) {
        const code = (err as NodeJS.ErrnoException).code;
        if (code === "ENOENT" || code === "ENOTDIR") {
          return;
        }
        throw err;
      }

      if (options.linkedFilesOnly && !stat.isFile()) {
        throw new Error(`Hardlinked file changed type during save: ${key}`);
      }
      if (options.deferLinkedPath && stat.nlink > 1 && stat.isFile()) {
        options.deferLinkedPath(key);
        return;
      }

      const name = toArchiveName(key, workspace);
      if (visitedNames.has(name)) {
        return;
      }
      visitedNames.add(name);

      if (stat.isDirectory()) {
        const dirName = name.endsWith("/") ? name : `${name}/`;
        const entry: QueuedEntry = {
          name: dirName,
          mode: stat.mode & 0o7777,
          uid: stat.uid,
          gid: stat.gid,
          size: 0,
          mtime: mtimeOf(stat),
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
        await queue.push(entry);
        let children;
        try {
          children = readdirSync(key);
        } catch (err) {
          const code = (err as NodeJS.ErrnoException).code;
          if (code === "ENOENT" || code === "ENOTDIR" || code === "EACCES") {
            return;
          }
          throw err;
        }
        children.sort();
        for (const child of children) {
          await walk(path.join(key, child));
        }
        return;
      }

      if (stat.isSymbolicLink()) {
        const target = readlinkSync(key);
        const entry: QueuedEntry = {
          name,
          mode: 0o777,
          uid: stat.uid,
          gid: stat.gid,
          size: 0,
          mtime: mtimeOf(stat),
          type: "symlink",
          linkname: target,
          uname: "",
          gname: "",
          devmajor: 0,
          devminor: 0,
        };
        stats.entries++;
        stats.symlinks++;
        options.onEntry?.(entry);
        await queue.push(entry);
        return;
      }

      if (!stat.isFile()) {
        return;
      }

      if (stat.nlink > 1) {
        const inodeKey = `${stat.dev}:${stat.ino}`;
        const existing = inodeToName.get(inodeKey);
        if (existing !== undefined) {
          const entry: QueuedEntry = {
            name,
            mode: stat.mode & 0o7777,
            uid: stat.uid,
            gid: stat.gid,
            size: 0,
            mtime: mtimeOf(stat),
            type: "hardlink",
            linkname: existing,
            uname: "",
            gname: "",
            devmajor: 0,
            devminor: 0,
          };
          stats.entries++;
          stats.hardlinks++;
          options.onEntry?.(entry);
          await queue.push(entry);
          return;
        }
        inodeToName.set(inodeKey, name);
      }

      const size = stat.size;
      const entry: QueuedEntry = {
        name,
        mode: stat.mode & 0o7777,
        uid: stat.uid,
        gid: stat.gid,
        size,
        mtime: mtimeOf(stat),
        type: "file",
        linkname: "",
        uname: "",
        gname: "",
        devmajor: 0,
        devminor: 0,
        absolute: key,
      };
      if (size <= PREFETCH_LIMIT) {
        if (syncRead) {
          if (timing) {
            const readStart = performance.now();
            entry.data = readFileNoFollowSync(key);
            readMs += performance.now() - readStart;
          } else {
            entry.data = readFileNoFollowSync(key);
          }
        } else {
          entry.prefetch = readFileNoFollow(key);
          entry.prefetch.catch(() => undefined);
        }
      }
      stats.entries++;
      stats.files++;
      options.onEntry?.(entry);
      await queue.push(entry);
    };

    try {
      const sorted = [...roots].sort();
      for (const root of sorted) {
        await walk(root);
      }
      queue.close();
      metrics.setMeta("producerMs", performance.now() - producerStart);
      metrics.setMeta("producerReadMs", readMs);
    } catch (err) {
      queue.close(err as Error);
      throw err;
    }
  })();

  function* emit(entry: TarEntry): Generator<Uint8Array> {
    const encoded = encodeEntry(entry, {
      paxPrefix: path.basename(entry.name) || "entry",
    });
    for (const block of encoded.preamble) {
      yield block;
    }
    yield encoded.header;
  }

  const emitLargeFile = async function* (
    absolute: string,
    size: number,
  ): AsyncGenerator<Uint8Array> {
    if (size === 0) {
      return;
    }
    const stream = fileStream(absolute);
    let remaining = size;
    for await (const chunk of stream) {
      signal?.throwIfAborted();
      const buffer = chunk;
      const take = Math.min(buffer.length, remaining);
      if (take > 0) {
        remaining -= take;
        yield take === buffer.length ? buffer : buffer.subarray(0, take);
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
  };

  let consumerReadMs = 0;
  const consumerStart = performance.now();
  try {
    while (true) {
      const entry = await queue.shift();
      if (!entry) {
        break;
      }
      signal?.throwIfAborted();
      for (const block of emit(entry)) {
        yield block;
      }
      if (entry.type !== "file") {
        continue;
      }
      options.onFileBytes?.(entry.size);
      stats.uncompressedBytes += entry.size;
      let written = 0;
      if (entry.data) {
        const data = entry.data;
        const take = Math.min(data.byteLength, entry.size);
        if (take > 0) {
          written = take;
          yield take === data.byteLength ? data : data.subarray(0, take);
        }
      } else if (entry.prefetch) {
        const readStart = timing ? performance.now() : 0;
        const data = await entry.prefetch;
        if (timing) {
          consumerReadMs += performance.now() - readStart;
        }
        const take = Math.min(data.byteLength, entry.size);
        if (take > 0) {
          written = take;
          yield take === data.byteLength ? data : data.subarray(0, take);
        }
      } else if (entry.absolute) {
        for await (const chunk of emitLargeFile(entry.absolute, entry.size)) {
          written += chunk.byteLength;
          yield chunk;
        }
      }
      if (written < entry.size) {
        let remaining = entry.size - written;
        const pad = Buffer.alloc(Math.min(remaining, 1024 * 1024));
        while (remaining > 0) {
          const take = Math.min(remaining, pad.length);
          remaining -= take;
          yield pad.subarray(0, take);
        }
      }
      const padding = entry.size % BLOCK_SIZE;
      if (padding !== 0) {
        yield Buffer.alloc(BLOCK_SIZE - padding);
      }
      if (gcEvery > 0 && ++completedFiles % gcEvery === 0) {
        const bun = (globalThis as { Bun?: { gc?: (force: boolean) => void } })
          .Bun;
        if (typeof bun?.gc === "function") {
          bun.gc(true);
        }
      }
    }
    if (options.emitEnd !== false) {
      yield TAR_END;
    }
    metrics.setMeta("consumerMs", performance.now() - consumerStart);
    metrics.setMeta("consumerReadMs", consumerReadMs);
    options.onStats?.(stats);
  } finally {
    queue.close();
    await producer.catch(() => undefined);
  }
}

export async function* createTarStream(
  options: TarCreateOptions,
): AsyncGenerator<Uint8Array> {
  yield* batchChunks(createRawTarStream(options));
}
