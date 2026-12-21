/**
 * Targeted diagnostics for the v0.2.0 defeat conditions.
 * Invoked by the local Node action with EVAL_SCRIPT=diag.ts; inherits the
 * runner's cache service credentials.
 */
import { spawnSync } from "node:child_process";
import {
    appendFileSync,
    closeSync,
    createReadStream,
    existsSync,
    lstatSync,
    mkdirSync,
    openSync,
    readdirSync,
    readFileSync,
    readSync,
    renameSync,
    rmSync,
    statSync,
    writeFileSync,
    writeSync
} from "node:fs";
import * as path from "node:path";
import { cpus } from "node:os";
import { zstdCompressSync } from "node:zlib";

import { AzureBlockSink, openDownload } from "../../src/cache/http";
import { downloadConcurrency, isAzureBlobUrl, openRanges } from "../../src/cache/ranges";
import { createCacheEntryV2, finalizeCacheEntryV2, v2Client } from "../../src/cache/v2";
import { CompressionMethod } from "../../src/constants";
import { createDecompressor, waitForDrain } from "../../src/archive/compression";
import { FrameDecoderPool, feedFramedStreamParallel } from "../../src/archive/parallelFrames";
import { TarExtractor } from "../../src/archive/reader";
import { allowedRootsForPatterns, workspacePath } from "../../src/archive/paths";
import { createArchiveStream } from "../../src/archive/writer";
import {
    PLACEMENT_DESCRIPTIONS,
    PLACEMENT_METHODS,
    applyPlacement,
    type PlacementMethod
} from "../../src/archive/placement";

type Variant = "fast" | "upstream";
interface VariantSpec {
    label: string;
    action: Variant;
    env?: Record<string, string>;
    inputPath?: string;
}

const root = path.resolve(import.meta.dir, "../..");
const evalSh = path.join(root, "bench", "release-eval", "eval.sh");
const removeTs = path.join(root, "bench", "release-eval", "remove.ts");
const workspace = process.env.GITHUB_WORKSPACE || root;
const work = process.env.RUNNER_TEMP || process.env.TMPDIR || "/tmp";
const cachePath = path.join(work, "cache");
const resultsDir = path.join(work, "results");
const diagDir = path.join(work, "diag-results");
const diagTmp = path.join(work, "diag-tmp");
const fastDir = process.env.EVAL_FAST_DIR
    ? path.resolve(workspace, process.env.EVAL_FAST_DIR)
    : path.join(workspace, ".eval-actions", "fast");
const upstreamDir = process.env.EVAL_UPSTREAM_DIR
    ? path.resolve(workspace, process.env.EVAL_UPSTREAM_DIR)
    : path.join(workspace, ".eval-actions", "upstream");
const actions: Record<Variant, string> = { fast: fastDir, upstream: upstreamDir };
const ecosystem = process.env.ECOSYSTEM!;
const platform = process.env.PLATFORM!;
const evalId = process.env.EVAL_ID || `${ecosystem}-${platform}`;
const suite = process.env.DIAG_SUITE || ecosystem;
const runId = process.env.GITHUB_RUN_ID || "local";
const runAttempt = process.env.GITHUB_RUN_ATTEMPT || "1";
const keyPrefix = `diag-${runId}-${runAttempt}-${evalId}`;
const rounds = Math.max(1, Math.min(3, Number(process.env.DIAG_ROUNDS || "2")));
const nodeBin = Bun.which("node") || "node";
const bunBin = Bun.which("bun") || "bun";

for (const dir of [diagDir, diagTmp, resultsDir]) mkdirSync(dir, { recursive: true });

function bashPath(): string {
    if (process.platform !== "win32") return "bash";
    const candidates = [
        process.env.EVAL_BASH,
        path.join(process.env.ProgramFiles || "C:\\Program Files", "Git", "bin", "bash.exe"),
        path.join(process.env.ProgramFiles || "C:\\Program Files", "Git", "usr", "bin", "bash.exe"),
        "bash"
    ].filter(Boolean) as string[];
    for (const candidate of candidates) {
        if (candidate === "bash" || existsSync(candidate)) return candidate;
    }
    return "bash";
}
const bash = bashPath();

function shellQuote(value: string): string {
    return `'${value.replace(/'/g, `'\\''`)}'`;
}

function runShell(command: string, options: { env?: Record<string, string>; timeout?: number } = {}) {
    return spawnSync(bash, ["-lc", command], {
        cwd: root,
        env: { ...process.env, ...(options.env || {}) },
        encoding: "utf8",
        timeout: options.timeout
    });
}

function runHelper(args: string[]): void {
    const result = spawnSync(bash, [evalSh, ...args], {
        cwd: root,
        env: { ...process.env, ECOSYSTEM: ecosystem, PLATFORM: platform },
        stdio: "inherit"
    });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`eval.sh ${args.join(" ")} failed with ${result.status}`);
}

function readJsonl(file: string): any[] {
    if (!existsSync(file)) return [];
    return readFileSync(file, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line));
}

function trimMetrics(metrics: any[] | null): any[] | null {
    if (!metrics) return null;
    return metrics.map((entry) => {
        const meta = { ...(entry.meta || {}) };
        delete meta.memoryEnd;
        return { ...entry, meta };
    });
}

function invokeSave(spec: VariantSpec, round: number, keepCacheEntry = false): any {
    const key = `${keyPrefix}-${spec.label}-r${round}`;
    const entrypoint = path.join(actions[spec.action], "dist", "save-only", "index.js");
    const output = path.join(diagTmp, `${spec.label}-r${round}-output.txt`);
    const state = path.join(diagTmp, `${spec.label}-r${round}-state.txt`);
    const metricsFile = path.join(diagDir, `metrics-${spec.label}-r${round}.jsonl`);
    writeFileSync(output, "");
    writeFileSync(state, "");
    const env: NodeJS.ProcessEnv = {
        ...process.env,
        ...(spec.env || {}),
        INPUT_PATH: spec.inputPath || cachePath,
        INPUT_KEY: key,
        INPUT_ENABLECROSSOSARCHIVE: "false",
        GITHUB_OUTPUT: output,
        GITHUB_STATE: state
    };
    if (spec.action === "fast") env.FAST_CACHE_METRICS_FILE = metricsFile;
    else delete env.FAST_CACHE_METRICS_FILE;
    console.log(`diag save ${spec.label} r${round} key=${key}`);
    const started = performance.now();
    const result = spawnSync(nodeBin, [entrypoint], {
        cwd: workspace,
        env,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        maxBuffer: 32 * 1024 * 1024
    });
    const ms = Math.round(performance.now() - started);
    if (result.error) throw result.error;
    if (result.status !== 0) {
        throw new Error(`${spec.label} save failed (${result.status}):\n${(result.stderr || "").slice(-2000)}`);
    }
    const metrics = spec.action === "fast" ? trimMetrics(readJsonl(metricsFile)) : null;
    const cache = keepCacheEntry ? {} : cacheInfoAndDelete(key);
    return {
        label: spec.label,
        action: spec.action,
        round,
        key,
        ms,
        archiveBytes: cache.sizeInBytes ?? null,
        uploadMeta: metrics
            ? metrics
                  .filter((m) => m.meta && m.meta.uploadBytes !== undefined)
                  .map((m) => ({
                      wallMs: m.wallMs,
                      cpuUserMs: m.cpuUserMs,
                      cpuSystemMs: m.cpuSystemMs,
                      peakRssBytes: m.peakRssBytes,
                      spans: m.spans,
                      bytes: m.bytes,
                      meta: m.meta
                  }))[0] ?? null
            : null
    };
}

function invokeRestore(label: string, round: number, key: string, extraEnv: Record<string, string> = {}, action = "fast"): any {
    const entrypoint = path.join(actions[action as Variant], "dist", "restore-only", "index.js");
    const output = path.join(diagTmp, `${label}-r${round}-output.txt`);
    const state = path.join(diagTmp, `${label}-r${round}-state.txt`);
    const metricsFile = path.join(diagDir, `restore-${label}-r${round}.jsonl`);
    writeFileSync(output, "");
    writeFileSync(state, "");
    const env: NodeJS.ProcessEnv = {
        ...process.env,
        ...extraEnv,
        INPUT_PATH: cachePath,
        INPUT_KEY: key,
        INPUT_ENABLECROSSOSARCHIVE: "false",
        "INPUT_FAIL-ON-CACHE-MISS": "true",
        GITHUB_OUTPUT: output,
        GITHUB_STATE: state
    };
    if (action === "fast") env.FAST_CACHE_METRICS_FILE = metricsFile;
    else delete env.FAST_CACHE_METRICS_FILE;
    console.log(`diag restore ${label} r${round} key=${key}`);
    const started = performance.now();
    const result = spawnSync(nodeBin, [entrypoint], {
        cwd: workspace,
        env,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        maxBuffer: 32 * 1024 * 1024
    });
    const ms = Math.round(performance.now() - started);
    if (result.error) throw result.error;
    if (result.status !== 0) {
        throw new Error(`${label} restore failed (${result.status}):\n${(result.stderr || "").slice(-2000)}`);
    }
    const outputText = readFileSync(output, "utf8");
    if (!/cache-hit(?:=|<<[^\n]+\n)true/m.test(outputText)) {
        throw new Error(
            `${label} restore did not report cache-hit=true (output=${JSON.stringify(outputText)}; ` +
                `stdout=${JSON.stringify((result.stdout || "").slice(-1000))}; stderr=${JSON.stringify((result.stderr || "").slice(-1000))})`
        );
    }
    const metrics = action === "fast" ? trimMetrics(readJsonl(metricsFile)) : null;
    return { label, action, round, key, ms, metrics };
}

function cacheQuery(query: string): any[] {
    const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
    const repository = process.env.GITHUB_REPOSITORY;
    if (!token || !repository) return [];
    const apiBase = process.env.GITHUB_API_URL || "https://api.github.com";
    const proc = spawnSync(
        "curl",
        [
            "-fsSL",
            "-H",
            `Authorization: Bearer ${token}`,
            "-H",
            "Accept: application/vnd.github+json",
            "-H",
            "X-GitHub-Api-Version: 2022-11-28",
            "-H",
            "User-Agent: fast-cache-action-release-diag",
            `${apiBase}/repos/${repository}/actions/caches?per_page=100&${query}`
        ],
        { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }
    );
    if (proc.status !== 0) return [];
    try {
        const body = JSON.parse(proc.stdout) as { actions_caches?: any[] };
        return (body.actions_caches || []).map((item: any) => ({
            id: item.id,
            key: item.key,
            sizeInBytes: item.size_in_bytes,
            ref: item.ref,
            createdAt: item.created_at
        }));
    } catch {
        return [];
    }
}

function deleteCache(id: number): void {
    const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
    const repository = process.env.GITHUB_REPOSITORY;
    if (!token || !repository) return;
    const apiBase = process.env.GITHUB_API_URL || "https://api.github.com";
    spawnSync(
        "curl",
        [
            "-fsSL",
            "-X",
            "DELETE",
            "-H",
            `Authorization: Bearer ${token}`,
            "-H",
            "Accept: application/vnd.github+json",
            "-H",
            "X-GitHub-Api-Version: 2022-11-28",
            `${apiBase}/repos/${repository}/actions/caches/${id}`
        ],
        { encoding: "utf8" }
    );
}

function sleep(ms: number): void {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function waitForCacheVisible(key: string, timeoutMs = 30000): any {
    const deadline = performance.now() + timeoutMs;
    while (performance.now() < deadline) {
        const match = cacheQuery(`key=${encodeURIComponent(key)}`).find((item) => item.key === key);
        if (match) {
            sleep(1000);
            return match;
        }
        sleep(500);
    }
    throw new Error(`cache entry did not become visible: ${key}`);
}

function cacheInfoAndDelete(key: string): { sizeInBytes?: number; id?: number } {
    for (let attempt = 0; attempt < 30; attempt++) {
        const match = cacheQuery(`key=${encodeURIComponent(key)}`).find((item) => item.key === key);
        if (match) {
            if (match.id) deleteCache(match.id);
            return { sizeInBytes: match.sizeInBytes, id: match.id };
        }
        sleep(500);
    }
    return {};
}

function cleanupPrefix(): void {
    const items = cacheQuery(`key=${encodeURIComponent(keyPrefix)}`).filter((item) =>
        String(item.key).startsWith(keyPrefix + "-")
    );
    for (const item of items) if (item.id) deleteCache(item.id);
}

function analyzeTree(rootDir: string): any {
    const totals = {
        files: 0,
        dirs: 0,
        symlinks: 0,
        bytes: 0,
        nlink1Files: 0,
        nlink1PlusFiles: 0,
        nlink1PlusBytes: 0,
        uniqueInodesNlink1Plus: 0,
        duplicateLinksWithinTree: 0,
        pathOver100: 0
    };
    const inodeCounts = new Map<string, number>();
    const stack = [rootDir];
    while (stack.length) {
        const dir = stack.pop()!;
        let names: string[];
        try {
            names = readdirSync(dir);
        } catch {
            continue;
        }
        for (const name of names) {
            const full = path.join(dir, name);
            let info;
            try {
                info = lstatSync(full);
            } catch {
                continue;
            }
            const rel = path.relative(rootDir, full);
            if (rel.length > 100) totals.pathOver100++;
            if (info.isDirectory()) {
                totals.dirs++;
                stack.push(full);
            } else if (info.isSymbolicLink()) {
                totals.symlinks++;
            } else if (info.isFile()) {
                totals.files++;
                totals.bytes += info.size;
                const inode = `${info.dev}:${info.ino}`;
                inodeCounts.set(inode, (inodeCounts.get(inode) ?? 0) + 1);
                if (info.nlink > 1) {
                    totals.nlink1PlusFiles++;
                    totals.nlink1PlusBytes += info.size;
                } else {
                    totals.nlink1Files++;
                }
            }
        }
    }
    totals.uniqueInodesNlink1Plus = [...inodeCounts.values()].filter((count) => count > 0).length;
    for (const count of inodeCounts.values()) {
        if (count > 1) totals.duplicateLinksWithinTree += count - 1;
    }
    return totals;
}

function probeTools(): Record<string, string | null> {
    const result: Record<string, string | null> = {};
    for (const [name, command] of Object.entries({
        zstd: "command -v zstd && zstd --version | head -n 1",
        tar: "command -v tar && tar --version | head -n 1",
        gzip: "command -v gzip && gzip --version 2>&1 | head -n 1",
        bun: "bun --version",
        node: "node --version",
        cpu: "uname -m"
    })) {
        const proc = runShell(command);
        result[name] = proc.status === 0 ? proc.stdout.trim() : null;
    }
    return result;
}

function biggestFiles(rootDir: string, limit: number): Array<{ path: string; size: number }> {
    const files: Array<{ path: string; size: number }> = [];
    const stack = [rootDir];
    while (stack.length) {
        const dir = stack.pop()!;
        let names: string[];
        try {
            names = readdirSync(dir);
        } catch {
            continue;
        }
        for (const name of names) {
            const full = path.join(dir, name);
            let info;
            try {
                info = lstatSync(full);
            } catch {
                continue;
            }
            if (info.isDirectory()) stack.push(full);
            else if (info.isFile() && info.size >= 1024 * 1024) files.push({ path: full, size: info.size });
        }
    }
    return files.sort((a, b) => b.size - a.size).slice(0, limit);
}

function compressionSamples(zstd: string | null): any {
    const files = biggestFiles(cachePath, 8);
    const rows: any[] = [];
    if (!zstd) return { available: false, files: rows };
    const tmp = path.join(diagTmp, "compressed-sample.zst");
    for (const file of files) {
        const row: any = {
            path: path.relative(cachePath, file.path),
            bytes: file.size,
            levels: {}
        };
        for (const level of [1, 3, 5]) {
            const start = performance.now();
            const proc = spawnSync(zstd, ["-q", "-T1", `-${level}`, "-f", "-o", tmp, file.path], {
                encoding: "utf8",
                maxBuffer: 4 * 1024 * 1024
            });
            const ms = Math.round(performance.now() - start);
            if (proc.status !== 0) {
                row.levels[String(level)] = { error: (proc.stderr || "").slice(0, 200) };
                continue;
            }
            const out = statSync(tmp).size;
            rmSync(tmp, { force: true });
            row.levels[String(level)] = {
                ms,
                bytes: out,
                ratioPct: Math.round((out / file.size) * 1000) / 10,
                mbPerSec: ms > 0 ? Math.round((file.size / 1048576) / (ms / 1000)) : null
            };
        }
        rows.push(row);
    }
    return { available: true, files: rows };
}

async function uploadOnly(archivePath: string, zstdPresent: boolean): Promise<any> {
    const variants = [
        { label: "upload-4m-c8", blockSize: 4 * 1024 * 1024, concurrency: 8 },
        { label: "upload-4m-c16", blockSize: 4 * 1024 * 1024, concurrency: 16 },
        { label: "upload-16m-c8", blockSize: 16 * 1024 * 1024, concurrency: 8 },
        { label: "upload-64m-c8", blockSize: 64 * 1024 * 1024, concurrency: 8 },
        { label: "upload-64m-c4", blockSize: 64 * 1024 * 1024, concurrency: 4 },
        { label: "upload-128m-c2", blockSize: 128 * 1024 * 1024, concurrency: 2 }
    ];
    const rows: any[] = [];
    const archiveBytes = statSync(archivePath).size;
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 1 ? variants : [...variants].reverse();
        for (const variant of ordered) {
            const key = `${keyPrefix}-${variant.label}-r${round}`;
            const reserveStart = performance.now();
            const reservation = await createCacheEntryV2(
                key,
                [cachePath],
                CompressionMethod.ZstdWithoutLong,
                false
            );
            const reserveMs = Math.round(performance.now() - reserveStart);
            const sink = new AzureBlockSink(reservation.uploadUrl, {
                blockSize: variant.blockSize,
                concurrency: variant.concurrency,
                startedAt: performance.now()
            });
            const fd = openSync(archivePath, "r");
            const readSize = 4 * 1024 * 1024;
            const uploadStart = performance.now();
            try {
                let position = 0;
                for (;;) {
                    const buffer = Buffer.allocUnsafe(readSize);
                    const count = readSync(fd, buffer, 0, readSize, position);
                    if (count <= 0) break;
                    position += count;
                    await sink.write(count === readSize ? buffer : buffer.subarray(0, count), { owned: true });
                }
                await sink.finish();
            } finally {
                closeSync(fd);
            }
            const uploadMs = Math.round(performance.now() - uploadStart);
            const finalizeStart = performance.now();
            await finalizeCacheEntryV2(key, reservation.version, archiveBytes);
            const finalizeMs = Math.round(performance.now() - finalizeStart);
            const cache = cacheInfoAndDelete(key);
            const internal = sink as any;
            rows.push({
                label: variant.label,
                blockSize: variant.blockSize,
                concurrency: variant.concurrency,
                round,
                uploadMs,
                reserveMs,
                finalizeMs,
                archiveBytes,
                cacheSizeBytes: cache.sizeInBytes ?? null,
                requests: (internal.ids?.length ?? 0) + 1,
                uploadRequestMs: internal.uploadRequestMs ?? null
            });
        }
    }
    return { archivePath: path.basename(archivePath), archiveBytes, zstdPresent, rows };
}

async function runPlaywright(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const structure = analyzeTree(cachePath);
    const variants: VariantSpec[] = [
        { label: "upstream", action: "upstream" },
        { label: "fast-default", action: "fast" },
        { label: "fast-adaptive-off", action: "fast", env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0" } },
        { label: "fast-level3", action: "fast", env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0", FAST_CACHE_ZSTD_LEVEL: "3" } },
        { label: "fast-level1", action: "fast", env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0", FAST_CACHE_ZSTD_LEVEL: "1" } },
        { label: "fast-level3-t0", action: "fast", env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0", FAST_CACHE_ZSTD_LEVEL: "3", FAST_CACHE_ZSTD_THREADS: "0" } },
        { label: "fast-level1-t0", action: "fast", env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0", FAST_CACHE_ZSTD_LEVEL: "1", FAST_CACHE_ZSTD_THREADS: "0" } },
        { label: "fast-level3-block16", action: "fast", env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0", FAST_CACHE_ZSTD_LEVEL: "3", FAST_CACHE_UPLOAD_BLOCK_SIZE: String(16 * 1024 * 1024) } },
        { label: "fast-level3-block64", action: "fast", env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0", FAST_CACHE_ZSTD_LEVEL: "3", FAST_CACHE_UPLOAD_BLOCK_SIZE: String(64 * 1024 * 1024) } },
        { label: "fast-level3-conc4", action: "fast", env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0", FAST_CACHE_ZSTD_LEVEL: "3", CACHE_UPLOAD_CONCURRENCY: "4" } },
        { label: "fast-level3-conc16", action: "fast", env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0", FAST_CACHE_ZSTD_LEVEL: "3", CACHE_UPLOAD_CONCURRENCY: "16" } },
        { label: "fast-level3-syncread", action: "fast", env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0", FAST_CACHE_ZSTD_LEVEL: "3", FAST_CACHE_SYNC_READ: "1" } },
        { label: "fast-default-block64", action: "fast", env: { FAST_CACHE_UPLOAD_BLOCK_SIZE: String(64 * 1024 * 1024) } }
    ];
    const saves: any[] = [];
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 1 ? variants : [...variants].reverse();
        for (const variant of ordered) saves.push(invokeSave(variant, round));
    }

    // Create one fixed compressed archive for upload-only comparisons.
    const zstdProbe = spawnSync(bash, ["-lc", "command -v zstd"], { encoding: "utf8" });
    const zstdBin = zstdProbe.status === 0 ? zstdProbe.stdout.trim() : "";
    const hasZstd = Boolean(zstdBin);
    const archivePath = path.join(diagTmp, hasZstd ? "upload-only.tar.zst" : "upload-only.tar.gz");
    const archiveStart = performance.now();
    const tarCommand = hasZstd
        ? `set -o pipefail; tar --posix -cf - -C ${shellQuote(work)} cache | ${shellQuote(zstdBin)} -q -3 -T0 -o ${shellQuote(archivePath)}`
        : `set -o pipefail; tar --posix -cf - -C ${shellQuote(work)} cache | gzip -1 > ${shellQuote(archivePath)}`;
    const archiveProc = runShell(tarCommand, { timeout: 300000 });
    const archiveCreateMs = Math.round(performance.now() - archiveStart);
    if (archiveProc.status !== 0) {
        throw new Error(`upload-only archive failed: ${(archiveProc.stderr || "").slice(-1000)}`);
    }
    const upload = await uploadOnly(archivePath, hasZstd);
    upload.archiveCreateMs = archiveCreateMs;
    upload.toolProbe = tools;
    const compression = compressionSamples(hasZstd ? zstdBin : null);
    rmSync(archivePath, { force: true });
    return { suite: "playwright", tools, structure, saves, upload, compression };
}

async function runPnpm(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const originalStats = analyzeTree(cachePath);
    const copyPath = path.join(work, "cache-nlink1");
    rmSync(copyPath, { recursive: true, force: true });
    runShell(`cp -a ${shellQuote(cachePath)} ${shellQuote(copyPath)}`);
    const copyStats = analyzeTree(copyPath);
    const variants: VariantSpec[] = [
        { label: "upstream", action: "upstream" },
        { label: "fast-default", action: "fast" },
        { label: "fast-nlink1", action: "fast", inputPath: copyPath },
        { label: "fast-zstd-t0", action: "fast", env: { FAST_CACHE_ZSTD_THREADS: "0" } },
        { label: "fast-native-no-encode", action: "fast", env: { FAST_CACHE_NATIVE_ENCODE: "0" } },
        { label: "fast-js-walk", action: "fast", env: { FAST_CACHE_NATIVE_WALK: "0" } }
    ];
    const saves: any[] = [];
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 1 ? variants : [...variants].reverse();
        for (const variant of ordered) saves.push(invokeSave(variant, round));
    }
    rmSync(copyPath, { recursive: true, force: true });
    return { suite: "pnpm", tools, originalStats, copyStats, saves };
}

async function runHardlink(): Promise<any> {
    runHelper(["warm"]);
    const savedFast = invokeSave({ label: "fast-cache", action: "fast" }, 0, true);
    const savedUpstream = invokeSave({ label: "upstream-cache", action: "upstream" }, 0, true);
    waitForCacheVisible(savedFast.key);
    waitForCacheVisible(savedUpstream.key);
    const variants: Array<{ label: string; action: Variant; env: Record<string, string> }> = [
        { label: "upstream", action: "upstream", env: {} },
        { label: "fast-seq", action: "fast", env: { FAST_CACHE_HARDLINK_CONCURRENCY: "1" } },
        { label: "fast-c8", action: "fast", env: { FAST_CACHE_HARDLINK_CONCURRENCY: "8" } },
        { label: "fast-default", action: "fast", env: {} },
        { label: "fast-c64", action: "fast", env: { FAST_CACHE_HARDLINK_CONCURRENCY: "64" } }
    ];
    const restores: any[] = [];
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 1 ? variants : [...variants].reverse();
        for (const variant of ordered) {
            runHelper(["reset"]);
            const key = variant.action === "upstream" ? savedUpstream.key : savedFast.key;
            const result = invokeRestore(
                variant.label,
                round,
                key,
                variant.env,
                variant.action
            );
            runHelper(["stats-check", `hardlink-${variant.label}-r${round}`]);
            restores.push(result);
        }
    }
    // Verify the restored cache still builds and tests after the parallel path.
    runHelper(["reset"]);
    const verifyRestore = invokeRestore("fast-verify", 1, savedFast.key, {}, "fast");
    runHelper(["stats-check", "hardlink-fast-verify"]);
    runHelper(["measure", "hardlink-verify"]);
    runHelper(["test", "hardlink-verify"]);
    return { suite: "hardlink", savedFast, savedUpstream, restores, verifyRestore };
}

function removeLocalPath(target: string): void {
    if (!existsSync(target)) return;
    const result = spawnSync(bunBin, [removeTs, target], {
        cwd: root,
        env: process.env,
        encoding: "utf8"
    });
    if (result.error || result.status !== 0) {
        rmSync(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
}

/**
 * Compare save compression framing strategies on one warmed cache:
 * current single stream, fixed stream-frame targets 16/32/64/128 MiB,
 * adaptive/structural dynamic target, and upstream for reference.
 *
 * After each save, the warmed source directory is renamed aside while the
 * just-saved archive is restored into the original path, stats-checked,
 * removed and the source renamed back. This reuses the source without a
 * full tree copy and keeps only one remote cache entry per variant/round.
 */
async function runFrames(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const backupPath = path.join(work, "cache-source-backup");
    const variants: VariantSpec[] = [
        {
            label: "fast-single",
            action: "fast",
            env: { FAST_CACHE_STREAM_FRAME_MIB: "0" }
        },
        {
            label: "fast-frame16",
            action: "fast",
            env: { FAST_CACHE_STREAM_FRAME_MIB: "16" }
        },
        {
            label: "fast-frame32",
            action: "fast",
            env: { FAST_CACHE_STREAM_FRAME_MIB: "32" }
        },
        {
            label: "fast-frame64",
            action: "fast",
            env: { FAST_CACHE_STREAM_FRAME_MIB: "64" }
        },
        {
            label: "fast-frame128",
            action: "fast",
            env: { FAST_CACHE_STREAM_FRAME_MIB: "128" }
        },
        {
            label: "fast-dynamic",
            action: "fast",
            env: { FAST_CACHE_STREAM_FRAME_MIB: "dynamic" }
        },
        { label: "upstream", action: "upstream", env: {} }
    ];
    const saves: any[] = [];
    const restores: any[] = [];
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 1 ? variants : [...variants].reverse();
        for (const variant of ordered) {
            const save = invokeSave(variant, round, true);
            const visible = waitForCacheVisible(save.key);
            save.archiveBytes = visible.sizeInBytes ?? null;
            saves.push({ round, ...save });
            console.log(
                `frames save ${variant.label} r${round}: ${save.ms}ms, ${save.archiveBytes} bytes`
            );
            let swapped = false;
            let restore: any;
            try {
                removeLocalPath(backupPath);
                renameSync(cachePath, backupPath);
                swapped = true;
                restore = invokeRestore(
                    variant.label,
                    round,
                    save.key,
                    variant.env,
                    variant.action
                );
                runHelper(["stats-check", `frames-${variant.label}-r${round}`]);
                restores.push({ round, ...restore });
                console.log(`frames restore ${variant.label} r${round}: ${restore.ms}ms`);
            } finally {
                if (swapped) {
                    removeLocalPath(cachePath);
                    if (existsSync(backupPath)) renameSync(backupPath, cachePath);
                }
                cacheInfoAndDelete(save.key);
            }
        }
    }
    return {
        suite: "frames",
        tools,
        variants: variants.map(variant => ({
            label: variant.label,
            action: variant.action,
            env: variant.env ?? {}
        })),
        saves,
        restores
    };
}

function writeAll(fd: number, data: Uint8Array): void {
    let offset = 0;
    while (offset < data.byteLength) {
        const written = writeSync(fd, data, offset, data.byteLength - offset);
        if (written <= 0) throw new Error("short write while downloading archive");
        offset += written;
    }
}

async function downloadArchiveToFile(key: string, outputPath: string): Promise<number> {
    const entry = await v2Client.getCacheEntry(
        key,
        [],
        [cachePath],
        CompressionMethod.ZstdWithoutLong,
        false
    );
    if (!entry) throw new Error(`archive lookup missed key ${key}`);
    const idleTimeoutMs = 30000;
    const concurrency = downloadConcurrency();
    const parallel = concurrency > 1 && isAzureBlobUrl(entry.archiveLocation);
    const stream = parallel
        ? await openRanges(entry.archiveLocation, { concurrency, idleTimeoutMs })
        : await openDownload(entry.archiveLocation, { idleTimeoutMs });
    const fd = openSync(outputPath, "w");
    let bytes = 0;
    try {
        if (stream.first.byteLength > 0) {
            writeAll(fd, stream.first);
            bytes += stream.first.byteLength;
        }
        for await (const chunk of stream.rest) {
            writeAll(fd, chunk);
            bytes += chunk.byteLength;
        }
    } finally {
        closeSync(fd);
    }
    if (stream.contentLength !== undefined && bytes !== stream.contentLength) {
        throw new Error(`archive download size mismatch: expected ${stream.contentLength}, got ${bytes}`);
    }
    return bytes;
}

async function* fileChunks(file: string): AsyncGenerator<Uint8Array> {
    const stream = createReadStream(file, { highWaterMark: 512 * 1024 });
    for await (const chunk of stream) {
        yield chunk as Buffer;
    }
}

function makePdecompressExtractor(archiveBytes: number): TarExtractor {
    const workspaceDir = workspacePath();
    const extractor = new TarExtractor({
        destination: workspaceDir,
        allowedRoots: allowedRootsForPatterns([cachePath], workspaceDir),
        concurrency: parseInt(process.env["FAST_CACHE_EXTRACT_CONCURRENCY"] ?? "64", 10),
        maxBufferedBytes: parseInt(
            process.env["FAST_CACHE_MAX_BUFFERED_BYTES"] ?? String(128 * 1024 * 1024),
            10
        ),
        fastTar: true,
        onWarning: message => console.error(`pdecompress extract warning: ${message}`)
    });
    extractor.setArchiveBytes(archiveBytes);
    return extractor;
}

async function runSingleStreamDecode(
    archivePath: string,
    extractor?: TarExtractor
): Promise<{ ms: number; decompressedBytes: number }> {
    const started = performance.now();
    const decompressor = createDecompressor("zstd");
    if (!decompressor) throw new Error("zstd decompressor unavailable");
    let decompressedBytes = 0;
    const consumer = (async () => {
        for await (const chunk of decompressor) {
            const buffer = chunk as Uint8Array;
            decompressedBytes += buffer.byteLength;
            if (extractor) await extractor.write(buffer);
        }
    })();
    consumer.catch(error => decompressor.destroy(error as Error));
    try {
        for await (const chunk of fileChunks(archivePath)) {
            if (!decompressor.write(chunk)) await waitForDrain(decompressor);
        }
        decompressor.end();
        await consumer;
    } catch (error) {
        decompressor.destroy(error as Error);
        await consumer.catch(() => undefined);
        throw error;
    }
    if (extractor) await extractor.finish();
    return { ms: Math.round(performance.now() - started), decompressedBytes };
}

async function runParallelFrames(
    archivePath: string,
    pool: FrameDecoderPool,
    discard: boolean,
    extractor?: TarExtractor
): Promise<{ ms: number; frames: number; decompressedBytes: number }> {
    const started = performance.now();
    const result = await feedFramedStreamParallel(
        new Uint8Array(0),
        fileChunks(archivePath),
        discard ? undefined : extractor,
        pool,
        { discard }
    );
    if (!discard && extractor) await extractor.finish();
    return {
        ms: Math.round(performance.now() - started),
        frames: result.frames,
        decompressedBytes: result.decompressedBytes
    };
}

/**
 * Parallel decompression-only study:
 *  - create single, 16/32/64 MiB framed archives with the existing save path
 *    once per condition, download each to a local temp file, delete the cache
 *    entry;
 *  - A: current single decompressor + existing TarExtractor writer;
 *  - B: worker-pool parallel frame decode with null sink (discard in worker);
 *  - C: worker-pool parallel frame decode with ordered output into the
 *    existing TarExtractor writer;
 * concurrency 1/2/4/8 across frame sizes 16/32/64 (plus A on single).
 */
async function runPdecompress(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const archiveFiles = new Map<string, string>();
    const archives: any[] = [];
    const results: any[] = [];
    try {
        for (const label of ["single", "16", "32", "64"]) {
            const spec: VariantSpec = {
                label: `pdec-${label}`,
                action: "fast",
                env: { FAST_CACHE_STREAM_FRAME_MIB: label === "single" ? "0" : label }
            };
            const save = invokeSave(spec, 0, true);
            const visible = waitForCacheVisible(save.key);
            const file = path.join(diagTmp, `pdec-${label}.bin`);
            const fileBytes = await downloadArchiveToFile(save.key, file);
            cacheInfoAndDelete(save.key);
            archiveFiles.set(label, file);
            const meta = save.uploadMeta?.meta ?? {};
            archives.push({
                label,
                fileBytes,
                saveMs: save.ms,
                cacheSizeBytes: visible.sizeInBytes ?? null,
                frames: meta.streamFrames ?? null,
                targetBytes: meta.streamFrameTargetBytes ?? null
            });
            console.log(
                `pdec archive ${label}: file=${fileBytes} bytes frames=${meta.streamFrames ?? "single"} target=${meta.streamFrameTargetBytes ?? "-"}`
            );
        }
        // The warmed source is no longer needed; extraction targets cachePath.
        removeLocalPath(cachePath);

        // A: single decompressor on each archive.
        for (let round = 1; round <= rounds; round++) {
            const ordered = round % 2 === 1 ? archives : [...archives].reverse();
            for (const archive of ordered) {
                removeLocalPath(cachePath);
                const extractor = makePdecompressExtractor(archive.fileBytes);
                const measured = await runSingleStreamDecode(archiveFiles.get(archive.label)!, extractor);
                runHelper(["stats-check", `pdec-A-${archive.label}-r${round}`]);
                results.push({
                    archive: archive.label,
                    mode: "A",
                    concurrency: null,
                    round,
                    ...measured,
                    statsOk: true
                });
                console.log(
                    `pdec A ${archive.label} r${round}: ${measured.ms}ms bytes=${measured.decompressedBytes}`
                );
            }
        }
        removeLocalPath(cachePath);

        const framed = archives.filter(archive => archive.label !== "single");
        for (const concurrency of [1, 2, 4, 8]) {
            const pool = new FrameDecoderPool(concurrency);
            try {
                const warm = zstdCompressSync(Buffer.from("pdec-warmup-payload"));
                await Promise.all(
                    Array.from({ length: concurrency }, () => pool.decode(Buffer.from(warm), true))
                );
                for (let round = 1; round <= rounds; round++) {
                    const ordered = round % 2 === 1 ? framed : [...framed].reverse();
                    for (const archive of ordered) {
                        const file = archiveFiles.get(archive.label)!;
                        const modeOrder = round % 2 === 1 ? ["B", "C"] : ["C", "B"];
                        for (const mode of modeOrder) {
                            if (mode === "B") {
                                const measured = await runParallelFrames(file, pool, true);
                                results.push({
                                    archive: archive.label,
                                    mode: "B",
                                    concurrency,
                                    round,
                                    ...measured
                                });
                                console.log(
                                    `pdec B ${archive.label} c${concurrency} r${round}: ${measured.ms}ms frames=${measured.frames}`
                                );
                            } else {
                                removeLocalPath(cachePath);
                                const extractor = makePdecompressExtractor(archive.fileBytes);
                                const measured = await runParallelFrames(file, pool, false, extractor);
                                runHelper([
                                    "stats-check",
                                    `pdec-C-${archive.label}-c${concurrency}-r${round}`
                                ]);
                                results.push({
                                    archive: archive.label,
                                    mode: "C",
                                    concurrency,
                                    round,
                                    ...measured,
                                    statsOk: true
                                });
                                console.log(
                                    `pdec C ${archive.label} c${concurrency} r${round}: ${measured.ms}ms frames=${measured.frames}`
                                );
                                removeLocalPath(cachePath);
                            }
                        }
                    }
                }
            } finally {
                await pool.close();
            }
        }
    } finally {
        removeLocalPath(cachePath);
        for (const file of archiveFiles.values()) rmSync(file, { force: true });
    }
    return { suite: "pdecompress", tools, archives, results };
}

/**
 * Compression ratio/speed study on the exact uncompressed tar stream:
 * - materialize raw tar once from the warmed cache using createArchiveStream;
 * - run zstd CLI variants over the same raw tar through stdin (same streaming
 *   input as the Save path) with the production default thread count;
 * - compare baseline level 3 with larger window logs, long-distance matching
 *   (LDM window 27/29) and higher strategies at level 3.
 */
async function runCompression(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const rawFile = path.join(diagTmp, "compression-raw.tar");
    const outFile = path.join(diagTmp, "compression-out.zst");
    const fd = openSync(rawFile, "w");
    let rawBytes = 0;
    const rawStart = performance.now();
    try {
        const source = createArchiveStream(
            { workspace: workspacePath(), roots: [cachePath] },
            null
        );
        for await (const chunk of source) {
            writeAll(fd, chunk);
            rawBytes += chunk.byteLength;
        }
    } finally {
        closeSync(fd);
    }
    const rawMs = Math.round(performance.now() - rawStart);
    const cpuCount = cpus().length;
    const defaultThreads = process.platform === "darwin"
        ? "0"
        : cpuCount >= 3
            ? String(cpuCount - 1)
            : "0";
    const baseArgs = ["-q", "-3", `-T${defaultThreads}`];
    const variants = [
        { label: "l3", args: baseArgs },
        { label: "wlog24", args: [...baseArgs, "--zstd=wlog=24"] },
        { label: "wlog27", args: [...baseArgs, "--zstd=wlog=27"] },
        { label: "long27", args: [...baseArgs, "--long=27"] },
        { label: "long29", args: [...baseArgs, "--long=29"] },
        { label: "strategy5", args: [...baseArgs, "--zstd=strategy=5"] },
        { label: "strategy6", args: [...baseArgs, "--zstd=strategy=6"] }
    ];
    const results: any[] = [];
    try {
        for (let round = 1; round <= rounds; round++) {
            const ordered = round % 2 === 1 ? variants : [...variants].reverse();
            for (const variant of ordered) {
                rmSync(outFile, { force: true });
                const inputFd = openSync(rawFile, "r");
                const outputFd = openSync(outFile, "w");
                const started = performance.now();
                let proc;
                try {
                    proc = spawnSync("zstd", variant.args, {
                        stdio: [inputFd, outputFd, "ignore"]
                    });
                } finally {
                    closeSync(inputFd);
                    closeSync(outputFd);
                }
                const ms = Math.round(performance.now() - started);
                if (proc.error) throw proc.error;
                if (proc.status !== 0) {
                    throw new Error(`zstd ${variant.label} failed with status ${proc.status}`);
                }
                const bytes = statSync(outFile).size;
                results.push({
                    variant: variant.label,
                    round,
                    ms,
                    bytes,
                    ratioPct: rawBytes > 0 ? Math.round((bytes / rawBytes) * 1000) / 10 : null
                });
                console.log(
                    `compression ${variant.label} r${round}: ${ms}ms ${bytes} bytes ratio=${((bytes / rawBytes) * 100).toFixed(2)}%`
                );
            }
        }
    } finally {
        rmSync(outFile, { force: true });
        rmSync(rawFile, { force: true });
    }
    return {
        suite: "compression",
        tools,
        rawBytes,
        rawMs,
        defaultThreads,
        variants: variants.map(variant => ({ label: variant.label, args: variant.args })),
        results
    };
}

/**
 * LDM vs frame-splitting compatibility and similarity-distance sweep:
 * - materialize raw tar once;
 * - single-stream --long=24..29 window sweep (distance-radius curve);
 * - split raw tar into 16/32/64 MiB independent frames and compress each frame
 *   with L3 and with --long=29 per frame.
 */
async function runFrameLdm(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const rawFile = path.join(diagTmp, "frameldm-raw.tar");
    const outFile = path.join(diagTmp, "frameldm-out.zst");
    const fd = openSync(rawFile, "w");
    let rawBytes = 0;
    const rawStart = performance.now();
    try {
        const source = createArchiveStream(
            { workspace: workspacePath(), roots: [cachePath] },
            null
        );
        for await (const chunk of source) {
            writeAll(fd, chunk);
            rawBytes += chunk.byteLength;
        }
    } finally {
        closeSync(fd);
    }
    const rawMs = Math.round(performance.now() - rawStart);
    const cpuCount = cpus().length;
    const defaultThreads = process.platform === "darwin"
        ? "0"
        : cpuCount >= 3
            ? String(cpuCount - 1)
            : "0";
    const baseArgs = ["-q", "-3", `-T${defaultThreads}`];
    const singleVariants = [
        { label: "single-l3", args: baseArgs },
        ...["24", "25", "26", "27", "28", "29"].map(window => ({
            label: `single-long${window}`,
            args: [...baseArgs, `--long=${window}`]
        }))
    ];
    const frameSpecs = [16, 32, 64].map(mib => ({ mib, bytes: mib * 1024 * 1024 }));
    const results: any[] = [];

    const compressSingle = (args: string[]): { ms: number; bytes: number } => {
        rmSync(outFile, { force: true });
        const inputFd = openSync(rawFile, "r");
        const outputFd = openSync(outFile, "w");
        const started = performance.now();
        let proc;
        try {
            proc = spawnSync("zstd", args, { stdio: [inputFd, outputFd, "ignore"] });
        } finally {
            closeSync(inputFd);
            closeSync(outputFd);
        }
        const ms = Math.round(performance.now() - started);
        if (proc.error) throw proc.error;
        if (proc.status !== 0) throw new Error(`zstd ${args.join(" ")} failed (${proc.status})`);
        const bytes = statSync(outFile).size;
        rmSync(outFile, { force: true });
        return { ms, bytes };
    };

    const compressFrames = (
        frameBytes: number,
        args: string[]
    ): { ms: number; bytes: number; frames: number } => {
        const inputFd = openSync(rawFile, "r");
        let position = 0;
        let bytes = 0;
        let frames = 0;
        const started = performance.now();
        try {
            while (position < rawBytes) {
                const length = Math.min(frameBytes, rawBytes - position);
                const buffer = Buffer.allocUnsafe(length);
                let filled = 0;
                while (filled < length) {
                    const count = readSync(inputFd, buffer, filled, length - filled, position + filled);
                    if (count <= 0) throw new Error("unexpected EOF reading raw tar for frames");
                    filled += count;
                }
                position += length;
                const proc = spawnSync("zstd", args, {
                    input: buffer,
                    maxBuffer: Math.max(32 * 1024 * 1024, frameBytes * 2 + 4 * 1024 * 1024)
                });
                if (proc.error) throw proc.error;
                if (proc.status !== 0) throw new Error(`frame zstd failed (${proc.status})`);
                bytes += proc.stdout.byteLength;
                frames++;
            }
        } finally {
            closeSync(inputFd);
        }
        return { ms: Math.round(performance.now() - started), bytes, frames };
    };

    try {
        for (let round = 1; round <= rounds; round++) {
            const tasks: Array<{ kind: "single" | "frame"; label: string; args: string[]; frameBytes?: number; mib?: number }> = [
                ...singleVariants.map(variant => ({
                    kind: "single" as const,
                    label: variant.label,
                    args: variant.args
                })),
                ...frameSpecs.flatMap(spec => [
                    {
                        kind: "frame" as const,
                        label: `frames${spec.mib}-l3`,
                        args: baseArgs,
                        frameBytes: spec.bytes,
                        mib: spec.mib
                    },
                    {
                        kind: "frame" as const,
                        label: `frames${spec.mib}-long29`,
                        args: [...baseArgs, "--long=29"],
                        frameBytes: spec.bytes,
                        mib: spec.mib
                    }
                ])
            ];
            const ordered = round % 2 === 1 ? tasks : [...tasks].reverse();
            for (const task of ordered) {
                if (task.kind === "single") {
                    const measured = compressSingle(task.args);
                    results.push({
                        kind: "single",
                        variant: task.label,
                        round,
                        ms: measured.ms,
                        bytes: measured.bytes,
                        ratioPct: Math.round((measured.bytes / rawBytes) * 1000) / 10
                    });
                    console.log(
                        `frameldm ${task.label} r${round}: ${measured.bytes} bytes (${((measured.bytes / rawBytes) * 100).toFixed(2)}%) ${measured.ms}ms`
                    );
                } else {
                    const measured = compressFrames(task.frameBytes!, task.args);
                    results.push({
                        kind: "frame",
                        variant: task.label,
                        frameMiB: task.mib,
                        round,
                        ms: measured.ms,
                        frames: measured.frames,
                        bytes: measured.bytes,
                        ratioPct: Math.round((measured.bytes / rawBytes) * 1000) / 10
                    });
                    console.log(
                        `frameldm ${task.label} r${round}: ${measured.bytes} bytes (${((measured.bytes / rawBytes) * 100).toFixed(2)}%) frames=${measured.frames} ${measured.ms}ms`
                    );
                }
            }
        }
    } finally {
        rmSync(outFile, { force: true });
        rmSync(rawFile, { force: true });
    }
    return {
        suite: "frame-ldm",
        tools,
        rawBytes,
        rawMs,
        defaultThreads,
        results
    };
}

/**
 * Actual cache-service restore validation of parallel frame decompression:
 * create one archive per frame size (single/16/32/64) and reuse the same
 * entry across restore-action variants, alternating order across rounds.
 * Every restore is stats-checked; source cache is swapped aside while the
 * restored target is measured and then restored.
 */
async function runRestoreParallel(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const backupPath = path.join(work, "cache-source-backup");
    const archives: any[] = [];
    const results: any[] = [];
    try {
        for (const label of ["single", "16", "32", "64"]) {
            const spec: VariantSpec = {
                label: `restpar-${label}`,
                action: "fast",
                env: { FAST_CACHE_STREAM_FRAME_MIB: label === "single" ? "0" : label }
            };
            const save = invokeSave(spec, 0, true);
            const visible = waitForCacheVisible(save.key);
            const archiveBytes = visible.sizeInBytes ?? null;
            const meta = save.uploadMeta?.meta ?? {};
            archives.push({
                label,
                key: save.key,
                saveMs: save.ms,
                archiveBytes,
                frames: meta.streamFrames ?? null
            });
            console.log(
                `restpar archive ${label}: bytes=${archiveBytes} frames=${meta.streamFrames ?? "single"}`
            );
            const variants: Array<{ label: string; concurrency: number | null; env: Record<string, string> }> =
                label === "single"
                    ? [{ label: "current", concurrency: null, env: {} }]
                    : label === "64"
                        ? [
                              { label: "current", concurrency: null, env: {} },
                              {
                                  label: "par4",
                                  concurrency: 4,
                                  env: { FAST_CACHE_PARALLEL_DECOMPRESS: "4" }
                              }
                          ]
                        : [
                              { label: "current", concurrency: null, env: {} },
                              {
                                  label: "par2",
                                  concurrency: 2,
                                  env: { FAST_CACHE_PARALLEL_DECOMPRESS: "2" }
                              },
                              {
                                  label: "par4",
                                  concurrency: 4,
                                  env: { FAST_CACHE_PARALLEL_DECOMPRESS: "4" }
                              }
                          ];
            try {
                for (let round = 1; round <= rounds; round++) {
                    const ordered = round % 2 === 1 ? variants : [...variants].reverse();
                    for (const variant of ordered) {
                        removeLocalPath(backupPath);
                        renameSync(cachePath, backupPath);
                        try {
                            const restoreLabel = `${label}-${variant.label}`;
                            const restore = invokeRestore(
                                restoreLabel,
                                round,
                                save.key,
                                variant.env,
                                "fast"
                            );
                            runHelper([
                                "stats-check",
                                `restpar-${label}-${variant.label}-r${round}`
                            ]);
                            results.push({
                                archive: label,
                                archiveBytes,
                                variant: variant.label,
                                concurrency: variant.concurrency,
                                round,
                                ms: restore.ms,
                                metrics: restore.metrics
                            });
                            console.log(
                                `restpar restore ${label}/${variant.label} r${round}: ${restore.ms}ms`
                            );
                        } finally {
                            removeLocalPath(cachePath);
                            if (existsSync(backupPath)) renameSync(backupPath, cachePath);
                        }
                    }
                }
            } finally {
                cacheInfoAndDelete(save.key);
            }
        }
    } finally {
        removeLocalPath(cachePath);
    }
    return { suite: "restore-parallel", tools, archives, results };
}

/**
 * Tar entry placement experiment A-G across key zstd compression settings.
 * Raw tar is materialized once, then each placement writes a reordered copy
 * (preserving every byte/header, hardlink/dir/duplicate dependencies) and is
 * compressed across single/framed, level 1/3, no-LDM/LDM settings.
 */
async function runPlacement(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const rawFile = path.join(diagTmp, "placement-raw.tar");
    const outFile = path.join(diagTmp, "placement-out.zst");
    const fd = openSync(rawFile, "w");
    let rawBytes = 0;
    const rawStart = performance.now();
    try {
        const source = createArchiveStream(
            { workspace: workspacePath(), roots: [cachePath] },
            null
        );
        for await (const chunk of source) {
            writeAll(fd, chunk);
            rawBytes += chunk.byteLength;
        }
    } finally {
        closeSync(fd);
    }
    const rawMs = Math.round(performance.now() - rawStart);
    const cpuCount = cpus().length;
    const defaultThreads = process.platform === "darwin"
        ? "0"
        : cpuCount >= 3
            ? String(cpuCount - 1)
            : "0";
    interface PConfig {
        label: string;
        kind: "single" | "frame";
        level: 1 | 3;
        ldm: number | null;
        frameMiB?: number;
        args: string[];
    }
    const makeArgs = (level: number, ldm: number | null): string[] => [
        "-q",
        `-${level}`,
        `-T${defaultThreads}`,
        ...(ldm === null ? [] : [`--long=${ldm}`])
    ];
    const configs: PConfig[] = [
        { label: "single-l1", kind: "single", level: 1, ldm: null, args: makeArgs(1, null) },
        { label: "single-l3", kind: "single", level: 3, ldm: null, args: makeArgs(3, null) },
        { label: "single-l3-long24", kind: "single", level: 3, ldm: 24, args: makeArgs(3, 24) },
        { label: "single-l3-long27", kind: "single", level: 3, ldm: 27, args: makeArgs(3, 27) },
        { label: "single-l3-long28", kind: "single", level: 3, ldm: 28, args: makeArgs(3, 28) },
        { label: "single-l3-long29", kind: "single", level: 3, ldm: 29, args: makeArgs(3, 29) }
    ];
    for (const [frameMiB, longLog] of [[16, 24], [32, 25], [64, 26]] as const) {
        configs.push(
            {
                label: `frames${frameMiB}-l3`,
                kind: "frame",
                level: 3,
                ldm: null,
                frameMiB,
                args: makeArgs(3, null)
            },
            {
                label: `frames${frameMiB}-l1`,
                kind: "frame",
                level: 1,
                ldm: null,
                frameMiB,
                args: makeArgs(1, null)
            },
            {
                label: `frames${frameMiB}-l3-long${longLog}`,
                kind: "frame",
                level: 3,
                ldm: longLog,
                frameMiB,
                args: makeArgs(3, longLog)
            }
        );
    }
    const results: any[] = [];
    const placements: any[] = [];
    const compressSingle = (file: string, args: string[]): { ms: number; bytes: number } => {
        rmSync(outFile, { force: true });
        const inputFd = openSync(file, "r");
        const outputFd = openSync(outFile, "w");
        const started = performance.now();
        let proc;
        try {
            proc = spawnSync("zstd", args, { stdio: [inputFd, outputFd, "ignore"] });
        } finally {
            closeSync(inputFd);
            closeSync(outputFd);
        }
        const ms = Math.round(performance.now() - started);
        if (proc.error) throw proc.error;
        if (proc.status !== 0) throw new Error(`zstd ${args.join(" ")} failed (${proc.status})`);
        const bytes = statSync(outFile).size;
        rmSync(outFile, { force: true });
        return { ms, bytes };
    };
    const compressFrames = (
        file: string,
        fileBytes: number,
        frameBytes: number,
        args: string[]
    ): { ms: number; bytes: number; frames: number } => {
        const inputFd = openSync(file, "r");
        let position = 0;
        let bytes = 0;
        let frames = 0;
        const started = performance.now();
        try {
            while (position < fileBytes) {
                const length = Math.min(frameBytes, fileBytes - position);
                const buffer = Buffer.allocUnsafe(length);
                let filled = 0;
                while (filled < length) {
                    const count = readSync(inputFd, buffer, filled, length - filled, position + filled);
                    if (count <= 0) throw new Error("unexpected EOF reading placed tar");
                    filled += count;
                }
                position += length;
                const proc = spawnSync("zstd", args, {
                    input: buffer,
                    maxBuffer: Math.max(32 * 1024 * 1024, frameBytes * 2 + 4 * 1024 * 1024)
                });
                if (proc.error) throw proc.error;
                if (proc.status !== 0) throw new Error(`frame zstd failed (${proc.status})`);
                bytes += proc.stdout.byteLength;
                frames++;
            }
        } finally {
            closeSync(inputFd);
        }
        return { ms: Math.round(performance.now() - started), bytes, frames };
    };
    try {
        for (const method of PLACEMENT_METHODS) {
            const placedFile = method === "A"
                ? rawFile
                : path.join(diagTmp, `placement-${method}.tar`);
            let plan: any;
            if (method === "A") {
                plan = {
                    method,
                    rawBytes,
                    recordCount: 0,
                    scanMs: 0,
                    fingerprintMs: 0,
                    sortMs: 0,
                    writeMs: 0,
                    totalMs: 0
                };
            } else {
                plan = applyPlacement(rawFile, placedFile, method as PlacementMethod);
            }
            plan.description = PLACEMENT_DESCRIPTIONS[method as PlacementMethod];
            plan.rawCreationMs = rawMs;
            plan.fullArchiveGenerationMs = rawMs + plan.totalMs;
            placements.push(plan);
            console.log(
                `placement ${method}: records=${plan.recordCount} scan=${plan.scanMs}ms fp=${plan.fingerprintMs}ms sort=${plan.sortMs}ms write=${plan.writeMs}ms total=${plan.totalMs}ms components=${plan.components ?? "-"}`
            );
            try {
                for (let round = 1; round <= rounds; round++) {
                    const ordered = round % 2 === 1 ? configs : [...configs].reverse();
                    for (const config of ordered) {
                        const measured = config.kind === "single"
                            ? compressSingle(placedFile, config.args)
                            : compressFrames(placedFile, rawBytes, config.frameMiB! * 1024 * 1024, config.args);
                        results.push({
                            placement: method,
                            config: config.label,
                            kind: config.kind,
                            level: config.level,
                            ldm: config.ldm,
                            frameMiB: config.frameMiB ?? null,
                            round,
                            ms: measured.ms,
                            bytes: measured.bytes,
                            frames: (measured as any).frames ?? null,
                            ratioPct: Math.round((measured.bytes / rawBytes) * 1000) / 10
                        });
                    }
                }
            } finally {
                if (method !== "A") rmSync(placedFile, { force: true });
            }
        }
    } finally {
        rmSync(outFile, { force: true });
        rmSync(rawFile, { force: true });
        for (const method of PLACEMENT_METHODS) {
            if (method !== "A") rmSync(path.join(diagTmp, `placement-${method}.tar`), { force: true });
        }
    }
    return {
        suite: "placement",
        tools,
        rawBytes,
        rawMs,
        defaultThreads,
        configs: configs.map(config => ({
            label: config.label,
            kind: config.kind,
            level: config.level,
            ldm: config.ldm,
            frameMiB: config.frameMiB ?? null,
            args: config.args
        })),
        placements,
        results
    };
}

/**
 * Actual Save+Restore action validation for the LDM candidates that looked
 * promising in the ratio study: baseline vs --long=27 vs --long=29, with the
 * same warmed source swap as runFrames and stats-check after every restore.
 */
async function runLongStudy(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const backupPath = path.join(work, "cache-source-backup");
    const baseEnv = { FAST_CACHE_ADAPTIVE_COMPRESSION: "0" };
    const variants: VariantSpec[] = [
        { label: "fast-l3", action: "fast", env: { ...baseEnv } },
        { label: "fast-long27", action: "fast", env: { ...baseEnv, FAST_CACHE_ZSTD_LONG: "27" } },
        { label: "fast-long28", action: "fast", env: { ...baseEnv, FAST_CACHE_ZSTD_LONG: "28" } },
        { label: "fast-long29", action: "fast", env: { ...baseEnv, FAST_CACHE_ZSTD_LONG: "29" } }
    ];
    const saves: any[] = [];
    const restores: any[] = [];
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 1 ? variants : [...variants].reverse();
        for (const variant of ordered) {
            const save = invokeSave(variant, round, true);
            const visible = waitForCacheVisible(save.key);
            save.archiveBytes = visible.sizeInBytes ?? null;
            saves.push({ round, ...save });
            console.log(
                `longstudy save ${variant.label} r${round}: ${save.ms}ms bytes=${save.archiveBytes}`
            );
            let swapped = false;
            let restore: any;
            try {
                removeLocalPath(backupPath);
                renameSync(cachePath, backupPath);
                swapped = true;
                restore = invokeRestore(
                    variant.label,
                    round,
                    save.key,
                    variant.env,
                    variant.action
                );
                runHelper(["stats-check", `longstudy-${variant.label}-r${round}`]);
                restores.push({ round, ...restore });
                console.log(`longstudy restore ${variant.label} r${round}: ${restore.ms}ms`);
            } finally {
                if (swapped) {
                    removeLocalPath(cachePath);
                    if (existsSync(backupPath)) renameSync(backupPath, cachePath);
                }
                cacheInfoAndDelete(save.key);
            }
        }
    }
    return {
        suite: "longstudy",
        tools,
        variants: variants.map(variant => ({
            label: variant.label,
            action: variant.action,
            env: variant.env ?? {}
        })),
        saves,
        restores
    };
}

let failure: string | undefined;
let payload: any;
try {
    if (suite === "playwright") payload = await runPlaywright();
    else if (suite === "pnpm") payload = await runPnpm();
    else if (suite === "hardlink") payload = await runHardlink();
    else if (suite === "frames") payload = await runFrames();
    else if (suite === "pdecompress") payload = await runPdecompress();
    else if (suite === "compression") payload = await runCompression();
    else if (suite === "longstudy") payload = await runLongStudy();
    else if (suite === "restore-parallel") payload = await runRestoreParallel();
    else if (suite === "frame-ldm") payload = await runFrameLdm();
    else if (suite === "placement") payload = await runPlacement();
    else throw new Error(`unknown DIAG_SUITE ${suite}`);
} catch (error) {
    failure = String((error as Error)?.stack || error);
    console.error(failure);
    process.exitCode = 1;
} finally {
    try {
        cleanupPrefix();
    } catch (error) {
        console.error(`cleanup failed: ${error}`);
    }
    const host = existsSync(path.join(resultsDir, "host.json"))
        ? JSON.parse(readFileSync(path.join(resultsDir, "host.json"), "utf8"))
        : null;
    const out = {
        schema: 1,
        suite,
        ecosystem,
        platform,
        evalId,
        runId,
        runAttempt,
        rounds,
        host,
        failure: failure || null,
        finishedAt: new Date().toISOString(),
        ...(payload || {})
    };
    writeFileSync(path.join(diagDir, "result.json"), JSON.stringify(out, null, 2) + "\n");
    console.log(`wrote ${path.join(diagDir, "result.json")}`);
}
