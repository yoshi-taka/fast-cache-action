import { afterEach, expect, test } from "bun:test";
import { lstatSync, readdirSync, readlinkSync } from "node:fs";
import * as path from "node:path";

import {
    createNativeWalker,
    decodeWalkBatch,
    type NativeWalkEntry,
    type NativeWalker
} from "../src/archive/nativeWalk";
import { createIterativeTarStream } from "../src/archive/writer";
import { captureEnv, cleanup, makeSampleTree, tempDir } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) {
        await cleanup(dir);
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
        const info = lstatSync(absolute);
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

function walkNative(root: string, native: NativeWalker): NativeWalkEntry[] {
    const buffer = Buffer.allocUnsafe(64 * 1024);
    const entries: NativeWalkEntry[] = [];
    const handle = native.symbols.walkOpen(root);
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
    const restore = captureEnv(["FAST_CACHE_NATIVE_WALK"]);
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
    } finally {
        restore();
    }
});

test("native and JS walks produce byte-identical tar streams", async () => {
    const restore = captureEnv(["FAST_CACHE_NATIVE_WALK"]);
    try {
        const workspace = await tempDir();
        dirs.push(workspace);
        await makeSampleTree(workspace);
        const tree = path.join(workspace, "tree");
        // The second root overlaps the first: both walks must deduplicate.
        const roots = [tree, path.join(tree, "sub")];
        const collect = async (): Promise<Buffer> => {
            const chunks: Buffer[] = [];
            for await (const chunk of createIterativeTarStream({ workspace, roots })) {
                chunks.push(Buffer.from(chunk));
            }
            return Buffer.concat(chunks);
        };
        process.env["FAST_CACHE_NATIVE_WALK"] = "0";
        const fallback = await collect();
        process.env["FAST_CACHE_NATIVE_WALK"] = "1";
        if (!createNativeWalker()) {
            return;
        }
        const native = await collect();
        expect(native.equals(fallback)).toBe(true);
    } finally {
        restore();
    }
});
