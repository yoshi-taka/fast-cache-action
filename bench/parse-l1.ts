/**
 * L1 parser comparison on the same in-memory tar, with no filesystem or
 * network in the measured loop.
 *
 * Variants and what they actually do:
 *   js-min      zero-block check, header checksum, size decode, skip data
 *   native-*    the same work in C (the only fair JS/native pair)
 *   js-full     the production cost: parseHeader decodes every numeric field,
 *               name/prefix/link/uname/gname strings and builds an entry
 *
 * The native loop does not handle PAX overrides, path handling or entry
 * types. That belongs to L2; here it would make the pair inequivalent.
 * Both loops return the entry count and it is checked to match.
 *
 * Usage: bun run bench:parse --tree <dir> [--runs 5]
 * The TCC variant is skipped where Bun's bundled TCC is unavailable.
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import * as path from "node:path";

import { resolvePaths } from "../src/archive/paths";
import { createArchiveStream } from "../src/archive/writer";
import { isZeroBlock, parseHeader } from "../src/archive/tar";

const require = createRequire(import.meta.url);

function arg(name: string, fallback: string): string {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 ? process.argv[index + 1] : fallback;
}

const tree = path.resolve(arg("tree", "."));
const runs = parseInt(arg("runs", "5"), 10);

// ---- build the raw tar once ----
const workspace = path.dirname(tree);
const { roots } = await resolvePaths([path.basename(tree)], workspace);
const chunks: Buffer[] = [];
for await (const chunk of createArchiveStream({ workspace, roots })) {
    chunks.push(Buffer.from(chunk));
}
const tar = Buffer.concat(chunks);

// ---- JS variants ----
function parseJsFull(data: Buffer): number {
    let offset = 0;
    let entries = 0;
    while (offset + 512 <= data.length) {
        const block = data.subarray(offset, offset + 512);
        if (isZeroBlock(block)) {
            return entries;
        }
        const parsed = parseHeader(block, offset, true);
        offset += 512 + Math.ceil(parsed.entry.size / 512) * 512;
        entries++;
    }
    return entries;
}

function checksumOk(block: Buffer): boolean {
    let stored = 0;
    for (let i = 148; i < 156; i++) {
        const c = block[i];
        if (c === 0 || c === 0x20) continue;
        stored = stored * 8 + (c - 0x30);
    }
    let unsigned = 0;
    for (let i = 0; i < 512; i++) {
        unsigned += i >= 148 && i < 156 ? 0x20 : block[i];
    }
    return stored === unsigned;
}

function parseJsMin(data: Buffer): number {
    let offset = 0;
    let entries = 0;
    while (offset + 512 <= data.length) {
        const block = data.subarray(offset, offset + 512);
        if (isZeroBlock(block) || !checksumOk(block)) {
            return entries;
        }
        let size = 0;
        for (let i = 124; i < 136; i++) {
            const c = block[i];
            if (c === 0 || c === 0x20) continue;
            size = size * 8 + (c - 0x30);
        }
        offset += 512 + Math.ceil(size / 512) * 512;
        entries++;
    }
    return entries;
}

// ---- native variant ----
const NATIVE_SOURCE = `
static int octal(const char *p, int n) {
    int value = 0;
    for (int i = 0; i < n; i++) {
        char c = p[i];
        if (c == 0 || c == ' ') continue;
        if (c < '0' || c > '7') return -1;
        value = value * 8 + (c - '0');
    }
    return value;
}
long parseTar(const char *data, long len) {
    long offset = 0;
    long entries = 0;
    while (offset + 512 <= len) {
        const char *h = data + offset;
        int nonzero = 0;
        unsigned sum = 0;
        for (int i = 0; i < 512; i++) {
            unsigned char b = (unsigned char)h[i];
            if (b) nonzero = 1;
            sum += (i >= 148 && i < 156) ? 32 : b;
        }
        if (!nonzero) return entries;
        if ((unsigned)octal(h + 148, 8) != sum) return -entries - 1;
        int size = octal(h + 124, 12);
        if (size < 0) return -entries - 1;
        offset += 512 + ((size + 511) / 512) * 512;
        entries++;
    }
    return entries;
}
`;

let nativeParse: ((data: Buffer) => number) | undefined;
let optimizedParse: ((data: Buffer) => number) | undefined;
try {
    const { cc } = require("bun:ffi") as {
        cc: (options: { source: string; symbols: Record<string, { args: string[]; returns: string }> }) => {
            symbols: { parseTar: (data: Buffer, length: bigint) => bigint | number };
        };
    };
    const dir = mkdtempSync(path.join(tmpdir(), "fast-cache-parse-"));
    try {
        const source = path.join(dir, "parse.c");
        writeFileSync(source, NATIVE_SOURCE, { flag: "wx" });
        const native = cc({
            source,
            symbols: { parseTar: { args: ["ptr", "i64"], returns: "i64" } }
        });
        nativeParse = data => Number(native.symbols.parseTar(data, BigInt(data.length)));
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
} catch {
    nativeParse = undefined;
}

// TCC does not optimize, so also build the same source with the system
// compiler at -O2 and load it with dlopen as a fairer native reference.
try {
    const { dlopen } = require("bun:ffi") as {
        dlopen: (file: string, symbols: Record<string, { args: string[]; returns: string }>) => {
            symbols: { parseTar: (data: Buffer, length: bigint) => bigint | number };
        };
    };
    const dir = mkdtempSync(path.join(tmpdir(), "fast-cache-parse-opt-"));
    process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
    const source = path.join(dir, "parse.c");
    const library = path.join(dir, process.platform === "darwin" ? "parse.dylib" : "parse.so");
    writeFileSync(source, NATIVE_SOURCE, { flag: "wx" });
    const compiler = process.env["CC"] ?? "cc";
    const built = spawnSync(compiler, ["-O2", "-shared", "-fPIC", "-o", library, source], {
        encoding: "utf8"
    });
    if (built.status === 0) {
        const lib = dlopen(library, { parseTar: { args: ["ptr", "i64"], returns: "i64" } });
        optimizedParse = data => Number(lib.symbols.parseTar(data, BigInt(data.length)));
    } else {
        console.log(`optimized    skipped: ${compiler} failed: ${(built.stderr || "").trim().split("\n").slice(-1)[0]}`);
    }
} catch {
    optimizedParse = undefined;
}

// ---- measure ----
function measure(name: string, fn: (data: Buffer) => number): void {
    let entries = 0;
    const times: number[] = [];
    for (let i = 0; i < runs; i++) {
        const started = performance.now();
        entries = fn(tar);
        times.push(performance.now() - started);
    }
    times.sort((a, b) => a - b);
    const median = times[Math.floor(times.length / 2)];
    const mib = tar.byteLength / 1024 / 1024;
    console.log(
        `${name.padEnd(12)} entries=${entries} ${median.toFixed(1)} ms  ${(mib / (median / 1000)).toFixed(0)} MiB/s  ${(entries / (median / 1000) / 1000).toFixed(0)}k entries/s`
    );
}

console.log(`tar: ${(tar.byteLength / 1024 / 1024).toFixed(1)} MiB, runs=${runs}`);
const counts = new Map<string, number>();
const record = (name: string, fn: (data: Buffer) => number): void => {
    measure(name, data => {
        const entries = fn(data);
        counts.set(name, entries);
        return entries;
    });
};
record("js-min", parseJsMin);
record("js-full", parseJsFull);
if (nativeParse) {
    record("native-min-tcc", nativeParse);
} else {
    console.log("native-min-tcc skipped (bun:ffi cc unavailable on this platform)");
}
if (optimizedParse) {
    record("native-min-O2", optimizedParse);
}
const distinct = new Set(counts.values());
if (distinct.size > 1) {
    console.error(`entry counts disagree: ${JSON.stringify([...counts])}`);
    process.exitCode = 1;
} else {
    console.log(`entry counts agree: ${[...distinct][0]} (fair pair: js-min vs native-min-*)`);
}
