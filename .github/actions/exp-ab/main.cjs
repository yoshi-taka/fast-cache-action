const { spawnSync } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const rounds = Number(process.env.INPUT_ROUNDS || "4");
const fixture = process.env.INPUT_FIXTURE;
const prefix = process.env.INPUT_KEY_PREFIX || `exp-${process.env.GITHUB_RUN_ID}`;
const counts = (process.env.INPUT_COUNTS || "0,4,8,16,23")
  .split(",")
  .map(value => Number(value.trim()))
  .filter(value => Number.isFinite(value));
const tmp = process.env.RUNNER_TEMP || os.tmpdir();

function runOne(count, round, position) {
  const key = `${prefix}-r${round}-p${position}-c${count}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const work = fs.mkdtempSync(path.join(tmp, "exp-save-"));
  const metricsPath = path.join(work, "metrics.jsonl");
  const env = {
    ...process.env,
    INPUT_PATH: fixture,
    INPUT_KEY: key,
    INPUT_ENABLECROSSOSARCHIVE: "false",
    FAST_CACHE_METRICS_FILE: metricsPath,
    GITHUB_OUTPUT: path.join(work, "output"),
    GITHUB_STATE: path.join(work, "state"),
    FAST_CACHE_PRECONNECT_COUNT: String(count)
  };
  const started = performance.now();
  const child = spawnSync(process.execPath, ["dist/save-only/index.js"], {
    cwd: process.cwd(),
    env,
    encoding: "utf8",
    timeout: 120000,
    stdio: ["ignore", "pipe", "pipe"]
  });
  const wallMs = performance.now() - started;
  let metrics = {};
  try {
    const lines = fs.readFileSync(metricsPath, "utf8").trim().split("\n");
    metrics = JSON.parse(lines[lines.length - 1]);
  } catch {
    // Keep empty metrics.
  }
  const meta = metrics.meta || {};
  const spans = metrics.spans || {};
  const result = {
    count,
    round,
    position,
    exit: child.status,
    wallMs: Math.round(wallMs * 10) / 10,
    metricsWallMs: metrics.wallMs,
    cpuUserMs: metrics.cpuUserMs,
    cpuSystemMs: metrics.cpuSystemMs,
    peakRssBytes: metrics.peakRssBytes,
    reserveMs: spans["save.reserve"],
    uploadMs: spans["save.upload"],
    finalizeMs: spans["save.finalize"],
    saveWallMs: meta.saveWallMs,
    uploadRequestMs: meta.uploadRequestMs,
    uploadBytes: meta.uploadBytes,
    probeMs: meta.uploadPreconnectProbeMs,
    candidateDelayMs: meta.uploadPreconnectCandidateDelayMs,
    claimMs: meta.uploadPreconnectClaimMs,
    readyMs: meta.uploadPreconnectReadyMs,
    waitMs: meta.uploadPreconnectWaitMs,
    candidates: meta.uploadPreconnectCandidates,
    host: meta.uploadPreconnectHost,
    claimed: meta.uploadPreconnectClaimed,
    used: meta.uploadPreconnectUsed,
    httpRequests: meta.httpRequests
  };
  console.log(`EXP ${JSON.stringify(result)}`);
  if (child.status !== 0) {
    console.log(`EXP_ERR c${count} r${round} ${String(child.stderr).slice(-400)}`);
  }
  try {
    fs.rmSync(work, { recursive: true, force: true });
  } catch {
    // ignore
  }
  return { key, status: child.status };
}

function hashTree(root) {
  const out = new Map();
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(root, full).split(path.sep).join("/");
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) out.set(rel, crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex"));
    }
  };
  walk(root);
  return out;
}

function verifyRestore(count, key, expected) {
  const work = fs.mkdtempSync(path.join(tmp, "exp-verify-"));
  try {
    fs.rmSync(fixture, { recursive: true, force: true });
  } catch {
    // ignore
  }
  const env = {
    ...process.env,
    INPUT_PATH: fixture,
    INPUT_KEY: key,
    INPUT_ENABLECROSSOSARCHIVE: "false",
    "INPUT_FAIL-ON-CACHE-MISS": "true",
    FAST_CACHE_METRICS_FILE: path.join(work, "restore-metrics.jsonl"),
    GITHUB_OUTPUT: path.join(work, "output"),
    GITHUB_STATE: path.join(work, "state")
  };
  const started = performance.now();
  const child = spawnSync(process.execPath, ["dist/restore-only/index.js"], {
    cwd: process.cwd(),
    env,
    encoding: "utf8",
    timeout: 120000,
    stdio: ["ignore", "pipe", "pipe"]
  });
  let match = false;
  let actualFiles = 0;
  try {
    const actual = hashTree(fixture);
    actualFiles = actual.size;
    match = expected.size === actual.size && [...expected].every(([name, hash]) => actual.get(name) === hash);
  } catch {
    // Leave match false.
  }
  console.log(
    `EXP_VERIFY ${JSON.stringify({
      count,
      exit: child.status,
      restoreMs: Math.round((performance.now() - started) * 10) / 10,
      match,
      expectedFiles: expected.size,
      actualFiles
    })}`
  );
  try {
    fs.rmSync(work, { recursive: true, force: true });
  } catch {
    // ignore
  }
}

const lastKey = new Map();
for (let round = 1; round <= rounds; round++) {
  const offset = (round - 1) % counts.length;
  const order = [...counts.slice(offset), ...counts.slice(0, offset)];
  for (let position = 0; position < order.length; position++) {
    const count = order[position];
    const saved = runOne(count, round, position);
    lastKey.set(count, saved.key);
  }
}
if (lastKey.size > 0) {
  const expected = hashTree(fixture);
  for (const [count, key] of lastKey) {
    verifyRestore(count, key, expected);
  }
}
