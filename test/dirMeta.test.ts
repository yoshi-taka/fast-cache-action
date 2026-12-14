import { afterEach, expect, test } from "bun:test";
import { chmod, mkdir, stat, utimes } from "node:fs/promises";
import * as path from "node:path";

import { TarExtractor } from "../src/archive/reader";
import { encodeHeader, TAR_END, type TarEntry } from "../src/archive/tar";
import { cleanup, tempDir } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) await cleanup(dir);
});

function header(name: string, type: TarEntry["type"], mode: number, mtime: number, size = 0): Buffer {
    return encodeHeader({
        name, type, mode, mtime, size,
        uid: 0, gid: 0, linkname: "", uname: "", gname: "", devmajor: 0, devminor: 0
    });
}

function tar(...entries: Buffer[]): Buffer {
    return Buffer.concat([...entries, TAR_END]);
}

async function extract(destination: string, archive: Buffer): Promise<void> {
    const extractor = new TarExtractor({ destination, umask: 0 });
    await extractor.write(archive);
    await extractor.finish();
}

function seconds(ms: number): number {
    return Math.floor(ms / 1000);
}

test("a Uint8Array view from a decoder preserves UTF-8 tar paths and offsets", async () => {
    const destination = await tempDir();
    dirs.push(destination);
    const archive = tar(header("go-cache/日本語", "dir", 0o755, 1234));
    const bytes = new Uint8Array(archive.length + 32);
    bytes.set(archive, 17);
    const extractor = new TarExtractor({ destination, fastTar: true });
    await extractor.write(bytes.subarray(17, 17 + archive.length));
    await extractor.finish();
    expect(seconds((await stat(path.join(destination, "go-cache", "日本語"))).mtimeMs)).toBe(1234);
});

test("last directory header wins, including for an existing directory", async () => {
    const destination = await tempDir();
    dirs.push(destination);
    const target = path.join(destination, "tree");
    await mkdir(target);
    await chmod(target, 0o700);
    const old = new Date(1000 * 1000);
    await utimes(target, old, old);
    await extract(
        destination,
        tar(header("tree", "dir", 0o700, 1000), header("tree", "dir", 0o751, 3000))
    );
    const info = await stat(target);
    if (process.platform !== "win32") expect(info.mode & 0o777).toBe(0o751);
    expect(seconds(info.mtimeMs)).toBe(3000);
});

test("children are finalized before a restrictive parent", async () => {
    if (process.platform === "win32") return; // POSIX permission semantics
    const destination = await tempDir();
    dirs.push(destination);
    const parent = path.join(destination, "tree");
    const child = path.join(parent, "sub");
    let parentMode = 0;
    try {
        // A 0o400 parent applied first would make the child's chmod/utimes fail.
        await extract(
            destination,
            tar(header("tree", "dir", 0o400, 1000), header("tree/sub", "dir", 0o700, 2000))
        );
        parentMode = (await stat(parent)).mode & 0o777;
    } finally {
        await chmod(parent, 0o700).catch(() => {});
    }
    expect(parentMode).toBe(0o400);
    expect((await stat(child)).mode & 0o777).toBe(0o700);
});

test("fractional PAX mtime survives for directories", async () => {
    const destination = await tempDir();
    dirs.push(destination);
    const payload = Buffer.from("23 mtime=1700000000.25\n");
    const padding = Buffer.alloc((512 - (payload.length % 512)) % 512);
    const pax = Buffer.concat([
        header("PaxHeader", "pax", 0o644, 1700000000, payload.length),
        payload,
        padding
    ]);
    await extract(destination, tar(pax, header("tree", "dir", 0o755, 1700000000)));
    const info = await stat(path.join(destination, "tree"));
    expect(Math.abs(info.mtimeMs - 1700000000250)).toBeLessThan(10);
});
