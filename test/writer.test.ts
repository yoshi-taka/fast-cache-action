import { afterEach, expect, test } from "bun:test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import * as path from "node:path";

import { TarExtractor } from "../src/archive/reader";
import {
  addStats,
  createArchiveStream,
  createTarStream,
  mtimeOf,
  readFragmentSidecar,
  toArchiveName,
} from "../src/archive/writer";
import { cleanup, makeSampleTree, tempDir } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
  for (const dir of dirs.splice(0)) await cleanup(dir);
});

async function scratch(prefix = "fast-cache-writer-"): Promise<string> {
  const dir = await tempDir(prefix);
  dirs.push(dir);
  return dir;
}

async function collect(stream: AsyncGenerator<Uint8Array>): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

async function extract(
  destination: string,
  archive: Uint8Array,
): Promise<void> {
  const extractor = new TarExtractor({
    destination,
    allowedRoots: [destination],
  });
  for (let offset = 0; offset < archive.length; offset += 64 * 1024) {
    await extractor.write(archive.subarray(offset, offset + 64 * 1024));
  }
  await extractor.finish();
}

test("toArchiveName stores paths under the workspace relatively", () => {
  const workspace = path.resolve("workspace");
  expect(toArchiveName(path.join(workspace, "tree", "a.txt"), workspace)).toBe(
    "tree/a.txt",
  );
  expect(toArchiveName(workspace, workspace)).toBe(".");
  expect(toArchiveName(path.resolve("outside.txt"), workspace)).toBe(
    path.resolve("outside.txt").split(path.sep).join("/"),
  );
});

test("mtimeOf truncates to whole seconds", () => {
  expect(mtimeOf({ mtimeMs: 1700 })).toBe(1);
  expect(mtimeOf({ mtimeMs: 1999.9 })).toBe(1);
});

test("addStats sums every counter", () => {
  const total = {
    entries: 1,
    files: 2,
    directories: 3,
    symlinks: 4,
    hardlinks: 5,
    uncompressedBytes: 6,
  };
  addStats(total, {
    entries: 10,
    files: 20,
    directories: 30,
    symlinks: 40,
    hardlinks: 50,
    uncompressedBytes: 60,
  });
  expect(total).toEqual({
    entries: 11,
    files: 22,
    directories: 33,
    symlinks: 44,
    hardlinks: 55,
    uncompressedBytes: 66,
  });
});

test("readFragmentSidecar returns metadata and rejects invalid files", async () => {
  const dir = await scratch();
  const file = path.join(dir, "fragment.json");
  const stats = {
    entries: 1,
    files: 1,
    directories: 0,
    symlinks: 0,
    hardlinks: 0,
    uncompressedBytes: 4,
  };
  await writeFile(
    file,
    JSON.stringify({ linkedPaths: ["a"], stats, wallMs: 3 }),
  );
  const sidecar = readFragmentSidecar(file);
  expect(sidecar.linkedPaths).toEqual(["a"]);
  expect(sidecar.stats).toEqual(stats);
  expect(sidecar.wallMs).toBe(3);

  await writeFile(file, JSON.stringify({ linkedPaths: [] }));
  expect(() => readFragmentSidecar(file)).toThrow(
    /Cannot read fragment metadata/,
  );
});

test("the tar streams round-trip a sample tree", async () => {
  const dir = await scratch();
  await makeSampleTree(dir);
  const workspace = dir;
  const roots = [path.join(dir, "tree")];
  const streams: Array<[string, () => AsyncGenerator<Uint8Array>]> = [
    ["createTarStream", () => createTarStream({ workspace, roots })],
    ["createArchiveStream", () => createArchiveStream({ workspace, roots })],
  ];
  for (const [name, make] of streams) {
    const destination = path.join(dir, `out-${name}`);
    await mkdir(destination);
    await extract(destination, await collect(make()));
    expect(
      await readFile(path.join(destination, "tree", "a.txt"), "utf8"),
      name,
    ).toBe("hello world\n");
    expect(
      await readFile(
        path.join(destination, "tree", "unicode-日本語-😀.txt"),
        "utf8",
      ),
      name,
    ).toBe("utf8\n");
  }
});
