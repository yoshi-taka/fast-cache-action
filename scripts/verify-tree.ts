/**
 * Compare two trees including types, modes, symlink targets and hardlink
 * grouping. Used by the GitHub Actions e2e workflow.
 *
 * Usage: bun scripts/verify-tree.ts <expected> <actual>
 */
import { createHash } from "node:crypto";
import { lstat, readdir, readFile, readlink } from "node:fs/promises";
import * as path from "node:path";

interface Entry {
    path: string;
    type: string;
    mode: number;
    size?: number;
    hash?: string;
    link?: string;
    inodeGroup?: number;
}

async function manifest(root: string): Promise<Entry[]> {
    const result: Entry[] = [];
    const inodes = new Map<string, number>();
    let next = 0;
    async function walk(dir: string): Promise<void> {
        for (const name of (await readdir(dir)).sort()) {
            const absolute = path.join(dir, name);
            const relative = path.relative(root, absolute).split(path.sep).join("/");
            const stat = await lstat(absolute);
            if (stat.isSymbolicLink()) {
                result.push({
                    path: relative,
                    type: "symlink",
                    mode: stat.mode & 0o7777,
                    link: await readlink(absolute)
                });
            } else if (stat.isDirectory()) {
                result.push({ path: relative, type: "dir", mode: stat.mode & 0o7777 });
                await walk(absolute);
            } else {
                const key = `${stat.dev}:${stat.ino}`;
                let group = inodes.get(key);
                if (group === undefined) {
                    group = next++;
                    inodes.set(key, group);
                }
                const data = await readFile(absolute);
                result.push({
                    path: relative,
                    type: "file",
                    mode: stat.mode & 0o7777,
                    size: data.byteLength,
                    hash: createHash("sha256").update(data).digest("hex"),
                    inodeGroup: stat.nlink > 1 ? group : undefined
                });
            }
        }
    }
    await walk(root);
    return result;
}

const expectedRoot = process.argv[2];
const actualRoot = process.argv[3];
if (!expectedRoot || !actualRoot) {
    console.error("usage: bun scripts/verify-tree.ts <expected> <actual>");
    process.exit(2);
}
const expected = await manifest(path.resolve(expectedRoot));
const actual = await manifest(path.resolve(actualRoot));
const expectedJson = JSON.stringify(expected, null, 2);
const actualJson = JSON.stringify(actual, null, 2);
if (expectedJson !== actualJson) {
    const left = new Set(expected.map(entry => JSON.stringify(entry)));
    const right = new Set(actual.map(entry => JSON.stringify(entry)));
    for (const entry of left) {
        if (!right.has(entry)) {
            console.error(`missing/different: ${entry}`);
        }
    }
    for (const entry of right) {
        if (!left.has(entry)) {
            console.error(`extra/different: ${entry}`);
        }
    }
    process.exit(1);
}
console.log(`tree match: ${expected.length} entries`);
