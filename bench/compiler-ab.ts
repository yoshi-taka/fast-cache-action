/**
 * Compare the TCC-compiled walker (Bun's in-memory cc) with a walker built by
 * an optimising compiler and loaded with dlopen, on the same tree and VM.
 *
 * Usage:
 *   cc -O2 -shared -fPIC -o /tmp/libwalk.so src/archive/walk-native.c
 *   bun bench/compiler-ab.ts --tree /tmp/fixture/tree --lib /tmp/libwalk.so
 */
import * as path from "node:path";

import {
    createNativeWalker,
    createNativeWalkerFrom,
    WALK_COUNTERS,
    type NativeWalker
} from "../src/archive/nativeWalk";

function arg(name: string, fallback: string): string {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 ? process.argv[index + 1] : fallback;
}

const tree = path.resolve(arg("tree", "tree"));
const workspace = path.resolve(arg("workspace", path.dirname(tree)));
const library = arg("lib", "");
const rounds = parseInt(arg("rounds", "5"), 10);

const tcc = createNativeWalker();
const optimized = library ? createNativeWalkerFrom(library) : undefined;
if (!tcc || !optimized) {
    console.log(JSON.stringify({ skipped: true, tcc: !!tcc, optimized: !!optimized }));
    process.exit(0);
}

interface Sample {
    ms: number;
    bytes: number;
    parts: Record<string, number>;
}

function measure(walker: NativeWalker): Sample {
    const buffer = Buffer.allocUnsafe(1024 * 1024);
    const parts: Record<string, number> = {};
    let bytes = 0;
    const start = performance.now();
    const handle = walker.symbols.walkOpen(tree, true, 0, true);
    if (handle < 0) {
        throw new Error(`walkOpen failed (${handle})`);
    }
    walker.symbols.walkWorkspace(handle, workspace);
    try {
        for (;;) {
            const length = walker.symbols.walkNext(handle, buffer, buffer.length);
            if (length === 0) {
                break;
            }
            if (length < 0) {
                throw new Error(`walkNext failed (${length})`);
            }
            bytes += length;
        }
    } finally {
        for (const [name, index] of Object.entries(WALK_COUNTERS)) {
            parts[name] = walker.symbols.walkCounter(handle, index);
        }
        walker.symbols.walkClose(handle);
    }
    return { ms: performance.now() - start, bytes, parts };
}

function median(values: number[]): number {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

function summarize(samples: Sample[]): Record<string, number> {
    const keys = new Set(samples.flatMap(sample => Object.keys(sample.parts)));
    const result: Record<string, number> = {
        ms: median(samples.map(sample => sample.ms)),
        bytes: median(samples.map(sample => sample.bytes))
    };
    for (const key of keys) {
        result[key] = median(samples.map(sample => sample.parts[key] ?? 0));
    }
    return result;
}

// Warm both libraries, then alternate the order every round.
measure(tcc);
measure(optimized);
const tccSamples: Sample[] = [];
const optimizedSamples: Sample[] = [];
for (let round = 0; round < rounds; round++) {
    const order: Array<[string, NativeWalker, Sample[]]> = round % 2 === 0
        ? [["tcc", tcc, tccSamples], ["optimized", optimized, optimizedSamples]]
        : [["optimized", optimized, optimizedSamples], ["tcc", tcc, tccSamples]];
    for (const [, walker, samples] of order) {
        samples.push(measure(walker));
    }
}
const tccResult = summarize(tccSamples);
const optimizedResult = summarize(optimizedSamples);
if (tccResult.bytes !== optimizedResult.bytes) {
    throw new Error(`encode output differs: ${tccResult.bytes} != ${optimizedResult.bytes}`);
}
console.log(JSON.stringify({
    tree,
    rounds,
    tcc: tccResult,
    optimized: optimizedResult,
    speedup: tccResult.ms / optimizedResult.ms
}, null, 2));
