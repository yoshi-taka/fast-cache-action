/**
 * Parallel fragment save path: planning, sidecars and fragment streams.
 */
import {
  createReadStream,
  lstatSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
} from "node:fs";
import type { Stats } from "node:fs";
import { lstat, readdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import { cpus, tmpdir } from "node:os";
import * as path from "node:path";
import * as metrics from "../../metrics";
import { encodeEntry, TAR_END, type TarEntry } from "../tar";
import { createIterativeTarStream } from "./iterative";
import { createSingleTarStream } from "./single";
import {
  type TarCreateOptions,
  type TarCreateStats,
  toArchiveName,
  mtimeOf,
} from "./shared";

/**
 * Parallel save for large Linux trees. The top-level children are split into
 * contiguous groups; child processes write tar fragments (without end blocks)
 * which are concatenated in order. A small tree falls back to the single-pass
 * iterative writer.
 */

interface FragmentSidecar {
  linkedPaths: string[];
  stats: TarCreateStats;
  /** CPU spent in the fragment process (walk, compression, spool write). */
  cpuUserMs?: number;
  cpuSystemMs?: number;
  wallMs?: number;
}

/** Emit each shared inode once before its links, even across fragment boundaries. */
export function linkedFileStream(
  options: TarCreateOptions,
  paths: string[],
  stats: TarCreateStats,
) {
  return createIterativeTarStream({
    workspace: options.workspace,
    roots: paths,
    signal: options.signal,
    disjointRoots: true,
    linkedFilesOnly: true,
    reemitParentDirs: true,
    emitEnd: false,
    onEntry: options.onEntry,
    onStats: (part) => addStats(stats, part),
  });
}

function emptyStats(): TarCreateStats {
  return {
    entries: 0,
    files: 0,
    directories: 0,
    symlinks: 0,
    hardlinks: 0,
    uncompressedBytes: 0,
  };
}

export function readFragmentSidecar(file: string): FragmentSidecar {
  try {
    const value = JSON.parse(readFileSync(file, "utf8")) as FragmentSidecar;
    if (!Array.isArray(value.linkedPaths) || !value.stats) {
      throw new Error("Invalid fragment sidecar");
    }
    return value;
  } catch (cause) {
    throw new Error(`Cannot read fragment metadata: ${file}`, { cause });
  }
}

export function addStats(total: TarCreateStats, part: TarCreateStats): void {
  total.entries += part.entries;
  total.files += part.files;
  total.directories += part.directories;
  total.symlinks += part.symlinks;
  total.hardlinks += part.hardlinks;
  total.uncompressedBytes += part.uncompressedBytes;
}

export interface ParallelPlan {
  root: string;
  rootStat: Stats;
  children: string[];
  groups: string[][];
  /** Estimated uncompressed bytes per group (empty when not estimated). */
  estimatedBytes: number[];
}

/**
 * Metadata-only size estimate for one top-level child. It walks the tree with
 * lstat but never reads file data, so it costs one warm metadata pass and lets
 * the planner balance fragments by bytes instead of by entry count. The walk
 * batches lstat/readdir so the filesystem thread pool overlaps cold metadata
 * reads instead of paying their latency one entry at a time.
 */
const EstimateBatch = 64;
/** Top-level children estimated at once; each uses one fs thread. */
const EstimateTrees = 8;

async function estimateTrees(paths: string[]): Promise<number[]> {
  const results = new Array<number>(paths.length).fill(0);
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < paths.length) {
      const index = next++;
      results[index] = await estimateTreeBytes(paths[index]);
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(EstimateTrees, paths.length) }, worker),
  );
  return results;
}

async function estimateTreeBytes(absolute: string): Promise<number> {
  let total = 0;
  const stack = [absolute];
  while (stack.length > 0) {
    const batch = stack.splice(Math.max(0, stack.length - EstimateBatch));
    const results = await Promise.all(
      batch.map(async (current) => {
        try {
          const stat = await lstat(current);
          if (stat.isDirectory()) {
            try {
              return { current, children: await readdir(current) };
            } catch {
              return undefined;
            }
          }
          if (stat.isFile()) {
            total += stat.size;
          }
        } catch {
          // Vanished entries are skipped, like the sync walk did.
        }
        return undefined;
      }),
    );
    for (const result of results) {
      if (!result) continue;
      for (const child of result.children) {
        stack.push(path.join(result.current, child));
      }
    }
  }
  return total;
}

/**
 * Partition sorted top-level children into `workers` contiguous groups.
 * Contiguous groups keep the archive in walk order. With byte weights the
 * split follows the estimated bytes; the optional first-frame fraction makes
 * group 0 deliberately small so its frame finishes and uploads early.
 */
function splitGroups(
  children: string[],
  weights: number[],
  workers: number,
  firstFrameFraction: number,
): string[][] {
  const groups: string[][] = [];
  let index = 0;
  for (let group = 0; group < workers; group++) {
    const remainingGroups = workers - group;
    if (remainingGroups === 1) {
      groups.push(children.slice(index));
      break;
    }
    let remainingWeight = 0;
    for (let i = index; i < children.length; i++) {
      remainingWeight += weights[i] ?? 0;
    }
    const average = remainingWeight / remainingGroups;
    const target =
      group === 0 && firstFrameFraction > 0
        ? average * Math.min(1, firstFrameFraction)
        : average;
    const current: string[] = [];
    let bytes = 0;
    // Always leave one child for every remaining group.
    const last = children.length - (remainingGroups - 1);
    while (index < last) {
      current.push(children[index]);
      bytes += weights[index] ?? 0;
      index++;
      if (bytes >= target) {
        break;
      }
    }
    groups.push(current);
  }
  return groups;
}

/** Decide whether the tree is large enough for parallel fragments. */
export async function planParallelFragments(
  options: TarCreateOptions,
): Promise<ParallelPlan | null> {
  const root = options.roots[0];
  if (process.env["FAST_CACHE_FRAGMENT_READY"] !== "1") {
    return null;
  }
  if (process.env["FAST_CACHE_PARALLEL_SAVE"] === "0") {
    return null;
  }
  if (
    !root ||
    (process.platform !== "linux" && process.platform !== "darwin") ||
    options.roots.length !== 1
  ) {
    return null;
  }
  let stat: Stats;
  try {
    stat = lstatSync(root);
  } catch {
    return null;
  }
  if (!stat.isDirectory()) {
    return null;
  }
  const children = readdirSync(root).sort();
  const minChildren = Math.max(
    2,
    parseInt(process.env["FAST_CACHE_PARALLEL_MIN_CHILDREN"] ?? "64", 10),
  );
  if (children.length < minChildren) {
    return null;
  }
  const requested = parseInt(
    process.env["FAST_CACHE_PARALLEL_WORKERS"] ?? "0",
    10,
  );
  // An explicit frame count is honoured up to the number of children: with
  // the separate concurrency limit, total frames no longer have to fit the
  // CPU count. The default still avoids oversubscribing the machine.
  const workers = Math.min(
    requested > 0 ? requested : Math.min(4, Math.max(1, cpus().length - 1)),
    children.length,
  );
  if (workers < 2) {
    return null;
  }
  const paths = children.map((child) => path.join(root, child));
  const firstFrameFraction = Math.max(
    0,
    parseFloat(process.env["FAST_CACHE_FIRST_FRAME_FRACTION"] ?? "0.5") || 0,
  );
  const balance = process.env["FAST_CACHE_PARALLEL_BALANCE"] !== "0";
  let groups: string[][];
  let estimatedBytes: number[] = [];
  if (balance) {
    const estimateStart = performance.now();
    const weights = await estimateTrees(paths);
    metrics.setMeta(
      "parallelEstimateMs",
      Math.round((performance.now() - estimateStart) * 10) / 10,
    );
    groups = splitGroups(paths, weights, workers, firstFrameFraction);
    // Recompute from the original weights by path position.
    const weightOf = new Map<string, number>();
    paths.forEach((value, index) => weightOf.set(value, weights[index]));
    estimatedBytes = groups.map((group) =>
      group.reduce((sum, value) => sum + (weightOf.get(value) ?? 0), 0),
    );
  } else {
    const groupSize = Math.ceil(children.length / workers);
    groups = [];
    for (let i = 0; i < children.length; i += groupSize) {
      groups.push(paths.slice(i, i + groupSize));
    }
  }
  return {
    root,
    rootStat: stat,
    children,
    groups,
    estimatedBytes,
  };
}

export async function* createParallelTarStream(
  options: TarCreateOptions,
  providedPlan?: ParallelPlan | null,
): AsyncGenerator<Uint8Array> {
  const plan =
    providedPlan === undefined
      ? await planParallelFragments(options)
      : providedPlan;
  if (!plan) {
    yield* createSingleTarStream(options);
    return;
  }
  const { root, rootStat: stat, groups } = plan;

  const tmp = mkdtempSync(path.join(tmpdir(), "fast-cache-frag-"));

  const script = process.env["FAST_CACHE_FRAGMENT_SCRIPT"] || "";
  const prefix = script ? [script, "--write-fragment"] : ["--write-fragment"];
  const childrenProcs = groups.map((group, index) => {
    const output = path.join(tmp, `${index}.tar`);
    const sidecar = path.join(tmp, `${index}.hardlinks.json`);
    const child = spawn(
      process.execPath,
      [...prefix, output, options.workspace, ...group],
      {
        env: {
          ...process.env,
          FAST_CACHE_DEFERRED_HARDLINKS: sidecar,
        },
        stdio: ["ignore", "ignore", "pipe"],
      },
    );
    const stderr: Buffer[] = [];
    child.stderr?.on("data", (chunk) => stderr.push(chunk));
    const exited = new Promise<number>((resolve, reject) => {
      child.on("error", reject);
      child.on("exit", (code) => resolve(code ?? 1));
    });
    return { child, output, sidecar, exited, stderr };
  });

  try {
    const dirName = toArchiveName(root, options.workspace);
    const rootEntry: TarEntry = {
      name: dirName.endsWith("/") ? dirName : `${dirName}/`,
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
    const encoded = encodeEntry(rootEntry, {
      paxPrefix: path.basename(rootEntry.name) || "entry",
    });
    for (const block of encoded.preamble) {
      yield block;
    }
    yield encoded.header;

    for (const item of childrenProcs) {
      const code = await item.exited;
      if (code !== 0) {
        throw new Error(
          `Save fragment failed (${code}): ${Buffer.concat(item.stderr).toString("utf8").slice(-2000)}`,
        );
      }
      const stream = createReadStream(item.output);
      for await (const chunk of stream) {
        yield chunk as Buffer;
      }
      rmSync(item.output, { force: true });
    }
    // Hardlinks are emitted only now, so every link target has already
    // appeared in the archive. GNU tar refuses forward references.
    const linkedPaths: string[] = [];
    const totalStats = emptyStats();
    for (const item of childrenProcs) {
      const sidecar = readFragmentSidecar(item.sidecar);
      addStats(totalStats, sidecar.stats);
      for (const file of sidecar.linkedPaths) linkedPaths.push(file);
    }
    if (linkedPaths.length)
      yield* linkedFileStream(options, linkedPaths, totalStats);
    totalStats.entries++;
    totalStats.directories += 1;
    if (options.emitEnd !== false) {
      yield TAR_END;
    }
    metrics.setMeta("parallelFragments", groups.length);
    metrics.setMeta("deferredHardlinks", totalStats.hardlinks);
    options.onStats?.(totalStats);
  } finally {
    for (const item of childrenProcs) {
      if (item.child.exitCode === null) {
        item.child.kill("SIGKILL");
      }
    }
    rmSync(tmp, { recursive: true, force: true });
  }
}
