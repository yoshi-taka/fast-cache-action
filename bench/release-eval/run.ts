/**
 * Alternating same-VM comparison of the released v0.2.0 action entry points
 * against actions/cache v6.1.0 for one ecosystem/platform condition.
 *
 * The workflow checks out both action distributions into .eval-actions/ and
 * invokes the same save-only/restore-only entry points that their action.yml
 * files declare, with the runner's cache service credentials inherited from
 * the local Node action wrapper (runner.cjs).
 */
import { spawnSync } from "node:child_process";
import {
    appendFileSync,
    existsSync,
    lstatSync,
    mkdirSync,
    readdirSync,
    readFileSync,
    rmSync,
    statSync,
    writeFileSync
} from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

type Variant = "fast" | "upstream" | "candidate";

interface SampleEvent {
    kind: "save" | "restore" | "build" | "test";
    variant: Variant;
    round: number;
    ms: number;
    key?: string;
    repeat?: number;
}

const root = path.resolve(import.meta.dir, "../..");
const evalSh = path.join(root, "bench", "release-eval", "eval.sh");
const workspace = process.env.GITHUB_WORKSPACE || root;
const runnerTempRaw = process.env.RUNNER_TEMP || process.env.TMPDIR || "/tmp";
const workRaw = runnerTempRaw;
const runRootRaw = process.env.EVAL_RUN_DIR ? path.resolve(process.env.EVAL_RUN_DIR) : workRaw;
const cachePath = path.join(runRootRaw, "cache");
const resultsDir = path.join(runRootRaw, "results");
const metricsDir = path.join(runRootRaw, "metrics");
const logsDir = path.join(runRootRaw, "logs");
const actionTmp = path.join(runRootRaw, "action-tmp");

const ecosystem = process.env.ECOSYSTEM!;
const platform = process.env.PLATFORM!;
const evalId = process.env.EVAL_ID || `${ecosystem}-${platform}`;
const rounds = Math.max(1, Math.min(5, Number(process.env.EVAL_ROUNDS || "2")));
const skipTest = process.env.EVAL_SKIP_TEST === "1";
const skipBuild = process.env.EVAL_SKIP_BUILD === "1";
const repeatBuild = Math.max(1, Math.min(5, Number(process.env.EVAL_REPEAT_BUILD || "1")));
const postSync = process.env.EVAL_POST_RESTORE_SYNC === "1";
const settleMs = Math.max(0, Number(process.env.EVAL_POST_RESTORE_SETTLE_MS || "0"));
const probeEnabled = process.env.EVAL_PROBE === "1";
const orderSetting = (process.env.EVAL_ORDER || "").toUpperCase();
const keepCache = process.env.EVAL_KEEP_CACHE === "1";
const runId = process.env.GITHUB_RUN_ID || "local";
const runAttempt = process.env.GITHUB_RUN_ATTEMPT || "1";
const keyPrefix = `relperf-${runId}-${runAttempt}-${evalId}`;

const fastDir = process.env.EVAL_FAST_DIR
    ? path.resolve(workspace, process.env.EVAL_FAST_DIR)
    : path.join(workspace, ".eval-actions", "fast");
const upstreamDir = process.env.EVAL_UPSTREAM_DIR
    ? path.resolve(workspace, process.env.EVAL_UPSTREAM_DIR)
    : path.join(workspace, ".eval-actions", "upstream");
const candidateDir = process.env.EVAL_CANDIDATE_DIR
    ? path.resolve(workspace, process.env.EVAL_CANDIDATE_DIR)
    : undefined;
let candidateEnv: Record<string, string> = {};
if (process.env.EVAL_CANDIDATE_ENV) {
    try {
        candidateEnv = JSON.parse(process.env.EVAL_CANDIDATE_ENV) as Record<string, string>;
    } catch (error) {
        throw new Error(`Invalid EVAL_CANDIDATE_ENV: ${(error as Error).message}`);
    }
}
const activeVariants: Variant[] = candidateDir
    ? ["fast", "candidate", "upstream"]
    : ["fast", "upstream"];
const actions: Record<Variant, string> = {
    fast: fastDir,
    upstream: upstreamDir,
    candidate: candidateDir ?? fastDir
};

for (const dir of [resultsDir, metricsDir, logsDir, actionTmp]) {
    mkdirSync(dir, { recursive: true });
}

function bashPath(): string {
    if (process.platform !== "win32") {
        return "bash";
    }
    const candidates = [
        process.env.EVAL_BASH,
        path.join(process.env.ProgramFiles || "C:\\Program Files", "Git", "bin", "bash.exe"),
        path.join(process.env.ProgramFiles || "C:\\Program Files", "Git", "usr", "bin", "bash.exe"),
        "bash"
    ].filter(Boolean) as string[];
    for (const candidate of candidates) {
        if (candidate === "bash" || existsSync(candidate)) {
            return candidate;
        }
    }
    return "bash";
}
const bash = bashPath();
const nodeBin = Bun.which("node") || "node";
const bunBin = Bun.which("bun") || "bun";
const timingsFile = path.join(resultsDir, "timings.jsonl");
const buildsFile = path.join(resultsDir, "builds.jsonl");
const testsFile = path.join(resultsDir, "tests.jsonl");
const probes: any[] = [];

function probeSystem(phase: string): any {
    const info: any = {
        phase,
        at: new Date().toISOString(),
        freeMem: os.freemem(),
        totalMem: os.totalmem(),
        loadavg: os.loadavg(),
        cpus: os.cpus().length
    };
    try {
        if (process.platform === "linux") {
            const meminfo = readFileSync("/proc/meminfo", "utf8");
            for (const key of ["MemAvailable", "Dirty", "Writeback", "Cached", "SwapFree"]) {
                const match = new RegExp(`^${key}:\\s+(\\d+)`, "m").exec(meminfo);
                if (match) info[key] = Number(match[1]) * 1024;
            }
        } else if (process.platform === "darwin") {
            const vm = spawnSync("vm_stat", [], { encoding: "utf8" });
            if (vm.status === 0) {
                const pageSize = Number(/page size of (\d+)/.exec(vm.stdout)?.[1] ?? 4096);
                for (const key of ["Pages free", "Pages active", "Pages inactive", "Pages wired down", "Pages occupied by compressor", "Pages purgeable"]) {
                    const match = new RegExp(`${key}:\\s+(\\d+)`).exec(vm.stdout);
                    if (match) info[`vm_${key.replace(/[^a-z]/gi, "_")}`] = Number(match[1]) * pageSize;
                }
            }
            const swap = spawnSync("sysctl", ["-n", "vm.swapusage"], { encoding: "utf8" });
            if (swap.status === 0) info.swap = swap.stdout.trim();
        }
    } catch {
        // Probe is diagnostic only.
    }
    return info;
}

function readJsonl(file: string): any[] {
    if (!existsSync(file)) return [];
    return readFileSync(file, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line));
}

function runHelper(args: string[]): void {
    const result = spawnSync(bash, [evalSh, ...args], {
        cwd: root,
        env: process.env,
        stdio: "inherit"
    });
    if (result.error) throw result.error;
    if (result.status !== 0) {
        throw new Error(`eval.sh ${args.join(" ")} failed with status ${result.status}`);
    }
}

function appendEvent(event: SampleEvent): void {
    appendFileSync(timingsFile, JSON.stringify(event) + "\n");
    console.log(`event ${JSON.stringify(event)}`);
}

function resetActionFiles(tag: string): { output: string; state: string } {
    const output = path.join(actionTmp, `${tag}-output.txt`);
    const state = path.join(actionTmp, `${tag}-state.txt`);
    writeFileSync(output, "");
    writeFileSync(state, "");
    return { output, state };
}

function actionEnv(variant: Variant, key: string, phase: "save" | "restore", files: { output: string; state: string }): NodeJS.ProcessEnv {
    const env: NodeJS.ProcessEnv = { ...process.env };
    env.INPUT_PATH = cachePath;
    env.INPUT_KEY = key;
    env.INPUT_ENABLECROSSOSARCHIVE = "false";
    if (phase === "restore") {
        env["INPUT_FAIL-ON-CACHE-MISS"] = "true";
    } else {
        delete env["INPUT_FAIL-ON-CACHE-MISS"];
    }
    env.GITHUB_OUTPUT = files.output;
    env.GITHUB_STATE = files.state;
    if (variant === "candidate") {
        Object.assign(env, candidateEnv);
    }
    if (variant === "fast" || variant === "candidate") {
        env.FAST_CACHE_METRICS_FILE = path.join(metricsDir, `${phase}-${key.replace(keyPrefix + "-", "")}.jsonl`);
    } else {
        delete env.FAST_CACHE_METRICS_FILE;
    }
    return env;
}

function parseOutputs(file: string): Map<string, string> {
    const map = new Map<string, string>();
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!line) continue;
        const heredoc = /^([^=]+)<<(.+)$/.exec(line);
        if (heredoc) {
            const [, name, delimiter] = heredoc;
            const values: string[] = [];
            while (++i < lines.length && lines[i] !== delimiter) values.push(lines[i]);
            map.set(name, values.join("\n"));
            continue;
        }
        const eq = line.indexOf("=");
        if (eq > 0) map.set(line.slice(0, eq), line.slice(eq + 1));
    }
    return map;
}

function invokeAction(variant: Variant, phase: "save" | "restore", round: number): { ms: number; key: string } {
    const key = `${keyPrefix}-${variant}-r${round}`;
    const entrypoint = path.join(actions[variant], "dist", phase === "save" ? "save-only" : "restore-only", "index.js");
    if (!existsSync(entrypoint)) {
        throw new Error(`missing action entrypoint: ${entrypoint}`);
    }
    const tag = `${variant}-${phase}-r${round}`;
    const files = resetActionFiles(tag);
    const env = actionEnv(variant, key, phase, files);
    env.EVAL_ACTION_LOG = path.join(logsDir, `action-${tag}.log`);
    console.log(`\n=== ${phase} ${variant} round ${round} key=${key} ===`);
    const started = performance.now();
    const result = spawnSync(nodeBin, [entrypoint], {
        cwd: workspace,
        env,
        stdio: ["ignore", "inherit", "inherit"],
        maxBuffer: 64 * 1024 * 1024
    });
    const ms = Math.round(performance.now() - started);
    if (result.error) throw result.error;
    if (result.status !== 0) {
        throw new Error(`${variant} ${phase} failed with status ${result.status}`);
    }
    if (phase === "restore") {
        const outputs = parseOutputs(files.output);
        if (outputs.get("cache-hit") !== "true") {
            throw new Error(`${variant} restore did not report cache-hit=true (got ${outputs.get("cache-hit")})`);
        }
    }
    return { ms, key };
}

async function waitForCaches(keys: string[]): Promise<{ entries: Record<string, any>; error?: string }> {
    const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
    const repository = process.env.GITHUB_REPOSITORY;
    if (!token || !repository) {
        return { entries: {}, error: "missing GH_TOKEN/GITHUB_TOKEN or GITHUB_REPOSITORY" };
    }
    const apiBase = process.env.GITHUB_API_URL || "https://api.github.com";
    const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "fast-cache-action-release-eval"
    };
    let lastError = "";
    for (let attempt = 0; attempt < 20; attempt++) {
        try {
            const entries: Record<string, any> = {};
            for (let page = 1; page <= 20; page++) {
                const response = await fetch(`${apiBase}/repos/${repository}/actions/caches?per_page=100&page=${page}`, { headers });
                if (!response.ok) {
                    lastError = `cache list HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`;
                    break;
                }
                const body = (await response.json()) as { actions_caches?: any[]; total_count?: number };
                const items = body.actions_caches || [];
                for (const item of items) {
                    if (typeof item.key === "string" && item.key.startsWith(keyPrefix + "-")) {
                        entries[item.key] = {
                            id: item.id,
                            key: item.key,
                            sizeInBytes: item.size_in_bytes,
                            ref: item.ref,
                            createdAt: item.created_at,
                            lastAccessedAt: item.last_accessed_at
                        };
                    }
                }
                if (items.length < 100) break;
            }
            if (keys.every((key) => entries[key])) {
                return { entries };
            }
            lastError = `missing cache entries: ${keys.filter((key) => !entries[key]).join(", ")}`;
            await Bun.sleep(1500);
        } catch (error) {
            lastError = String((error as Error)?.message || error);
            await Bun.sleep(1500);
        }
    }
    return { entries: {}, error: lastError || "cache entries not visible" };
}

async function deleteCaches(entries: Record<string, any>): Promise<{ deleted: string[]; errors: string[] }> {
    const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
    const repository = process.env.GITHUB_REPOSITORY;
    const apiBase = process.env.GITHUB_API_URL || "https://api.github.com";
    const deleted: string[] = [];
    const errors: string[] = [];
    if (!token || !repository) {
        return { deleted, errors: ["missing token/repository"] };
    }
    const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "fast-cache-action-release-eval"
    };
    for (const entry of Object.values(entries)) {
        try {
            const response = await fetch(`${apiBase}/repos/${repository}/actions/caches/${entry.id}`, {
                method: "DELETE",
                headers
            });
            if (response.ok || response.status === 404) deleted.push(entry.key);
            else errors.push(`${entry.key}: HTTP ${response.status}`);
        } catch (error) {
            errors.push(`${entry.key}: ${(error as Error).message}`);
        }
    }
    return { deleted, errors };
}

async function collect(failure?: string): Promise<void> {
    const events = readJsonl(timingsFile) as SampleEvent[];
    const expected = existsSync(path.join(resultsDir, "expected.json"))
        ? JSON.parse(readFileSync(path.join(resultsDir, "expected.json"), "utf8"))
        : null;
    const host = existsSync(path.join(resultsDir, "host.json"))
        ? JSON.parse(readFileSync(path.join(resultsDir, "host.json"), "utf8"))
        : null;
    const saveKeys = events.filter((event) => event.kind === "save" && event.key).map((event) => event.key!);
    const cacheApi = saveKeys.length ? await waitForCaches(saveKeys) : { entries: {} as Record<string, any> };
    let cleanup = { deleted: [] as string[], errors: [] as string[] };
    if (!keepCache && Object.keys(cacheApi.entries).length) {
        cleanup = await deleteCaches(cacheApi.entries);
    }
    const metrics: Record<string, any> = {};
    if (existsSync(metricsDir)) {
        for (const name of readdirSync(metricsDir).sort()) {
            if (!name.endsWith(".jsonl")) continue;
            const lines = readFileSync(path.join(metricsDir, name), "utf8").split("\n").filter(Boolean);
            metrics[name] = lines.map((line) => JSON.parse(line));
        }
    }
    const readText = (name: string) => {
        const file = path.join(resultsDir, name);
        return existsSync(file) ? readFileSync(file, "utf8").trim() : null;
    };
    const internal: Record<string, any> = {};
    for (const name of readdirSync(resultsDir).sort()) {
        if (!name.startsWith("internal-") || !name.endsWith(".json")) continue;
        try {
            internal[name.slice("internal-".length, -".json".length)] = JSON.parse(readFileSync(path.join(resultsDir, name), "utf8"));
        } catch {
            // Ignore incomplete detail files.
        }
    }
    const gitHead = (dir: string) => {
        const result = spawnSync("git", ["-C", dir, "rev-parse", "HEAD"], { encoding: "utf8" });
        return result.status === 0 ? result.stdout.trim() : null;
    };
    const version = (cmd: string, args: string[]) => {
        const result = spawnSync(cmd, args, { encoding: "utf8" });
        return result.status === 0 ? result.stdout.trim().split("\n")[0] : null;
    };
    const restored: Record<string, any> = {};
    for (const name of readdirSync(resultsDir)) {
        if (name.startsWith("restored-") && name.endsWith(".json")) {
            restored[name.slice("restored-".length, -".json".length)] = JSON.parse(readFileSync(path.join(resultsDir, name), "utf8"));
        }
    }
    const result = {
        schema: 1,
        id: evalId,
        ecosystem,
        platform,
        os: process.env.RUNNER_OS || process.platform,
        arch: process.env.RUNNER_ARCH || process.arch,
        runId,
        runAttempt,
        order: orderSetting || "default",
        rounds,
        keyPrefix,
        repoSlug: readText("repo.txt"),
        pinnedSha: readText("pinned-sha.txt"),
        headSha: readText("head-sha.txt"),
        release: {
            fastRef: process.env.EVAL_FAST_REF || null,
            fastCommit: gitHead(fastDir),
            upstreamRef: process.env.EVAL_UPSTREAM_REF || null,
            upstreamCommit: gitHead(upstreamDir),
            candidateRef: process.env.EVAL_CANDIDATE_REF || null,
            candidateCommit: candidateDir ? gitHead(candidateDir) : null,
            candidateEnv,
            bun: version(bunBin, ["--version"]),
            node: version(nodeBin, ["--version"])
        },
        expected,
        events,
        cacheApi,
        cleanup,
        restoredStats: restored,
        internal,
        buildRuns: readJsonl(buildsFile),
        testRuns: readJsonl(testsFile),
        probes,
        metrics,
        host,
        failure: failure || null,
        finishedAt: new Date().toISOString()
    };
    const out = path.join(resultsDir, "result.json");
    writeFileSync(out, JSON.stringify(result, null, 2) + "\n");
    console.log(`wrote ${out}; cache entries=${Object.keys(cacheApi.entries).length}, deleted=${cleanup.deleted.length}`);
}

let failure: string | undefined;
try {
    mkdirSync(resultsDir, { recursive: true });
    if (!existsSync(timingsFile)) writeFileSync(timingsFile, "");
    console.log(`evaluating ${ecosystem}/${platform} rounds=${rounds} prefix=${keyPrefix}`);
    console.log(`actions: fast=${fastDir} upstream=${upstreamDir}${candidateDir ? ` candidate=${candidateDir}` : ""}`);
    runHelper(["warm"]);

    const forward = [...activeVariants];
    const reverse = [...forward].reverse();
    function variantOrder(round: number, odd: Variant[], even: Variant[]): Variant[] {
        if (orderSetting === "ABBA" || orderSetting === "BAAB") {
            const first: Variant[] = orderSetting === "ABBA" ? forward : reverse;
            return round % 2 === 1 ? first : [...first].reverse();
        }
        return round % 2 === 1 ? odd : even;
    }

    for (let round = 1; round <= rounds; round++) {
        const saveOrder = variantOrder(round, forward, reverse);
        const restoreOrder = variantOrder(round, reverse, forward);
        for (const variant of saveOrder) {
            const label = `${variant}-r${round}`;
            runHelper(["snapshot", label]);
            const { ms, key } = invokeAction(variant, "save", round);
            appendEvent({ kind: "save", variant, round, ms, key });
        }
        // Give the cache service a brief moment before the first restore.
        await Bun.sleep(2000);
        for (const variant of restoreOrder) {
            runHelper(["reset"]);
            const { ms, key } = invokeAction(variant, "restore", round);
            appendEvent({ kind: "restore", variant, round, ms, key });
            const label = `${variant}-r${round}`;
            runHelper(["stats-check", label]);
            if (probeEnabled) probes.push(probeSystem("after-restore"));
            if (postSync) spawnSync("sync", [], { stdio: "ignore" });
            if (settleMs > 0) await Bun.sleep(settleMs);
            if (skipBuild) continue;
            if (probeEnabled) probes.push(probeSystem("before-build"));

            const beforeBuilds = readJsonl(buildsFile).length;
            runHelper(["measure", label]);
            const builds = readJsonl(buildsFile);
            const build = builds[builds.length - 1];
            if (builds.length !== beforeBuilds + 1 || !build || build.label !== label) {
                throw new Error(`missing build timing for ${label}`);
            }
            appendEvent({ kind: "build", variant, round, ms: build.ms });
            if (probeEnabled) probes.push(probeSystem("after-build"));

            for (let repeat = 2; repeat <= repeatBuild; repeat++) {
                runHelper(["reset-build"]);
                const repeatLabel = `${label}-rep${repeat}`;
                const beforeRepeat = readJsonl(buildsFile).length;
                runHelper(["measure", repeatLabel]);
                const repeated = readJsonl(buildsFile);
                const repeatedBuild = repeated[repeated.length - 1];
                if (repeated.length !== beforeRepeat + 1 || !repeatedBuild || repeatedBuild.label !== repeatLabel) {
                    throw new Error(`missing repeated build timing for ${repeatLabel}`);
                }
                appendEvent({ kind: "build", variant, round, ms: repeatedBuild.ms, repeat });
                if (probeEnabled) probes.push(probeSystem(`after-build-repeat-${repeat}`));
            }

            if (!skipTest) {
                const beforeTests = readJsonl(testsFile).length;
                runHelper(["test", label]);
                const tests = readJsonl(testsFile);
                const test = tests[tests.length - 1];
                if (tests.length !== beforeTests + 1 || !test || test.label !== label) {
                    throw new Error(`missing test timing for ${label}`);
                }
                appendEvent({ kind: "test", variant, round, ms: test.ms });
            }
        }
    }
} catch (error) {
    failure = String((error as Error)?.stack || error);
    console.error(failure);
    process.exitCode = 1;
} finally {
    try {
        await collect(failure);
    } catch (error) {
        console.error(`collect failed: ${(error as Error)?.stack || error}`);
        process.exitCode = 1;
    }
}
