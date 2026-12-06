/**
 * Generate a realistic small-file heavy tree.
 *
 * Usage: bun bench/gen-fixture.ts --out /tmp/fixture --files 200000
 */
import { chmod, link, mkdir, symlink, writeFile } from "node:fs/promises";
import * as path from "node:path";

function arg(name: string, fallback: string): string {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 ? process.argv[index + 1] : fallback;
}

const out = path.resolve(arg("out", path.join(Bun.env.TMPDIR ?? "/tmp", "fast-cache-fixture")));
const fileCount = parseInt(arg("files", "200000"), 10);
const seed = parseInt(arg("seed", "12345"), 10);

let state = seed >>> 0;
function random(): number {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
}

const tree = path.join(out, "tree");
await mkdir(tree, { recursive: true });

// node_modules-like shape: many packages with a handful of files each.
const packages = Math.max(100, Math.floor(fileCount / 20));
const dirs: string[] = [tree];
for (let i = 0; i < packages; i++) {
    const dir = path.join(tree, `pkg-${i % 256}`, `module-${i}`);
    await mkdir(dir, { recursive: true });
    dirs.push(dir);
}

const words = [
    "export const value = ",
    "function render() { return ",
    "module.exports = ",
    "import { x } from './x';\n",
    "{\"name\":\"pkg\",\"version\":\"1.0.0\"}\n"
];

let totalBytes = 0;
const one = Buffer.alloc(0);
const allFiles: string[] = [];
for (let i = 0; i < fileCount; i++) {
    const dir = dirs[1 + Math.floor(random() * (dirs.length - 1))];
    const name = `file-${i}.${i % 5 === 0 ? "js" : i % 7 === 0 ? "json" : "txt"}`;
    const file = path.join(dir, name);
    const base = words[Math.floor(random() * words.length)];
    const repeat = 1 + Math.floor(random() * 24);
    const body = Buffer.from(base.repeat(repeat) + `// ${i}\n`);
    await writeFile(file, body);
    totalBytes += body.byteLength;
    allFiles.push(file);
    if (i % 997 === 0) {
        await chmod(file, 0o755);
    }
}

for (let i = 0; i < Math.max(1, Math.floor(fileCount / 1000)); i++) {
    const target = allFiles[Math.floor(random() * allFiles.length)];
    await link(target, path.join(path.dirname(target), `hard-${i}`));
}
for (let i = 0; i < Math.max(1, Math.floor(fileCount / 2000)); i++) {
    const dir = dirs[1 + Math.floor(random() * (dirs.length - 1))];
    await symlink("../package.json", path.join(dir, `link-${i}`));
}

await writeFile(
    path.join(out, "fixture.json"),
    JSON.stringify({ files: fileCount, bytes: totalBytes, packages, created: new Date().toISOString() })
);
console.log(
    `fixture: ${fileCount} files, ${(totalBytes / 1024 / 1024).toFixed(1)} MiB, ${packages} packages at ${out}`
);
void one;
