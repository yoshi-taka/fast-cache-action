import { lstatSync, readdirSync, statSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import * as path from "node:path";

interface DirStats {
    files: number;
    dirs: number;
    symlinks: number;
    other: number;
    bytes: number;
}

function walk(root: string): DirStats {
    const totals: DirStats = { files: 0, dirs: 0, symlinks: 0, other: 0, bytes: 0 };
    const stack = [root];
    while (stack.length) {
        const dir = stack.pop()!;
        let entries: string[];
        try {
            entries = readdirSync(dir);
        } catch (error) {
            console.error(`cannot read ${dir}: ${(error as Error).message}`);
            continue;
        }
        for (const name of entries) {
            const full = path.join(dir, name);
            let info;
            try {
                info = lstatSync(full);
            } catch {
                continue;
            }
            if (info.isDirectory()) {
                totals.dirs++;
                stack.push(full);
            } else if (info.isSymbolicLink()) {
                totals.symlinks++;
                totals.bytes += info.size;
            } else if (info.isFile()) {
                totals.files++;
                totals.bytes += info.size;
            } else {
                totals.other++;
            }
        }
    }
    return totals;
}

function option(name: string): string | undefined {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 ? process.argv[index + 1] : undefined;
}

const target = process.argv[2];
if (!target) {
    console.error("usage: stats.ts <cache-dir> [--out file] [--expected file] [--check] [--label name]");
    process.exit(2);
}
const out = option("out");
const expectedFile = option("expected");
const check = process.argv.includes("--check");
const label = option("label") ?? "stats";

if (!existsSync(target)) {
    const missing = { label, root: target, exists: false, error: "cache directory does not exist" };
    const text = JSON.stringify(missing, null, 2) + "\n";
    if (out) writeFileSync(out, text);
    console.error(text);
    process.exit(check ? 1 : 0);
}
const rootInfo = statSync(target);
if (!rootInfo.isDirectory()) {
    console.error(`${target} is not a directory`);
    process.exit(1);
}
const totals = walk(target);
const result = { label, root: target, exists: true, ...totals };

if (expectedFile) {
    const expected = JSON.parse(readFileSync(expectedFile, "utf8")) as { files: number; dirs: number; symlinks: number; bytes: number };
    const diffs: string[] = [];
    for (const key of ["files", "dirs", "symlinks", "bytes"] as const) {
        if (expected[key] !== totals[key]) {
            diffs.push(`${key}: expected ${expected[key]}, got ${totals[key]}`);
        }
    }
    if (check && diffs.length) {
        console.error(`restored cache stats mismatch (${label}): ${diffs.join("; ")}`);
        if (out) writeFileSync(out, JSON.stringify({ ...result, expected, diffs }, null, 2) + "\n");
        process.exit(1);
    }
}

const text = JSON.stringify(result, null, 2) + "\n";
if (out) writeFileSync(out, text);
console.log(
    `${label}: ${totals.files} files, ${totals.dirs} dirs, ${totals.symlinks} symlinks, ${totals.bytes} bytes`
);
