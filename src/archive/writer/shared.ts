/**
 * Shared types and filesystem helpers for the streaming tar writer.
 */
import {
  closeSync,
  constants,
  createReadStream,
  openSync,
  readFileSync,
} from "node:fs";
import { open } from "node:fs/promises";
import * as path from "node:path";
import { type TarEntry } from "../tar";

export interface TarCreateOptions {
  workspace: string;
  /** Absolute paths returned by glob resolution. */
  roots: string[];
  signal?: AbortSignal;
  onEntry?: (entry: TarEntry) => void;
  onFileBytes?: (bytes: number) => void;
  onStats?: (stats: TarCreateStats) => void;
  /** Internal: omit the two end-of-archive blocks (fragment mode). */
  emitEnd?: boolean;
  /** Sibling roots assigned by the fragment planner cannot overlap. */
  disjointRoots?: boolean;
  /** Collect multiply-linked files for the parent's final frame. */
  deferLinkedPath?: (absolute: string) => void;
  linkedFilesOnly?: boolean;

  /**
   * Emit a directory header again whenever a file's parent changes. Deferred
   * trailers create files after the directory metadata has already been
   * finalized; tar only restores the mtime of a directory while its header
   * is still pending, so the parent must be announced before its files.
   */
  reemitParentDirs?: boolean;
}

export interface TarCreateStats {
  entries: number;
  files: number;
  directories: number;
  symlinks: number;
  hardlinks: number;
  uncompressedBytes: number;
}

export const PREFETCH_LIMIT = 1024 * 1024;
export const DEFAULT_QUEUE_DEPTH = 64;

export interface QueuedEntry extends TarEntry {
  absolute?: string;
  prefetch?: Promise<Uint8Array>;
  data?: Buffer;
}

export class AsyncQueue<T> {
  private readonly items: T[] = [];
  private readonly getters: Array<(value: T | undefined) => void> = [];
  private readonly putters: Array<{
    item: T;
    resolve: () => void;
    reject: (err: Error) => void;
  }> = [];
  private closed = false;
  private error: Error | undefined;

  constructor(private readonly depth: number) {}

  async push(item: T): Promise<void> {
    if (this.closed) {
      throw this.error ?? new Error("queue closed");
    }
    if (this.getters.length > 0) {
      this.getters.shift()!(item);
      return;
    }
    if (this.items.length < this.depth) {
      this.items.push(item);
      return;
    }
    await new Promise<void>((resolve, reject) => {
      this.putters.push({ item, resolve, reject });
    });
  }

  shift(): Promise<T | undefined> {
    if (this.items.length > 0) {
      const item = this.items.shift()!;
      const putter = this.putters.shift();
      if (putter) {
        this.items.push(putter.item);
        putter.resolve();
      }
      return Promise.resolve(item);
    }
    if (this.closed) {
      return this.error
        ? Promise.reject(this.error)
        : Promise.resolve(undefined);
    }
    return new Promise((resolve) => this.getters.push(resolve));
  }

  close(error?: Error): void {
    if (this.closed) {
      return;
    }
    this.closed = true;
    this.error = error;
    for (const getter of this.getters.splice(0)) {
      getter(undefined);
    }
    for (const putter of this.putters.splice(0)) {
      putter.reject(error ?? new Error("queue closed"));
    }
  }
}

export function toArchiveName(absolute: string, workspace: string): string {
  if (
    path.sep === "/" &&
    absolute.startsWith(workspace) &&
    absolute[workspace.length] === "/"
  ) {
    return absolute.slice(workspace.length + 1);
  }
  const relative = path.relative(workspace, absolute);
  let name = relative === "" ? "." : relative;
  if (name.startsWith(`..${path.sep}`) || name === "..") {
    // Paths outside the workspace are stored as absolute paths. Upstream
    // stores a relative name, but absolute names are unambiguous and are
    // restored with tar's -P semantics by actions/cache.
    name = absolute;
  }
  return name.split(path.sep).join("/");
}

export function mtimeOf(stat: { mtimeMs: number }): number {
  return Math.floor(stat.mtimeMs / 1000);
}

const S_IFMT = 0o170000;
const S_IFDIR = 0o040000;
const S_IFREG = 0o100000;
const S_IFLNK = 0o120000;

export function isDirectoryMode(mode: number): boolean {
  return (mode & S_IFMT) === S_IFDIR;
}

export function isRegularMode(mode: number): boolean {
  return (mode & S_IFMT) === S_IFREG;
}

export function isSymlinkMode(mode: number): boolean {
  return (mode & S_IFMT) === S_IFLNK;
}

/** Metadata shared by the JS walk and the native walker records. */
export interface WalkEntryInfo {
  mode: number;
  size: number;
  uid: number;
  gid: number;
  mtime: number;
  nlink: number;
  ino: number;
  dev: number;
  linkname?: string;
}

const ERRNO_NAMES: Record<number, string> =
  process.platform === "darwin"
    ? {
        2: "ENOENT",
        12: "ENOMEM",
        13: "EACCES",
        20: "ENOTDIR",
        22: "EINVAL",
        24: "EMFILE",
        55: "ENOBUFS",
        62: "ELOOP",
        63: "ENAMETOOLONG",
      }
    : {
        2: "ENOENT",
        12: "ENOMEM",
        13: "EACCES",
        20: "ENOTDIR",
        22: "EINVAL",
        24: "EMFILE",
        36: "ENAMETOOLONG",
        40: "ELOOP",
        105: "ENOBUFS",
      };

export function walkError(code: number, target: string): NodeJS.ErrnoException {
  const errno = -code;
  const name = ERRNO_NAMES[errno] ?? "EWALK";
  const error = new Error(
    `Cannot access ${target}: ${name} (errno ${errno})`,
  ) as NodeJS.ErrnoException;
  error.code = name;
  error.errno = errno;
  error.path = target;
  return error;
}

export const READ_NOFOLLOW = constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0);

/** Read a small file without following a final symlink swapped after lstat. */
export function readFileNoFollowSync(target: string): Buffer {
  const fd = openSync(target, READ_NOFOLLOW);
  try {
    return readFileSync(fd);
  } finally {
    closeSync(fd);
  }
}

export async function readFileNoFollow(target: string): Promise<Uint8Array> {
  const handle = await open(target, READ_NOFOLLOW);
  try {
    return new Uint8Array(await handle.readFile());
  } finally {
    await handle.close();
  }
}

/** Stream a file with O_NOFOLLOW at open time; never follow a final symlink. */
export function fileStream(
  absolute: string,
): AsyncIterable<Uint8Array> & { destroy?: () => void } {
  const fd = openSync(absolute, READ_NOFOLLOW);
  try {
    return createReadStream(absolute, {
      fd,
      autoClose: true,
      highWaterMark: 256 * 1024,
    });
  } catch (err) {
    closeSync(fd);
    throw err;
  }
}

/**
 * Read ahead from one file stream into a bounded queue. Node's read stream
 * only issues the next read when the consumer asks for it, so while the
 * compressor or uploader is busy the disk can sit idle; keeping a bounded
 * queue filled leaves one read in flight.
 */
export function prefetchStream(
  source: AsyncIterable<Uint8Array>,
  limit = 2 * 1024 * 1024,
): AsyncIterable<Uint8Array> & { destroy: () => void } {
  const iterator = source[Symbol.asyncIterator]();
  const queue: Uint8Array[] = [];
  let queued = 0;
  let done = false;
  let failure: Error | undefined;
  let wake: (() => void) | undefined;
  let filling = false;

  const notify = (): void => {
    const resolve = wake;
    wake = undefined;
    resolve?.();
  };
  const fill = (): void => {
    if (filling || done || failure) return;
    filling = true;
    void (async () => {
      try {
        while (queued < limit) {
          const next = await iterator.next();
          if (next.done) {
            done = true;
            break;
          }
          queue.push(next.value);
          queued += next.value.byteLength;
          notify();
        }
      } catch (error) {
        failure = error as Error;
      } finally {
        filling = false;
        notify();
      }
    })();
  };
  fill();

  return {
    async *[Symbol.asyncIterator]() {
      try {
        for (;;) {
          const chunk = queue.shift();
          if (chunk) {
            queued -= chunk.byteLength;
            fill();
            yield chunk;
            continue;
          }
          if (failure) throw failure;
          if (done) return;
          await new Promise<void>((resolve) => {
            wake = resolve;
          });
        }
      } finally {
        done = true;
        await iterator.return?.();
      }
    },
    destroy: () => {
      done = true;
      queue.length = 0;
      void iterator.return?.();
    },
  };
}

/**
 * Coalesce small headers and file payloads into larger stream chunks. This
 * matters for node_modules-sized trees: one compressor write per 512-byte
 * header otherwise dominates.
 */
export async function* batchChunks(
  source: AsyncIterable<Uint8Array>,
  targetSize = 256 * 1024,
): AsyncGenerator<Uint8Array> {
  let buffer = Buffer.allocUnsafe(targetSize);
  let used = 0;
  for await (const chunk of source) {
    if (used === 0 && chunk.byteLength >= targetSize) {
      yield chunk;
      continue;
    }
    let offset = 0;
    while (offset < chunk.byteLength) {
      const take = Math.min(chunk.byteLength - offset, targetSize - used);
      buffer.set(chunk.subarray(offset, offset + take), used);
      used += take;
      offset += take;
      if (used === targetSize) {
        yield buffer;
        buffer = Buffer.allocUnsafe(targetSize);
        used = 0;
      }
    }
  }
  if (used > 0) {
    yield buffer.subarray(0, used);
  }
}

export function syncReadPreferred(): boolean {
  const value = process.env["FAST_CACHE_SYNC_READ"];
  return value === undefined || value === "auto"
    ? process.platform === "linux"
    : value === "1";
}
