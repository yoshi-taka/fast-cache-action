// Measure old PAX-D1 (commit cfe15b0) against the current PAX-D1 upload path
// on one VM through the real cache service, alternating order per round.
const { execFileSync, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const tree = process.env.INPUT_PATH;
if (!tree) throw new Error("INPUT_PATH is required");
const repo = process.env.INPUT_REPO;
if (!repo) throw new Error("INPUT_REPO is required");
const round = process.env.INPUT_ROUND || "1";
const reverse = process.env.INPUT_REVERSE === "1";
const repoName = process.env.INPUT_REPONAME || "repo";
const temp = process.env.RUNNER_TEMP;
const workspace = process.env.GITHUB_WORKSPACE || process.cwd();
const variantsDir = path.join(temp, "variants");
const labelFile = path.join(temp, "rss.label");
const logFile = path.join(temp, "rss.log");
const outFile = path.join(temp, "upload-copy-ab.jsonl");
const prefix = `uploadcopy-${process.env.GITHUB_RUN_ID}-${process.env.GITHUB_RUN_ATTEMPT ?? "1"}-${repoName}-${process.env.RUNNER_OS}-${process.env.RUNNER_ARCH}`;

const MiB = 1024 * 1024;
const variants = [
    { name: "pax-old", dist: "dist-old" },
    { name: "pax-new", dist: "dist-new" }
];

function chmodTree(dir) {
    const stack = [dir];
    while (stack.length) {
        const current = stack.pop();
        try {
            fs.chmodSync(current, 0o755);
        } catch {}
        let entries;
        try {
            entries = fs.readdirSync(current, { withFileTypes: true });
        } catch {
            continue;
        }
        for (const entry of entries) {
            const full = path.join(current, entry.name);
            try {
                if (entry.isDirectory()) {
                    stack.push(full);
                } else {
                    fs.chmodSync(full, 0o644);
                }
            } catch {}
        }
    }
}

function wipe(dir) {
    if (!fs.existsSync(dir)) return;
    try {
        fs.rmSync(dir, { recursive: true, force: true });
        return;
    } catch {}
    chmodTree(dir);
    fs.rmSync(dir, { recursive: true, force: true });
}

function useDist(source) {
    const target = path.join(workspace, "dist");
    wipe(target);
    fs.cpSync(source, target, { recursive: true });
}

function peakRssMiB(label) {
    if (!fs.existsSync(logFile)) return 0;
    let max = 0;
    for (const line of fs.readFileSync(logFile, "utf8").split("\n")) {
        const [name, value] = line.trim().split(/\s+/);
        if (name === label) max = Math.max(max, Number(value) || 0);
    }
    return max / 1024;
}

function runMeasured(label, script, env) {
    fs.writeFileSync(labelFile, `${label}\n`);
    const started = Date.now();
    let status = 0;
    try {
        execFileSync(process.execPath, [script], { cwd: workspace, env, stdio: "inherit" });
    } catch (error) {
        status = typeof error.status === "number" ? error.status : 1;
    }
    const wallMs = Date.now() - started;
    fs.writeFileSync(labelFile, "idle\n");
    return { wallMs, status, rssMiB: peakRssMiB(label) };
}

function verifyTree() {
    const result = spawnSync("go", ["mod", "verify"], {
        cwd: repo,
        env: { ...process.env, GOMODCACHE: tree },
        encoding: "utf8"
    });
    if (result.status !== 0) {
        console.error(`go mod verify failed: ${(result.stdout || "") + (result.stderr || "")}`);
    }
    return result.status === 0;
}

const selected = reverse ? [...variants].reverse() : variants;
const backup = `${tree}.saved`;

for (const variant of selected) {
    const key = `${prefix}-${variant.name}-${round}`;
    const saveOutput = path.join(temp, `ucopy-${round}-${variant.name}-save.out`);
    const saveState = path.join(temp, `ucopy-${round}-${variant.name}-save.state`);
    const restoreOutput = path.join(temp, `ucopy-${round}-${variant.name}-restore.out`);
    const restoreState = path.join(temp, `ucopy-${round}-${variant.name}-restore.state`);
    const saveMetrics = path.join(temp, `ucopy-${round}-${variant.name}-save.jsonl`);
    const restoreMetrics = path.join(temp, `ucopy-${round}-${variant.name}-restore.jsonl`);
    for (const file of [saveOutput, saveState, restoreOutput, restoreState, saveMetrics, restoreMetrics]) {
        fs.writeFileSync(file, "");
    }

    const baseEnv = {
        ...process.env,
        INPUT_PATH: tree,
        INPUT_KEY: key,
        INPUT_ENABLECROSSOSARCHIVE: "false"
    };
    useDist(path.join(variantsDir, variant.dist));

    const save = runMeasured(`UCOPY_SAVE_R${round}_${variant.name}`, "dist/save-only/index.js", {
        ...baseEnv,
        GITHUB_OUTPUT: saveOutput,
        GITHUB_STATE: saveState,
        FAST_CACHE_METRICS_FILE: saveMetrics
    });

    let restore = { wallMs: 0, status: 1, rssMiB: 0 };
    let hit = false;
    let verified = false;
    let moved = false;
    try {
        fs.renameSync(tree, backup);
        moved = true;
        restore = runMeasured(`UCOPY_RESTORE_R${round}_${variant.name}`, "dist/restore-only/index.js", {
            ...baseEnv,
            GITHUB_OUTPUT: restoreOutput,
            GITHUB_STATE: restoreState,
            FAST_CACHE_METRICS_FILE: restoreMetrics
        });
        const restoreText = fs.readFileSync(restoreOutput, "utf8");
        hit = /cache-hit(?:=|<<[^\n]+\n)true/.test(restoreText);
        if (restore.status === 0 && hit) {
            verified = verifyTree();
        }
    } finally {
        if (moved) {
            wipe(tree);
            if (fs.existsSync(backup)) fs.renameSync(backup, tree);
        }
    }

    const metricText = fs.readFileSync(saveMetrics, "utf8").trim();
    const metric = metricText ? JSON.parse(metricText.split("\n").at(-1)) : {};
    const row = {
        repo: repoName,
        round: Number(round),
        variant: variant.name,
        saveMs: save.wallMs,
        restoreMs: restore.wallMs,
        saveRssMiB: Number(save.rssMiB.toFixed(1)),
        restoreRssMiB: Number(restore.rssMiB.toFixed(1)),
        archiveMiB: Number(((metric.bytes?.upload ?? 0) / MiB).toFixed(1)),
        hit,
        verified
    };
    fs.appendFileSync(outFile, `${JSON.stringify(row)}\n`);
    console.log(`measured ${JSON.stringify(row)}`);
    if (save.status !== 0 || restore.status !== 0 || !hit || !verified) {
        process.exitCode = 1;
    }
}
