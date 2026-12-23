import { afterEach, expect, test } from "bun:test";
import { link, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { CompressionMethod } from "../src/constants";
import {
  createIterativeTarStream,
  createParallelTarStream,
  planParallelFragments,
} from "../src/archive/writer";
import { isZeroBlock, parseHeader, parseNumeric } from "../src/archive/tar";
import { TarExtractor } from "../src/archive/reader";
import { WritePool } from "../src/archive/writePool";
import {
  archiveToBuffer,
  captureEnv,
  cleanup,
  extractBuffer,
  makeSampleTree,
  rawTar,
  tempDir,
  treeManifest,
} from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
  for (const dir of dirs.splice(0)) {
    await cleanup(dir);
  }
});

async function saveAndRestore(method: CompressionMethod) {
  const workspace = await tempDir();
  dirs.push(workspace);
  await makeSampleTree(workspace);
  const archive = await archiveToBuffer(
    workspace,
    [path.join(workspace, "tree")],
    method,
  );
  const out = path.join(workspace, "out");
  await mkdir(out);
  await extractBuffer(out, archive, method);
  return { workspace, out };
}

for (const method of [
  CompressionMethod.ZstdWithoutLong,
  CompressionMethod.Gzip,
]) {
  test(`round-trips files, links, modes and mtimes (${method})`, async () => {
    const { workspace, out } = await saveAndRestore(method);
    const expected = await treeManifest(path.join(workspace, "tree"));
    const actual = await treeManifest(path.join(out, "tree"));
    expect(actual).toEqual(expected);

    const executable = await stat(path.join(out, "tree", "executable"));
    expect(executable.mode & 0o111).not.toBe(0);
    const run = await stat(path.join(out, "tree", "sub", "run.sh"));
    expect(run.mode & 0o777).toBe(0o750);

    const a = await stat(path.join(out, "tree", "hard-target"));
    const b = await stat(path.join(out, "tree", "hard-link"));
    expect(a.ino).toBe(b.ino);
    expect(await readFile(path.join(out, "tree", "hard-link"), "utf8")).toBe(
      "hardlinked\n",
    );
  });
}

test("round-trips an empty directory", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  await mkdir(path.join(workspace, "tree", "empty"), { recursive: true });
  const archive = await archiveToBuffer(workspace, [
    path.join(workspace, "tree"),
  ]);
  const out = path.join(workspace, "out");
  await mkdir(out);
  await extractBuffer(out, archive);
  const info = await stat(path.join(out, "tree", "empty"));
  expect(info.isDirectory()).toBe(true);
});

test("extracts a zero-byte file", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  await mkdir(path.join(workspace, "tree"));
  await Bun.write(path.join(workspace, "tree", "zero"), "");
  const archive = await archiveToBuffer(workspace, [
    path.join(workspace, "tree"),
  ]);
  const out = path.join(workspace, "out");
  await mkdir(out);
  await extractBuffer(out, archive);
  const info = await stat(path.join(out, "tree", "zero"));
  expect(info.size).toBe(0);
});

test("tar numbers retain wide octal sizes and GNU encodings", () => {
  expect(parseNumeric(Buffer.from("77777777777\0"), 0, 12)).toBe(2 ** 33 - 1);
  expect(parseNumeric(Buffer.from(" -17\0 "), 0, 6)).toBe(-15);
  expect(parseNumeric(Buffer.from([0x80, 1, 2]), 0, 3)).toBe(258);
});

test("iterative save and framed writes preserve PAX names and payloads across slab boundaries", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const tree = path.join(workspace, "tree");
  await mkdir(tree);
  const out = path.join(workspace, "out");
  await mkdir(out);
  const sizes = [0, 511, 512, 513, 262143, 262144, 262145, 7];
  for (const [i, size] of sizes.entries()) {
    const name = `${i}-${i % 2 ? "文".repeat(40) : "short"}`;
    await Bun.write(path.join(tree, name), Buffer.alloc(size, i + 1));
  }
  const extractor = new TarExtractor({ destination: out, fastTar: true });
  for await (const chunk of createIterativeTarStream({
    workspace,
    roots: [tree],
  })) {
    await extractor.write(chunk);
  }
  expect((await extractor.finish()).files).toBe(sizes.length);
  expect(await treeManifest(path.join(out, "tree"))).toEqual(
    await treeManifest(tree),
  );
});

test("a truncated payload closes its file handle", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  await mkdir(out);
  // A header that promises more than the 300 KiB present: above the sync
  // limit, so the async FileHandle path is the one under test.
  const archive = rawTar([
    { name: "truncated.bin", data: "x".repeat(300 * 1024) },
  ]);
  archive.write(
    (600 * 1024).toString(8).padStart(11, "0") + "\0",
    124,
    12,
    "ascii",
  );
  let sum = 0;
  for (let i = 0; i < 512; i++) sum += i >= 148 && i < 156 ? 0x20 : archive[i];
  archive.write(sum.toString(8).padStart(6, "0") + "\0 ", 148, 8, "ascii");
  const extractor = new TarExtractor({ destination: out });
  await extractor.write(archive);
  await expect(extractor.finish()).rejects.toThrow(/Truncated/);
  expect(extractor.openFileHandles).toBe(0);
  Bun.gc?.(true);
});

test("split tar preserves file contents and unrelated hardlinks across worker startup and queue pressure", async () => {
  const destination = await tempDir();
  dirs.push(destination);
  const restore = captureEnv([
    "FAST_CACHE_WRITE_WORKERS",
    "FAST_CACHE_SYNC_EXTRACT_LIMIT",
  ]);
  try {
    process.env.FAST_CACHE_WRITE_WORKERS = "1";
    process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT = "4096";
    const original = path.join(destination, "original");
    await Bun.write(original, "keep");
    await link(original, path.join(destination, "f0"));
    await link(original, path.join(destination, "f350"));
    const files = Array.from({ length: 400 }, (_, i) => ({
      name: `f${i}`,
      data: i % 3 === 1 ? "" : `body-${i}`,
    }));
    const tar = rawTar(files);
    const extractor = new TarExtractor({ destination });
    for (let offset = 0; offset < tar.length; offset += 8191) {
      await extractor.write(tar.subarray(offset, offset + 8191));
    }
    expect((await extractor.finish()).files).toBe(files.length);
    expect(await readFile(original, "utf8")).toBe("keep");
    for (const file of files) {
      expect(await readFile(path.join(destination, file.name), "utf8")).toBe(
        file.data,
      );
    }
  } finally {
    restore();
  }
});

test("a failed write in a worker batch fails extraction and drains other writes", async () => {
  const destination = await tempDir();
  dirs.push(destination);
  await mkdir(path.join(destination, "f12"));
  const restore = captureEnv([
    "FAST_CACHE_WRITE_WORKERS",
    "FAST_CACHE_SYNC_EXTRACT_LIMIT",
  ]);
  try {
    process.env.FAST_CACHE_WRITE_WORKERS = "1";
    process.env.FAST_CACHE_SYNC_EXTRACT_LIMIT = "4096";
    const extractor = new TarExtractor({ destination, fastTar: true });
    const tar = rawTar(
      Array.from({ length: 32 }, (_, i) => ({ name: `f${i}`, data: "ok" })),
    );
    await extractor.write(tar);
    await expect(extractor.finish()).rejects.toThrow(/f12/);
    expect(await readFile(path.join(destination, "f31"), "utf8")).toBe("ok");
  } finally {
    restore();
  }
});

test("losing the last worker settles in-flight, queued and blocked writes", async () => {
  const destination = await tempDir();
  dirs.push(destination);
  const pool = new WritePool(1, { maxPending: 2 });
  const failed: number[] = [];
  try {
    const submitted = [0, 1, 2].map((i) =>
      pool.enqueue(
        {
          path: path.join(destination, `f${i}`),
          chunks: [],
          size: 0,
          mode: 0o644,
          mtime: 1,
        },
        (error) => {
          if (error) failed.push(i);
        },
      ),
    );
    // Inject failure before the event loop can deliver the first reply.
    pool["workers"][0].worker.emit("error", new Error("worker startup failed"));
    await Promise.all(submitted);
    expect(failed.sort()).toEqual([0, 1, 2]);
  } finally {
    await pool.close();
  }
});

test("streams a file larger than the read-ahead threshold", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  await mkdir(path.join(workspace, "tree"));
  const data = Buffer.alloc(2 * 1024 * 1024 + 123);
  for (let i = 0; i < data.length; i++) {
    data[i] = (i * 31) % 251;
  }
  await Bun.write(path.join(workspace, "tree", "large.bin"), data);
  const archive = await archiveToBuffer(workspace, [
    path.join(workspace, "tree"),
  ]);
  const out = path.join(workspace, "out");
  await mkdir(out);
  await extractBuffer(out, archive);
  const actual = await readFile(path.join(out, "tree", "large.bin"));
  expect(actual.equals(data)).toBe(true);
});

test("parallel fragments emit hardlinks after their targets", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const tree = path.join(workspace, "tree");
  await mkdir(tree);
  const count = 66;
  for (let i = 0; i < count; i++) {
    const dir = path.join(tree, `pkg-${String(i).padStart(2, "0")}`);
    await mkdir(dir);
    await Bun.write(path.join(dir, "file.txt"), `payload ${i}\n`);
  }
  // Link every file to a path roughly half the tree away, so the two names
  // land in different fragments.
  for (let i = 0; i < count; i++) {
    const dir = path.join(tree, `pkg-${String(i).padStart(2, "0")}`);
    const target = path.join(
      tree,
      `pkg-${String((i + Math.floor(count / 2)) % count).padStart(2, "0")}`,
      "file.txt",
    );
    await link(target, path.join(dir, "link.txt"));
  }

  const saved = {
    ready: process.env["FAST_CACHE_FRAGMENT_READY"],
    script: process.env["FAST_CACHE_FRAGMENT_SCRIPT"],
    workers: process.env["FAST_CACHE_PARALLEL_WORKERS"],
  };
  process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
  process.env["FAST_CACHE_FRAGMENT_SCRIPT"] = fileURLToPath(
    new URL("../src/cli.ts", import.meta.url),
  );
  process.env["FAST_CACHE_PARALLEL_WORKERS"] = "2";
  const chunks: Buffer[] = [];
  try {
    for await (const chunk of createParallelTarStream({
      workspace,
      roots: [tree],
    })) {
      chunks.push(Buffer.from(chunk));
    }
  } finally {
    for (const [key, value] of Object.entries({
      FAST_CACHE_FRAGMENT_READY: saved.ready,
      FAST_CACHE_FRAGMENT_SCRIPT: saved.script,
      FAST_CACHE_PARALLEL_WORKERS: saved.workers,
    })) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }

  const tar = Buffer.concat(chunks);
  const seen = new Set<string>();
  const linkParents = new Set<string>();
  let offset = 0;
  let hardlinks = 0;
  let crossGroup = 0;
  while (offset + 512 <= tar.byteLength) {
    const block = tar.subarray(offset, offset + 512);
    if (isZeroBlock(block)) {
      break;
    }
    const { entry } = parseHeader(block, offset);
    offset += 512;
    if (entry.type === "file") {
      seen.add(entry.name);
    } else if (entry.type === "hardlink") {
      // Every link follows its own target, not merely some earlier file.
      expect(seen.has(entry.linkname)).toBe(true);
      seen.add(entry.name);
      linkParents.add(path.posix.dirname(entry.name));
      if (
        path.posix.dirname(entry.linkname) !== path.posix.dirname(entry.name)
      ) {
        crossGroup++;
      }
      hardlinks++;
    }
    offset += Math.ceil(entry.size / 512) * 512;
  }
  expect(hardlinks).toBe(count);
  // The trailer interleaves parent headers with link groups; links must span
  // groups and include targets from a different directory.
  expect(linkParents.size).toBeGreaterThan(1);
  expect(crossGroup).toBeGreaterThan(0);
});

test("fragment planning balances by estimated bytes, not child count", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const tree = path.join(workspace, "tree");
  await mkdir(tree);
  for (let i = 0; i < 3; i++) {
    await mkdir(path.join(tree, `small-${i}`));
    await Bun.write(
      path.join(tree, `small-${i}`, "file.bin"),
      Buffer.alloc(10_000, i),
    );
  }
  await mkdir(path.join(tree, "large"));
  await Bun.write(
    path.join(tree, "large", "file.bin"),
    Buffer.alloc(400_000, 7),
  );

  const restore = captureEnv([
    "FAST_CACHE_FRAGMENT_READY",
    "FAST_CACHE_PARALLEL_WORKERS",
    "FAST_CACHE_PARALLEL_MIN_CHILDREN",
    "FAST_CACHE_PARALLEL_BALANCE",
    "FAST_CACHE_FIRST_FRAME_FRACTION",
  ]);
  process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
  process.env["FAST_CACHE_PARALLEL_WORKERS"] = "2";
  process.env["FAST_CACHE_PARALLEL_MIN_CHILDREN"] = "2";
  process.env["FAST_CACHE_PARALLEL_BALANCE"] = "1";
  process.env["FAST_CACHE_FIRST_FRAME_FRACTION"] = "0";
  try {
    const plan = await planParallelFragments({ workspace, roots: [tree] });
    expect(plan).not.toBeNull();
    // Sorted children start with the large one. A count split would pair
    // it with a small child; the byte split gives it its own group.
    expect(plan!.groups).toHaveLength(2);
    expect(plan!.groups[0].map((value) => path.basename(value))).toEqual([
      "large",
    ]);
    expect(plan!.estimatedBytes[0]).toBe(400_000);
    expect(plan!.estimatedBytes[1]).toBe(30_000);
  } finally {
    restore();
  }
});

test("the first frame can be sized below the average share", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const tree = path.join(workspace, "tree");
  await mkdir(tree);
  for (let i = 0; i < 4; i++) {
    await mkdir(path.join(tree, `pkg-${i}`));
    await Bun.write(
      path.join(tree, `pkg-${i}`, "file.bin"),
      Buffer.alloc(100_000, i),
    );
  }

  const restore = captureEnv([
    "FAST_CACHE_FRAGMENT_READY",
    "FAST_CACHE_PARALLEL_WORKERS",
    "FAST_CACHE_PARALLEL_MIN_CHILDREN",
    "FAST_CACHE_PARALLEL_BALANCE",
    "FAST_CACHE_FIRST_FRAME_FRACTION",
  ]);
  process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
  process.env["FAST_CACHE_PARALLEL_WORKERS"] = "2";
  process.env["FAST_CACHE_PARALLEL_MIN_CHILDREN"] = "2";
  process.env["FAST_CACHE_PARALLEL_BALANCE"] = "1";
  process.env["FAST_CACHE_FIRST_FRAME_FRACTION"] = "0.5";
  try {
    const plan = await planParallelFragments({ workspace, roots: [tree] });
    expect(plan).not.toBeNull();
    // The average share is 200 KB; half of it stops after one 100 KB child.
    expect(plan!.groups[0]).toHaveLength(1);
    expect(plan!.groups[1]).toHaveLength(3);
  } finally {
    restore();
  }
});

test("streams several large files through the staged read-ahead", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const tree = path.join(workspace, "tree");
  await mkdir(tree);
  const expected: Buffer[] = [];
  for (let i = 0; i < 5; i++) {
    // Above the 256 KiB slab so every file takes the large stream path.
    const data = Buffer.alloc(2 * 1024 * 1024 + i * 1024, i + 1);
    expected.push(data);
    await writeFile(path.join(tree, `large-${i}.bin`), data);
  }
  const chunks: Buffer[] = [];
  for await (const chunk of createIterativeTarStream({
    workspace,
    roots: [tree],
  })) {
    chunks.push(Buffer.from(chunk));
  }
  const destination = path.join(workspace, "out");
  await mkdir(destination);
  const extractor = new TarExtractor({ destination });
  await extractor.write(Buffer.concat(chunks));
  await extractor.finish();
  for (let i = 0; i < expected.length; i++) {
    const restored = await readFile(
      path.join(destination, "tree", `large-${i}.bin`),
    );
    expect(restored.equals(expected[i])).toBe(true);
  }
});
