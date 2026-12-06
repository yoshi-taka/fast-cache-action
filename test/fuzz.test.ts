import { afterEach, expect, test } from "bun:test";
import { chmod, link, mkdir, symlink, writeFile } from "node:fs/promises";
import * as path from "node:path";

import { archiveToBuffer, cleanup, extractBuffer, tempDir, treeManifest } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) {
        await cleanup(dir);
    }
});

function prng(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 0x100000000;
    };
}

const NAMES = ["a", "b", "file", "with space", "日本語", "😀", "x-y_z", ...("p".repeat(40)).split("")];
const DIR_NAMES = ["src", "lib", "node_modules", "d".repeat(70), ".hidden", "with space"];

test("random trees round-trip", async () => {
    const random = prng(0xc0ffee);
    const iterations = parseInt(process.env["FAST_CACHE_FUZZ_ITERATIONS"] ?? "8", 10);
    for (let iteration = 0; iteration < iterations; iteration++) {
        const workspace = await tempDir();
        dirs.push(workspace);
        const tree = path.join(workspace, "tree");
        await mkdir(tree, { recursive: true });
        const directories = [tree];
        const files: string[] = [];

        const dirCount = 2 + Math.floor(random() * 6);
        for (let i = 0; i < dirCount; i++) {
            const parent = directories[Math.floor(random() * directories.length)];
            const dir = path.join(parent, `${DIR_NAMES[Math.floor(random() * DIR_NAMES.length)]}-${i}`);
            await mkdir(dir, { recursive: true });
            directories.push(dir);
        }

        const fileCount = 10 + Math.floor(random() * 30);
        for (let i = 0; i < fileCount; i++) {
            const parent = directories[Math.floor(random() * directories.length)];
            const name = `${NAMES[Math.floor(random() * NAMES.length)]}-${i}.dat`;
            const file = path.join(parent, name);
            const size = Math.floor(random() * 4000);
            const bytes = new Uint8Array(size);
            for (let j = 0; j < size; j++) {
                bytes[j] = Math.floor(random() * 256);
            }
            await writeFile(file, bytes);
            if (random() < 0.3) {
                await chmod(file, 0o600 | (random() < 0.5 ? 0o111 : 0));
            }
            files.push(file);
        }

        for (let i = 0; i < 3; i++) {
            const target = files[Math.floor(random() * files.length)];
            const name = path.join(path.dirname(target), `hard-${iteration}-${i}`);
            await link(target, name);
            files.push(name);
        }

        const linkDir = directories[Math.floor(random() * directories.length)];
        await symlink("missing-target", path.join(linkDir, `broken-${iteration}`));
        await symlink(path.relative(linkDir, files[0]) || ".", path.join(linkDir, `relative-${iteration}`));

        const archive = await archiveToBuffer(workspace, [tree]);
        const out = path.join(workspace, "out");
        await mkdir(out);
        await extractBuffer(out, archive);
        expect(await treeManifest(path.join(out, "tree"))).toEqual(await treeManifest(tree));
    }
}, 120_000);
