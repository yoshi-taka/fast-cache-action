// Run as a local Node action so both implementations inherit the runner's
// cache service credentials. Use a disposable checkout with upstream/ present.
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const path = require("node:path");
const { recordHost, formatHost } = require("./host.cjs");

const run = (cmd, args, env = process.env) =>
    execFileSync(cmd, args, { env, stdio: "inherit", timeout: 180000 });
const digest = () => execFileSync("python3", ["bench/race/manifest.py"], { encoding: "utf8" }).trim();
const tmp = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP, "race-"));
// Print the machine fingerprint once and keep the JSON next to this run's
// other outputs. It contains no unique identifiers.
const host = recordHost();
if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Runner\n\n\`\`\`\n${formatHost(host)}\n\`\`\`\n`);
}
const versions = { A: "upstream", B: "." };
// One matrix job runs the reversed order; keys are scoped per run attempt and job.
const order = process.env.RACE_ORDER ?? "ABBA";
const quick = process.env.RACE_QUICK === "1";
// RACE_ROUNDS repeats the balanced four-step order. Each round starts with the
// other implementation so slow drift cannot favor one of them.
const rounds = Number(process.env.RACE_ROUNDS ?? "1");
const prefix = `race-${process.env.GITHUB_RUN_ID}-${process.env.GITHUB_RUN_ATTEMPT}-${process.env.RACE_MATRIX ?? "0"}`;
assert.equal([...order].sort().join(""), "AABB", `RACE_ORDER must run A and B twice: ${order}`);
assert(Number.isInteger(rounds) && rounds >= 1 && rounds <= 5, `RACE_ROUNDS must be an integer from 1 to 5: ${process.env.RACE_ROUNDS}`);
assert(!fs.existsSync("tree") && !fs.existsSync("fixture.json"), "Use a fresh checkout");

const keys = new Set();
function keyFor(...parts) {
    const key = [prefix, ...parts].join("-");
    assert(!keys.has(key), `Duplicate cache key: ${key}`);
    keys.add(key);
    return key;
}

function envFor(key, metrics = path.resolve("metrics.jsonl")) {
    return {
        ...process.env,
        INPUT_PATH: "tree",
        INPUT_KEY: key,
        INPUT_ENABLECROSSOSARCHIVE: "false",
        "INPUT_FAIL-ON-CACHE-MISS": "true",
        GITHUB_OUTPUT: `${tmp}/output`,
        GITHUB_STATE: `${tmp}/state`,
        FAST_CACHE_METRICS_FILE: metrics
    };
}

function reset(env) {
    fs.writeFileSync(env.GITHUB_OUTPUT, "");
    fs.writeFileSync(env.GITHUB_STATE, "");
}

function reportDiff(reference) {
    try {
        const report = execFileSync("python3", ["bench/race/manifest.py", "--diff", reference, "tree"], { encoding: "utf8" });
        console.error(report.trimEnd());
    } catch (error) {
        console.error("manifest diff failed:", error.message);
    }
}

// Restored trees are disposable copies that already matched the expected
// manifest. Keep disk and inode headroom for the next tree by dropping the
// oldest ones before a timed span; source fixtures are never touched.
const restored = [];
function headroom() {
    try {
        const stats = fs.statfsSync(".");
        return {
            bytes: stats.bavail * stats.bsize,
            inodes: Number.isFinite(stats.ffree) ? stats.ffree : null
        };
    } catch (error) {
        console.error("statfs failed:", error.message);
        return { bytes: null, inodes: null };
    }
}
function pruneRestored(size) {
    const needBytes = size * 4096 + 256 * 1024 * 1024;
    const needInodes = Math.ceil(size * 1.1) + 4096;
    let space = headroom();
    while (restored.length &&
        ((space.bytes !== null && space.bytes < needBytes) ||
            (space.inodes !== null && space.inodes < needInodes))) {
        const dir = restored.shift();
        fs.rmSync(dir, { recursive: true, force: true });
        console.log("pruned", dir);
        space = headroom();
    }
}

function median(values) {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = sorted.length >> 1;
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
function spread(values) {
    const sorted = [...values].sort((a, b) => a - b);
    return `${median(sorted)}ms(${sorted[0]}-${sorted[sorted.length - 1]})`;
}
function summarize(size, rows) {
    const lines = [];
    for (const label of Object.keys(versions).sort()) {
        const group = rows.filter(row => row.label === label);
        if (!group.length) continue;
        lines.push(`summary ${size} ${label} n=${group.length}` +
            ` save=${spread(group.map(row => row.save))}` +
            ` restore=${spread(group.map(row => row.restore))}` +
            ` total=${spread(group.map(row => row.total))}`);
    }
    for (const line of lines) console.log(line);
    if (process.env.GITHUB_STEP_SUMMARY) {
        fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
            `### race ${size}\n\n\`\`\`\n${lines.join("\n")}\n\`\`\`\n`);
    }
}

function prepare(size) {
    run("bun", ["bench/gen-fixture.ts", "--files", String(size), "--out", "."]);
    const expected = digest();
    console.log("expected", size, expected);
    const source = `source${size}`;
    fs.renameSync("tree", source);
    return { expected, source };
}

function measure(size, { expected, source }) {
    let index = 0;
    const rows = [];
    for (let round = 1; round <= rounds; ++round) {
        // Swap labels rather than rotating positions: ABBA becomes BAAB.
        const roundOrder = round % 2 ? order : order.replace(/[AB]/g, label => label === "A" ? "B" : "A");
        for (const label of roundOrder) {
            ++index;
            const row = { size, label, index, round };
            const env = envFor(keyFor(size, label, index));
            pruneRestored(size);
            fs.renameSync(source, "tree");
            for (const phase of ["save", "restore"]) {
                reset(env);
                run("sync", ["-f", "."]);
                const start = performance.now();
                run("/usr/bin/time", ["-f", "%U %S %M", "-o", `${tmp}/timing`,
                    process.execPath, `${versions[label]}/dist/${phase}-only/index.js`], env);
                row[phase] = Math.round(performance.now() - start);
                row[phase + "Usage"] = fs.readFileSync(`${tmp}/timing`, "utf8").trim();
                if (phase === "save") fs.renameSync("tree", source);
                else assert.match(fs.readFileSync(env.GITHUB_OUTPUT, "utf8"), /cache-hit(?:=|<<[^\n]+\n)true/);
            }
            row.total = row.save + row.restore;
            const result = digest();
            assert.equal(result, expected);
            console.log("measured", JSON.stringify(row), result);
            const restoredDir = `restored${size}-${index}`;
            fs.renameSync("tree", restoredDir);
            restored.push(restoredDir);
            fs.appendFileSync("timings.jsonl", JSON.stringify(row) + "\n");
            rows.push(row);
        }
    }
    return rows;
}

// Untimed cross-version check, 30k only: each implementation must restore the
// key saved by the other with a cache hit and an identical manifest. It runs
// after the timed rows are written and never appends to timings.jsonl.
function compatibility(size, expected, source) {
    pruneRestored(size * 2);
    const saved = `compat-saved-${size}`;
    fs.renameSync(source, "tree");
    for (const [saver, restorer] of [["A", "B"], ["B", "A"]]) {
        const env = envFor(keyFor("compat", size, saver + restorer), `${tmp}/compat-metrics.jsonl`);
        reset(env);
        run(process.execPath, [`${versions[saver]}/dist/save-only/index.js`], env);
        fs.renameSync("tree", saved);
        reset(env);
        run(process.execPath, [`${versions[restorer]}/dist/restore-only/index.js`], env);
        assert.match(fs.readFileSync(env.GITHUB_OUTPUT, "utf8"), /cache-hit(?:=|<<[^\n]+\n)true/);
        const result = digest();
        if (result !== expected) {
            console.error(`compat manifest mismatch: ${saver} save -> ${restorer} restore (${result} != ${expected})`);
            reportDiff(saved);
            assert.fail(`${restorer} must restore the key saved by ${saver}`);
        }
        console.log("compat", size, `${saver}->${restorer}`, "hit");
        fs.renameSync("tree", `compat-restored-${size}-${saver}${restorer}`);
        fs.renameSync(saved, "tree");
    }
    fs.renameSync("tree", source);
}

let check;
for (const size of quick ? [30000] : [3000, 30000, 300000]) {
    const prepared = prepare(size);
    if (!quick) summarize(size, measure(size, prepared));
    if (size === 30000) check = prepared;
}
compatibility(30000, check.expected, check.source);
