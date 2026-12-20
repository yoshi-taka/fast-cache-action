/**
 * macOS restore investigation harness.
 *
 * Runs inside a JS action so it can download the exact archive saved by the
 * cache action, then exercises balanced offline extraction variants (fresh
 * directory, same directory after delete, overwrite existing files; workers
 * 1/2/4) and the production online restore. API/APFS writes are sampled from
 * `iostat -Id` before/after each extraction and after an explicit `sync`.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

import { v2Client } from "../src/cache/v2";
import { detectCompressionMethod } from "../src/cache/version";

const modcacheRel = process.env["INPUT_MODCACHE"] || "diag-fixture/modcache";
const key = process.env["INPUT_KEY"] || "";
const archive = path.resolve(process.env["INPUT_ARCHIVE"] || "/tmp/archive.zst");
const out = path.resolve(process.env["INPUT_OUT"] || "/tmp/extract-diag");
const rounds = Math.max(1, parseInt(process.env["INPUT_ROUNDS"] || "3", 10));
const vm = String(process.env["INPUT_VM"] || "1");
const phase = process.env["INPUT_PHASE"] || "matrix";
const workspace = path.resolve(process.env["GITHUB_WORKSPACE"] || process.cwd());
const modcacheAbs = path.resolve(workspace, modcacheRel);
const tmp = process.env["RUNNER_TEMP"] || os.tmpdir();

function emit(event: string, data: Record<string, unknown>): void {
    console.log(`${event} ${JSON.stringify(data)}`);
}

function removeTree(dir: string): void {
    if (!existsSync(dir)) return;
    spawnSync("chmod", ["-R", "u+w", dir], { stdio: "ignore" });
    rmSync(dir, { recursive: true, force: true, maxRetries: 4, retryDelay: 50 });
}

function iostat(): { mb: number; xfers: number } {
    const result = spawnSync("iostat", ["-Id", "-w", "1", "-c", "1"], {
        encoding: "utf8",
        timeout: 5000
    });
    let mb = 0;
    let xfers = 0;
    let found = false;
    for (const line of (result.stdout || "").split("\n")) {
        const trimmed = line.trim();
        if (!/^[\d.\s]+$/.test(trimmed)) continue;
        const nums = trimmed.split(/\s+/).map(Number);
        if (nums.length < 3) continue;
        for (let i = 0; i + 2 < nums.length; i += 3) {
            if (Number.isFinite(nums[i + 1]) && Number.isFinite(nums[i + 2])) {
                xfers += nums[i + 1];
                mb += nums[i + 2];
                found = true;
            }
        }
    }
    return found ? { mb, xfers } : { mb: Number.NaN, xfers: Number.NaN };
}

function syncTimed(): { ms: number; diskMb: number; diskXfers: number } {
    const before = iostat();
    const started = performance.now();
    spawnSync("sync", [], { stdio: "ignore", timeout: 120000 });
    const ms = performance.now() - started;
    const after = iostat();
    return {
        ms,
        diskMb: after.mb - before.mb,
        diskXfers: after.xfers - before.xfers
    };
}

function syncQuiet(): void {
    spawnSync("sync", [], { stdio: "ignore", timeout: 120000 });
}

async function downloadArchive(): Promise<{ bytes: number; method: string; archiveLocationHost: string }> {
    if (!key) throw new Error("missing INPUT_KEY");
    mkdirSync(path.dirname(archive), { recursive: true });
    const method = detectCompressionMethod();
    const entry = await v2Client.getCacheEntry(key, [], [modcacheRel], method, false);
    if (!entry) throw new Error(`cache miss for ${key}`);
    const response = await fetch(entry.archiveLocation);
    if (!response.ok) throw new Error(`archive download failed: ${response.status}`);
    await Bun.write(archive, response);
    return {
        bytes: statSync(archive).size,
        method,
        archiveLocationHost: new URL(entry.archiveLocation).hostname
    };
}

interface Variant {
    label: string;
    kind: "fresh" | "delete" | "overwrite" | "online";
    workers: number;
}

const variants: Variant[] = [];
for (const mode of ["fresh", "delete", "overwrite"] as const) {
    for (const workers of [1, 2, 4]) {
        variants.push({ label: `${mode}-w${workers}`, kind: mode, workers });
    }
}
variants.push({ label: "online-w4", kind: "online", workers: 4 });

function runOfflineTrial(dest: string, workers: number): { exit: number; data?: Record<string, unknown>; error?: string } {
    const started = performance.now();
    const result = spawnSync(
        "bun",
        [
            "bench/macos-restore-trial.ts",
            "--archive",
            archive,
            "--dest",
            dest
        ],
        {
            encoding: "utf8",
            timeout: 180000,
            env: {
                ...process.env,
                FAST_CACHE_WRITE_WORKERS: String(workers),
                FAST_CACHE_WRITE_DIAG: "1"
            }
        }
    );
    const parentMs = performance.now() - started;
    const line = (result.stdout || "")
        .split("\n")
        .reverse()
        .find(item => item.startsWith("TRIAL "));
    if (result.status !== 0 || !line) {
        return {
            exit: result.status ?? 1,
            error: (result.stderr || result.stdout || "").slice(-500),
            data: { parentMs }
        };
    }
    try {
        return {
            exit: 0,
            data: { ...(JSON.parse(line.slice("TRIAL ".length)) as Record<string, unknown>), parentMs }
        };
    } catch (error) {
        return { exit: 1, error: String(error), data: { parentMs } };
    }
}

function runOnlineTrial(): { exit: number; data?: Record<string, unknown>; error?: string } {
    const work = mkdtempSync(path.join(tmp, "online-restore-"));
    const metricsPath = path.join(work, "metrics.jsonl");
    const started = performance.now();
    const result = spawnSync(process.execPath, ["dist/restore-only/index.js"], {
        cwd: workspace,
        encoding: "utf8",
        timeout: 180000,
        env: {
            ...process.env,
            INPUT_PATH: modcacheRel,
            INPUT_KEY: key,
            INPUT_ENABLECROSSOSARCHIVE: "false",
            "INPUT_FAIL-ON-CACHE-MISS": "true",
            GITHUB_OUTPUT: path.join(work, "output"),
            GITHUB_STATE: path.join(work, "state"),
            FAST_CACHE_WRITE_WORKERS: "4",
            FAST_CACHE_WRITE_DIAG: "1",
            FAST_CACHE_METRICS_FILE: metricsPath
        }
    });
    const parentMs = performance.now() - started;
    let metrics: Record<string, unknown> = {};
    try {
        const lines = readFileSync(metricsPath, "utf8").trim().split("\n");
        metrics = JSON.parse(lines[lines.length - 1]) as Record<string, unknown>;
    } catch {
        // keep empty
    }
    try {
        rmSync(work, { recursive: true, force: true });
    } catch {
        // ignore
    }
    if (result.status !== 0) {
        return {
            exit: result.status ?? 1,
            error: (result.stderr || result.stdout || "").slice(-500),
            data: { parentMs, metrics }
        };
    }
    return { exit: 0, data: { parentMs, metrics } };
}

const info = await downloadArchive();
emit("DIAG_INFO", {
    vm,
    archiveBytes: info.bytes,
    method: info.method,
    archiveHost: info.archiveLocationHost,
    modcache: modcacheRel,
    workspace
});
removeTree(out);
mkdirSync(out, { recursive: true });
removeTree(modcacheAbs);

// Warm the archive file cache and confirm offline decoding works.
const warmRoot = path.join(out, "warm");
mkdirSync(warmRoot, { recursive: true });
const warm = runOfflineTrial(warmRoot, 4);
emit("DIAG_WARM", { exit: warm.exit, error: warm.error, wallMs: warm.data?.wallMs });
removeTree(warmRoot);

// Populate the overwrite target once and grant owner write so existing-path
// overwrite is possible despite Go's read-only module cache modes.
const overwriteRoot = path.join(out, "overwrite-target");
mkdirSync(overwriteRoot, { recursive: true });
const overwriteSeed = runOfflineTrial(overwriteRoot, 4);
emit("DIAG_OVERWRITE_SEED", {
    exit: overwriteSeed.exit,
    error: overwriteSeed.error,
    wallMs: overwriteSeed.data?.wallMs
});
syncQuiet();

if (phase === "nosync") {
    const freshDest = path.join(out, "nosync-fresh");
    for (let iteration = 1; iteration <= 8; iteration++) {
        removeTree(freshDest);
        mkdirSync(freshDest, { recursive: true });
        const before = iostat();
        const started = performance.now();
        const run = runOfflineTrial(freshDest, 4);
        const measureMs = performance.now() - started;
        const after = iostat();
        emit("NOSYNC", {
            vm: Number(vm),
            phase: "offline-fresh-w4",
            iteration,
            ok: run.exit === 0,
            error: run.error,
            measureMs,
            diskWriteMb: after.mb - before.mb,
            diskXfers: after.xfers - before.xfers,
            result: run.data
        });
    }
    for (let iteration = 1; iteration <= 6; iteration++) {
        removeTree(modcacheAbs);
        const before = iostat();
        const started = performance.now();
        const run = runOnlineTrial();
        const measureMs = performance.now() - started;
        const after = iostat();
        emit("NOSYNC", {
            vm: Number(vm),
            phase: "online-w4",
            iteration,
            ok: run.exit === 0,
            error: run.error,
            measureMs,
            diskWriteMb: after.mb - before.mb,
            diskXfers: after.xfers - before.xfers,
            result: run.data
        });
    }
    const finalSync = syncTimed();
    emit("NOSYNC_FINAL_SYNC", { vm: Number(vm), ...finalSync });
    removeTree(freshDest);
    removeTree(modcacheAbs);
    process.exit(0);
}

let sequence = 0;
for (let round = 1; round <= rounds; round++) {
    const shift = ((Number(vm) - 1) * rounds + (round - 1)) % variants.length;
    const order = [...variants.slice(shift), ...variants.slice(0, shift)];
    for (let position = 0; position < order.length; position++) {
        const variant = order[position];
        sequence++;
        let dest: string;
        let onlinePrepared = false;
        if (variant.kind === "online") {
            removeTree(modcacheAbs);
            dest = modcacheAbs;
            onlinePrepared = true;
        } else if (variant.kind === "overwrite") {
            dest = overwriteRoot;
            spawnSync("chmod", ["-R", "u+w", overwriteRoot], { stdio: "ignore" });
        } else if (variant.kind === "fresh") {
            dest = path.join(out, `fresh-${round}-${position}-${sequence}`);
            mkdirSync(dest, { recursive: true });
        } else {
            dest = path.join(out, "delete-target");
            removeTree(dest);
            mkdirSync(dest, { recursive: true });
        }
        // Start every measurement from a flushed filesystem.
        syncQuiet();
        const before = iostat();
        const started = performance.now();
        const run = variant.kind === "online" ? runOnlineTrial() : runOfflineTrial(dest, variant.workers);
        const measureMs = performance.now() - started;
        const after = iostat();
        const writeback = syncTimed();
        const payload = {
            vm: Number(vm),
            round,
            position,
            label: variant.label,
            kind: variant.kind,
            workers: variant.workers,
            ok: run.exit === 0,
            error: run.error,
            measureMs,
            diskWriteMb: after.mb - before.mb,
            diskXfers: after.xfers - before.xfers,
            writebackMs: writeback.ms,
            writebackMb: writeback.diskMb,
            writebackXfers: writeback.diskXfers,
            result: run.data
        };
        emit("MACDIAG", payload);
        if (!onlinePrepared && variant.kind !== "overwrite") {
            removeTree(dest);
        }
        if (variant.kind === "online") {
            // Leave the restored fixture until the next online trial wipes it.
            void onlinePrepared;
        }
    }
}
