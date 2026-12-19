import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { lstat, mkdir, mkdtemp, readdir, readFile, readlink, rm, utimes, writeFile, link, symlink } from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import { createTarStream } from "../src/archive/writer";
import { compressIterable } from "../src/archive/compression";
import { TarExtractor } from "../src/archive/reader";
import { CompressionMethod } from "../src/constants";

export async function tempDir(prefix = "fast-cache-test-"): Promise<string> {
    return mkdtemp(path.join(os.tmpdir(), prefix));
}

export async function cleanup(dir: string): Promise<void> {
    await rm(dir, { recursive: true, force: true });
}

/** Cleanup for very deep trees, where fs.rm is quadratic-ish on some hosts. */
export async function cleanupDeep(dir: string): Promise<void> {
    if (process.platform !== "win32") {
        const result = spawnSync("rm", ["-rf", dir], { stdio: "ignore" });
        if (result.status === 0) {
            return;
        }
    }
    await cleanup(dir);
}

export interface TreeEntry {
    path: string;
    type: "file" | "dir" | "symlink";
    mode: number;
    mtime: number;
    size?: number;
    link?: string;
    hash?: string;
    inodeGroup?: number;
}

/** Deterministic manifest including mode, mtime (seconds), link targets and hardlink groups. */
export async function treeManifest(root: string): Promise<TreeEntry[]> {
    const result: TreeEntry[] = [];
    const inodeGroups = new Map<string, number>();
    let nextGroup = 0;
    async function walk(dir: string): Promise<void> {
        const entries = (await readdir(dir)).sort();
        for (const name of entries) {
            const absolute = path.join(dir, name);
            const relative = path.relative(root, absolute).split(path.sep).join("/");
            const stat = await lstat(absolute);
            if (stat.isSymbolicLink()) {
                result.push({
                    path: relative,
                    type: "symlink",
                    mode: stat.mode & 0o7777,
                    mtime: Math.floor(stat.mtimeMs / 1000),
                    link: await readlink(absolute)
                });
            } else if (stat.isDirectory()) {
                result.push({
                    path: relative,
                    type: "dir",
                    mode: stat.mode & 0o7777,
                    mtime: Math.floor(stat.mtimeMs / 1000)
                });
                await walk(absolute);
            } else {
                const key = `${stat.dev}:${stat.ino}`;
                let group = inodeGroups.get(key);
                if (group === undefined) {
                    group = nextGroup++;
                    inodeGroups.set(key, group);
                }
                const content = await readFile(absolute);
                result.push({
                    path: relative,
                    type: "file",
                    mode: stat.mode & 0o7777,
                    mtime: Math.floor(stat.mtimeMs / 1000),
                    size: content.byteLength,
                    hash: createHash("sha256").update(content).digest("hex"),
                    inodeGroup: stat.nlink > 1 ? group : undefined
                });
            }
        }
    }
    await walk(root);
    return result;
}

export async function makeSampleTree(root: string): Promise<void> {
    await mkdir(path.join(root, "tree", "sub", "deep"), { recursive: true });
    await mkdir(path.join(root, "tree", "empty"), { recursive: true });
    await mkdir(path.join(root, "tree", ".hidden"), { recursive: true });
    const longDir = "d".repeat(60);
    const longSub = "e".repeat(60);
    await mkdir(path.join(root, "tree", longDir, longSub), { recursive: true });
    await writeFile(path.join(root, "tree", "a.txt"), "hello world\n");
    await writeFile(path.join(root, "tree", "sub", "b.txt"), "nested\n");
    await writeFile(path.join(root, "tree", "sub", "run.sh"), "#!/bin/sh\necho hi\n");
    await writeFile(path.join(root, "tree", ".hidden", "dot.txt"), "dot\n");
    await writeFile(path.join(root, "tree", longDir, longSub, "long.txt"), "long path\n");
    await writeFile(path.join(root, "tree", "unicode-日本語-😀.txt"), "utf8\n");
    await writeFile(path.join(root, "tree", "with space.txt"), "space\n");
    await writeFile(path.join(root, "tree", "executable"), "#!/bin/sh\n");
    await writeFile(path.join(root, "tree", "hard-target"), "hardlinked\n");
    await link(path.join(root, "tree", "hard-target"), path.join(root, "tree", "hard-link"));
    await symlink("a.txt", path.join(root, "tree", "link-relative"));
    await symlink("/tmp/absolute-target", path.join(root, "tree", "link-absolute"));
    const mtime = new Date("2024-01-02T03:04:05Z");
    await utimes(path.join(root, "tree", "a.txt"), mtime, mtime);
    await utimes(path.join(root, "tree", "sub"), mtime, mtime);
    const { chmod } = await import("node:fs/promises");
    await chmod(path.join(root, "tree", "executable"), 0o755);
    await chmod(path.join(root, "tree", "sub", "run.sh"), 0o750);
    await chmod(path.join(root, "tree", "sub"), 0o750);
}

export async function archiveToBuffer(
    workspace: string,
    roots: string[],
    method = CompressionMethod.ZstdWithoutLong
): Promise<Buffer> {
    const chunks: Buffer[] = [];
    for await (const chunk of compressIterable(
        createTarStream({ workspace, roots }),
        method
    )) {
        chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
}

export async function extractBuffer(
    destination: string,
    archive: Uint8Array,
    method: CompressionMethod = CompressionMethod.ZstdWithoutLong,
    allowedRoots?: string[]
): Promise<void> {
    const extractor = new TarExtractor({ destination, allowedRoots });
    const { createDecompressor } = await import("../src/archive/compression");
    const decompressor = createDecompressor(
        method === CompressionMethod.Gzip ? "gzip" : "zstd"
    )!;
    const consumer = (async () => {
        for await (const chunk of decompressor) {
            await extractor.write(chunk);
        }
    })();
    decompressor.end(archive);
    await consumer;
    await extractor.finish();
}

/** Build a tar buffer by hand, for security tests. */
export function rawTar(entries: Array<{
    name: string;
    type?: "file" | "dir" | "symlink" | "hardlink";
    data?: string;
    linkname?: string;
    mode?: number;
}>): Buffer {
    const blocks: Buffer[] = [];
    for (const entry of entries) {
        const data = Buffer.from(entry.data ?? "");
        const type = entry.type ?? "file";
        const typeFlag = type === "file" ? "0" : type === "dir" ? "5" : type === "symlink" ? "2" : "1";
        const header = Buffer.alloc(512);
        Buffer.from(entry.name).copy(header, 0, 0, 100);
        header.write((entry.mode ?? 0o644).toString(8).padStart(7, "0") + "\0", 100, 8, "ascii");
        header.write("0000000\0", 108, 8, "ascii");
        header.write("0000000\0", 116, 8, "ascii");
        header.write(
            (type === "file" ? data.length : 0).toString(8).padStart(11, "0") + "\0",
            124,
            12,
            "ascii"
        );
        header.write("00000000000\0", 136, 12, "ascii");
        header[156] = typeFlag.charCodeAt(0);
        if (entry.linkname) Buffer.from(entry.linkname).copy(header, 157, 0, 100);
        header.write("ustar\0", 257, 6, "ascii");
        header.write("00", 263, 2, "ascii");
        header.fill(0x20, 148, 156);
        let sum = 0;
        for (const byte of header) sum += byte;
        header.write(sum.toString(8).padStart(6, "0") + "\0 ", 148, 8, "ascii");
        blocks.push(header);
        if (type === "file" && data.length > 0) {
            blocks.push(data);
            const padding = data.length % 512;
            if (padding) blocks.push(Buffer.alloc(512 - padding));
        }
    }
    blocks.push(Buffer.alloc(1024));
    return Buffer.concat(blocks);
}

export function captureEnv(keys: string[]): () => void {
    const saved = new Map<string, string | undefined>();
    for (const key of keys) {
        saved.set(key, process.env[key]);
    }
    return () => {
        for (const [key, value] of saved) {
            if (value === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = value;
            }
        }
    };
}
