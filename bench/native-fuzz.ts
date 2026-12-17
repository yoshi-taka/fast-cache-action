/**
 * Differential fuzz: the production TarExtractor and the native streaming
 * prototype must agree on random (adversarial) tar archives, and neither may
 * write outside its destination.
 *
 * Usage: bun run bench/native-fuzz.ts [--iterations 200] [--seed 1234]
 * Requires a native-stream binary: --binary <path> (defaults to a temp build).
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readdir, readFile, readlink, rm, writeFile } from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import { TarExtractor } from "../src/archive/reader";

function arg(name: string, fallback: string): string {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 ? process.argv[index + 1] : fallback;
}

const iterations = parseInt(arg("iterations", "200"), 10);
const threadOptions = arg("threads", "1,2,3,4").split(",").map(Number);
const modeOptions = arg("modes", "zero,batch").split(",");
const sanitize = arg("sanitize", "");
const jitter = arg("jitter", "0");
const stopOnMismatch = process.argv.includes("--stop-on-mismatch");
let seed = parseInt(arg("seed", "1234"), 10) >>> 0;
const random = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
};
const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)];

const root = path.resolve(import.meta.dir, "..");
const work = await mkdtemp(path.join(os.tmpdir(), "native-fuzz-"));
const binary = path.resolve(arg("binary", path.join(work, "native-stream")));
const sanitizeFlags = sanitize ? [`-fsanitize=${sanitize}`, "-fno-omit-frame-pointer", "-g"] : [];
const built = spawnSync("cc", ["-O1", "-pthread", ...sanitizeFlags, "-o", binary, "bench/native-stream.c"], {
    cwd: root,
    encoding: "utf8"
});
if (built.status !== 0) {
    console.error(`cc failed: ${built.stderr}`);
    process.exit(2);
}

interface RawEntry {
    name: string;
    type?: "file" | "dir" | "symlink" | "hardlink" | "pax";
    data?: Buffer;
    linkname?: string;
    mode?: number;
    mtime?: number;
}

function tar(entries: RawEntry[]): Buffer {
    const blocks: Buffer[] = [];
    for (const entry of entries) {
        const type = entry.type ?? "file";
        const data = entry.data ?? Buffer.alloc(0);
        const header = Buffer.alloc(512);
        Buffer.from(entry.name).copy(header, 0, 0, 100);
        header.write((entry.mode ?? 0o644).toString(8).padStart(7, "0") + "\0", 100, 8, "ascii");
        header.write("0000000\0", 108, 8, "ascii");
        header.write("0000000\0", 116, 8, "ascii");
        header.write((type === "file" || type === "pax" ? data.length : 0).toString(8).padStart(11, "0") + "\0", 124, 12, "ascii");
        header.write((entry.mtime ?? 1700000000).toString(8).padStart(11, "0") + "\0", 136, 12, "ascii");
        header[156] = (type === "file" ? "0" : type === "dir" ? "5" : type === "symlink" ? "2" : type === "hardlink" ? "1" : "x").charCodeAt(0);
        if (entry.linkname) Buffer.from(entry.linkname).copy(header, 157, 0, 100);
        header.write("ustar\0", 257, 6, "ascii");
        header.write("00", 263, 2, "ascii");
        header.fill(0x20, 148, 156);
        let sum = 0;
        for (const byte of header) sum += byte;
        header.write(sum.toString(8).padStart(6, "0") + "\0 ", 148, 8, "ascii");
        blocks.push(header);
        if (data.length > 0) {
            blocks.push(data);
            if (data.length % 512) blocks.push(Buffer.alloc(512 - (data.length % 512)));
        }
    }
    blocks.push(Buffer.alloc(1024));
    return Buffer.concat(blocks);
}

const names = ["a", "b", "a/b", "a/b/c", "./x", "x//y", "../evil", "a/../../evil", "/abs-evil", "ünï", "d".repeat(120) + "/f"];
const targets = ["a", "../outside", "/etc", "a/b", "missing", "pre"];
const contents = ["", "hello", "x".repeat(1000)];

function generate(): RawEntry[] {
    const entries: RawEntry[] = [];
    const count = 1 + Math.floor(random() * 8);
    for (let i = 0; i < count; i++) {
        const roll = random();
        const name = pick(names);
        if (roll < 0.45) {
            entries.push({ name, type: "file", data: Buffer.from(pick(contents)), mode: pick([0o644, 0o755, 0o600]) });
        } else if (roll < 0.6) {
            entries.push({ name, type: "dir", mode: pick([0o755, 0o700]) });
        } else if (roll < 0.75) {
            entries.push({ name, type: "symlink", linkname: pick(targets) });
        } else if (roll < 0.9) {
            entries.push({ name, type: "hardlink", linkname: pick(targets) });
        } else {
            const override = pick(["path", "linkpath", "size"]);
            const value = override === "path" ? pick(names) : override === "linkpath" ? pick(targets) : "0";
            const payload = `${override}=${value}\n`;
            let length = payload.length + 2;
            while (`${length}`.length + 1 + payload.length !== length) {
                length = `${length}`.length + 1 + payload.length;
            }
            entries.push({ name: "PaxHeader", type: "pax", data: Buffer.from(`${length} ${payload}`) });
            entries.push({ name: pick(names), type: "file", data: Buffer.from("pax") });
        }
    }
    return entries;
}

interface Manifest {
    entries: Map<string, string>;
}

async function manifest(dir: string): Promise<Manifest> {
    const entries = new Map<string, string>();
    const groups = new Map<string, string[]>();
    const walk = async (current: string): Promise<void> => {
        for (const name of (await readdir(current)).sort()) {
            const item = path.join(current, name);
            const rel = path.relative(dir, item);
            const info = await (await import("node:fs/promises")).lstat(item);
            if (info.isDirectory()) {
                entries.set(rel, `d:${info.mode & 0o7777}`);
                await walk(item);
            } else if (info.isSymbolicLink()) {
                entries.set(rel, `l:${await readlink(item)}`);
            } else {
                const hash = createHash("sha256").update(await readFile(item)).digest("hex").slice(0, 8);
                entries.set(rel, `f:${info.mode & 0o7777}:${Math.floor(info.mtimeMs / 1000)}:${info.size}:${hash}`);
                if (info.nlink > 1) {
                    const key = `${info.dev}:${info.ino}`;
                    groups.set(key, [...(groups.get(key) ?? []), rel]);
                }
            }
        }
    };
    await walk(dir);
    for (const members of groups.values()) {
        if (members.length < 2) continue;
        const label = [...members].sort().join("+");
        for (const member of members) entries.set(member, `${entries.get(member)}:hard:${label}`);
    }
    return { entries };
}

let mismatches = 0;
let leaks = 0;
for (let i = 0; i < iterations; i++) {
    const archive = tar(generate());
    const base = path.join(work, `case-${i}`);
    const destProduction = path.join(base, "production");
    const destNative = path.join(base, "native");
    const outside = path.join(base, "outside");
    await mkdir(destProduction, { recursive: true });
    await mkdir(destNative, { recursive: true });
    await mkdir(outside, { recursive: true });
    await (await import("node:fs/promises")).symlink(outside, path.join(destProduction, "pre"));
    await (await import("node:fs/promises")).symlink(outside, path.join(destNative, "pre"));

    let productionError: string | undefined;
    const extractor = new TarExtractor({ destination: destProduction, allowedRoots: [destProduction] });
    try {
        await extractor.write(archive);
        await extractor.finish();
    } catch (error) {
        productionError = (error as Error).message;
        await extractor.finish().catch(() => undefined);
    }

    const threads = pick(threadOptions);
    const mode = pick(modeOptions);
    const native = spawnSync(binary, [destNative, String(threads), mode], {
        input: archive,
        encoding: "buffer",
        env: { ...process.env, FAST_CACHE_STREAM_JITTER: jitter }
    });
    const nativeError = native.status === 0 ? undefined : `exit ${native.status}`;

    const productionManifest = await manifest(destProduction);
    const nativeManifest = await manifest(destNative);
    const keys = [...new Set([...productionManifest.entries.keys(), ...nativeManifest.entries.keys()])].sort();
    const differences = keys.filter(
        key => productionManifest.entries.get(key) !== nativeManifest.entries.get(key)
    );
    const outsideFiles = (await readdir(outside)).length;

    if (differences.length > 0 && !productionError) {
        mismatches++;
        const dump = path.join(os.tmpdir(), `native-fuzz-dump-${i}`);
        await mkdir(dump, { recursive: true });
        await writeFile(path.join(dump, "archive.tar"), archive);
        console.log(`  dumped ${dump}`);
        console.log(`case ${i}: ${differences.length} differences (threads=${threads} mode=${mode}), productionError=${productionError ?? "none"}, nativeError=${nativeError ?? "none"}`);
        for (const key of differences.slice(0, 3)) {
            console.log(`  ${key}: production=${productionManifest.entries.get(key)} native=${nativeManifest.entries.get(key)}`);
        }
        if (stopOnMismatch || mismatches >= 5) break;
    }
    if (outsideFiles > 0) {
        leaks++;
        const dump = path.join(os.tmpdir(), `native-fuzz-leak-${i}`);
        await mkdir(dump, { recursive: true });
        await writeFile(path.join(dump, "archive.tar"), archive);
        for (const leaked of await readdir(outside)) {
            await writeFile(path.join(dump, `leaked-${leaked}`), await readFile(path.join(outside, leaked)));
        }
        console.log(`case ${i}: LEAK ${outsideFiles} files outside (productionError=${productionError ?? "none"})`);
    }
    await rm(base, { recursive: true, force: true });
}

console.log(`\n${iterations} cases: ${mismatches} manifest mismatches, ${leaks} leaks`);
await rm(work, { recursive: true, force: true });
process.exit(mismatches || leaks ? 1 : 0);
