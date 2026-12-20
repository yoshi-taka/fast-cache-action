import { afterEach, expect, test } from "bun:test";
import { mkdir, symlink, writeFile } from "node:fs/promises";
import * as path from "node:path";

import { allowedRootsForPatterns, resolvePaths } from "../src/archive/paths";
import { cleanup, tempDir } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) {
        await cleanup(dir);
    }
});

async function fixture(): Promise<string> {
    const root = await tempDir();
    dirs.push(root);
    await mkdir(path.join(root, "tree", "sub"), { recursive: true });
    await mkdir(path.join(root, "tree", ".hidden"), { recursive: true });
    await mkdir(path.join(root, "tree", "empty"), { recursive: true });
    await writeFile(path.join(root, "tree", "a.js"), "");
    await writeFile(path.join(root, "tree", "b.js"), "");
    await writeFile(path.join(root, "tree", "c.txt"), "");
    await writeFile(path.join(root, "tree", "sub", "d.js"), "");
    await writeFile(path.join(root, "tree", ".hidden", "e.js"), "");
    return root;
}

function relative(root: string, items: string[]): string[] {
    return items.map(item => path.relative(root, item).split(path.sep).join("/")).sort();
}

test("literal directory resolves to itself only", async () => {
    const root = await fixture();
    const result = await resolvePaths(["tree"], root);
    expect(relative(root, result.roots)).toEqual(["tree"]);
});

test("globstar includes the directory and descendants", async () => {
    const root = await fixture();
    const result = await resolvePaths(["tree/**"], root);
    expect(relative(root, result.roots)).toEqual([
        "tree",
        "tree/.hidden",
        "tree/.hidden/e.js",
        "tree/a.js",
        "tree/b.js",
        "tree/c.txt",
        "tree/empty",
        "tree/sub",
        "tree/sub/d.js"
    ]);
});

test("single star matches hidden entries when dotfiles are included", async () => {
    const root = await fixture();
    const result = await resolvePaths(["tree/*.js"], root);
    expect(relative(root, result.roots)).toEqual(["tree/a.js", "tree/b.js"]);
});

test("recursive javaScript pattern", async () => {
    const root = await fixture();
    const result = await resolvePaths(["tree/**/*.js"], root);
    expect(relative(root, result.roots)).toEqual([
        "tree/.hidden/e.js",
        "tree/a.js",
        "tree/b.js",
        "tree/sub/d.js"
    ]);
});

test("negation removes exact matches", async () => {
    const root = await fixture();
    const result = await resolvePaths(["tree/**/*.js", "!tree/b.js"], root);
    expect(relative(root, result.roots)).toEqual([
        "tree/.hidden/e.js",
        "tree/a.js",
        "tree/sub/d.js"
    ]);
});

test("missing literal paths are ignored", async () => {
    const root = await fixture();
    const result = await resolvePaths(["missing", "tree/c.txt"], root);
    expect(relative(root, result.roots)).toEqual(["tree/c.txt"]);
});

test("rejects parent segments in patterns", async () => {
    const root = await fixture();
    await expect(resolvePaths(["../outside"], root)).rejects.toThrow(/Relative pathing/);
});

test("allowed roots use the literal prefix before the glob", async () => {
    const root = await fixture();
    const roots = allowedRootsForPatterns(["tree/**/*.js", "!tree/b.js"], root);
    expect(roots).toContain(path.join(root, "tree"));
    expect(roots).toContain(root);
});

test("globs archive a symlink but do not traverse it outside the root", async () => {
    const root = await fixture();
    const outside = await tempDir();
    dirs.push(outside);
    await writeFile(path.join(outside, "secret.txt"), "secret");
    await symlink(outside, path.join(root, "tree", "link"));
    const result = await resolvePaths(["tree/**"], root);
    const names = relative(root, result.roots);
    expect(names).toContain("tree/link");
    expect(names.some(name => name.startsWith("tree/link/"))).toBe(false);
});

test("duplicate patterns are deduplicated", async () => {
    const root = await fixture();
    const result = await resolvePaths(["tree/a.js", "tree/a.js", "tree/*.js"], root);
    expect(relative(root, result.roots)).toEqual(["tree/a.js", "tree/b.js"]);
});
