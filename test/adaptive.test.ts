import { afterEach, expect, test } from "bun:test";
import { mkdir, writeFile } from "node:fs/promises";
import * as path from "node:path";

import { sampleAdaptiveCompression } from "../src/archive/adaptive";
import { captureEnv, cleanup, tempDir } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) await cleanup(dir);
});

test("adaptive sampling reports disabled without touching the tree", async () => {
    const restore = captureEnv(["FAST_CACHE_ADAPTIVE_COMPRESSION"]);
    process.env["FAST_CACHE_ADAPTIVE_COMPRESSION"] = "0";
    try {
        const plan = sampleAdaptiveCompression(["/definitely/not/a/real/path"]);
        expect(plan.enabled).toBe(false);
        expect(plan.skipped).toBe("disabled");
        expect(plan.level).toBe(3);
    } finally {
        restore();
    }
});

test("adaptive sampling skips small trees after a bounded scan", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = path.join(workspace, "tree");
    await mkdir(tree);
    await writeFile(path.join(tree, "small.txt"), "small text\n");
    const plan = sampleAdaptiveCompression([tree]);
    expect(plan.enabled).toBe(false);
    expect(plan.skipped).toBe("small-or-empty");
    expect(plan.entriesScanned).toBe(1);
    expect(plan.observedBytes).toBe(11);
    expect(plan.sampleBytes).toBe(0);
});

test("adaptive sampling selects deterministic level 3 for compressible large data", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = path.join(workspace, "tree");
    await mkdir(tree);
    const payload = Buffer.from("compressible text line repeated many times\n".repeat(250000));
    await writeFile(path.join(tree, "text.txt"), payload);
    const plan = sampleAdaptiveCompression([tree]);
    expect(plan.enabled).toBe(true);
    expect(plan.largeFileFraction).toBe(1);
    expect(plan.ratioL3).toBeLessThan(0.2);
    expect(plan.level).toBe(3);
    expect(plan.threads).toBe("all");
    expect(plan.totalMs).toBeGreaterThan(0);
    expect(plan.sampleBytes).toBeGreaterThan(0);
});

test("adaptive sampling selects level 1 for incompressible data", async () => {
    const workspace = await tempDir();
    dirs.push(workspace);
    const tree = path.join(workspace, "tree");
    await mkdir(tree);
    const payload = Buffer.allocUnsafe(9 * 1024 * 1024);
    let state = 0x12345678;
    for (let i = 0; i < payload.length; i++) {
        state ^= state << 13;
        state ^= state >>> 17;
        state ^= state << 5;
        payload[i] = state & 255;
    }
    await writeFile(path.join(tree, "random.bin"), payload);
    const plan = sampleAdaptiveCompression([tree]);
    expect(plan.enabled).toBe(true);
    expect(plan.ratioL3).toBeGreaterThan(0.95);
    expect(plan.level).toBe(1);
    expect(plan.threads).toBe("all");
});
