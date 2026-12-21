/**
 * Targeted diagnostics for the v0.2.0 defeat conditions.
 * Invoked by the local Node action with EVAL_SCRIPT=diag.ts; inherits the
 * runner's cache service credentials.
 */
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
    appendFileSync,
    closeSync,
    createReadStream,
    existsSync,
    linkSync,
    lstatSync,
    mkdirSync,
    openSync,
    readdirSync,
    readFileSync,
    readSync,
    renameSync,
    rmSync,
    statSync,
    unlinkSync,
    writeFileSync,
    writeSync
} from "node:fs";
import * as path from "node:path";
import { cpus } from "node:os";
import { zstdCompressSync } from "node:zlib";

import { AzureBlockSink, openDownload } from "../../src/cache/http";
import { downloadConcurrency, isAzureBlobUrl, openRanges } from "../../src/cache/ranges";
import { createCacheEntryV2, finalizeCacheEntryV2, v2Client } from "../../src/cache/v2";
import { streamArchive } from "../../src/cache/save";
import { detectCompressionMethod, getCacheVersion } from "../../src/cache/version";
import { CompressionMethod } from "../../src/constants";
import { createDecompressor, waitForDrain } from "../../src/archive/compression";
import { SINGLE_STREAM_MARKER } from "../../src/archive/framed";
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

function runHelper(args: string[], extraEnv: Record<string, string> = {}): void {
    const result = spawnSync(bash, [evalSh, ...args], {
        cwd: root,
        env: { ...process.env, ECOSYSTEM: ecosystem, PLATFORM: platform, ...extraEnv },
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
                totals.bytes += info.size;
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

async function runPnpmStructure(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const storeDir = path.join(cachePath, "pnpm-store");
    const pnpmProbe = runShell(
        "pnpm --version && pnpm store path 2>&1 || true",
        {
            env: {
                PNPM_STORE_DIR: storeDir,
                npm_config_store_dir: storeDir,
                PNPM_HOME: path.join(work, "build", "pnpm-home")
            }
        }
    );
    const cacheTopEntries = readdirSync(cachePath).sort().map(name => {
        const full = path.join(cachePath, name);
        const stat = lstatSync(full);
        return {
            name,
            kind: stat.isDirectory() ? "dir" : stat.isSymbolicLink() ? "symlink" : stat.isFile() ? "file" : "other",
            size: stat.size
        };
    });
    const storeTop: string[] = [];
    if (existsSync(storeDir)) {
        for (const name of readdirSync(storeDir).sort()) {
            const full = path.join(storeDir, name);
            const kind = lstatSync(full).isDirectory() ? "dir" : "file";
            storeTop.push(`${name}(${kind})`);
        }
    }

    interface FileStat {
        rel: string;
        absolute: string;
        size: number;
        inoKey: string;
        nlink: number;
    }
    const files: FileStat[] = [];
    const totals = {
        entries: 0,
        dirs: 0,
        symlinks: 0,
        other: 0,
        regularFiles: 0,
        logicalBytes: 0
    };
    const prefixMap = new Map<string, { files: number; bytes: number; dirs: number }>();
    const extensionMap = new Map<string, { files: number; bytes: number }>();
    const inodeMap = new Map<string, { count: number; size: number; paths: string[] }>();
    const sizeBuckets = new Map<number, { files: number; bytes: number }>();
    const samplePaths: string[] = [];
    const stack = [cachePath];
    while (stack.length > 0) {
        const dir = stack.pop()!;
        let names: string[];
        try {
            names = readdirSync(dir);
        } catch {
            continue;
        }
        names.sort();
        for (const name of names) {
            const full = path.join(dir, name);
            let stat;
            try {
                stat = lstatSync(full);
            } catch {
                continue;
            }
            totals.entries++;
            const rel = path.relative(cachePath, full).split(path.sep).join("/");
            if (samplePaths.length < 24) samplePaths.push(rel);
            if (stat.isDirectory()) {
                totals.dirs++;
                stack.push(full);
                const parts = rel.split("/");
                const key = parts.slice(0, Math.min(4, parts.length)).join("/");
                const entry = prefixMap.get(key) ?? { files: 0, bytes: 0, dirs: 0 };
                entry.dirs++;
                prefixMap.set(key, entry);
            } else if (stat.isSymbolicLink()) {
                totals.symlinks++;
            } else if (stat.isFile()) {
                totals.regularFiles++;
                totals.logicalBytes += stat.size;
                const inoKey = `${stat.dev}:${stat.ino}`;
                files.push({ rel, absolute: full, size: stat.size, inoKey, nlink: stat.nlink });
                const parts = rel.split("/");
                const prefixKey = parts.slice(0, Math.min(4, parts.length)).join("/");
                const prefix = prefixMap.get(prefixKey) ?? { files: 0, bytes: 0, dirs: 0 };
                prefix.files++;
                prefix.bytes += stat.size;
                prefixMap.set(prefixKey, prefix);
                const base = parts[parts.length - 1].toLowerCase();
                const dot = base.lastIndexOf(".");
                const extension = dot > 0 ? base.slice(dot + 1) : dot === 0 ? base : "";
                const ext = extensionMap.get(extension) ?? { files: 0, bytes: 0 };
                ext.files++;
                ext.bytes += stat.size;
                extensionMap.set(extension, ext);
                const bucket = stat.size <= 0 ? 0 : Math.floor(Math.log2(stat.size));
                const sizeEntry = sizeBuckets.get(bucket) ?? { files: 0, bytes: 0 };
                sizeEntry.files++;
                sizeEntry.bytes += stat.size;
                sizeBuckets.set(bucket, sizeEntry);
                const inode = inodeMap.get(inoKey) ?? { count: 0, size: stat.size, paths: [] };
                inode.count++;
                if (inode.paths.length < 6) inode.paths.push(rel);
                inodeMap.set(inoKey, inode);
            } else {
                totals.other++;
            }
        }
    }

    // Hash every distinct inode once, then aggregate duplicates by path and by content.
    const inodeHashes = new Map<string, { hash: string; size: number; inoPaths: number }>();
    const hashBuffer = Buffer.alloc(1024 * 1024);
    for (const [inoKey, inode] of inodeMap) {
        const firstPath = inode.paths[0];
        const full = path.join(cachePath, firstPath);
        const hash = createHash("sha256");
        const fd = openSync(full, "r");
        try {
            for (;;) {
                const count = readSync(fd, hashBuffer, 0, hashBuffer.length, null);
                if (count <= 0) break;
                hash.update(hashBuffer.subarray(0, count));
            }
        } finally {
            closeSync(fd);
        }
        inodeHashes.set(inoKey, { hash: hash.digest("hex"), size: inode.size, inoPaths: inode.count });
    }
    const byHashAll = new Map<string, { files: number; bytes: number; size: number; paths: string[]; inodes: Set<string> }>();
    const byHashInodes = new Map<string, { inodes: number; bytes: number; size: number; paths: string[] }>();
    let hardlinkExtraEntries = 0;
    let hardlinkExtraBytes = 0;
    for (const inode of inodeMap.values()) {
        hardlinkExtraEntries += Math.max(0, inode.count - 1);
        hardlinkExtraBytes += Math.max(0, inode.count - 1) * inode.size;
    }
    for (const [inoKey, inode] of inodeMap) {
        const info = inodeHashes.get(inoKey)!;
        const all = byHashAll.get(info.hash) ?? { files: 0, bytes: 0, size: info.size, paths: [], inodes: new Set<string>() };
        all.files += info.inoPaths;
        all.bytes += info.size * info.inoPaths;
        for (const p of inode.paths) if (all.paths.length < 6) all.paths.push(p);
        all.inodes.add(inoKey);
        byHashAll.set(info.hash, all);
        const distinct = byHashInodes.get(info.hash) ?? { inodes: 0, bytes: 0, size: info.size, paths: [] };
        distinct.inodes += 1;
        distinct.bytes += info.size;
        for (const p of inode.paths) if (distinct.paths.length < 6) distinct.paths.push(p);
        byHashInodes.set(info.hash, distinct);
    }
    let duplicateExtraFiles = 0;
    let duplicateExtraBytes = 0;
    let duplicateGroups = 0;
    let distinctInodeDuplicateGroups = 0;
    let distinctInodeDuplicateBytes = 0;
    let uniqueDistinctBytes = 0;
    for (const group of byHashAll.values()) {
        if (group.files > 1) {
            duplicateGroups++;
            duplicateExtraFiles += group.files - 1;
            duplicateExtraBytes += (group.files - 1) * group.size;
            uniqueDistinctBytes += group.size;
        } else {
            uniqueDistinctBytes += group.size;
        }
    }
    for (const group of byHashInodes.values()) {
        if (group.inodes > 1) {
            distinctInodeDuplicateGroups++;
            distinctInodeDuplicateBytes += group.bytes - group.size;
        }
    }
    const topDuplicateGroups = [...byHashInodes.entries()]
        .filter(([, group]) => group.inodes > 1)
        .sort((a, b) => b[1].bytes - a[1].bytes)
        .slice(0, 15)
        .map(([hash, group]) => ({
            hash: hash.slice(0, 16),
            inodes: group.inodes,
            size: group.size,
            wastedBytes: group.bytes - group.size,
            paths: group.paths
        }));

    // Sampled MinHash-LSH clustering: how much of the store looks similar.
    const parent = Array.from({ length: files.length }, (_, i) => i);
    const find = (x: number): number => {
        let current = x;
        while (parent[current] !== current) {
            parent[current] = parent[parent[current]];
            current = parent[current];
        }
        return current;
    };
    const union = (a: number, b: number): void => {
        const ra = find(a);
        const rb = find(b);
        if (ra !== rb) parent[rb] = ra;
    };
    const hash32 = (data: Uint8Array): number => {
        const bun = (globalThis as { Bun?: { hash?: { xxHash32?: (input: Uint8Array) => number } } }).Bun;
        if (bun?.hash?.xxHash32) return bun.hash.xxHash32(data) >>> 0;
        let h = 2166136261;
        for (let i = 0; i < data.length; i++) {
            h ^= data[i];
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    };
    const signatures: Array<number[] | undefined> = new Array(files.length);
    let sampledFiles = 0;
    let sampledBytes = 0;
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.size <= 0) continue;
        const chunk = 4096;
        const offsets = [...new Set([0, Math.floor(file.size / 3), Math.floor((file.size * 2) / 3), Math.max(0, file.size - chunk)])];
        const hashes: number[] = [];
        const fd = openSync(file.absolute, "r");
        try {
            for (const offset of offsets) {
                const length = Math.min(chunk, file.size - offset);
                if (length <= 0) continue;
                const buffer = Buffer.allocUnsafe(length);
                const read = readSync(fd, buffer, 0, length, offset);
                if (read > 0) hashes.push(hash32(buffer.subarray(0, read)));
            }
        } finally {
            closeSync(fd);
        }
        if (hashes.length === 0) continue;
        hashes.sort((a, b) => a - b);
        signatures[i] = hashes;
        sampledFiles++;
        sampledBytes += file.size;
    }
    for (let band = 0; band < 4; band++) {
        const start = band * 2;
        const buckets = new Map<string, number>();
        for (let i = 0; i < files.length; i++) {
            const sig = signatures[i];
            if (!sig || sig.length < start + 2) continue;
            const key = `${sig[start]},${sig[start + 1]}`;
            const existing = buckets.get(key);
            if (existing === undefined) buckets.set(key, i);
            else union(existing, i);
        }
    }
    const components = new Map<number, number[]>();
    for (let i = 0; i < files.length; i++) {
        if (!signatures[i]) continue;
        const root = find(i);
        const list = components.get(root);
        if (list) list.push(i);
        else components.set(root, [i]);
    }
    let similarComponents = 0;
    let similarFiles = 0;
    let similarBytes = 0;
    let maxComponentFiles = 0;
    const similarByExtension = new Map<string, { files: number; bytes: number }>();
    const topSimilar = [...components.values()]
        .filter(members => members.length > 1)
        .map(members => {
            const bytes = members.reduce((sum, i) => sum + files[i].size, 0);
            const extMap = new Map<string, number>();
            for (const i of members) {
                const base = files[i].rel.split("/").pop()!.toLowerCase();
                const dot = base.lastIndexOf(".");
                const ext = dot > 0 ? base.slice(dot + 1) : "";
                extMap.set(ext, (extMap.get(ext) ?? 0) + 1);
            }
            const topExt = [...extMap.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
            return {
                files: members.length,
                bytes,
                topExtension: topExt,
                samplePaths: members.slice(0, 4).map(i => files[i].rel),
                maxSize: Math.max(...members.map(i => files[i].size))
            };
        })
        .sort((a, b) => b.bytes - a.bytes);
    for (const component of components.values()) {
        if (component.length <= 1) continue;
        similarComponents++;
        maxComponentFiles = Math.max(maxComponentFiles, component.length);
        for (const index of component) {
            similarFiles++;
            similarBytes += files[index].size;
            const base = files[index].rel.split("/").pop()!.toLowerCase();
            const dot = base.lastIndexOf(".");
            const ext = dot > 0 ? base.slice(dot + 1) : "";
            const entry = similarByExtension.get(ext) ?? { files: 0, bytes: 0 };
            entry.files++;
            entry.bytes += files[index].size;
            similarByExtension.set(ext, entry);
        }
    }

    const roundMiB = (bytes: number): number => Math.round((bytes / 1048576) * 100) / 100;
    const topEntries = (map: Map<string, { files: number; bytes: number; dirs?: number }>, limit: number) =>
        [...map.entries()]
            .sort((a, b) => b[1].bytes - a[1].bytes || b[1].files - a[1].files)
            .slice(0, limit)
            .map(([key, value]) => ({
                key,
                files: value.files,
                dirs: value.dirs ?? 0,
                mib: roundMiB(value.bytes),
                bytes: value.bytes
            }));
    const prefixesDepth = new Map<string, { files: number; bytes: number; dirs: number }>();
    for (const file of files) {
        const parts = file.rel.split("/");
        for (const depth of [1, 2, 3]) {
            const key = `d${depth}:${parts.slice(0, Math.min(depth, parts.length)).join("/")}`;
            const entry = prefixesDepth.get(key) ?? { files: 0, bytes: 0, dirs: 0 };
            entry.files++;
            entry.bytes += file.size;
            prefixesDepth.set(key, entry);
        }
    }
    const pnpmVersionLine = (pnpmProbe.stdout || "").trim().split(/\r?\n/).filter(Boolean);
    return {
        suite: "pnpm-structure",
        tools,
        pnpmVersion: pnpmVersionLine[0] ?? null,
        pnpmStorePathOutput: pnpmVersionLine.slice(1).join("\n"),
        pnpmProbeStderr: (pnpmProbe.stderr || "").slice(0, 1000),
        cachePath,
        storeDir,
        cacheTopEntries,
        storeTop,
        samplePaths,
        totals,
        uniqueInodes: inodeMap.size,
        hardlinkExtraEntries,
        hardlinkExtraBytes,
        hardlinkExtraMiB: roundMiB(hardlinkExtraBytes),
        content: {
            uniqueContentHashes: byHashAll.size,
            duplicateGroups,
            duplicateExtraFiles,
            duplicateExtraBytes,
            duplicateExtraMiB: roundMiB(duplicateExtraBytes),
            duplicateExtraRatioPct: totals.logicalBytes
                ? Math.round((duplicateExtraBytes / totals.logicalBytes) * 1000) / 10
                : 0,
            uniqueContentBytes: uniqueDistinctBytes,
            distinctInodeDuplicateGroups,
            distinctInodeDuplicateBytes,
            distinctInodeDuplicateMiB: roundMiB(distinctInodeDuplicateBytes),
            distinctInodeDuplicateRatioPct: totals.logicalBytes
                ? Math.round((distinctInodeDuplicateBytes / totals.logicalBytes) * 1000) / 10
                : 0,
            topDuplicateGroups
        },
        prefixesTop: topEntries(prefixesDepth, 30),
        prefixesByDepth: {
            d1: [...prefixesDepth.entries()]
                .filter(([key]) => key.startsWith("d1:"))
                .sort((a, b) => b[1].bytes - a[1].bytes)
                .map(([key, value]) => ({ key: key.slice(3), files: value.files, mib: roundMiB(value.bytes), bytes: value.bytes })),
            d2: [...prefixesDepth.entries()]
                .filter(([key]) => key.startsWith("d2:"))
                .sort((a, b) => b[1].bytes - a[1].bytes)
                .slice(0, 30)
                .map(([key, value]) => ({ key: key.slice(3), files: value.files, mib: roundMiB(value.bytes), bytes: value.bytes })),
            d3: [...prefixesDepth.entries()]
                .filter(([key]) => key.startsWith("d3:"))
                .sort((a, b) => b[1].bytes - a[1].bytes)
                .slice(0, 30)
                .map(([key, value]) => ({ key: key.slice(3), files: value.files, mib: roundMiB(value.bytes), bytes: value.bytes }))
        },
        extensionsTop: topEntries(extensionMap, 25),
        sizeBuckets: [...sizeBuckets.entries()]
            .sort((a, b) => a[0] - b[0])
            .map(([bucket, value]) => ({
                bucket,
                minBytes: bucket === 0 ? 0 : 2 ** bucket,
                files: value.files,
                mib: roundMiB(value.bytes)
            })),
        largestFiles: [...files]
            .sort((a, b) => b.size - a.size)
            .slice(0, 20)
            .map(file => ({ rel: file.rel, size: file.size, mib: roundMiB(file.size) })),
        similar: {
            sampledFiles,
            sampledBytes,
            sampledMiB: roundMiB(sampledBytes),
            components: components.size,
            similarComponents,
            similarityComponentFileRatioPct: sampledFiles
                ? Math.round((similarFiles / sampledFiles) * 1000) / 10
                : 0,
            similarityComponentByteRatioPct: sampledBytes
                ? Math.round((similarBytes / sampledBytes) * 1000) / 10
                : 0,
            maxComponentFiles,
            similarByExtension: topEntries(similarByExtension, 15),
            topSimilar: topSimilar.slice(0, 20)
        }
    };
}

/**
 * Low-cost single-pass ordering comparison using the research ordered writer
 * (no intermediate raw tar), plus archive ratios under single-stream zstd.
 */
async function spawnWithTreeRss(
    command: string,
    args: string[],
    options: { cwd: string; env: NodeJS.ProcessEnv }
): Promise<{
    status: number | null;
    stdout: string;
    stderr: string;
    ms: number;
    peakTreeRssBytes: number | null;
    peakChildRssBytes: number | null;
}> {
    const started = performance.now();
    options.env = { ...options.env, FAST_CACHE_SPAWN_EPOCH_MS: String(Date.now()) };
    const child = spawn(command, args, {
        cwd: options.cwd,
        env: options.env,
        stdio: ["ignore", "pipe", "pipe"]
    });
    let stdout = "";
    let stderr = "";
    child.stdout?.on("data", chunk => {
        stdout += String(chunk);
        if (stdout.length > 1024 * 1024) stdout = stdout.slice(-1024 * 1024);
    });
    child.stderr?.on("data", chunk => {
        stderr += String(chunk);
        if (stderr.length > 1024 * 1024) stderr = stderr.slice(-1024 * 1024);
    });
    let peakTree = 0;
    let peakChild = 0;
    const sample = (): void => {
        if (process.platform === "win32") return;
        const rootPid = child.pid;
        if (!rootPid) return;
        const ps = spawnSync("ps", ["-axo", "pid=,ppid=,rss=,comm="], { encoding: "utf8" });
        if (ps.status !== 0) return;
        const rows = new Map<number, { ppid: number; rss: number; comm: string }>();
        for (const line of (ps.stdout || "").split(/\r?\n/)) {
            const match = /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(.*)$/.exec(line);
            if (!match) continue;
            rows.set(Number(match[1]), {
                ppid: Number(match[2]),
                rss: Number(match[3]) * 1024,
                comm: match[4]
            });
        }
        const children = new Map<number, number[]>();
        for (const [pid, row] of rows) {
            const list = children.get(row.ppid);
            if (list) list.push(pid);
            else children.set(row.ppid, [pid]);
        }
        let total = 0;
        const stack = [rootPid];
        const seen = new Set<number>();
        while (stack.length) {
            const pid = stack.pop()!;
            if (seen.has(pid)) continue;
            seen.add(pid);
            const row = rows.get(pid);
            if (!row) continue;
            total += row.rss;
            if (pid !== rootPid && row.rss > peakChild) peakChild = row.rss;
            for (const next of children.get(pid) ?? []) stack.push(next);
        }
        if (total > peakTree) peakTree = total;
    };
    const timer = setInterval(sample, 100);
    timer.unref?.();
    let exit: { code: number | null; signal: NodeJS.Signals | null };
    try {
        exit = await new Promise((resolve, reject) => {
            child.once("error", reject);
            child.once("close", (code, signal) => resolve({ code, signal }));
        });
    } finally {
        clearInterval(timer);
        sample();
    }
    const ms = Math.round(performance.now() - started);
    return {
        status: exit.code,
        stdout,
        stderr,
        ms,
        peakTreeRssBytes: process.platform === "win32" || peakTree === 0 ? null : peakTree,
        peakChildRssBytes: process.platform === "win32" || peakChild === 0 ? null : peakChild
    };
}

async function invokeSaveMeasured(
    spec: VariantSpec,
    round: number,
    keepCacheEntry = true
): Promise<any> {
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
    const run = await spawnWithTreeRss(nodeBin, [entrypoint], { cwd: workspace, env });
    if (run.status !== 0) {
        throw new Error(`${spec.label} save failed (${run.status}):\n${run.stderr.slice(-2000)}`);
    }
    const metrics = spec.action === "fast" ? trimMetrics(readJsonl(metricsFile)) : null;
    const cache = keepCacheEntry ? {} : cacheInfoAndDelete(key);
    return {
        label: spec.label,
        action: spec.action,
        round,
        key,
        ms: run.ms,
        treePeakRssBytes: run.peakTreeRssBytes,
        childPeakRssBytes: run.peakChildRssBytes,
        archiveBytes: cache.sizeInBytes ?? null,
        uploadMeta: metrics
            ? metrics
                  .filter((m: any) => m.meta && m.meta.uploadBytes !== undefined)
                  .map((m: any) => ({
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

async function invokeRestoreMeasured(
    label: string,
    round: number,
    key: string,
    extraEnv: Record<string, string> = {},
    action = "fast"
): Promise<any> {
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
    const run = await spawnWithTreeRss(nodeBin, [entrypoint], { cwd: workspace, env });
    if (run.status !== 0) {
        throw new Error(`${label} restore failed (${run.status}):\nstdout=${run.stdout.slice(-2000)}\nstderr=${run.stderr.slice(-2000)}`);
    }
    const outputText = readFileSync(output, "utf8");
    if (!/cache-hit(?:=|<<[^\n]+\n)true/m.test(outputText)) {
        throw new Error(
            `${label} restore did not report cache-hit=true (output=${JSON.stringify(outputText)})`
        );
    }
    const metrics = action === "fast" ? trimMetrics(readJsonl(metricsFile)) : null;
    const totalMetric = metrics && metrics.length
        ? metrics.reduce(
              (acc: any, m: any) => ({
                  cpuUserMs: (acc?.cpuUserMs ?? 0) + (m.cpuUserMs ?? 0),
                  cpuSystemMs: (acc?.cpuSystemMs ?? 0) + (m.cpuSystemMs ?? 0),
                  peakRssBytes: Math.max(acc?.peakRssBytes ?? 0, m.peakRssBytes ?? 0)
              }),
              null
          )
        : null;
    const meta = metrics && metrics.length
        ? Object.assign({}, ...metrics.map((m: any) => m.meta || {}))
        : null;
    return {
        label,
        action,
        round,
        key,
        ms: run.ms,
        treePeakRssBytes: run.peakTreeRssBytes,
        childPeakRssBytes: run.peakChildRssBytes,
        metrics: totalMetric,
        spans: metrics && metrics.length ? metrics[0].spans ?? null : null,
        bytes: metrics && metrics.length ? metrics[0].bytes ?? null : null,
        meta
    };
}

async function runActionVariants(
    suiteName: string,
    variants: VariantSpec[]
): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const backupPath = path.join(work, "cache-source-backup");
    const saves: any[] = [];
    const restores: any[] = [];
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 1 ? variants : [...variants].reverse();
        for (const variant of ordered) {
            const save = await invokeSaveMeasured(variant, round, true);
            const visible = waitForCacheVisible(save.key);
            save.archiveBytes = visible.sizeInBytes ?? null;
            saves.push(save);
            console.log(
                `${suiteName} save ${variant.label} r${round}: ${save.ms}ms bytes=${save.archiveBytes} rss=${save.treePeakRssBytes}`
            );
            let swapped = false;
            let restore: any;
            try {
                removeLocalPath(backupPath);
                renameSync(cachePath, backupPath);
                swapped = true;
                restore = await invokeRestoreMeasured(
                    variant.label,
                    round,
                    save.key,
                    variant.env ?? {},
                    variant.action
                );
                runHelper(["stats-check", `${suiteName}-${variant.label}-r${round}`]);
                restores.push(restore);
                console.log(
                    `${suiteName} restore ${variant.label} r${round}: ${restore.ms}ms rss=${restore.treePeakRssBytes}`
                );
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
        suite: suiteName,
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

function cloneCacheInfo(): { path: string; exists: boolean; files: number; bytes: number } {
    const storeDir = path.join(cachePath, "pnpm-store");
    const candidates = existsSync(storeDir)
        ? readdirSync(storeDir).sort().map(v => path.join(storeDir, v, "dir-clone-cache"))
        : [];
    const cloneDir = candidates.find(candidate => existsSync(candidate)) ?? path.join(storeDir, "v11", "dir-clone-cache");
    if (!existsSync(cloneDir)) {
        return { path: cloneDir, exists: false, files: 0, bytes: 0 };
    }
    const stats = analyzeTree(cloneDir);
    return { path: cloneDir, exists: true, files: stats.files, bytes: stats.bytes };
}

function removeCloneCache(): { removed: boolean; files: number; bytes: number } {
    const info = cloneCacheInfo();
    if (!info.exists) return { removed: false, files: 0, bytes: 0 };
    rmSync(info.path, { recursive: true, force: true });
    return { removed: true, files: info.files, bytes: info.bytes };
}

function dedupExactFiles(root: string): {
    duplicateFiles: number;
    duplicateBytes: number;
    groups: number;
    hashMs: number;
    linkMs: number;
} {
    const started = performance.now();
    const files: Array<{ rel: string; absolute: string; size: number }> = [];
    const stack = [root];
    while (stack.length > 0) {
        const dir = stack.pop()!;
        let names: string[];
        try {
            names = readdirSync(dir);
        } catch {
            continue;
        }
        for (const name of names) {
            const full = path.join(dir, name);
            let stat;
            try {
                stat = lstatSync(full);
            } catch {
                continue;
            }
            if (stat.isDirectory()) stack.push(full);
            else if (stat.isFile()) {
                files.push({
                    rel: path.relative(root, full).split(path.sep).join("/"),
                    absolute: full,
                    size: stat.size
                });
            }
        }
    }
    files.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0));
    const bySize = new Map<number, Array<{ rel: string; absolute: string; size: number }>>();
    for (const file of files) {
        const list = bySize.get(file.size);
        if (list) list.push(file);
        else bySize.set(file.size, [file]);
    }
    const hashes = new Map<string, string>();
    const buffer = Buffer.alloc(1024 * 1024);
    let hashMs = 0;
    for (const list of bySize.values()) {
        if (list.length < 2) continue;
        const hashStart = performance.now();
        for (const file of list) {
            const hash = createHash("sha256");
            const fd = openSync(file.absolute, "r");
            try {
                for (;;) {
                    const count = readSync(fd, buffer, 0, buffer.length, null);
                    if (count <= 0) break;
                    hash.update(buffer.subarray(0, count));
                }
            } finally {
                closeSync(fd);
            }
            hashes.set(file.rel, hash.digest("hex"));
        }
        hashMs += performance.now() - hashStart;
    }
    const firstByHash = new Map<string, { rel: string; absolute: string; size: number }>();
    const linkStart = performance.now();
    let duplicateFiles = 0;
    let duplicateBytes = 0;
    const groups = new Set<string>();
    for (const file of files) {
        const hash = hashes.get(file.rel);
        if (!hash) continue;
        const canonical = firstByHash.get(hash);
        if (!canonical) {
            firstByHash.set(hash, file);
            continue;
        }
        if (canonical.absolute === file.absolute) continue;
        try {
            unlinkSync(file.absolute);
            linkSync(canonical.absolute, file.absolute);
            duplicateFiles++;
            duplicateBytes += file.size;
            groups.add(hash);
        } catch (error) {
            console.error(`dedup link failed for ${file.absolute}: ${(error as Error).message}`);
        }
    }
    return {
        duplicateFiles,
        duplicateBytes,
        groups: groups.size,
        hashMs: Math.round(hashMs),
        linkMs: Math.round(performance.now() - linkStart)
    };
}

async function runPnpmTargets(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const variants: Array<{
        label: string;
        env: Record<string, string>;
        prepare?: "no-clone-cache" | "dedup";
    }> = [
        { label: "A-full-store", env: {} },
        { label: "B-no-clone-cache", env: {}, prepare: "no-clone-cache" },
        { label: "C-import-hardlink", env: { PNPM_PACKAGE_IMPORT_METHOD: "hardlink" } },
        { label: "C-import-copy", env: { PNPM_PACKAGE_IMPORT_METHOD: "copy" } },
        { label: "D-dedup-hardlink", env: {}, prepare: "dedup" },
        {
            label: "D-dedup-clone",
            env: { FAST_CACHE_CLONE_HARDLINKS: "1" },
            prepare: "dedup"
        }
    ];
    const saves: any[] = [];
    const restores: any[] = [];
    const installs: any[] = [];
    const tests: any[] = [];
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 1 ? variants : [...variants].reverse();
        for (const variant of ordered) {
            const label = `target-${variant.label}-r${round}`;
            runHelper(["reset"]);
            const warmStart = performance.now();
            runHelper(["warm"], variant.env);
            const warmMs = Math.round(performance.now() - warmStart);
            let prepared: Record<string, unknown> = {};
            if (variant.prepare === "no-clone-cache") {
                const before = cloneCacheInfo();
                const removed = removeCloneCache();
                prepared = {
                    cloneCacheBefore: before,
                    cloneCacheRemoved: removed
                };
            } else if (variant.prepare === "dedup") {
                const before = cloneCacheInfo();
                const dedup = dedupExactFiles(cachePath);
                prepared = {
                    cloneCacheBefore: before,
                    dedup
                };
            }
            const storeTree = analyzeTree(cachePath);
            const cloneCache = cloneCacheInfo();
            runHelper(["snapshot", label]);
            const spec: VariantSpec = {
                label: variant.label,
                action: "fast",
                env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0", ...variant.env }
            };
            const save = await invokeSaveMeasured(spec, round, true);
            const visible = waitForCacheVisible(save.key);
            save.archiveBytes = visible.sizeInBytes ?? null;
            save.warmMs = warmMs;
            save.prepared = prepared;
            save.storeTree = storeTree;
            save.cloneCacheAfterPrepare = cloneCache;
            saves.push(save);
            console.log(
                `pnpm-targets save ${variant.label} r${round}: ${save.ms}ms bytes=${save.archiveBytes} warm=${warmMs}ms store=${storeTree.files}/${storeTree.bytes}`
            );
            let restored: any;
            try {
                runHelper(["reset"]);
                restored = await invokeRestoreMeasured(
                    variant.label,
                    round,
                    save.key,
                    variant.env,
                    "fast"
                );
                runHelper(["stats-check", label]);
                const installStart = performance.now();
                runHelper(["measure", label], variant.env);
                const installMs = Math.round(performance.now() - installStart);
                const builds = readJsonl(path.join(resultsDir, "builds.jsonl"));
                const build = builds.findLast((entry: any) => entry.label === label);
                const buildRecordedMs = typeof build?.ms === "number" ? build.ms : installMs;
                installs.push({
                    label: variant.label,
                    round,
                    ms: buildRecordedMs,
                    wallMs: installMs,
                    variant: variant.label
                });
                const testStart = performance.now();
                runHelper(["test", label], variant.env);
                tests.push({
                    label: variant.label,
                    round,
                    ms: Math.round(performance.now() - testStart)
                });
                restores.push({ ...restored, restorePlusInstallMs: restored.ms + buildRecordedMs });
                console.log(
                    `pnpm-targets restore/install ${variant.label} r${round}: restore=${restored.ms}ms install+build=${buildRecordedMs}ms`
                );
            } finally {
                cacheInfoAndDelete(save.key);
            }
        }
    }
    return {
        suite: "pnpm-targets",
        tools,
        variants: variants.map(variant => ({
            label: variant.label,
            env: variant.env,
            prepare: variant.prepare ?? null
        })),
        saves,
        restores,
        installs,
        tests
    };
}

async function runRestoreTuning(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const variants: Array<{ label: string; env: Record<string, string>; warm: boolean }> = [
        { label: "baseline", env: {}, warm: true },
        { label: "native-write", env: { FAST_CACHE_NATIVE_WRITE: "1" }, warm: false },
        { label: "fast-parent", env: { FAST_CACHE_FAST_PARENT: "1" }, warm: false },
        { label: "sync-limit-1m", env: { FAST_CACHE_SYNC_EXTRACT_LIMIT: "1048576" }, warm: false },
        { label: "write-workers-0", env: { FAST_CACHE_WRITE_WORKERS: "0" }, warm: false },
        { label: "write-workers-2", env: { FAST_CACHE_WRITE_WORKERS: "2" }, warm: false },
        {
            label: "skip-identical",
            env: { FAST_CACHE_SKIP_IDENTICAL: "1" },
            warm: true
        }
    ];
    const saveSpec: VariantSpec = {
        label: "restore-tuning-base",
        action: "fast",
        env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0" }
    };
    const save = await invokeSaveMeasured(saveSpec, 1, true);
    const visible = waitForCacheVisible(save.key);
    save.archiveBytes = visible.sizeInBytes ?? null;
    console.log(`restore-tuning save ${save.ms}ms bytes=${save.archiveBytes}`);
    const restores: any[] = [];
    try {
        for (let round = 1; round <= rounds; round++) {
            const ordered = round % 2 === 1 ? variants : [...variants].reverse();
            for (const variant of ordered) {
                removeLocalPath(cachePath);
                const fresh = await invokeRestoreMeasured(
                    `${variant.label}-fresh`,
                    round,
                    save.key,
                    variant.env,
                    "fast"
                );
                runHelper(["stats-check", `restore-tuning-${variant.label}-fresh-r${round}`]);
                restores.push({
                    ...fresh,
                    variant: variant.label,
                    condition: "fresh",
                    statsCheck: `fresh-${round}`
                });
                console.log(
                    `restore-tuning ${variant.label} fresh r${round}: ${fresh.ms}ms skipped=${fresh.meta?.identicalSkipped ?? 0}`
                );
                if (variant.warm) {
                    const warm = await invokeRestoreMeasured(
                        `${variant.label}-warm`,
                        round,
                        save.key,
                        variant.env,
                        "fast"
                    );
                    runHelper(["stats-check", `restore-tuning-${variant.label}-warm-r${round}`]);
                    restores.push({
                        ...warm,
                        variant: variant.label,
                        condition: "warm",
                        statsCheck: `warm-${round}`
                    });
                    console.log(
                        `restore-tuning ${variant.label} warm r${round}: ${warm.ms}ms skipped=${warm.meta?.identicalSkipped ?? 0}`
                    );
                }
            }
        }
    } finally {
        cacheInfoAndDelete(save.key);
        removeLocalPath(cachePath);
    }
    return {
        suite: "restore-tuning",
        tools,
        variants: variants.map(variant => ({
            label: variant.label,
            env: variant.env,
            warm: variant.warm
        })),
        save: {
            label: save.label,
            ms: save.ms,
            archiveBytes: save.archiveBytes,
            treePeakRssBytes: save.treePeakRssBytes
        },
        restores
    };
}

const SAVE_TUNING_TARGETS = new Set([
    "playwright-linux-x64",
    "playwright-linux-arm64",
    "playwright-macos",
    "python-linux-x64",
    "python-linux-arm64",
    "python-macos",
    "c-linux-x64",
    "c-linux-arm64",
    "c-macos",
    "java-linux-x64",
    "java-linux-arm64",
    "java-macos",
    "npm-macos",
    "ruby-macos",
    "pnpm-linux-x64",
    "pnpm-linux-arm64",
    "pnpm-macos"
]);

async function runSaveTuning(): Promise<any> {
    const condition = `${ecosystem}-${platform}`;
    if (!SAVE_TUNING_TARGETS.has(condition)) {
        return { suite: "save-tuning", skipped: true, reason: "not in P0 save target set" };
    }
    runHelper(["warm"]);
    const tools = probeTools();
    const base = { FAST_CACHE_ADAPTIVE_COMPRESSION: "0" };
    const variants: VariantSpec[] = [
        { label: "upstream", action: "upstream", env: {} },
        { label: "fast-l3", action: "fast", env: { ...base } },
        { label: "fast-l1", action: "fast", env: { ...base, FAST_CACHE_ZSTD_LEVEL: "1" } },
        {
            label: "fast-c16",
            action: "fast",
            env: { ...base, CACHE_UPLOAD_CONCURRENCY: "16" }
        },
        {
            label: "fast-c32",
            action: "fast",
            env: { ...base, CACHE_UPLOAD_CONCURRENCY: "32" }
        },
        {
            label: "fast-c64",
            action: "fast",
            env: { ...base, CACHE_UPLOAD_CONCURRENCY: "64" }
        },
        {
            label: "fast-c32-t2",
            action: "fast",
            env: {
                ...base,
                CACHE_UPLOAD_CONCURRENCY: "32",
                FAST_CACHE_ZSTD_THREADS: "2"
            }
        },
        {
            label: "fast-c32-t0",
            action: "fast",
            env: {
                ...base,
                CACHE_UPLOAD_CONCURRENCY: "32",
                FAST_CACHE_ZSTD_THREADS: "0"
            }
        },
        {
            label: "fast-b8c16",
            action: "fast",
            env: {
                ...base,
                CACHE_UPLOAD_CONCURRENCY: "16",
                FAST_CACHE_UPLOAD_BLOCK_SIZE: String(8 * 1024 * 1024)
            }
        },
        {
            label: "fast-preall16",
            action: "fast",
            env: {
                ...base,
                FAST_CACHE_PRECONNECT_ALL: "1",
                FAST_CACHE_PRECONNECT_COUNT: "16"
            }
        },
        {
            label: "fast-nativewalk",
            action: "fast",
            env: { ...base, FAST_CACHE_NATIVE_WALK: "1" }
        }
    ];
    const saves: any[] = [];
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 1 ? variants : [...variants].reverse();
        for (const variant of ordered) {
            const save = await invokeSaveMeasured(variant, round, true);
            const visible = waitForCacheVisible(save.key);
            save.archiveBytes = visible.sizeInBytes ?? null;
            cacheInfoAndDelete(save.key);
            saves.push(save);
            console.log(
                `save-tuning ${variant.label} r${round}: ${save.ms}ms bytes=${save.archiveBytes}`
            );
        }
    }
    return {
        suite: "save-tuning",
        tools,
        variants: variants.map(variant => ({
            label: variant.label,
            action: variant.action,
            env: variant.env ?? {}
        })),
        saves
    };
}

async function timedStage<T>(fn: () => Promise<T>): Promise<{
    result: T;
    wallMs: number;
    cpuUserMs: number;
    cpuSystemMs: number;
}> {
    const before = process.cpuUsage();
    const started = performance.now();
    const result = await fn();
    const cpu = process.cpuUsage(before);
    return {
        result,
        wallMs: Math.round(performance.now() - started),
        cpuUserMs: Math.round(cpu.user / 1000),
        cpuSystemMs: Math.round(cpu.system / 1000)
    };
}

async function* stripOwnMarker(
    source: AsyncIterable<Uint8Array>,
    stats?: { strippedBytes: number }
): AsyncGenerator<Uint8Array> {
    const marker = SINGLE_STREAM_MARKER;
    let pending: Uint8Array[] = [];
    let total = 0;
    let decided = false;
    for await (const chunk of source) {
        if (decided) {
            yield chunk;
            continue;
        }
        pending.push(chunk);
        total += chunk.byteLength;
        if (total < marker.byteLength) continue;
        const buffer = Buffer.concat(pending);
        pending = [];
        decided = true;
        if (
            buffer.byteLength >= marker.byteLength &&
            buffer.subarray(0, marker.byteLength).equals(marker)
        ) {
            if (stats) stats.strippedBytes = marker.byteLength;
            if (buffer.byteLength > marker.byteLength) {
                yield buffer.subarray(marker.byteLength);
            }
        } else {
            yield buffer;
        }
    }
    if (!decided && pending.length > 0) {
        yield Buffer.concat(pending);
    }
}

async function measureDownloadDecompress(
    key: string,
    options: { decompress: boolean }
): Promise<any> {
    const lookupStart = performance.now();
    const entry = await v2Client.getCacheEntry(
        key,
        [],
        [cachePath],
        CompressionMethod.ZstdWithoutLong,
        false
    );
    const lookupMs = Math.round(performance.now() - lookupStart);
    if (!entry) throw new Error(`restore-stages lookup missed key ${key}`);
    const connectStart = performance.now();
    const idleTimeoutMs = 30000;
    const concurrency = downloadConcurrency();
    const parallel = concurrency > 1 && isAzureBlobUrl(entry.archiveLocation);
    const stream = parallel
        ? await openRanges(entry.archiveLocation, { concurrency, idleTimeoutMs })
        : await openDownload(entry.archiveLocation, { idleTimeoutMs });
    const connectMs = Math.round(performance.now() - connectStart);
    const source = (async function* () {
        if (stream.first.byteLength > 0) yield stream.first;
        for await (const chunk of stream.rest) yield chunk;
    })();
    const stageStart = performance.now();
    let inputBytes = 0;
    let outputBytes = 0;
    const markerStats = { strippedBytes: 0 };
    if (!options.decompress) {
        for await (const chunk of source) inputBytes += chunk.byteLength;
    } else {
        const decompressor = createDecompressor("zstd");
        if (!decompressor) throw new Error("zstd decompressor unavailable");
        const consumer = (async () => {
            for await (const chunk of decompressor) {
                outputBytes += (chunk as Uint8Array).byteLength;
            }
        })();
        consumer.catch(error => decompressor.destroy(error as Error));
        try {
            for await (const chunk of stripOwnMarker(source, markerStats)) {
                inputBytes += chunk.byteLength;
                if (!decompressor.write(chunk)) await waitForDrain(decompressor);
            }
            decompressor.end();
            await consumer;
        } catch (error) {
            decompressor.destroy(error as Error);
            await consumer.catch(() => undefined);
            throw error;
        }
    }
    const stageMs = Math.round(performance.now() - stageStart);
    if (
        stream.contentLength !== undefined &&
        inputBytes + markerStats.strippedBytes !== stream.contentLength
    ) {
        throw new Error(
            `restore-stages size mismatch: expected ${stream.contentLength}, got ${inputBytes + markerStats.strippedBytes}`
        );
    }
    return {
        lookupMs,
        connectMs,
        stageMs,
        totalMs: lookupMs + connectMs + stageMs,
        inputBytes,
        outputBytes,
        markerBytes: markerStats.strippedBytes,
        parallel,
        concurrency: stream.concurrency ?? concurrency,
        contentLength: stream.contentLength ?? null
    };
}

async function extractLocalArchiveTo(
    archivePath: string,
    destination: string,
    allowedRoots: string[]
): Promise<{ stats: any; archiveBytes: number }> {
    const size = statSync(archivePath).size;
    const decompressor = createDecompressor("zstd");
    if (!decompressor) throw new Error("zstd decompressor unavailable");
    const extractor = new TarExtractor({
        destination,
        allowedRoots,
        concurrency: parseInt(process.env["FAST_CACHE_EXTRACT_CONCURRENCY"] ?? "64", 10),
        maxBufferedBytes: parseInt(
            process.env["FAST_CACHE_MAX_BUFFERED_BYTES"] ?? String(128 * 1024 * 1024),
            10
        ),
        fastTar: true,
        onWarning: message => console.error(`restore-stages extract warning: ${message}`)
    });
    extractor.setArchiveBytes(size);
    const consumer = (async () => {
        for await (const chunk of decompressor) {
            await extractor.write(chunk as Uint8Array);
        }
    })();
    consumer.catch(error => decompressor.destroy(error as Error));
    try {
        const chunks = (async function* () {
            for await (const chunk of fileChunks(archivePath)) yield chunk;
        })();
        for await (const chunk of stripOwnMarker(chunks)) {
            if (!decompressor.write(chunk)) await waitForDrain(decompressor);
        }
        decompressor.end();
        await consumer;
        const stats = await extractor.finish();
        return { stats, archiveBytes: size };
    } catch (error) {
        decompressor.destroy(error as Error);
        await consumer.catch(() => undefined);
        throw error;
    }
}


class LocalDiscardSink {
    private bytes = 0;
    async write(chunk: Uint8Array): Promise<void> {
        this.bytes += chunk.byteLength;
    }
    async finish(): Promise<{ size: number }> {
        return { size: this.bytes };
    }
}

async function runSaveLocal(): Promise<any> {
    const condition = `${ecosystem}-${platform}`;
    if (!SAVE_TUNING_TARGETS.has(condition)) {
        return { suite: "save-local", skipped: true, reason: "not in P0 save target set" };
    }
    runHelper(["warm"]);
    const tools = probeTools();
    const base = { FAST_CACHE_ADAPTIVE_COMPRESSION: "0" };
    const variants: Array<{ label: string; env: Record<string, string> }> = [
        { label: "l3", env: { ...base } },
        { label: "l1", env: { ...base, FAST_CACHE_ZSTD_LEVEL: "1" } },
        { label: "l2", env: { ...base, FAST_CACHE_ZSTD_LEVEL: "2" } },
        { label: "long29", env: { ...base, FAST_CACHE_ZSTD_LONG: "29" } },
        {
            label: "long29-l1",
            env: { ...base, FAST_CACHE_ZSTD_LEVEL: "1", FAST_CACHE_ZSTD_LONG: "29" }
        },
        { label: "t0", env: { ...base, FAST_CACHE_ZSTD_THREADS: "0" } },
        { label: "t2", env: { ...base, FAST_CACHE_ZSTD_THREADS: "2" } }
    ];
    if (platform === "macos") {
        variants.push(
            {
                label: "sync-read",
                env: { ...base, FAST_CACHE_SYNC_READ: "1" }
            },
            {
                label: "nativewalk",
                env: { ...base, FAST_CACHE_NATIVE_WALK: "1" }
            }
        );
    }
    const method = detectCompressionMethod();
    const roots = [cachePath];
    const workspace = workspacePath();
    const saves: any[] = [];
    const appliedKeys = new Set(variants.flatMap(v => Object.keys(v.env)));
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 1 ? variants : [...variants].reverse();
        for (const variant of ordered) {
            const savedEnv: Record<string, string | undefined> = {};
            for (const key of appliedKeys) savedEnv[key] = process.env[key];
            Object.assign(process.env, variant.env);
            try {
                const sink = new LocalDiscardSink();
                const started = performance.now();
                const result = await streamArchive(roots, workspace, method, sink, () => undefined);
                const ms = Math.round(performance.now() - started);
                saves.push({ label: variant.label, round, ms, bytes: result.size });
                console.log(`save-local ${variant.label} r${round}: ${ms}ms bytes=${result.size}`);
            } finally {
                for (const key of appliedKeys) {
                    if (savedEnv[key] === undefined) delete process.env[key];
                    else process.env[key] = savedEnv[key];
                }
            }
        }
    }
    return {
        suite: "save-local",
        tools,
        variants: variants.map(v => ({ label: v.label, env: v.env })),
        saves
    };
}

async function runRestoreStages(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const workParent = path.dirname(cachePath);
    const stageEnv = { GITHUB_WORKSPACE: workParent };
    const saveSpec: VariantSpec = {
        label: "stages-base",
        action: "fast",
        env: { FAST_CACHE_ADAPTIVE_COMPRESSION: "0", ...stageEnv }
    };
    const save = await invokeSaveMeasured(saveSpec, 1, true);
    const visible = waitForCacheVisible(save.key);
    save.archiveBytes = visible.sizeInBytes ?? null;
    const upstreamSaveSpec: VariantSpec = {
        label: "stages-upstream-base",
        action: "upstream",
        env: stageEnv
    };
    const upstreamSave = await invokeSaveMeasured(upstreamSaveSpec, 1, true);
    const upstreamVisible = waitForCacheVisible(upstreamSave.key);
    upstreamSave.archiveBytes = upstreamVisible.sizeInBytes ?? null;
    const archiveFile = path.join(diagTmp, "restore-stages-archive.zst");
    rmSync(archiveFile, { force: true });
    const localArchiveBytes = await downloadArchiveToFile(save.key, archiveFile);
    console.log(`restore-stages saved ${save.archiveBytes} bytes local=${localArchiveBytes}`);
    let altRoot = path.join(workParent, "alt-tmp");
    let altOnTmpfs = false;
    if (process.platform === "linux" && existsSync("/dev/shm")) {
        altRoot = path.join("/dev/shm", `fc-restore-stages-${runId}-${runAttempt}`);
        altOnTmpfs = true;
    }
    const expected = JSON.parse(readFileSync(path.join(resultsDir, "expected.json"), "utf8"));
    const stages: any[] = [];
    try {
        for (let round = 1; round <= rounds; round++) {
            const cases = ["A", "U", "B", "C", "D", "E"];
            const ordered = round % 2 === 1 ? cases : [...cases].reverse();
            for (const kind of ordered) {
                if (kind === "A") {
                    removeLocalPath(cachePath);
                    const restore = await invokeRestoreMeasured(
                        "stages-A",
                        round,
                        save.key,
                        stageEnv,
                        "fast"
                    );
                    runHelper(["stats-check", `restore-stages-A-r${round}`]);
                    stages.push({
                        round,
                        kind,
                        wallMs: restore.ms,
                        cpuUserMs: restore.metrics?.cpuUserMs ?? null,
                        cpuSystemMs: restore.metrics?.cpuSystemMs ?? null,
                        treePeakRssBytes: restore.treePeakRssBytes,
                        spans: restore.spans,
                        bytes: restore.bytes,
                        meta: restore.meta
                    });
                    console.log(`restore-stages A r${round}: ${restore.ms}ms`);
                    continue;
                }
                if (kind === "U") {
                    removeLocalPath(cachePath);
                    const restore = await invokeRestoreMeasured(
                        "stages-U",
                        round,
                        upstreamSave.key,
                        stageEnv,
                        "upstream"
                    );
                    runHelper(["stats-check", `restore-stages-U-r${round}`]);
                    stages.push({
                        round,
                        kind,
                        wallMs: restore.ms,
                        treePeakRssBytes: restore.treePeakRssBytes
                    });
                    console.log(`restore-stages U r${round}: ${restore.ms}ms`);
                    continue;
                }
                if (kind === "B" || kind === "C") {
                    const cpuBefore = process.cpuUsage();
                    const measured = await measureDownloadDecompress(save.key, {
                        decompress: kind === "C"
                    });
                    const cpu = process.cpuUsage(cpuBefore);
                    stages.push({
                        round,
                        kind,
                        ...measured,
                        cpuUserMs: Math.round(cpu.user / 1000),
                        cpuSystemMs: Math.round(cpu.system / 1000)
                    });
                    console.log(
                        `restore-stages ${kind} r${round}: ${measured.totalMs}ms (lookup=${measured.lookupMs}, connect=${measured.connectMs}, stage=${measured.stageMs})`
                    );
                    continue;
                }
                if (kind === "D") {
                    removeLocalPath(cachePath);
                    const timed = await timedStage(async () => {
                        const result = await extractLocalArchiveTo(archiveFile, workParent, [
                            cachePath
                        ]);
                        return result;
                    });
                    runHelper(["stats-check", `restore-stages-D-r${round}`]);
                    stages.push({
                        round,
                        kind,
                        wallMs: timed.wallMs,
                        cpuUserMs: timed.cpuUserMs,
                        cpuSystemMs: timed.cpuSystemMs,
                        files: timed.result.stats.files,
                        directories: timed.result.stats.directories,
                        symlinks: timed.result.stats.symlinks,
                        hardlinks: timed.result.stats.hardlinks,
                        entries: timed.result.stats.entries,
                        archiveBytes: timed.result.archiveBytes
                    });
                    console.log(`restore-stages D r${round}: ${timed.wallMs}ms`);
                    continue;
                }
                // E: local archive extraction to tmpfs/alternate location.
                removeLocalPath(altRoot);
                mkdirSync(altRoot, { recursive: true });
                const altCache = path.join(altRoot, "cache");
                const timed = await timedStage(async () =>
                    extractLocalArchiveTo(archiveFile, altRoot, [altCache])
                );
                const altTree = analyzeTree(altCache);
                const matches =
                    altTree.files === expected.files &&
                    altTree.dirs === expected.dirs &&
                    altTree.symlinks === expected.symlinks &&
                    altTree.bytes === expected.bytes;
                if (!matches) {
                    throw new Error(
                        `restore-stages E tree mismatch: ${JSON.stringify({ altTree, expected })}`
                    );
                }
                stages.push({
                    round,
                    kind,
                    wallMs: timed.wallMs,
                    cpuUserMs: timed.cpuUserMs,
                    cpuSystemMs: timed.cpuSystemMs,
                    files: timed.result.stats.files,
                    directories: timed.result.stats.directories,
                    symlinks: timed.result.stats.symlinks,
                    hardlinks: timed.result.stats.hardlinks,
                    entries: timed.result.stats.entries,
                    archiveBytes: timed.result.archiveBytes,
                    altRoot,
                    altOnTmpfs,
                    matchesExpected: matches
                });
                console.log(`restore-stages E r${round}: ${timed.wallMs}ms altTmpfs=${altOnTmpfs}`);
                removeLocalPath(altRoot);
            }
        }
    } finally {
        rmSync(archiveFile, { force: true });
        removeLocalPath(altRoot);
        cacheInfoAndDelete(save.key);
        cacheInfoAndDelete(upstreamSave.key);
    }
    return {
        suite: "restore-stages",
        tools,
        save: {
            label: save.label,
            ms: save.ms,
            archiveBytes: save.archiveBytes,
            localArchiveBytes
        },
        upstreamSave: {
            label: upstreamSave.label,
            ms: upstreamSave.ms,
            archiveBytes: upstreamSave.archiveBytes
        },
        altRoot,
        altOnTmpfs,
        stages
    };
}


async function invokeRestoreEntry(
    label: string,
    round: number,
    key: string,
    extraEnv: Record<string, string>,
    command: string,
    args: string[]
): Promise<any> {
    const output = path.join(diagTmp, `${label}-r${round}-output.txt`);
    const state = path.join(diagTmp, `${label}-r${round}-state.txt`);
    const metricsFile = path.join(diagDir, `metrics-${label}-r${round}.jsonl`);
    writeFileSync(output, "");
    writeFileSync(state, "");
    rmSync(metricsFile, { force: true });
    const env: NodeJS.ProcessEnv = {
        ...process.env,
        ...extraEnv,
        INPUT_PATH: cachePath,
        INPUT_KEY: key,
        INPUT_ENABLECROSSOSARCHIVE: "false",
        "INPUT_FAIL-ON-CACHE-MISS": "true",
        GITHUB_OUTPUT: output,
        GITHUB_STATE: state,
        FAST_CACHE_METRICS_FILE: metricsFile
    };
    console.log(`diag restore-entry ${label} r${round} key=${key}`);
    const run = await spawnWithTreeRss(command, args, { cwd: workspace, env });
    if (run.status !== 0) {
        throw new Error(`${label} restore failed (${run.status}):\n${run.stderr.slice(-2000)}`);
    }
    const outputText = readFileSync(output, "utf8");
    if (!/cache-hit(?:=|<<[^\n]+\n)true/m.test(outputText)) {
        throw new Error(`${label} restore did not report cache-hit=true (output=${JSON.stringify(outputText)})`);
    }
    const metrics = trimMetrics(readJsonl(metricsFile));
    const m = metrics?.[0] ?? null;
    return {
        label,
        round,
        key,
        outerMs: run.ms,
        wallMs: m?.wallMs ?? null,
        cpuUserMs: m?.cpuUserMs ?? null,
        cpuSystemMs: m?.cpuSystemMs ?? null,
        peakRssBytes: m?.peakRssBytes ?? null,
        treePeakRssBytes: run.peakTreeRssBytes,
        spans: m?.spans ?? null,
        bytes: m?.bytes ?? null,
        meta: m?.meta ?? null
    };
}

function coldStartPhases(result: any): Record<string, number | null> {
    const meta = result.meta ?? {};
    const num = (value: unknown): number | null =>
        typeof value === "number" && Number.isFinite(value) ? Math.round(value * 10) / 10 : null;
    const mark = (name: string): number | null => num(meta[`mark.${name}Ms`]);
    const startup = num(meta["startupSpawnToMetricsBeginMs"]);
    const abs = (name: string): number | null => {
        const value = mark(name);
        return value !== null && startup !== null ? Math.round((startup + value) * 10) / 10 : null;
    };
    const delta = (a: number | null, b: number | null): number | null =>
        a !== null && b !== null ? Math.round((a - b) * 10) / 10 : null;
    const wallMs = num(result.wallMs);
    const workDone = mark("actionWorkDone");
    return {
        spawnToBootstrapLoadedMs: num(meta["startupSpawnToBootstrapLoadedMs"]),
        bootstrapLoadedToHandoffMs: num(meta["startupBootstrapLoadedToHandoffMs"]),
        handoffToRuntimeMs: num(meta["startupHandoffToRuntimeMs"]),
        runtimeToFirstModuleMs: num(meta["startupRuntimeToFirstModuleMs"]),
        firstModuleToEntryMs: num(meta["startupFirstModuleToEntryMs"]),
        entryToMetricsBeginMs: num(meta["startupEntryToMetricsBeginMs"]),
        startupSpawnToMetricsBeginMs: startup,
        restoreCacheStartMs: mark("restoreCacheStart"),
        lookupStartMs: mark("lookupStart"),
        lookupEndMs: mark("lookupEnd"),
        connectStartMs: mark("connectStart"),
        connectEndMs: mark("connectEnd"),
        responseHeadersMs: mark("downloadResponseHeaders"),
        firstChunkMs: mark("downloadFirstChunk"),
        networkLastByteMs: mark("downloadNetworkLastByte"),
        extractStartMs: mark("extractStart"),
        firstFileStartMs: mark("firstFileStart"),
        firstFileOpenMs: mark("firstFileOpen"),
        downloadEofMs: mark("downloadEof"),
        actionWorkDoneMs: workDone,
        actionWallMs: wallMs,
        outerWallMs: num(result.outerMs),
        exitAfterMetricsMs:
            wallMs !== null && startup !== null
                ? Math.round((result.outerMs - startup - wallMs) * 10) / 10
                : null,
        lookupSpanMs: num(result.spans?.["restore.lookup"]),
        connectSpanMs: num(result.spans?.["restore.connect"]),
        extractSpanMs: num(result.spans?.["restore.extract"]),
        lookupMs: delta(mark("lookupEnd"), mark("lookupStart")),
        connectMs: delta(mark("connectEnd"), mark("connectStart")),
        connectHeadersMs: delta(mark("downloadResponseHeaders"), mark("connectStart")),
        connectFirstChunkMs: delta(mark("downloadFirstChunk"), mark("connectStart")),
        extractSetupMs: delta(mark("extractStart"), mark("connectEnd")),
        extractToFirstFileStartMs: delta(mark("firstFileStart"), mark("extractStart")),
        extractToFirstFileOpenMs: delta(mark("firstFileOpen"), mark("extractStart")),
        firstFileStartToOpenMs: delta(mark("firstFileOpen"), mark("firstFileStart")),
        extractToEofMs: delta(mark("downloadEof"), mark("extractStart")),
        finishAfterBodyMs: num(meta["finishAfterBodyMs"]),
        eofToWorkDoneMs: delta(workDone, mark("downloadEof")),
        workDoneToWallEndMs: delta(wallMs, workDone),
        spawnToLookupStartMs: abs("lookupStart"),
        spawnToConnectStartMs: abs("connectStart"),
        spawnToResponseHeadersMs: abs("downloadResponseHeaders"),
        spawnToFirstFileStartMs: abs("firstFileStart"),
        spawnToFirstFileOpenMs: abs("firstFileOpen"),
        spawnToEofMs: abs("downloadEof"),
        spawnToWorkDoneMs: abs("actionWorkDone")
    };
}

async function runRestoreColdStart(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const baseEnv = {
        FAST_CACHE_ADAPTIVE_COMPRESSION: "0",
        FAST_CACHE_ZSTD_LEVEL: "3",
        CACHE_UPLOAD_CONCURRENCY: "8"
    };
    const saveSpec: VariantSpec = {
        label: "coldstart-base",
        action: "fast",
        env: baseEnv
    };
    const save = await invokeSaveMeasured(saveSpec, 1, true);
    const visible = waitForCacheVisible(save.key);
    save.archiveBytes = visible.sizeInBytes ?? null;
    const nodeEntry = path.join(actions.fast, "dist", "restore-only", "index.js");
    const bunEntry = path.join(actions.fast, "dist", "bun", "restore.js");
    const nodeBundle = path.join(actions.fast, "dist", "node", "restore.js");
    const modes: Array<{
        label: string;
        command: string;
        args: string[];
        env: Record<string, string>;
    }> = [
        { label: "bootstrap", command: nodeBin, args: [nodeEntry], env: {} },
        {
            label: "bootstrap-nopreconnect",
            command: nodeBin,
            args: [nodeEntry],
            env: { FAST_CACHE_PRECONNECT: "0" }
        },
        { label: "bun-direct", command: bunBin, args: [bunEntry, "restore-only"], env: {} },
        { label: "node-bundle", command: nodeBin, args: [nodeBundle, "restore-only"], env: {} }
    ];
    const restores: any[] = [];
    try {
        for (let round = 1; round <= rounds; round++) {
            const ordered = round % 2 === 1 ? modes : [...modes].reverse();
            for (const mode of ordered) {
                removeLocalPath(cachePath);
                const restore = await invokeRestoreEntry(
                    `cold-${mode.label}`,
                    round,
                    save.key,
                    mode.env,
                    mode.command,
                    mode.args
                );
                runHelper(["stats-check", `restore-coldstart-${mode.label}-r${round}`]);
                restore.mode = mode.label;
                restore.phases = coldStartPhases(restore);
                restores.push(restore);
                console.log(
                    `restore-coldstart ${mode.label} r${round}: ${restore.outerMs}ms phases=${JSON.stringify({
                        startup: restore.phases.startupSpawnToMetricsBeginMs,
                        lookup: restore.phases.lookupMs,
                        connect: restore.phases.connectMs,
                        firstFile: restore.phases.extractToFirstFileStartMs,
                        eof: restore.phases.downloadEofMs,
                        exit: restore.phases.exitAfterMetricsMs
                    })}`
                );
            }
        }
    } finally {
        cacheInfoAndDelete(save.key);
    }
    return {
        suite: "restore-coldstart",
        tools,
        save: {
            label: save.label,
            ms: save.ms,
            archiveBytes: save.archiveBytes,
            meta: save.uploadMeta?.meta ?? null
        },
        modes: modes.map(mode => ({
            label: mode.label,
            command: mode.command === nodeBin ? "node" : mode.command === bunBin ? "bun" : mode.command,
            args: mode.args.map(arg => path.relative(workspace, arg) || arg),
            env: mode.env
        })),
        restores
    };
}


async function runRestoreNetProbe(): Promise<any> {
    const cacheUrl = process.env["ACTIONS_RESULTS_URL"] || process.env["ACTIONS_CACHE_URL"] || "";
    const cacheHost = cacheUrl ? new URL(cacheUrl).hostname : "";
    let blobHost = "";
    const key = `${keyPrefix}-netprobe`;
    try {
        const reservation = await createCacheEntryV2(
            key,
            [cachePath],
            CompressionMethod.ZstdWithoutLong,
            false
        );
        blobHost = new URL(reservation.uploadUrl).hostname;
    } catch (error) {
        console.log(`netprobe reservation failed: ${(error as Error).message}`);
    }
    const probeCode = `
const tls = require("node:tls");
const https = require("node:https");
const host = process.argv[1];
function connect(session) {
  return new Promise(resolve => {
    const start = performance.now();
    const marks = {};
    let settled = false;
    const socket = tls.connect({ host, port: 443, servername: host, ...(session ? { session } : {}) });
    const finish = error => {
      if (settled) return;
      settled = true;
      if (error) marks.error = String(error.message || error);
      try { socket.end(); } catch {}
      resolve({ marks, session: typeof socket.getSession === "function" ? socket.getSession() : null });
    };
    socket.on("lookup", () => { marks.lookupMs = +(performance.now() - start).toFixed(1); });
    socket.on("connect", () => { marks.tcpMs = +(performance.now() - start).toFixed(1); });
    socket.on("secureConnect", () => {
      marks.tlsMs = +(performance.now() - start).toFixed(1);
      marks.reused = typeof socket.isSessionReused === "function" ? socket.isSessionReused() : null;
      finish();
    });
    socket.on("error", error => finish(error));
    setTimeout(() => finish(new Error("timeout")), 8000).unref?.();
  });
}
function request(agent) {
  return new Promise(resolve => {
    const start = performance.now();
    const req = https.request({ host, port: 443, path: "/", method: "HEAD", agent, servername: host }, res => {
      res.resume();
      res.on("end", () => resolve({ ms: +(performance.now() - start).toFixed(1), port: req.socket?.localPort ?? null, status: res.statusCode }));
    });
    req.on("error", error => resolve({ ms: +(performance.now() - start).toFixed(1), error: String(error.message || error) }));
    req.setTimeout(8000, () => req.destroy(new Error("timeout")));
    req.end();
  });
}
(async () => {
  const fresh = await connect();
  const resumed = await connect(fresh.session);
  const agent = new https.Agent({ keepAlive: true, maxSockets: 1 });
  const first = await request(agent);
  const second = await request(agent);
  agent.destroy();
  console.log(JSON.stringify({
    fresh: fresh.marks,
    resumed: resumed.marks,
    sessionBytes: fresh.session?.length ?? null,
    reuse: {
      firstMs: first.ms,
      secondMs: second.ms,
      samePort: first.port !== null && first.port === second.port,
      firstStatus: first.status ?? null,
      secondStatus: second.status ?? null,
      error: first.error || second.error || null
    }
  }));
})();
`;
    const probes: any[] = [];
    for (const [kind, host] of [["cache", cacheHost], ["blob", blobHost]] as const) {
        if (!host) continue;
        for (let round = 1; round <= 3; round++) {
            const proc = spawnSync(bunBin, ["-e", probeCode, host], { encoding: "utf8", timeout: 10000 });
            let parsed: any = null;
            try {
                parsed = JSON.parse((proc.stdout || "").trim());
            } catch {
                parsed = { error: (proc.stderr || proc.stdout || "").slice(0, 200), status: proc.status };
            }
            probes.push({
                kind,
                host,
                round,
                lookupMs: parsed?.lookupMs ?? null,
                tcpMs: parsed?.tcpMs ?? null,
                tlsMs: parsed?.tlsMs ?? null,
                tcpAfterLookupMs:
                    typeof parsed?.tcpMs === "number" && typeof parsed?.lookupMs === "number"
                        ? Math.round((parsed.tcpMs - parsed.lookupMs) * 10) / 10
                        : null,
                tlsAfterTcpMs:
                    typeof parsed?.tlsMs === "number" && typeof parsed?.tcpMs === "number"
                        ? Math.round((parsed.tlsMs - parsed.tcpMs) * 10) / 10
                        : null,
                error: parsed?.error ?? parsed?.fresh?.error ?? null,
                sessionBytes: parsed?.sessionBytes ?? null,
                resumedTlsMs: parsed?.resumed?.tlsMs ?? null,
                resumedReused: parsed?.resumed?.reused ?? null,
                reuse: parsed?.reuse ?? null,
                raw: parsed
            });
            console.log(
                `restore-netprobe ${kind} r${round}: lookup=${parsed?.lookupMs ?? "-"} tcp=${parsed?.tcpMs ?? "-"} tls=${parsed?.tlsMs ?? "-"}`
            );
        }
    }
    return {
        suite: "restore-netprobe",
        cacheHost,
        blobHost,
        probes
    };
}

function levelKey(label: string): string {
    return `${keyPrefix}-${label}-r1`;
}

async function runArchiveLevelSave(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const probeMethod = detectCompressionMethod();
    console.log(
        `archive-level-save env path=${cachePath} method=${probeMethod} version=${getCacheVersion([cachePath], probeMethod, false)}`
    );
    const base = {
        FAST_CACHE_ADAPTIVE_COMPRESSION: "0",
        CACHE_UPLOAD_CONCURRENCY: "8"
    };
    const saves: any[] = [];
    for (const level of ["3", "2"]) {
        const label = `L${level}`;
        const spec: VariantSpec = {
            label,
            action: "fast",
            env: { ...base, FAST_CACHE_ZSTD_LEVEL: level }
        };
        const save = await invokeSaveMeasured(spec, 1, true);
        const visible = waitForCacheVisible(save.key);
        save.archiveBytes = visible.sizeInBytes ?? null;
        saves.push({
            label,
            key: save.key,
            ms: save.ms,
            archiveBytes: save.archiveBytes,
            uploadHost: save.uploadMeta?.meta?.uploadHost ?? null,
            uploadedBytes: save.uploadMeta?.meta?.uploadedBytes ?? null,
            save
        });
        console.log(
            `archive-level-save ${label}: ${save.ms}ms bytes=${save.archiveBytes} host=${save.uploadMeta?.meta?.uploadHost ?? "-"} key=${save.key}`
        );
    }
    return {
        suite: "archive-level-save",
        tools,
        saves
    };
}

async function runArchiveLevelRestore(): Promise<any> {
    const tools = probeTools();
    const probeMethod = detectCompressionMethod();
    console.log(
        `archive-level-restore env path=${cachePath} method=${probeMethod} version=${getCacheVersion([cachePath], probeMethod, false)} tools=${JSON.stringify(tools)}`
    );
    const replica = Math.max(0, parseInt(process.env["LEVEL_REPLICA"] ?? "0", 10) || 0);
    const restoreRounds = Math.max(1, parseInt(process.env["LEVEL_RESTORE_ROUNDS"] ?? "1", 10) || 1);
    const levels: string[] = [];
    const first = replica % 2 === 0 ? "L3" : "L2";
    for (let step = 0; step < restoreRounds * 2; step++) {
        levels.push(step % 2 === 0 ? first : first === "L3" ? "L2" : "L3");
    }
    const restores: any[] = [];
    for (let step = 0; step < levels.length; step++) {
        const label = levels[step];
        const key = levelKey(label);
        removeLocalPath(cachePath);
        const restore = await invokeRestoreMeasured(
            `level-${label}-s${step}`,
            1,
            key,
            {},
            "fast"
        );
        runHelper(["stats-check", `archive-level-${label}-replica${replica}-s${step}`]);
        restores.push({
            label,
            step,
            key,
            ms: restore.ms,
            wallMs: restore.wallMs ?? null,
            treePeakRssBytes: restore.treePeakRssBytes,
            spans: restore.spans,
            bytes: restore.bytes,
            meta: restore.meta
        });
        console.log(
            `archive-level-restore ${label} replica=${replica} step=${step}: ${restore.ms}ms host=${restore.meta?.downloadHost ?? "-"}`
        );
    }
    return {
        suite: "archive-level-restore",
        tools,
        replica,
        restoreRounds,
        levels,
        restores
    };
}

function rangeVariantSpecs(): Array<{ label: string; env: Record<string, string> }> {
    const labels = (process.env["RANGE_VARIANTS"] ?? "A,B,D,E,BDE,BDF")
        .split(",")
        .map(value => value.trim().toUpperCase())
        .filter(Boolean);
    const slowMs = process.env["RANGE_SLOW_MS"] ?? "300";
    const priorityAhead = process.env["RANGE_PRIORITY_AHEAD"] ?? "4";
    const common: Record<string, string> = {
        FAST_CACHE_RANGE_INITIAL_BYTES: String(512 * 1024),
        FAST_CACHE_RANGE_PREFIX_RANGES: "2",
        FAST_CACHE_RANGE_PREFIX_BYTES: String(1024 * 1024),
        FAST_CACHE_RANGE_PRIORITY_AHEAD: priorityAhead,
        FAST_CACHE_RANGE_SLOW_MS: slowMs,
        FAST_CACHE_RANGE_MAX_HEDGES: "4",
        FAST_CACHE_RANGE_MAX_CONCURRENT_HEDGES: "2",
        FAST_CACHE_RANGE_SPLIT_PARTS: "2",
        FAST_CACHE_RANGE_RESERVE_CONNECTIONS: "2",
        FAST_CACHE_RANGE_MAX_DUPLICATE_PCT: "5",
        FAST_CACHE_RANGE_MAX_DUPLICATE_BYTES: String(16 * 1024 * 1024),
        FAST_CACHE_RANGE_STREAM_CHUNK_BYTES: process.env["RANGE_STREAM_CHUNK_BYTES"] ?? "262144",
        FAST_CACHE_RANGE_MAX_RETRIES: process.env["RANGE_MAX_RETRIES"] ?? "1",
        FAST_CACHE_RANGE_RETRY_DELAY_MS: process.env["RANGE_RETRY_DELAY_MS"] ?? "50",
        FAST_CACHE_ADAPTIVE_HEDGE_MIN_REMAINING_BYTES:
            process.env["RANGE_HEDGE_MIN_REMAINING"] ?? String(1024 * 1024),
        FAST_CACHE_ADAPTIVE_HEDGE_RATE_WINDOW_MS: process.env["RANGE_HEDGE_RATE_WINDOW"] ?? "500",
        FAST_CACHE_ADAPTIVE_HEDGE_POLL_MS: process.env["RANGE_HEDGE_POLL"] ?? "50",
        FAST_CACHE_ADAPTIVE_HEDGE_MARGIN: process.env["RANGE_HEDGE_MARGIN"] ?? "1.5",
        FAST_CACHE_ADAPTIVE_HEDGE_MAX_HEDGES: process.env["RANGE_HEDGE_MAX"] ?? "4",
        FAST_CACHE_ADAPTIVE_HEDGE_MAX_CONCURRENT: process.env["RANGE_HEDGE_CONCURRENT"] ?? "1"
    };
    return labels.map(label => ({
        label,
        env: label === "A" ? {} : { ...common, FAST_CACHE_RANGE_VARIANT: label }
    }));
}

async function runRangeVariantRestore(): Promise<any> {
    const tools = probeTools();
    const probeMethod = detectCompressionMethod();
    console.log(
        `range-variant-restore env path=${cachePath} method=${probeMethod} version=${getCacheVersion([cachePath], probeMethod, false)} tools=${JSON.stringify(tools)}`
    );
    const replica = Math.max(0, parseInt(process.env["LEVEL_REPLICA"] ?? "0", 10) || 0);
    const rounds = Math.max(1, parseInt(process.env["RANGE_ROUNDS"] ?? "2", 10) || 1);
    const specs = rangeVariantSpecs();
    const seed = [...`${ecosystem}-${platform}`].reduce(
        (hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0,
        0
    );
    const key = levelKey("L3");
    const restores: any[] = [];
    const orders: string[][] = [];
    let step = 0;
    for (let round = 0; round < rounds; round++) {
        const order = specs.map(
            (_, index) => specs[(index + seed + replica + round) % specs.length]
        );
        orders.push(order.map(spec => spec.label));
        for (const spec of order) {
            removeLocalPath(cachePath);
            const restore = await invokeRestoreMeasured(
                `range-${spec.label}-s${step}`,
                1,
                key,
                spec.env,
                "fast"
            );
            runHelper([
                "stats-check",
                `range-variant-${spec.label}-replica${replica}-s${step}`
            ]);
            restores.push({
                label: spec.label,
                step,
                round,
                key,
                env: spec.env,
                ms: restore.ms,
                wallMs: restore.wallMs ?? null,
                treePeakRssBytes: restore.treePeakRssBytes,
                spans: restore.spans,
                bytes: restore.bytes,
                meta: restore.meta
            });
            console.log(
                `range-variant-restore ${spec.label} replica=${replica} round=${round} step=${step}: ${restore.ms}ms host=${restore.meta?.downloadHost ?? "-"} splits=${restore.meta?.rangeSplitCount ?? 0} hedges=${restore.meta?.rangeHedgeCount ?? 0} retries=${restore.meta?.rangeRetryCount ?? 0} dup=${restore.meta?.rangeDuplicateBytes ?? 0}`
            );
            step++;
        }
    }
    return {
        suite: "range-variant-restore",
        tools,
        replica,
        rounds,
        levels: specs.map(spec => spec.label),
        orders,
        restores
    };
}

async function runBlobHostProbe(): Promise<any> {
    const versionPaths = [cachePath];
    const probes: any[] = [];
    for (let index = 0; index < 48; index++) {
        const key = `${keyPrefix}-host-${String(index).padStart(2, "0")}`;
        try {
            const reservation = await createCacheEntryV2(
                key,
                versionPaths,
                CompressionMethod.ZstdWithoutLong,
                false
            );
            const host = new URL(reservation.uploadUrl).hostname;
            probes.push({
                index,
                key,
                keySha256: createHash("sha256").update(key).digest("hex").slice(0, 16),
                host
            });
        } catch (error) {
            probes.push({ index, key, error: (error as Error).message });
        }
    }
    return {
        suite: "blob-host-probe",
        probes
    };
}
async function runSaveRestoreMatrix(): Promise<any> {
    const base = { FAST_CACHE_ADAPTIVE_COMPRESSION: "0" };
    const variants: VariantSpec[] = [
        { label: "upstream", action: "upstream", env: {} },
        {
            label: "L3-c8",
            action: "fast",
            env: { ...base, FAST_CACHE_ZSTD_LEVEL: "3", CACHE_UPLOAD_CONCURRENCY: "8" }
        },
        {
            label: "L3-c16",
            action: "fast",
            env: { ...base, FAST_CACHE_ZSTD_LEVEL: "3", CACHE_UPLOAD_CONCURRENCY: "16" }
        },
        {
            label: "L2-c8",
            action: "fast",
            env: { ...base, FAST_CACHE_ZSTD_LEVEL: "2", CACHE_UPLOAD_CONCURRENCY: "8" }
        },
        {
            label: "L2-c16",
            action: "fast",
            env: { ...base, FAST_CACHE_ZSTD_LEVEL: "2", CACHE_UPLOAD_CONCURRENCY: "16" }
        }
    ];
    return runActionVariants("save-restore-matrix", variants);
}
async function runOrderAction(): Promise<any> {
    const base = { FAST_CACHE_ADAPTIVE_COMPRESSION: "0" };
    const variants: VariantSpec[] = [
        { label: "fast-l3", action: "fast", env: { ...base } },
        { label: "fast-long24", action: "fast", env: { ...base, FAST_CACHE_ZSTD_LONG: "24" } },
        { label: "fast-long28", action: "fast", env: { ...base, FAST_CACHE_ZSTD_LONG: "28" } },
        { label: "fast-long29", action: "fast", env: { ...base, FAST_CACHE_ZSTD_LONG: "29" } },
        { label: "fast-pass-long28", action: "fast", env: { ...base, FAST_CACHE_PLACEMENT: "pass", FAST_CACHE_ZSTD_LONG: "28" } },
        { label: "fast-dir-l3", action: "fast", env: { ...base, FAST_CACHE_PLACEMENT: "dir" } },
        { label: "fast-dir-long24", action: "fast", env: { ...base, FAST_CACHE_PLACEMENT: "dir", FAST_CACHE_ZSTD_LONG: "24" } },
        { label: "fast-sizeext-l3", action: "fast", env: { ...base, FAST_CACHE_PLACEMENT: "sizeext" } },
        { label: "fast-sizeext-long24", action: "fast", env: { ...base, FAST_CACHE_PLACEMENT: "sizeext", FAST_CACHE_ZSTD_LONG: "24" } },
        { label: "fast-sizeext-long28", action: "fast", env: { ...base, FAST_CACHE_PLACEMENT: "sizeext", FAST_CACHE_ZSTD_LONG: "28" } },
        { label: "fast-large1-long28", action: "fast", env: { ...base, FAST_CACHE_PLACEMENT: "large", FAST_CACHE_PLACEMENT_LARGE_MIB: "1", FAST_CACHE_ZSTD_LONG: "28" } }
    ];
    return runActionVariants("order-action", variants);
}

async function runLdmMemory(): Promise<any> {
    const windows = (process.env["DIAG_LDM_WINDOWS"] ?? "22,23,24,25,26,27,28,29")
        .split(",")
        .map(value => value.trim())
        .filter(Boolean);
    const base = { FAST_CACHE_ADAPTIVE_COMPRESSION: "0" };
    const variants: VariantSpec[] = [{ label: "fast-l3", action: "fast", env: { ...base } }];
    for (const window of windows) {
        variants.push({
            label: `fast-long${window}`,
            action: "fast",
            env: { ...base, FAST_CACHE_ZSTD_LONG: window }
        });
    }
    return runActionVariants("ldm-memory", variants);
}

async function runOrderedPlacement(): Promise<any> {
    runHelper(["warm"]);
    const tools = probeTools();
    const cpuCount = cpus().length;
    const defaultThreads = process.platform === "darwin"
        ? "0"
        : cpuCount >= 3
            ? String(cpuCount - 1)
            : "0";
    const baseArgs = ["-q", "-3", `-T${defaultThreads}`];
    const configs = [
        { label: "single-l3", args: baseArgs },
        { label: "single-l3-long24", args: [...baseArgs, "--long=24"] },
        { label: "single-l3-long27", args: [...baseArgs, "--long=27"] },
        { label: "single-l3-long28", args: [...baseArgs, "--long=28"] },
        { label: "single-l3-long29", args: [...baseArgs, "--long=29"] }
    ];
    const modes: Array<{ label: string; env: Record<string, string> }> = [
        { label: "native", env: {} },
        { label: "metadata-pass", env: { FAST_CACHE_PLACEMENT: "pass" } },
        { label: "dir", env: { FAST_CACHE_PLACEMENT: "dir" } },
        { label: "window128", env: { FAST_CACHE_PLACEMENT: "window", FAST_CACHE_PLACEMENT_WINDOW: "128" } },
        { label: "large0.25", env: { FAST_CACHE_PLACEMENT: "large", FAST_CACHE_PLACEMENT_LARGE_MIB: "0.25" } },
        { label: "large1", env: { FAST_CACHE_PLACEMENT: "large", FAST_CACHE_PLACEMENT_LARGE_MIB: "1" } },
        { label: "sizeext", env: { FAST_CACHE_PLACEMENT: "sizeext" } },
        { label: "basename", env: { FAST_CACHE_PLACEMENT: "basename" } }
    ];
    const rawFile = path.join(diagTmp, "ordered-raw.tar");
    const outFile = path.join(diagTmp, "ordered-out.zst");
    const results: any[] = [];
    const modesOutput: any[] = [];
    const nullSink = process.platform === "win32" ? "NUL" : "/dev/null";
    const clearPlacementEnv = (): void => {
        delete process.env.FAST_CACHE_PLACEMENT;
        delete process.env.FAST_CACHE_PLACEMENT_WINDOW;
        delete process.env.FAST_CACHE_PLACEMENT_LARGE_MIB;
    };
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
    try {
        for (const mode of modes) {
            clearPlacementEnv();
            Object.assign(process.env, mode.env);
            let rawBytes = 0;
            const nullFd = openSync(nullSink, "w");
            const nullStart = performance.now();
            try {
                const source = createArchiveStream(
                    { workspace: workspacePath(), roots: [cachePath] },
                    null
                );
                for await (const chunk of source) {
                    writeAll(nullFd, chunk);
                    rawBytes += chunk.byteLength;
                }
            } finally {
                closeSync(nullFd);
            }
            const genMs = Math.round(performance.now() - nullStart);
            rmSync(rawFile, { force: true });
            const fileFd = openSync(rawFile, "w");
            const writeStart = performance.now();
            let writtenBytes = 0;
            try {
                const source = createArchiveStream(
                    { workspace: workspacePath(), roots: [cachePath] },
                    null
                );
                for await (const chunk of source) {
                    writeAll(fileFd, chunk);
                    writtenBytes += chunk.byteLength;
                }
            } finally {
                closeSync(fileFd);
            }
            const writeMs = Math.round(performance.now() - writeStart);
            clearPlacementEnv();
            const entry: any = {
                label: mode.label,
                env: mode.env,
                rawBytes: writtenBytes,
                genMs,
                writeMs,
                writeMiBPerSec: writeMs > 0 ? Math.round((writtenBytes / 1048576) / (writeMs / 1000) * 10) / 10 : null
            };
            modesOutput.push(entry);
            for (const config of configs) {
                const measured = compressSingle(config.args);
                results.push({
                    mode: mode.label,
                    config: config.label,
                    ms: measured.ms,
                    bytes: measured.bytes,
                    ratioPct: writtenBytes > 0
                        ? Math.round((measured.bytes / writtenBytes) * 1000) / 10
                        : null
                });
            }
            console.log(
                `ordered ${mode.label}: gen=${genMs}ms write=${writeMs}ms bytes=${writtenBytes} ` +
                    configs.map(c => {
                        const row = results.find(x => x.mode === mode.label && x.config === c.label);
                        return `${c.label}=${row?.ratioPct}%`;
                    }).join(" ")
            );
        }
    } finally {
        clearPlacementEnv();
        rmSync(rawFile, { force: true });
        rmSync(outFile, { force: true });
    }
    return {
        suite: "ordered",
        tools,
        defaultThreads,
        configs: configs.map(config => ({ label: config.label, args: config.args })),
        modes: modesOutput,
        results
    };
}

/**
 * Low-cost single-pass ordering comparison using the research ordered writer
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
    else if (suite === "pnpm-structure") payload = await runPnpmStructure();
    else if (suite === "ordered") payload = await runOrderedPlacement();
    else if (suite === "order-action") payload = await runOrderAction();
    else if (suite === "pnpm-targets") payload = await runPnpmTargets();
    else if (suite === "restore-tuning") payload = await runRestoreTuning();
    else if (suite === "save-tuning") payload = await runSaveTuning();
    else if (suite === "restore-stages") payload = await runRestoreStages();
    else if (suite === "restore-coldstart") payload = await runRestoreColdStart();
    else if (suite === "save-restore-matrix") payload = await runSaveRestoreMatrix();
    else if (suite === "restore-netprobe") payload = await runRestoreNetProbe();
    else if (suite === "archive-level-save") payload = await runArchiveLevelSave();
    else if (suite === "archive-level-restore") payload = await runArchiveLevelRestore();
    else if (suite === "range-variant-restore") payload = await runRangeVariantRestore();
    else if (suite === "blob-host-probe") payload = await runBlobHostProbe();
    else if (suite === "save-local") payload = await runSaveLocal();
    else if (suite === "ldm-memory") payload = await runLdmMemory();
    else throw new Error(`unknown DIAG_SUITE ${suite}`);
} catch (error) {
    failure = String((error as Error)?.stack || error);
    console.error(failure);
    process.exitCode = 1;
} finally {
    try {
        // Archive-level comparison splits generation and restore across jobs;
        // keys must survive until the workflow cleanup job runs.
        if (
            suite !== "archive-level-save" &&
            suite !== "archive-level-restore" &&
            suite !== "range-variant-restore"
        ) {
            cleanupPrefix();
        }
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
