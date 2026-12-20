// Temporary A/B probe for platform variants on the real cache service.
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const mode = process.env.INPUT_MODE;
const tree = process.env.INPUT_TREE;
const prefix = process.env.INPUT_PREFIX;
const tag = process.env.INPUT_TAG || "probe";
const rounds = Math.max(1, Number(process.env.INPUT_ROUNDS || "1"));
const variants = JSON.parse(process.env.INPUT_VARIANTS || "[]");
const workspace = process.env.GITHUB_WORKSPACE || process.cwd();
const temp = process.env.RUNNER_TEMP;
const resultsFile = path.join(temp, `os-probe-${tag}.jsonl`);
const metricsDir = path.join(temp, `probe-metrics-${tag}`);
fs.mkdirSync(metricsDir, { recursive: true });

function wipe(target) {
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            fs.rmSync(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
            return;
        } catch {
            execFileSync("bash", ["-c", `chmod -R u+w "$1" 2>/dev/null || true; rm -rf "$1"`, "--", target], {
                stdio: "ignore"
            });
        }
    }
}

function runOne(kind, key, variant, round, record = true) {
    const label = `${kind}-${variant.name}-r${round}`;
    const output = path.join(temp, `probe-${label}.out`);
    const state = path.join(temp, `probe-${label}.state`);
    const metrics = path.join(metricsDir, `${label}.jsonl`);
    for (const file of [output, state, metrics]) {
        fs.writeFileSync(file, "");
    }
    const entry = path.join(
        workspace,
        "dist",
        kind === "save" ? "save-only" : "restore-only",
        "index.js"
    );
    const env = {
        ...process.env,
        ...(variant.env || {}),
        INPUT_PATH: tree,
        INPUT_KEY: key,
        INPUT_ENABLECROSSOSARCHIVE: "false",
        GITHUB_OUTPUT: output,
        GITHUB_STATE: state,
        FAST_CACHE_METRICS_FILE: metrics
    };
    const started = Date.now();
    let status = 0;
    try {
        execFileSync(process.execPath, [entry], {
            cwd: workspace,
            env,
            stdio: ["ignore", "inherit", "inherit"]
        });
    } catch (error) {
        status = typeof error.status === "number" ? error.status : 1;
    }
    const wallMs = Date.now() - started;
    const outputText = fs.readFileSync(output, "utf8");
    const hit = /cache-hit(?:=|<<[^\n]+\n)true/.test(outputText);
    let metric = {};
    try {
        const text = fs.readFileSync(metrics, "utf8").trim();
        if (text) metric = JSON.parse(text.split("\n").at(-1));
    } catch {}
    const meta = metric.meta || {};
    const spans = metric.spans || {};
    const bytes = metric.bytes || {};
    const row = {
        tag,
        kind,
        variant: variant.name,
        env: variant.env || {},
        round,
        wallMs,
        status,
        hit,
        internalMs: metric.wallMs,
        cpuMs: (metric.cpuUserMs || 0) + (metric.cpuSystemMs || 0),
        rssMiB: Math.round((metric.peakRssBytes || 0) / 1048576),
        spans,
        bytes,
        meta
    };
    if (record) {
        fs.appendFileSync(resultsFile, JSON.stringify(row) + "\n");
    }
    console.log(`probe ${JSON.stringify({
        tag,
        kind,
        variant: variant.name,
        round,
        wallMs,
        status,
        hit,
        internalMs: Math.round(metric.wallMs || 0),
        reserve: Math.round(spans["save.reserve"] || 0),
        upload: Math.round(spans["save.upload"] || 0),
        finalize: Math.round(spans["save.finalize"] || 0),
        lookup: Math.round(spans["restore.lookup"] || 0),
        connect: Math.round(spans["restore.connect"] || 0),
        extract: Math.round(spans["restore.extract"] || 0),
        mode: meta.downloadMode,
        conc: meta.downloadConcurrency,
        bodyWait: Math.round(meta.bodyWaitMs || 0),
        bodyLast: Math.round(meta.bodyLastMs || 0),
        decomp: Math.round(meta.decompressMs || 0),
        extractor: Math.round(meta.extractorMs || 0),
        nativeWalk: meta.nativeWalk,
        nativeEncode: meta.nativeWalkEncode,
        walkMs: Math.round(meta.iterativeWalkMs || 0),
        saveReadMs: Math.round(meta.saveReadMs || 0),
        producerMs: Math.round(meta.producerMs || 0),
        consumerMs: Math.round(meta.consumerMs || 0),
        uploadBytes: bytes.upload || bytes["save.upload"] || 0
    })}`);
    return row;
}

if (mode === "seed") {
    const variant = variants[0] || { name: "base", env: {} };
    const row = runOne("save", `${prefix}-base`, variant, 0);
    if (row.status !== 0) process.exitCode = 1;
} else if (mode === "save") {
    if (process.env.INPUT_WARMUP === "true") {
        runOne("save", `${prefix}-warmup`, { name: "warmup", env: {} }, 0, false);
    }
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 0 ? [...variants].reverse() : variants;
        for (const variant of ordered) {
            const row = runOne("save", `${prefix}-${variant.name}-r${round}`, variant, round);
            if (row.status !== 0) process.exitCode = 1;
        }
    }
} else if (mode === "restore") {
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 0 ? [...variants].reverse() : variants;
        for (const variant of ordered) {
            wipe(tree);
            const row = runOne("restore", `${prefix}-base`, variant, round);
            if (row.status !== 0 || !row.hit) process.exitCode = 1;
        }
    }
} else {
    throw new Error(`Unknown probe mode: ${mode}`);
}
