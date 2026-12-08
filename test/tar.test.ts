import { afterEach, expect, test } from "bun:test";
import { link, mkdir, readFile, stat } from "node:fs/promises";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { CompressionMethod } from "../src/constants";
import { createParallelTarStream } from "../src/archive/writer";
import { isZeroBlock, parseHeader } from "../src/archive/tar";
import {
    archiveToBuffer,
    cleanup,
    extractBuffer,
    makeSampleTree,
    tempDir,
    treeManifest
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
    const archive = await archiveToBuffer(workspace, [path.join(workspace, "tree")], method);
    const out = path.join(workspace, "out");
    await mkdir(out);
    await extractBuffer(out, archive, method);
    return { workspace, out };
}

for (const method of [CompressionMethod.ZstdWithoutLong, CompressionMethod.Gzip]) {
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
        expect(await readFile(path.join(out, "tree", "hard-link"), "utf8")).toBe("hardlinked\n");
    });
}

test("round-trips an empty directory", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    await mkdir(path.join(workspace, "tree", "empty"), { recursive: true });
    const archive = await archiveToBuffer(workspace, [path.join(workspace, "tree")]);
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
    const archive = await archiveToBuffer(workspace, [path.join(workspace, "tree")]);
    const out = path.join(workspace, "out");
    await mkdir(out);
    await extractBuffer(out, archive);
    const info = await stat(path.join(out, "tree", "zero"));
    expect(info.size).toBe(0);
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
    const archive = await archiveToBuffer(workspace, [path.join(workspace, "tree")]);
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
            "file.txt"
        );
        await link(target, path.join(dir, "link.txt"));
    }

    const saved = {
        ready: process.env["FAST_CACHE_FRAGMENT_READY"],
        script: process.env["FAST_CACHE_FRAGMENT_SCRIPT"],
        workers: process.env["FAST_CACHE_PARALLEL_WORKERS"]
    };
    process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
    process.env["FAST_CACHE_FRAGMENT_SCRIPT"] = fileURLToPath(
        new URL("../src/cli.ts", import.meta.url)
    );
    process.env["FAST_CACHE_PARALLEL_WORKERS"] = "2";
    const chunks: Buffer[] = [];
    try {
        for await (const chunk of createParallelTarStream({
            workspace,
            roots: [tree]
        })) {
            chunks.push(Buffer.from(chunk));
        }
    } finally {
        for (const [key, value] of Object.entries({
            FAST_CACHE_FRAGMENT_READY: saved.ready,
            FAST_CACHE_FRAGMENT_SCRIPT: saved.script,
            FAST_CACHE_PARALLEL_WORKERS: saved.workers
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
    let offset = 0;
    let hardlinks = 0;
    let firstHardlinkOffset = -1;
    let lastContentOffset = -1;
    while (offset + 512 <= tar.byteLength) {
        const block = tar.subarray(offset, offset + 512);
        if (isZeroBlock(block)) {
            break;
        }
        const headerOffset = offset;
        const { entry } = parseHeader(block, offset);
        offset += 512;
        if (entry.type === "file") {
            seen.add(entry.name);
            lastContentOffset = headerOffset;
        } else if (entry.type === "hardlink") {
            expect(seen.has(entry.linkname)).toBe(true);
            seen.add(entry.name);
            if (firstHardlinkOffset < 0) {
                firstHardlinkOffset = headerOffset;
            }
            hardlinks++;
        } else {
            lastContentOffset = headerOffset;
        }
        offset += Math.ceil(entry.size / 512) * 512;
    }
    expect(hardlinks).toBe(count);
    // Fragment mode defers every link to a trailer; the canonical file must
    // therefore be behind the first link, never ahead of it.
    expect(firstHardlinkOffset).toBeGreaterThan(lastContentOffset);
});
