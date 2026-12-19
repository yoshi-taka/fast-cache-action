import { afterEach, expect, test } from "bun:test";
import { lstatSync, readdirSync, readlinkSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { createNativeWalker, decodeWalkBatch, type NativeWalkEntry, type NativeWalker } from "../src/archive/nativeWalk";
import { TarExtractor } from "../src/archive/reader";
import { createIterativeTarStream } from "../src/archive/writer";
import { createDecompressor } from "../src/archive/compression";
import { captureEnv, cleanupDeep, makeSampleTree, tempDir, treeManifest } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) {
        await cleanupDeep(dir);
    }
});

interface ReferenceEntry {
    path: string;
    kind: NativeWalkEntry["kind"];
    mode: number;
    uid: number;
    gid: number;
    nlink: number;
    size: number;
    ino: number;
    dev: number;
    mtime: number;
    linkname: string;
}

function referenceWalk(root: string): ReferenceEntry[] {
    const entries: ReferenceEntry[] = [];
    const visit = (absolute: string): void => {
        let info;
        try {
            info = lstatSync(absolute);
        } catch (error) {
            // The JS writer skips entries that vanished or whose name could
            // not be represented as a UTF-8 string.
            const code = (error as NodeJS.ErrnoException).code;
            if (code === "ENOENT" || code === "ENOTDIR") {
                return;
            }
            throw error;
        }
        const kind: ReferenceEntry["kind"] = info.isDirectory()
            ? "dir"
            : info.isFile()
                ? "file"
                : info.isSymbolicLink()
                    ? "symlink"
                    : "other";
        entries.push({
            path: absolute,
            kind,
            mode: info.mode,
            uid: info.uid,
            gid: info.gid,
            nlink: info.nlink,
            size: info.size,
            ino: info.ino,
            dev: info.dev,
            mtime: Math.floor(info.mtimeMs / 1000),
            linkname: kind === "symlink" ? readlinkSync(absolute) : ""
        });
        if (kind !== "dir") {
            return;
        }
        for (const name of readdirSync(absolute).sort()) {
            visit(absolute === "/" ? `/${name}` : `${absolute}/${name}`);
        }
    };
    visit(root);
    return entries;
}

function walkNative(root: string, native: NativeWalker, readers = 0): NativeWalkEntry[] {
    const buffer = Buffer.allocUnsafe(64 * 1024);
    const entries: NativeWalkEntry[] = [];
    const handle = native.symbols.walkOpen(root, false, readers);
    expect(handle).toBeGreaterThanOrEqual(0);
    try {
        for (;;) {
            const bytes = native.symbols.walkNext(handle, buffer, buffer.length);
            expect(bytes).toBeGreaterThanOrEqual(0);
            if (bytes === 0) {
                break;
            }
            entries.push(...decodeWalkBatch(buffer, bytes));
        }
    } finally {
        native.symbols.walkClose(handle);
    }
    return entries;
}

async function tarBytes(workspace: string, roots: string[]): Promise<Buffer> {
    const chunks: Buffer[] = [];
    for await (const chunk of createIterativeTarStream({ workspace, roots })) {
        chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
}

async function compressedTarBytes(workspace: string, roots: string[]): Promise<Buffer> {
    const chunks: Buffer[] = [];
    for await (const chunk of createIterativeTarStream({ workspace, roots, compress: true })) {
        chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
}

async function decompressZstd(archive: Uint8Array): Promise<Buffer> {
    const chunks: Buffer[] = [];
    const decompressor = createDecompressor("zstd")!;
    const consumer = (async () => {
        for await (const chunk of decompressor) {
            chunks.push(Buffer.from(chunk));
        }
    })();
    decompressor.end(archive);
    await consumer;
    return Buffer.concat(chunks);
}

function comparable(entry: NativeWalkEntry): ReferenceEntry {
    return {
        path: entry.path,
        kind: entry.kind,
        mode: entry.mode,
        uid: entry.uid,
        gid: entry.gid,
        nlink: entry.nlink,
        size: entry.size,
        ino: entry.ino,
        dev: entry.dev,
        mtime: entry.mtime,
        linkname: entry.linkname
    };
}

test("native walker matches the JS walk, including UTF-16 name order", async () => {
    const restore = captureEnv(["FAST_CACHE_NATIVE_WALK", "FAST_CACHE_NATIVE_READERS"]);
    process.env["FAST_CACHE_NATIVE_WALK"] = "1";
    try {
        const workspace = await tempDir();
        dirs.push(workspace);
        await makeSampleTree(workspace);
        const tree = path.join(workspace, "tree");
        // U+E000 sorts before the surrogate pair in UTF-8 but after it in
        // UTF-16, which is what JS Array#sort compares.
        await Bun.write(path.join(tree, "sort-\uE000"), "bmp");
        await Bun.write(path.join(tree, "sort-😀"), "pair");
        const native = createNativeWalker();
        if (!native) {
            return;
        }
        for (const root of [
            tree,
            path.join(tree, "a.txt"),
            path.join(tree, "link-relative"),
            path.join(tree, "empty")
        ]) {
            expect(walkNative(root, native).map(comparable)).toEqual(referenceWalk(root));
        }
        // Reader threads attach payloads; the entry sequence must not change.
        const withReaders = walkNative(tree, native, 4);
        expect(withReaders.map(comparable)).toEqual(referenceWalk(tree));
        expect(
            withReaders.some(entry => entry.kind === "file" && entry.data?.length === entry.size)
        ).toBe(true);
    } finally {
        restore();
    }
});

test("native and JS walks produce byte-identical tar streams", async () => {
    const restore = captureEnv(["FAST_CACHE_NATIVE_WALK", "FAST_CACHE_NATIVE_READERS"]);
    try {
        const workspace = await tempDir();
        dirs.push(workspace);
        await makeSampleTree(workspace);
        const tree = path.join(workspace, "tree");
        // The second root overlaps the first: both walks must deduplicate.
        const roots = [tree, path.join(tree, "sub")];
        // A name that is not valid UTF-8 cannot be addressed from JS. The JS
        // walk lists it and fails to stat it; the native walk skips it.
        try {
            await writeFile(
                Buffer.concat([Buffer.from(path.join(tree, "bad-")), Buffer.from([0xff]), Buffer.from(".txt")]),
                "bad"
            );
        } catch {
            // The filesystem may reject arbitrary bytes; the rest still runs.
        }
        const collect = (): Promise<Buffer> => tarBytes(workspace, roots);
        process.env["FAST_CACHE_NATIVE_WALK"] = "0";
        const fallback = await collect();
        process.env["FAST_CACHE_NATIVE_WALK"] = "1";
        if (!createNativeWalker()) {
            return;
        }
        for (const readers of ["0", "4"]) {
            process.env["FAST_CACHE_NATIVE_READERS"] = readers;
            const native = await collect();
            expect(native.equals(fallback)).toBe(true);
        }
    } finally {
        restore();
    }
});

test("native tar encoder matches the JS encoder for a single root", async () => {
    const restore = captureEnv(["FAST_CACHE_NATIVE_WALK", "FAST_CACHE_NATIVE_ENCODE"]);
    try {
        const workspace = await tempDir();
        dirs.push(workspace);
        await makeSampleTree(workspace);
        const tree = path.join(workspace, "tree");
        process.env["FAST_CACHE_NATIVE_WALK"] = "0";
        const fallback = await tarBytes(workspace, [tree]);
        process.env["FAST_CACHE_NATIVE_WALK"] = "1";
        process.env["FAST_CACHE_NATIVE_ENCODE"] = "1";
        if (!createNativeWalker()) {
            return;
        }
        const encoded = await tarBytes(workspace, [tree]);
        expect(encoded.equals(fallback)).toBe(true);
    } finally {
        restore();
    }
});

test("native PAX names round-trip and stay readable by system tar", async () => {
    const restore = captureEnv(["FAST_CACHE_NATIVE_WALK", "FAST_CACHE_NATIVE_ENCODE"]);
    try {
        const workspace = await tempDir();
        dirs.push(workspace);
        const tree = path.join(workspace, "tree");
        await mkdir(tree);
        // Longer than 100 bytes: the ustar name is truncated, the PAX path
        // carries the real one. The unicode makes the truncation differ from
        // the JS UTF-16 slice, so this checks semantics, not identical bytes.
        // Stay under the 255-byte component limit of ext4.
        const longFile = "長い".repeat(20) + "-😀".repeat(5) + ".txt";
        await writeFile(path.join(tree, longFile), "pax payload\n");
        const longDir = "深い".repeat(30);
        await mkdir(path.join(tree, longDir));
        await writeFile(path.join(tree, longDir, "leaf.txt"), "leaf\n");
        process.env["FAST_CACHE_NATIVE_WALK"] = "1";
        process.env["FAST_CACHE_NATIVE_ENCODE"] = "1";
        if (!createNativeWalker()) {
            return;
        }
        const archive = await tarBytes(workspace, [tree]);
        const out = path.join(workspace, "out");
        await mkdir(out);
        const extractor = new TarExtractor({ destination: out, fastTar: true });
        await extractor.write(archive);
        await extractor.finish();
        expect(await treeManifest(path.join(out, "tree"))).toEqual(await treeManifest(tree));

        if (Bun.which("tar")) {
            const archiveFile = path.join(workspace, "native.tar");
            await writeFile(archiveFile, archive);
            const listed = Bun.spawnSync(["tar", "-tf", archiveFile]);
            expect(listed.exitCode).toBe(0);
            // BSD tar escapes non-ASCII in listings, so extract instead of
            // matching the printed names.
            const tarOut = path.join(workspace, "tar-out");
            await mkdir(tarOut);
            const extracted = Bun.spawnSync(["tar", "-xf", archiveFile, "-C", tarOut]);
            expect(extracted.exitCode).toBe(0);
            expect(await treeManifest(path.join(tarOut, "tree"))).toEqual(await treeManifest(tree));
        }
    } finally {
        restore();
    }
});

test("native walker handles deep trees and long paths", async () => {
    const restore = captureEnv(["FAST_CACHE_NATIVE_WALK"]);
    process.env["FAST_CACHE_NATIVE_WALK"] = "1";
    try {
        const workspace = await tempDir();
        dirs.push(workspace);
        const tree = path.join(workspace, "tree");
        await mkdir(tree);
        // Deep: 200 levels of short names.
        let deep = tree;
        for (let i = 0; i < 200; i++) {
            deep = path.join(deep, `d${i % 10}`);
            await mkdir(deep);
        }
        await writeFile(path.join(deep, "bottom.txt"), "bottom");
        // Long: stay below the platform PATH_MAX (1024 on macOS).
        const target = process.platform === "darwin" ? 900 : 3900;
        let long = tree;
        let index = 0;
        while (long.length + 60 < target) {
            long = path.join(long, `${index++}-`.padEnd(48, "x"));
            await mkdir(long);
        }
        await writeFile(path.join(long, "leaf.txt"), "leaf");
        const native = createNativeWalker();
        if (!native) {
            return;
        }
        expect(walkNative(tree, native).map(comparable)).toEqual(referenceWalk(tree));
    } finally {
        restore();
    }
});

test("native walker survives a low file descriptor limit", async () => {
    const restore = captureEnv(["FAST_CACHE_NATIVE_WALK"]);
    process.env["FAST_CACHE_NATIVE_WALK"] = "1";
    try {
        const workspace = await tempDir();
        dirs.push(workspace);
        const tree = path.join(workspace, "tree");
        await mkdir(tree);
        // Keep the path under macOS PATH_MAX while going deeper than the
        // descriptor limit, so the walker has to release and reopen frames.
        let deep = tree;
        for (let i = 0; i < 300; i++) {
            deep = path.join(deep, `d${i % 10}`);
            await mkdir(deep);
        }
        await writeFile(path.join(deep, "bottom.txt"), "bottom");
        const native = createNativeWalker();
        if (!native) {
            return;
        }
        const expected = referenceWalk(tree).length;
        const script = path.join(workspace, "walk-child.ts");
        const modulePath = fileURLToPath(new URL("../src/archive/nativeWalk.ts", import.meta.url));
        await writeFile(
            script,
            `import { createNativeWalker, decodeWalkBatch } from ${JSON.stringify(modulePath)};
const native = createNativeWalker();
if (!native) throw new Error("native walker unavailable");
const buffer = Buffer.allocUnsafe(64 * 1024);
const handle = native.symbols.walkOpen(process.argv[2], false);
if (handle < 0) throw new Error("walkOpen " + handle);
let entries = 0;
for (;;) {
    const bytes = native.symbols.walkNext(handle, buffer, buffer.length);
    if (bytes === 0) break;
    if (bytes < 0) throw new Error("walkNext " + bytes);
    entries += decodeWalkBatch(buffer, bytes).length;
}
native.symbols.walkClose(handle);
console.log(JSON.stringify({ entries }));
`
        );
        const child = Bun.spawn(
            [
                "bash",
                "-c",
                `ulimit -n 128; exec ${JSON.stringify(process.execPath)} ${JSON.stringify(script)} ${JSON.stringify(tree)}`
            ],
            {
                env: { ...process.env, FAST_CACHE_NATIVE_WALK: "1" },
                stdout: "pipe",
                stderr: "pipe"
            }
        );
        const [stdout, stderr, code] = await Promise.all([
            new Response(child.stdout).text(),
            new Response(child.stderr).text(),
            child.exited
        ]);
        expect(stderr).toBe("");
        expect(code).toBe(0);
        expect((JSON.parse(stdout.trim()) as { entries: number }).entries).toBe(expected);
    } finally {
        restore();
    }
});

test("native compression round-trips to the D1 tar", async () => {
    const restore = captureEnv(["FAST_CACHE_NATIVE_WALK", "FAST_CACHE_NATIVE_ENCODE"]);
    try {
        const workspace = await tempDir();
        dirs.push(workspace);
        await makeSampleTree(workspace);
        const tree = path.join(workspace, "tree");
        process.env["FAST_CACHE_NATIVE_WALK"] = "1";
        process.env["FAST_CACHE_NATIVE_ENCODE"] = "1";
        const native = createNativeWalker();
        if (!native || !native.symbols.walkZstdAvailable()) {
            return;
        }
        // The sample tree has a hardlink and a long path, so the fallback
        // record and walkCompressInput path are exercised too.
        const plain = await tarBytes(workspace, [tree]);
        const compressed = await compressedTarBytes(workspace, [tree]);
        // Standard zstd frame magic; JS must not append the tar end blocks.
        expect(compressed[0]).toBe(0x28);
        expect(compressed[1]).toBe(0xb5);
        expect(compressed[2]).toBe(0x2f);
        expect(compressed[3]).toBe(0xfd);
        const decoded = await decompressZstd(compressed);
        expect(decoded.equals(plain)).toBe(true);

        const out = path.join(workspace, "out");
        await mkdir(out);
        const extractor = new TarExtractor({ destination: out });
        await extractor.write(decoded);
        await extractor.finish();
        expect(await treeManifest(path.join(out, "tree"))).toEqual(await treeManifest(tree));

        // Interoperability: the frame is readable by the zstd CLI and the tar
        // bytes by system tar.
        if (Bun.which("zstd")) {
            const archiveFile = path.join(workspace, "native.tar.zst");
            await writeFile(archiveFile, compressed);
            const zstd = Bun.spawnSync(["zstd", "-d", "-c", archiveFile]);
            expect(zstd.exitCode).toBe(0);
            expect(Buffer.from(zstd.stdout).equals(plain)).toBe(true);
        }
        if (Bun.which("tar")) {
            const tarFile = path.join(workspace, "native.tar");
            await writeFile(tarFile, decoded);
            const tarOut = path.join(workspace, "tar-out");
            await mkdir(tarOut);
            const extracted = Bun.spawnSync(["tar", "-xf", tarFile, "-C", tarOut]);
            expect(extracted.exitCode).toBe(0);
            expect(await treeManifest(path.join(tarOut, "tree"))).toEqual(await treeManifest(tree));
        }
    } finally {
        restore();
    }
});

test("native compression concatenates one frame per disjoint root", async () => {
    const restore = captureEnv([
        "FAST_CACHE_NATIVE_WALK",
        "FAST_CACHE_NATIVE_ENCODE",
        "FAST_CACHE_NATIVE_COMPRESS"
    ]);
    try {
        const workspace = await tempDir();
        dirs.push(workspace);
        await makeSampleTree(workspace);
        const tree = path.join(workspace, "tree");
        process.env["FAST_CACHE_NATIVE_WALK"] = "1";
        process.env["FAST_CACHE_NATIVE_ENCODE"] = "1";
        process.env["FAST_CACHE_NATIVE_COMPRESS"] = "1";
        const native = createNativeWalker();
        if (!native || !native.symbols.walkZstdAvailable()) {
            return;
        }
        // Fragment shape: disjoint roots, one frame per walker handle, and no
        // end-of-archive blocks (the parent writes those once).
        const roots = [path.join(tree, "sub"), path.join(tree, ".hidden"), path.join(tree, "empty")];
        const options = { workspace, roots, disjointRoots: true, emitEnd: false };
        const plain: Buffer[] = [];
        for await (const chunk of createIterativeTarStream(options)) {
            plain.push(Buffer.from(chunk));
        }
        const compressed: Buffer[] = [];
        for await (const chunk of createIterativeTarStream({ ...options, compress: true })) {
            compressed.push(Buffer.from(chunk));
        }
        const archive = Buffer.concat(compressed);
        // Each root starts a new zstd frame; at least two frame magics appear.
        let magics = 0;
        for (let i = 0; i + 4 <= archive.length; i++) {
            if (archive[i] === 0x28 && archive[i + 1] === 0xb5 && archive[i + 2] === 0x2f && archive[i + 3] === 0xfd) {
                magics++;
            }
        }
        expect(magics).toBeGreaterThanOrEqual(2);
        // One decompressor decodes the concatenated frames as one stream.
        expect((await decompressZstd(archive)).equals(Buffer.concat(plain))).toBe(true);
    } finally {
        restore();
    }
});

test("native compression with zstd workers flushes the whole frame", async () => {
    const restore = captureEnv([
        "FAST_CACHE_NATIVE_WALK",
        "FAST_CACHE_NATIVE_ENCODE",
        "FAST_CACHE_ZSTD_WORKERS",
        "FAST_CACHE_ZSTD_JOB_SIZE"
    ]);
    try {
        const workspace = await tempDir();
        dirs.push(workspace);
        await makeSampleTree(workspace);
        const tree = path.join(workspace, "tree");
        process.env["FAST_CACHE_NATIVE_WALK"] = "1";
        process.env["FAST_CACHE_NATIVE_ENCODE"] = "1";
        process.env["FAST_CACHE_ZSTD_WORKERS"] = "4";
        process.env["FAST_CACHE_ZSTD_JOB_SIZE"] = "1048576";
        const native = createNativeWalker();
        if (!native || !native.symbols.walkZstdAvailable()) {
            return;
        }
        // Multi-threaded zstd can buffer input without returning output; the
        // walker must keep flushing instead of reporting an empty batch as EOF.
        const plain = await tarBytes(workspace, [tree]);
        const compressed = await compressedTarBytes(workspace, [tree]);
        expect((await decompressZstd(compressed)).equals(plain)).toBe(true);
    } finally {
        restore();
    }
});

test("native compression releases the walker when the consumer stops early", async () => {
    const restore = captureEnv(["FAST_CACHE_NATIVE_WALK", "FAST_CACHE_NATIVE_ENCODE"]);
    try {
        const workspace = await tempDir();
        dirs.push(workspace);
        await makeSampleTree(workspace);
        const tree = path.join(workspace, "tree");
        process.env["FAST_CACHE_NATIVE_WALK"] = "1";
        process.env["FAST_CACHE_NATIVE_ENCODE"] = "1";
        const native = createNativeWalker();
        if (!native || !native.symbols.walkZstdAvailable()) {
            return;
        }
        // Breaking the for-await must run walkClose; the walker has only four
        // slots, so a leaked handle fails a later walkOpen with EMFILE.
        for (let round = 0; round < 6; round++) {
            let chunks = 0;
            for await (const _chunk of createIterativeTarStream({ workspace, roots: [tree], compress: true })) {
                chunks++;
                break;
            }
            expect(chunks).toBe(1);
        }
        // The walker is still usable and the next frame is complete.
        const compressed = await compressedTarBytes(workspace, [tree]);
        const decoded = await decompressZstd(compressed);
        expect(decoded.equals(await tarBytes(workspace, [tree]))).toBe(true);
    } finally {
        restore();
    }
});
