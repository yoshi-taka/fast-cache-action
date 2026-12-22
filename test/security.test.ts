import { afterEach, expect, test } from "bun:test";
import {
  chmod,
  link,
  lstat,
  mkdir,
  readFile,
  readlink,
  stat,
  symlink,
  utimes,
  writeFile,
} from "node:fs/promises";
import * as path from "node:path";

import { rawTar, tempDir, cleanup } from "./helpers";
import { TarExtractor, unsafeWindowsPathReason } from "../src/archive/reader";

const dirs: string[] = [];
afterEach(async () => {
  for (const dir of dirs.splice(0)) {
    await cleanup(dir);
  }
});

async function extractRaw(
  destination: string,
  archive: Buffer,
  allowedRoots?: string[],
) {
  const extractor = new TarExtractor({ destination, allowedRoots });
  await extractor.write(archive);
  await extractor.finish();
}

test("rejects relative path traversal", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  await mkdir(out);
  const archive = rawTar([{ name: "../escaped.txt", data: "pwned" }]);
  await expect(extractRaw(out, archive)).rejects.toThrow(
    /escapes allowed roots/,
  );
  await expect(
    Bun.file(path.join(workspace, "escaped.txt")).exists(),
  ).resolves.toBe(false);
});

test("framed small files still validate parents, blocked links and traversal after worker startup", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  await mkdir(out);
  await symlink(workspace, path.join(out, "outside"));
  for (const name of ["safe/../../escape", "blocked/file", "outside/escape"]) {
    const extractor = new TarExtractor({
      destination: out,
      fastTar: true,
      blockedSymlinks: ["blocked"],
    });
    const tar = rawTar([
      { name: "first", data: "ok" },
      { name, data: "bad" },
    ]);
    await expect(extractor.write(tar)).rejects.toThrow(
      /symlink|escapes allowed roots/,
    );
  }
  expect(await Bun.file(path.join(workspace, "escape")).exists()).toBe(false);
});

test("rejects absolute paths outside allowed roots", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  await mkdir(out);
  const archive = rawTar([
    { name: "/tmp/fast-cache-escape.txt", data: "pwned" },
  ]);
  await expect(extractRaw(out, archive)).rejects.toThrow(
    /escapes allowed roots/,
  );
});

test("allows parent traversal that lands in an explicitly allowed root", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const destination = path.join(workspace, "ws");
  const allowed = path.join(workspace, "outside");
  await mkdir(destination, { recursive: true });
  await mkdir(allowed, { recursive: true });
  // Archive names from actions/cache for ~/.cargo use ../../home/... names.
  const archive = rawTar([{ name: "../outside/kept.txt", data: "ok" }]);
  await extractRaw(destination, archive, [allowed]);
  expect(await Bun.file(path.join(allowed, "kept.txt")).text()).toBe("ok");
});

test("rejects writes through a symlink created by the archive", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  const outside = path.join(workspace, "outside");
  await mkdir(out);
  await mkdir(outside);
  const archive = rawTar([
    { name: "evil", type: "symlink", linkname: outside },
    { name: "evil/pwned.txt", data: "pwned" },
  ]);
  await expect(extractRaw(out, archive)).rejects.toThrow(/symlink/);
  await expect(
    Bun.file(path.join(outside, "pwned.txt")).exists(),
  ).resolves.toBe(false);
});

test("rejects writes deep below an archive-created symlink", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  const outside = path.join(workspace, "outside");
  await mkdir(out);
  await mkdir(outside);
  const archive = rawTar([
    { name: "evil", type: "symlink", linkname: outside },
    { name: "evil/a/b/pwned.txt", data: "pwned" },
  ]);
  await expect(extractRaw(out, archive)).rejects.toThrow(/symlink/);
  await expect(
    Bun.file(path.join(outside, "a", "b", "pwned.txt")).exists(),
  ).resolves.toBe(false);
});

test("an archive symlink does not block a sibling with the same prefix", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  await mkdir(out);
  await mkdir(path.join(out, "real"));
  const archive = rawTar([
    { name: "link", type: "symlink", linkname: "real" },
    { name: "link2/kept.txt", data: "ok" },
  ]);
  await extractRaw(out, archive);
  expect(await Bun.file(path.join(out, "link2", "kept.txt")).text()).toBe("ok");
});

test("rejects writes through a pre-existing symlink escaping the workspace", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  const outside = path.join(workspace, "outside");
  await mkdir(out);
  await mkdir(outside);
  await symlink(outside, path.join(out, "link"));
  const archive = rawTar([{ name: "link/pwned.txt", data: "pwned" }]);
  await expect(extractRaw(out, archive)).rejects.toThrow(/symlink/);
  await expect(
    Bun.file(path.join(outside, "pwned.txt")).exists(),
  ).resolves.toBe(false);
});

test("allows a pre-existing symlink that stays inside the workspace", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  await mkdir(out);
  await mkdir(path.join(out, "real"));
  await symlink("real", path.join(out, "link"));
  const archive = rawTar([{ name: "link/kept.txt", data: "ok" }]);
  await extractRaw(out, archive);
  expect(await Bun.file(path.join(out, "real", "kept.txt")).text()).toBe("ok");
});

test("rejects hardlinks whose source goes through an archive-created symlink", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  const outside = path.join(workspace, "outside");
  await mkdir(out);
  await mkdir(outside);
  await writeFile(path.join(outside, "secret.txt"), "secret");
  // Hardlinks are created at the end, so both orders must be rejected.
  for (const archive of [
    rawTar([
      { name: "s", type: "symlink", linkname: outside },
      { name: "stolen", type: "hardlink", linkname: "s/secret.txt" },
    ]),
    rawTar([
      { name: "stolen", type: "hardlink", linkname: "s/secret.txt" },
      { name: "s", type: "symlink", linkname: outside },
    ]),
  ]) {
    await expect(extractRaw(out, archive)).rejects.toThrow(
      /symlink|escapes allowed roots/,
    );
    await expect(Bun.file(path.join(out, "stolen")).exists()).resolves.toBe(
      false,
    );
  }
});

test("rejects hardlinks whose source goes through a pre-existing symlink", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  const outside = path.join(workspace, "outside");
  await mkdir(out);
  await mkdir(outside);
  await writeFile(path.join(outside, "secret.txt"), "secret");
  await symlink(outside, path.join(out, "pre"));
  const archive = rawTar([
    { name: "stolen", type: "hardlink", linkname: "pre/secret.txt" },
  ]);
  await expect(extractRaw(out, archive)).rejects.toThrow(
    /escapes allowed roots/,
  );
  await expect(Bun.file(path.join(out, "stolen")).exists()).resolves.toBe(
    false,
  );
});

test("keeps ordinary hardlinks working", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  await mkdir(out);
  const archive = rawTar([
    { name: "orig.txt", data: "shared" },
    { name: "copy.txt", type: "hardlink", linkname: "orig.txt" },
  ]);
  await extractRaw(out, archive);
  expect(await Bun.file(path.join(out, "copy.txt")).text()).toBe("shared");
  const a = await import("node:fs/promises").then((fs) =>
    fs.stat(path.join(out, "orig.txt")),
  );
  const b = await import("node:fs/promises").then((fs) =>
    fs.stat(path.join(out, "copy.txt")),
  );
  expect(b.ino).toBe(a.ino);
});

test("rejects an archive symlink that replaces a cached inside symlink", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  const real = path.join(out, "real");
  const outside = path.join(workspace, "outside");
  await mkdir(out);
  await mkdir(real);
  await mkdir(outside);
  await symlink("real", path.join(out, "link"));
  const archive = rawTar([
    { name: "link/before.txt", data: "ok" },
    { name: "link", type: "symlink", linkname: outside },
    { name: "link/pwned.txt", data: "pwned" },
  ]);
  await expect(extractRaw(out, archive)).rejects.toThrow(/symlink/);
  expect(await Bun.file(path.join(outside, "pwned.txt")).exists()).toBe(false);
  expect(await Bun.file(path.join(real, "before.txt")).text()).toBe("ok");
});

test("rejects descendants below a cached symlink replaced by a later archive symlink", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  const outside = path.join(workspace, "outside");
  await mkdir(out);
  await mkdir(path.join(out, "real"));
  await mkdir(outside);
  await symlink("real", path.join(out, "link"));
  const archive = rawTar([
    { name: "link/sub/a.txt", data: "ok" },
    { name: "link", type: "symlink", linkname: outside },
    { name: "link/sub/pwned.txt", data: "pwned" },
  ]);
  await expect(extractRaw(out, archive)).rejects.toThrow(/symlink/);
  expect(await Bun.file(path.join(outside, "sub", "pwned.txt")).exists()).toBe(
    false,
  );
});

test("directory metadata never follows a symlink that replaced the directory", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  const outside = path.join(workspace, "outside");
  await mkdir(out);
  await mkdir(outside);
  await chmod(outside, 0o700);
  const stamp = new Date(1_600_000_000_000);
  await utimes(outside, stamp, stamp);
  const before = await stat(outside);
  await symlink("real", path.join(out, "tree"));
  await mkdir(path.join(out, "real"));
  const archive = rawTar([
    { name: "tree", type: "dir", mode: 0o777, mtime: 1000 },
    { name: "tree", type: "symlink", linkname: outside },
  ]);
  await extractRaw(out, archive);
  const after = await stat(outside);
  expect(after.mode & 0o7777).toBe(before.mode & 0o7777);
  expect(Math.floor(after.mtimeMs / 1000)).toBe(
    Math.floor(before.mtimeMs / 1000),
  );
  expect(await readlink(path.join(out, "tree"))).toBe(outside);
});

test("overwriting a pre-existing hardlink replaces the name instead of mutating the outside inode", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  const outside = path.join(workspace, "outside");
  await mkdir(out);
  await mkdir(outside);
  const secret = path.join(outside, "secret.txt");
  await writeFile(secret, "outside-original");
  await link(secret, path.join(out, "small.txt"));
  await link(secret, path.join(out, "large.txt"));
  const large = Buffer.alloc(300 * 1024, "A");
  const archive = rawTar([
    { name: "small.txt", data: "small-replaced" },
    { name: "large.txt", data: large },
  ]);
  await extractRaw(out, archive);
  expect(await readFile(secret, "utf8")).toBe("outside-original");
  expect((await stat(secret)).nlink).toBe(1);
  expect(await readFile(path.join(out, "small.txt"), "utf8")).toBe(
    "small-replaced",
  );
  expect((await lstat(path.join(out, "large.txt"))).size).toBe(large.length);
  expect((await stat(path.join(out, "large.txt"))).ino).not.toBe(
    (await stat(secret)).ino,
  );
});

test("rejects hardlink sources that are symlinks even when they resolve inside", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  await mkdir(out);
  await mkdir(path.join(out, "real"));
  await writeFile(path.join(out, "real", "file.txt"), "ok");
  const archive = rawTar([
    { name: "sub/s", type: "symlink", linkname: "../real/file.txt" },
    { name: "a", type: "dir" },
    { name: "a", type: "hardlink", linkname: "sub/s" },
  ]);
  await expect(extractRaw(out, archive)).rejects.toThrow(
    /symlink|Hardlink source is not a regular file/,
  );
  expect((await lstat(path.join(out, "a"))).isDirectory()).toBe(true);
});

test("rejects hardlinks that would replace a directory", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  await mkdir(out);
  const archive = rawTar([
    { name: "orig.txt", data: "shared" },
    { name: "dir", type: "dir" },
    { name: "dir", type: "hardlink", linkname: "orig.txt" },
  ]);
  await expect(extractRaw(out, archive)).rejects.toThrow(
    /Cannot replace directory with hardlink/,
  );
  expect((await lstat(path.join(out, "dir"))).isDirectory()).toBe(true);
});

test("rejects hardlink sources that are pre-existing symlinks inside the root", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  await mkdir(out);
  await mkdir(path.join(out, "real"));
  await writeFile(path.join(out, "real", "file.txt"), "ok");
  await symlink(path.join("real", "file.txt"), path.join(out, "alias"));
  const archive = rawTar([
    { name: "copy", type: "hardlink", linkname: "alias" },
  ]);
  await expect(extractRaw(out, archive)).rejects.toThrow(
    /Hardlink source is not a regular file/,
  );
});

test("rejects Windows path forms that Win32 canonicalizes outside the lexical root", () => {
  for (const name of [
    ".. \\escaped.txt",
    "dir\\file.txt:ads",
    "NUL",
    "sub/CON.txt",
    "x.\\file",
    "\\\\.\\pipe\\x",
  ]) {
    expect(unsafeWindowsPathReason(name)).toBeDefined();
  }
  for (const name of [
    "C:\\workspace\\file.txt",
    "tree/sub/file.txt",
    "normal.txt",
  ]) {
    expect(unsafeWindowsPathReason(name)).toBeUndefined();
  }
});

test("rejects an archive symlink at an allowed-root boundary or ancestor", async () => {
  for (const name of ["cache", "parent"]) {
    const workspace = await tempDir();
    dirs.push(workspace);
    const out = path.join(workspace, "out");
    const outside = path.join(workspace, "outside");
    const allowed =
      name === "cache"
        ? path.join(out, "cache")
        : path.join(out, "parent", "cache");
    await mkdir(out);
    await mkdir(outside);
    const archive = rawTar([{ name, type: "symlink", linkname: outside }]);
    await expect(extractRaw(out, archive, [allowed])).rejects.toThrow(
      /trusted path boundary/,
    );
    expect(
      await lstat(path.join(out, name)).catch(() => undefined),
    ).toBeUndefined();
  }
});

test("checks header checksums", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  await mkdir(out);
  const archive = rawTar([{ name: "a.txt", data: "hello" }]);
  archive[0] ^= 0xff;
  await expect(extractRaw(out, archive)).rejects.toThrow(/checksum/);
});

test("rejects sparse entries instead of silently corrupting them", async () => {
  const workspace = await tempDir();
  dirs.push(workspace);
  const out = path.join(workspace, "out");
  await mkdir(out);
  const archive = rawTar([{ name: "sparse.bin", data: "x" }]);
  // Flip the type flag to GNU sparse.
  archive[156] = "S".charCodeAt(0);
  let sum = 0;
  for (let i = 0; i < 512; i++) sum += i >= 148 && i < 156 ? 0x20 : archive[i];
  archive.write(sum.toString(8).padStart(6, "0") + "\0 ", 148, 8, "ascii");
  await expect(extractRaw(out, archive)).rejects.toThrow(/Sparse/);
});
