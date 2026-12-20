const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const rounds = Number(process.env.INPUT_ROUNDS || "4");
const fixture = process.env.INPUT_FIXTURE;
const prefix = process.env.INPUT_KEY_PREFIX;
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
    FAST_CACHE_PRECONNECT_THRESHOLD_MS: arm === "control" ? "1000000" : "40"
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
}

for (let round = 1; round <= rounds; round++) {
  const order = round % 2 === 1 ? ["control", "active"] : ["active", "control"];
  for (const arm of order) {
    runOne(arm, round);
  }
}
