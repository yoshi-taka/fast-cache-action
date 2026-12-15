import { afterEach, expect, test } from "bun:test";
import { mkdir, symlink, writeFile } from "node:fs/promises";
import * as path from "node:path";

import { extractBuffer, rawTar, tempDir, cleanup } from "./helpers";
import { TarExtractor } from "../src/archive/reader";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) {
        await cleanup(dir);
    }
});

async function extractRaw(destination: string, archive: Buffer, allowedRoots?: string[]) {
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
    await expect(extractRaw(out, archive)).rejects.toThrow(/escapes allowed roots/);
    await expect(Bun.file(path.join(workspace, "escaped.txt")).exists()).resolves.toBe(false);
});

test("framed small files still validate parents, blocked links and traversal after worker startup", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const out = path.join(workspace, "out");
    await mkdir(out);
    await symlink(workspace, path.join(out, "outside"));
    for (const name of ["safe/../../escape", "blocked/file", "outside/escape"]) {
        const extractor = new TarExtractor({ destination: out, fastTar: true, blockedSymlinks: ["blocked"] });
        const tar = rawTar([{ name: "first", data: "ok" }, { name, data: "bad" }]);
        await expect(extractor.write(tar)).rejects.toThrow(/symlink|escapes allowed roots/);
    }
    expect(await Bun.file(path.join(workspace, "escape")).exists()).toBe(false);
});

test("rejects absolute paths outside allowed roots", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const out = path.join(workspace, "out");
    await mkdir(out);
    const archive = rawTar([{ name: "/tmp/fast-cache-escape.txt", data: "pwned" }]);
    await expect(extractRaw(out, archive)).rejects.toThrow(/escapes allowed roots/);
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
        { name: "evil/pwned.txt", data: "pwned" }
    ]);
    await expect(extractRaw(out, archive)).rejects.toThrow(/symlink/);
    await expect(Bun.file(path.join(outside, "pwned.txt")).exists()).resolves.toBe(false);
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
    await expect(Bun.file(path.join(outside, "pwned.txt")).exists()).resolves.toBe(false);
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
            { name: "stolen", type: "hardlink", linkname: "s/secret.txt" }
        ]),
        rawTar([
            { name: "stolen", type: "hardlink", linkname: "s/secret.txt" },
            { name: "s", type: "symlink", linkname: outside }
        ])
    ]) {
        await expect(extractRaw(out, archive)).rejects.toThrow(/symlink|escapes allowed roots/);
        await expect(Bun.file(path.join(out, "stolen")).exists()).resolves.toBe(false);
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
    const archive = rawTar([{ name: "stolen", type: "hardlink", linkname: "pre/secret.txt" }]);
    await expect(extractRaw(out, archive)).rejects.toThrow(/escapes allowed roots/);
    await expect(Bun.file(path.join(out, "stolen")).exists()).resolves.toBe(false);
});

test("keeps ordinary hardlinks working", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const out = path.join(workspace, "out");
    await mkdir(out);
    const archive = rawTar([
        { name: "orig.txt", data: "shared" },
        { name: "copy.txt", type: "hardlink", linkname: "orig.txt" }
    ]);
    await extractRaw(out, archive);
    expect(await Bun.file(path.join(out, "copy.txt")).text()).toBe("shared");
    const a = await import("node:fs/promises").then(fs => fs.stat(path.join(out, "orig.txt")));
    const b = await import("node:fs/promises").then(fs => fs.stat(path.join(out, "copy.txt")));
    expect(b.ino).toBe(a.ino);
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

