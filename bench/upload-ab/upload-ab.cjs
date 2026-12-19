// Sweep upload block size and concurrency through the real cache service.
// Runs inside a local action so the save/restore entry points inherit the
// runner's cache environment, like bench/race does.
const { execFileSync } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const tree = process.env.INPUT_PATH;
if (!tree) throw new Error("INPUT_PATH is required");
const temp = process.env.RUNNER_TEMP;
const outFile = path.join(temp, "upload-ab.jsonl");
const prefix = `upload-ab-${process.env.GITHUB_RUN_ID}-${process.env.RUNNER_OS}-${process.env.RUNNER_ARCH}`;

const configs = [
    [32, 6], // current default
    [8, 8], // speed
    [8, 4], // memory
    [4, 8], // balance
    [4, 12] // more sockets for arm64
];
// Deterministic shuffle so the order is not monotonic but is reproducible.
let seed = 20261220;
const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
};
const shuffled = [...configs];
for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
}
// One pass in shuffled order, then the default again to see drift.
const schedule = [...shuffled, [32, 6]];

function wipe(dir) {
    try {
        fs.rmSync(dir, { recursive: true, force: true });
        return;
    } catch {
        // Go module caches restore read-only directories.
    }
    const chmod = d => {
        for (const item of fs.readdirSync(d, { withFileTypes: true })) {
            const full = path.join(d, item.name);
            if (item.isDirectory()) {
                fs.chmodSync(full, 0o755);
                chmod(full);
            } else {
                fs.chmodSync(full, 0o644);
            }
        }
    };
    if (fs.existsSync(dir)) {
        fs.chmodSync(dir, 0o755);
        chmod(dir);
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

function digest(root) {
    const hash = crypto.createHash("sha256");
    const walk = dir => {
        for (const name of fs.readdirSync(dir).sort()) {
            const full = path.join(dir, name);
            const info = fs.lstatSync(full);
            const rel = path.relative(root, full);
            if (info.isDirectory()) {
                hash.update(`d:${rel}\n`);
                walk(full);
            } else if (info.isSymbolicLink()) {
                hash.update(`l:${rel}:${fs.readlinkSync(full)}\n`);
            } else if (info.isFile()) {
                hash.update(`f:${rel}:${info.size}:`);
                hash.update(fs.readFileSync(full));
            }
        }
    };
    walk(root);
    return hash.digest("hex");
}

const expected = digest(tree);
const destination = path.join(temp, "upload-ab-out");
const rows = [];

for (const [index, [block, concurrency]] of schedule.entries()) {
    const key = `${prefix}-${block}-${concurrency}-${index}`;
    const metrics = path.join(temp, `upload-ab-${index}.jsonl`);
    const output = path.join(temp, `upload-ab-out-${index}`);
    const state = path.join(temp, `upload-ab-state-${index}`);
    fs.writeFileSync(output, "");
    fs.writeFileSync(state, "");
    const env = {
        ...process.env,
        INPUT_PATH: tree,
        INPUT_KEY: key,
        INPUT_ENABLECROSSOSARCHIVE: "false",
        GITHUB_OUTPUT: output,
        GITHUB_STATE: state,
        FAST_CACHE_METRICS_FILE: metrics,
        FAST_CACHE_UPLOAD_BLOCK_SIZE: String(block * 1024 * 1024),
        CACHE_UPLOAD_CONCURRENCY: String(concurrency)
    };
    const saveStart = Date.now();
    execFileSync(process.execPath, ["dist/save-only/index.js"], { env, stdio: "inherit" });
    const saveMs = Date.now() - saveStart;

    // The cache version hash includes the input path, so restore into the
    // same path: move the saved tree aside, restore, then put it back.
    const saved = `${tree}.saved`;
    fs.renameSync(tree, saved);
    let hit = false;
    let digestMatch = false;
    const restoreOutput = path.join(temp, `upload-ab-restore-${index}`);
    fs.writeFileSync(restoreOutput, "");
    const restoreStart = Date.now();
    try {
        execFileSync(process.execPath, ["dist/restore-only/index.js"], {
            env: {
                ...env,
                INPUT_PATH: tree,
                GITHUB_OUTPUT: restoreOutput,
                FAST_CACHE_METRICS_FILE: path.join(temp, `upload-ab-restore-${index}.jsonl`)
            },
            stdio: "inherit"
        });
        hit = /cache-hit(?:=|<<[^\n]+\n)true/.test(fs.readFileSync(restoreOutput, "utf8"));
        digestMatch = fs.existsSync(tree) && digest(tree) === expected;
    } finally {
        wipe(tree);
        fs.renameSync(saved, tree);
    }
    const restoreMs = Date.now() - restoreStart;
    const lines = fs.readFileSync(metrics, "utf8").trim().split("\n");
    const metric = JSON.parse(lines[lines.length - 1]);
    const meta = metric.meta ?? {};
    const row = {
        blockMiB: block,
        concurrency,
        index,
        saveMs,
        restoreMs,
        hit,
        digestMatch,
        wallMs: Math.round(metric.wallMs),
        peakRssMiB: Math.round((metric.peakRssBytes ?? 0) / 1048576),
        httpRequests: meta.httpRequests ?? 0,
        httpRetries: meta.httpRetries ?? 0,
        http429: meta.http429 ?? 0,
        http503: meta.http503 ?? 0,
        uploadMs: Math.round(metric.spans?.["save.upload"] ?? 0),
        producerWaitMs: Math.round(meta.compressSourceWaitMs ?? 0),
        uploadBytes: metric.bytes?.upload ?? 0
    };
    rows.push(row);
    fs.appendFileSync(outFile, `${JSON.stringify(row)}\n`);
    console.log(`measured ${JSON.stringify(row)}`);
    wipe(destination);
}

const median = values => {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
};
const groups = new Map();
for (const row of rows) {
    const name = `${row.blockMiB}MiB x${row.concurrency}`;
    const list = groups.get(name) ?? [];
    list.push(row);
    groups.set(name, list);
}
for (const [name, list] of groups) {
    console.log(
        `summary ${name} save=${median(list.map(r => r.saveMs))} restore=${median(list.map(r => r.restoreMs))}` +
        ` rss=${median(list.map(r => r.peakRssMiB))} requests=${median(list.map(r => r.httpRequests))}` +
        ` retries=${list.reduce((n, r) => n + r.httpRetries, 0)} hit=${list.every(r => r.hit)} digest=${list.every(r => r.digestMatch)}`
    );
}
