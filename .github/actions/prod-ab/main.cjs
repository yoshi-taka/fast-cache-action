const { spawnSync } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const rounds = Number(process.env.INPUT_ROUNDS || "4");
const fixture = process.env.INPUT_FIXTURE;
const prefix = process.env.INPUT_KEY_PREFIX;
const activeThreshold = process.env.INPUT_ACTIVE_THRESHOLD || "40";
const tmp = process.env.RUNNER_TEMP || os.tmpdir();

function runOne(arm, round) {
  const key = `${prefix}-${round}-${arm}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const work = fs.mkdtempSync(path.join(tmp, "prodsave-"));
  const metricsPath = path.join(work, "metrics.jsonl");
  const env = {
    ...process.env,
    INPUT_PATH: fixture,
    INPUT_KEY: key,
    INPUT_ENABLE_CROSS_OS_ARCHIVE: "false",
    FAST_CACHE_METRICS_FILE: metricsPath,
    GITHUB_OUTPUT: path.join(work, "output"),
    GITHUB_STATE: path.join(work, "state"),
    FAST_CACHE_PRECONNECT_THRESHOLD_MS: arm === "control" ? "1000000" : activeThreshold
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
    arm,
    round,
    exit: child.status,
    wallMs: Math.round(wallMs * 10) / 10,
    metricsWallMs: metrics.wallMs,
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
    raceWaitMs: meta.uploadPreconnectRaceWaitMs,
    candidates: meta.uploadPreconnectCandidates,
    claimed: meta.uploadPreconnectClaimed,
    used: meta.uploadPreconnectUsed,
    httpRequests: meta.httpRequests
  };
  console.log(`PROD ${JSON.stringify(result)}`);
  if (child.status !== 0) {
    console.log(`PROD_ERR ${arm} ${round} ${String(child.stderr).slice(-500)}`);
  }
  try {
    fs.rmSync(work, { recursive: true, force: true });
  } catch {
    // ignore
  }
  return { key, result };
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

function verifyRestore(key, expected) {
  const work = fs.mkdtempSync(path.join(tmp, "prodverify-"));
  try {
    fs.rmSync(fixture, { recursive: true, force: true });
  } catch {
    // Already gone.
  }
  const env = {
    ...process.env,
    INPUT_PATH: fixture,
    INPUT_KEY: key,
    INPUT_ENABLECROSSOSARCHIVE: "false",
    "INPUT_FAIL-ON-CACHE-MISS": "true",
    FAST_CACHE_METRICS_FILE: path.join(work, "restore-metrics.jsonl"),
    GITHUB_OUTPUT: path.join(work, "output"),
    GITHUB_STATE: path.join(work, "state"),
    FAST_CACHE_PRECONNECT_THRESHOLD_MS: activeThreshold
  };
  const started = performance.now();
  const child = spawnSync(process.execPath, ["dist/restore-only/index.js"], {
    cwd: process.cwd(),
    env,
    encoding: "utf8",
    timeout: 120000,
    stdio: ["ignore", "pipe", "pipe"]
  });
  const restoreMs = Math.round((performance.now() - started) * 10) / 10;
  let match = false;
  let actualFiles = 0;
  try {
    const actual = hashTree(fixture);
    actualFiles = actual.size;
    match = expected.size === actual.size && [...expected].every(([name, hash]) => actual.get(name) === hash);
  } catch (error) {
    console.log(`PROD_VERIFY_ERR ${key} ${String(error)}`);
  }
  console.log(
    `PROD_VERIFY ${JSON.stringify({
      key,
      exit: child.status,
      restoreMs,
      match,
      expectedFiles: expected.size,
      actualFiles,
      stdout: String(child.stdout).trim().slice(-300),
      stderr: child.status === 0 ? undefined : String(child.stderr).slice(-500)
    })}`
  );
  try {
    fs.rmSync(work, { recursive: true, force: true });
  } catch {
    // ignore
  }
}

const lastActive = new Map();
for (let round = 1; round <= rounds; round++) {
  const order = round % 2 === 1 ? ["control", "active"] : ["active", "control"];
  for (const arm of order) {
    const saved = runOne(arm, round);
    if (arm === "active") {
      lastActive.set(round, saved.key);
    }
  }
}
if (lastActive.size > 0) {
  const expected = hashTree(fixture);
  for (const key of lastActive.values()) {
    verifyRestore(key, expected);
  }
}
