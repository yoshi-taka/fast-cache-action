import { afterEach, expect, test } from "bun:test";
import { mkdir, writeFile } from "node:fs/promises";
import * as path from "node:path";

import {
  archiveToBuffer,
  cleanup,
  extractBuffer,
  makeSampleTree,
  tempDir,
  treeManifest,
} from "./helpers";
import { resolvePaths } from "../src/archive/paths";
import { CompressionMethod } from "../src/constants";

const dirs: string[] = [];
afterEach(async () => {
  for (const dir of dirs.splice(0)) {
    await cleanup(dir);
  }
});

const hasTarZstd = Boolean(Bun.which("tar") && Bun.which("zstd"));

function tarIsGnu(): boolean {
  const result = Bun.spawnSync(["tar", "--version"]);
  return result.stdout.toString().toLowerCase().includes("gnu tar");
}

function extractTar(archive: string, destination: string): void {
  const args = tarIsGnu()
    ? ["--zstd", "-xf", archive, "-C", destination]
    : ["-xf", archive, "-C", destination];
  const result = Bun.spawnSync(["tar", ...args]);
  if (result.exitCode !== 0) {
    throw new Error(result.stderr.toString());
  }
}

test.skipIf(!hasTarZstd)(
  "extracts an archive created by system tar + zstd",
  async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    await makeSampleTree(workspace);
    const resolved = await resolvePaths(["tree"], workspace);
    const manifest = path.join(workspace, "manifest.txt");
    await writeFile(manifest, resolved.names.join("\n"));
    const archive = path.join(workspace, "upstream.tzst");
    // This is the exact pipeline actions/cache uses on Linux.
    const tar = Bun.spawnSync(
      [
        "tar",
        "--posix",
        "-cf",
        "-",
        "-C",
        workspace,
        "-P",
        "--files-from",
        manifest,
      ],
      // macOS tar would otherwise add ._ AppleDouble entries for xattrs.
      { env: { ...process.env, COPYFILE_DISABLE: "1" } },
    );
    if (tar.exitCode !== 0) {
      throw new Error(tar.stderr.toString());
    }
    const zstd = Bun.spawn(["zstd", "-q", "-o", archive], {
      stdin: "pipe",
      stdout: "pipe",
      stderr: "pipe",
    });
    zstd.stdin.write(tar.stdout);
    zstd.stdin.end();
    const zstdExit = await zstd.exited;
    if (zstdExit !== 0) {
      throw new Error(await new Response(zstd.stderr).text());
    }

    const out = path.join(workspace, "out");
    await mkdir(out);
    await extractBuffer(
      out,
      new Uint8Array(await Bun.file(archive).arrayBuffer()),
      CompressionMethod.ZstdWithoutLong,
    );
    expect(await treeManifest(path.join(out, "tree"))).toEqual(
      await treeManifest(path.join(workspace, "tree")),
    );
  },
  60_000,
);

test.skipIf(!hasTarZstd)(
  "system tar can extract an archive created by us",
  async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    await makeSampleTree(workspace);
    const archive = await archiveToBuffer(workspace, [
      path.join(workspace, "tree"),
    ]);
    const archivePath = path.join(workspace, "ours.tzst");
    await writeFile(archivePath, archive);
    const out = path.join(workspace, "out");
    await mkdir(out);
    extractTar(archivePath, out);
    expect(await treeManifest(path.join(out, "tree"))).toEqual(
      await treeManifest(path.join(workspace, "tree")),
    );
  },
  60_000,
);
