/**
 * Capture per-step install/build timing and internal processing volume for a
 * loss investigation measurement. Writes results/internal-<label>.json.
 */
import { existsSync, lstatSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import * as path from "node:path";

const label = process.argv[2];
if (!label) throw new Error("usage: internal.ts <label>");
const runnerTemp = process.env.RUNNER_TEMP || process.env.TMPDIR || "/tmp";
const work = process.env.RUNNER_TEMP || "/tmp";
const resultsDir = path.join(process.env.EVAL_RUN_DIR ? path.resolve(process.env.EVAL_RUN_DIR) : work, "results");
const runRoot = process.env.EVAL_RUN_DIR ? path.resolve(process.env.EVAL_RUN_DIR) : work;
const repo = path.join(process.env.GITHUB_WORKSPACE || path.resolve(import.meta.dir, "../.."), "..", "work", "repo");
const actualRepo = path.join(work, "work", "repo");
const repoDir = existsSync(actualRepo) ? actualRepo : repo;
const logsDir = path.join(runRoot, "logs");
const metricsDir = path.join(runRoot, "metrics");
const ecosystem = process.env.ECOSYSTEM || "";
const stepsFile = path.join(resultsDir, `steps-${label}.jsonl`);
const steps: Array<{ name: string; ms: number }> = existsSync(stepsFile)
    ? readFileSync(stepsFile, "utf8")
          .split("\n")
          .filter(Boolean)
          .map(line => JSON.parse(line))
    : [];
const sum = (names: string[]) =>
    steps.filter(step => names.some(prefix => step.name.startsWith(prefix))).reduce((total, step) => total + step.ms, 0);
const installMs = sum(["install-", "venv-", "browsers-"]);
const buildMs = sum(["build-", "configure-"]);

function treeStats(root: string): { files: number; dirs: number; bytes: number } {
    if (!existsSync(root)) return { files: 0, dirs: 0, bytes: 0 };
    let files = 0;
    let dirs = 0;
    let bytes = 0;
    const stack = [root];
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
            if (info.isDirectory()) {
                dirs++;
                stack.push(full);
            } else if (info.isFile()) {
                files++;
                bytes += info.size;
            }
        }
    }
    return { files, dirs, bytes };
}

function tail(file: string, limit = 2000): string | null {
    if (!existsSync(file)) return null;
    const text = readFileSync(file, "utf8");
    return text.slice(-limit);
}

function log(file: string): string {
    const full = path.join(logsDir, file);
    return existsSync(full) ? readFileSync(full, "utf8") : "";
}

const detail: any = {
    label,
    ecosystem,
    steps,
    installMs,
    buildMs,
    nodeModules: treeStats(path.join(repoDir, "node_modules")),
    repoBuild: treeStats(path.join(repoDir, "build")),
    repoDist: treeStats(path.join(repoDir, "dist")),
    installLogTail: tail(path.join(logsDir, "install-measure.log")),
    buildLogTail: tail(path.join(logsDir, "build-measure.log"))
};

if (ecosystem === "go") {
    const goCache = process.env.GOCACHE;
    detail.goCache = goCache ? treeStats(goCache) : null;
    const goModCache = process.env.GOMODCACHE;
    detail.goModCache = goModCache ? treeStats(goModCache) : null;
    const listed = spawnSync("go", ["list", "-deps", "./..."], { cwd: repoDir, encoding: "utf8" });
    detail.goPackages = listed.status === 0 ? listed.stdout.split("\n").filter(Boolean).length : null;
    const built = spawnSync("go", ["list", "-f", "{{.ImportPath}}", "./..."], { cwd: repoDir, encoding: "utf8" });
    detail.goRootPackages = built.status === 0 ? built.stdout.split("\n").filter(Boolean).length : null;
    detail.goVersion = spawnSync("go", ["version"], { encoding: "utf8" }).stdout.trim();
} else if (ecosystem === "npm" || ecosystem === "playwright") {
    const lockRaw = existsSync(path.join(repoDir, "package-lock.json"))
        ? readFileSync(path.join(repoDir, "package-lock.json"), "utf8")
        : null;
    if (lockRaw) {
        try {
            const lock = JSON.parse(lockRaw);
            detail.lockPackages = lock.packages ? Object.keys(lock.packages).length : null;
        } catch {
            detail.lockPackages = null;
        }
    }
    const installLog = log("install-measure.log");
    detail.npmAddedPackages = Number(/added (\d+) packages/.exec(installLog)?.[1] ?? NaN) || null;
} else if (ecosystem === "java") {
    const buildLog = log("build-measure.log");
    const tasks = /(\d+) actionable tasks?: ([^\n]+)/.exec(buildLog);
    detail.gradleTasks = tasks ? { total: Number(tasks[1]), detail: tasks[2].trim() } : null;
    detail.gradleBuildSuccessful = /BUILD SUCCESSFUL/.test(buildLog);
    detail.gradleDaemonDisabled = /--no-daemon/.test(buildLog + (detail.buildLogTail ?? ""));
} else if (ecosystem === "c") {
    const ccacheFile = path.join(metricsDir, "ccache-measure.txt");
    detail.ccache = existsSync(ccacheFile) ? readFileSync(ccacheFile, "utf8") : null;
}

const outFile = path.join(resultsDir, `internal-${label}.json`);
writeFileSync(outFile, JSON.stringify(detail, null, 2) + "\n");
console.log(`wrote ${outFile}`);
