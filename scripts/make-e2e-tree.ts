/**
 * Create a deterministic tree for end-to-end cache tests.
 * Usage: bun scripts/make-e2e-tree.ts <dir>
 */
import { chmod, link, mkdir, symlink, writeFile } from "node:fs/promises";
import * as path from "node:path";

const root = path.resolve(process.argv[2] ?? "fixtures/tree");
await mkdir(path.join(root, "pkg-a", "nested"), { recursive: true });
const longDir = "d".repeat(60);
const longSub = "e".repeat(60);
await mkdir(path.join(root, "pkg-a", longDir, longSub), { recursive: true });
await mkdir(path.join(root, "pkg-b"), { recursive: true });
await mkdir(path.join(root, "empty"), { recursive: true });

for (let i = 0; i < 70; i++) {
    const dir = path.join(root, `pkg-extra-${String(i).padStart(2, "0")}`);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, "file.txt"), `extra ${i}\n`);
}
await link(
    path.join(root, "pkg-extra-00", "file.txt"),
    path.join(root, "pkg-extra-69", "hardlink.txt")
);

for (let i = 0; i < 200; i++) {
    const dir = i % 3 === 0 ? "pkg-a" : i % 3 === 1 ? "pkg-b" : "pkg-a/nested";
    await writeFile(
        path.join(root, dir, `file-${i}.txt`),
        `file ${i}\n`.repeat(1 + (i % 8))
    );
}
await writeFile(path.join(root, "pkg-a", "index.js"), "export const x = 1;\n");
await chmod(path.join(root, "pkg-a", "index.js"), 0o755);
await writeFile(path.join(root, "README.md"), "e2e fixture\n");
await writeFile(path.join(root, "pkg-a", longDir, longSub, "long-name.txt"), "long path\n");
await writeFile(path.join(root, "unicode-日本語-😀.txt"), "unicode\n");
await link(path.join(root, "README.md"), path.join(root, "README-hardlink.md"));
if (process.env["FAST_CACHE_E2E_NO_SYMLINK"] !== "1") {
    await symlink("README.md", path.join(root, "README-link.md"));
}
console.log(root);
