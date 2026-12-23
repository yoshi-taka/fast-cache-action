// Time the real save/restore entry points on two filesystems through the
// runner's cache service, alternating the filesystem order every round.
//
// Run as a local Node action (like bench/race) so the entry points inherit the
// runner's cache service credentials. The tree at TREE_EXT4 and the identical
// tree at TREE_TMP are saved once per round and restored after deletion.
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const rounds = Number(process.env.ROUNDS ?? "2");
const prefix = process.env.KEY_PREFIX;
if (!prefix) throw new Error("KEY_PREFIX is required");
const labels = (process.env.LABELS ?? "ext4,tmpdskfs")
  .split(",")
  .map((label) => label.trim())
  .filter(Boolean);
const NOOP_PARAM = "/sys/module/tmpdskfs/parameters/tmpdskfs_fsync_noop";
function treeFor(label) {
  if (label === "ext4") return process.env.TREE_EXT4;
  if (label === "tmpdskfs" || label === "tmpdskfs-noop") {
    return process.env.TREE_TMP;
  }
  throw new Error(`unknown label: ${label}`);
}
for (const label of labels) {
  if (!treeFor(label)) throw new Error(`tree for ${label} is required`);
}

const tmp = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP, "fs-race-"));
const rows = [];

function dropCaches() {
  execFileSync("sync", []);
  execFileSync("sudo", ["tee", "/proc/sys/vm/drop_caches"], {
    input: "3\n",
    stdio: ["pipe", "ignore", "ignore"],
  });
}

function entries(dir) {
  const out = execFileSync(
    "bash",
    ["-c", `find '${dir}' -mindepth 1 | wc -l`],
    { encoding: "utf8" },
  );
  return Number(out.trim());
}

function removeTree(dir) {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {
    execFileSync("chmod", ["-R", "u+w", dir]);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function setNoop(on) {
  execFileSync("sudo", ["tee", NOOP_PARAM], {
    input: on ? "1\n" : "0\n",
    stdio: ["pipe", "ignore", "ignore"],
  });
}

function envFor(label, key, phase) {
  const base = path.join(tmp, `${label}-${phase}`);
  const output = `${base}-output`;
  const state = `${base}-state`;
  fs.writeFileSync(output, "");
  fs.writeFileSync(state, "");
  return {
    ...process.env,
    INPUT_PATH: treeFor(label),
    INPUT_KEY: key,
    INPUT_ENABLECROSSOSARCHIVE: "false",
    "INPUT_FAIL-ON-CACHE-MISS": "true",
    GITHUB_OUTPUT: output,
    GITHUB_STATE: state,
    FAST_CACHE_METRICS_FILE: `${base}-metrics.jsonl`,
  };
}

function timed(label, phase, key, round) {
  const env = envFor(label, key, phase);
  dropCaches();
  const start = performance.now();
  execFileSync(process.execPath, [`dist/${phase}-only/index.js`], {
    env,
    stdio: ["ignore", "inherit", "inherit"],
    timeout: 600000,
  });
  const ms = Math.round(performance.now() - start);
  const output = fs.readFileSync(env.GITHUB_OUTPUT, "utf8");
  if (phase === "restore") {
    if (!/cache-hit(?:=|<<[^\n]+\n)true/.test(output)) {
      throw new Error(`restore did not hit for ${key}: ${output}`);
    }
  }
  return { label, phase, round, ms, key };
}

const reference = entries(process.env.TREE_EXT4);
console.log("reference entries", reference);

for (let round = 1; round <= rounds; round++) {
  const order = [...labels];
  for (let i = 0; i < (round - 1) % labels.length; i++)
    order.push(order.shift());
  for (const label of order) {
    const tree = treeFor(label);
    const noop = label === "tmpdskfs-noop";
    const key = [prefix, `r${round}`, label].join("-");
    if (noop) setNoop(true);
    try {
      rows.push(timed(label, "save", key, round));
      removeTree(tree);
      fs.mkdirSync(tree, { recursive: true });
      rows.push(timed(label, "restore", key, round));
    } finally {
      if (noop) setNoop(false);
    }
    const got = entries(tree);
    if (got !== reference) {
      throw new Error(
        `${label} restored ${got} entries, expected ${reference}`,
      );
    }
    console.log("measured", JSON.stringify(rows.slice(-2)));
    try {
      execFileSync(
        "gh",
        ["cache", "delete", key, "--ref", process.env.GITHUB_REF],
        { stdio: "ignore" },
      );
    } catch (error) {
      console.error("cache delete failed:", key, String(error).slice(0, 300));
    }
  }
}

const summary = new Map();
for (const row of rows) {
  const name = `${row.label} ${row.phase}`;
  const list = summary.get(name) ?? [];
  list.push(row.ms);
  summary.set(name, list);
}
const lines = [...summary].map(
  ([name, values]) => `${name}: ${values.join(", ")} ms`,
);
console.log(lines.join("\n"));
if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `### fs race ${prefix}\n\n\`\`\`\n${lines.join("\n")}\n\`\`\`\n`,
  );
}
if (process.env.ROWS_FILE) {
  fs.writeFileSync(process.env.ROWS_FILE, JSON.stringify(rows, null, 2));
}
