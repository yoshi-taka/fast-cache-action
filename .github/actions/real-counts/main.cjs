const { spawnSync } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const fixture = process.env.INPUT_FIXTURE;
const prefix = process.env.INPUT_KEY_PREFIX || `realcount-${process.env.GITHUB_RUN_ID}`;
const rounds = Number(process.env.INPUT_ROUNDS || "3");
const counts = [0, 4, 8, 16];
const tmp = process.env.RUNNER_TEMP || os.tmpdir();

function runOne(count, round, position) {
  const key = `${prefix}-c${count}-r${round}-p${position}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const work = fs.mkdtempSync(path.join(tmp, "realcount-"));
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
    // keep empty
  }
  const meta = metrics.meta || {};
  const spans = metrics.spans || {};
  console.log(
    `CRESULT ${JSON.stringify({
      count,
      round,
      position,
      exit: child.status,
      cacheId: meta.cacheId,
      wallMs: Math.round(wallMs * 10) / 10,
      metricsWallMs: metrics.wallMs,
      cpuUserMs: metrics.cpuUserMs,
      cpuSystemMs: metrics.cpuSystemMs,
      eligible: meta.uploadPreconnectEligible,
      probeMs: meta.uploadPreconnectProbeMs,
      planned: meta.uploadPreconnectPlanned,
      launched: meta.uploadPreconnectLaunched,
      claimed: meta.uploadPreconnectClaimed,
      used: meta.uploadPreconnectUsed,
      waitMs: meta.uploadPreconnectWaitMs,
      reserveMs: spans["save.reserve"],
      uploadMs: spans["save.upload"],
      finalizeMs: spans["save.finalize"]
    })}`
  );
  try {
    fs.rmSync(work, { recursive: true, force: true });
  } catch {
    // ignore
  }
  return key;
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
  const work = fs.mkdtempSync(path.join(tmp, "realverify-"));
  fs.rmSync(fixture, { recursive: true, force: true });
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
    // keep false
  }
  console.log(`CVERIFY ${JSON.stringify({ count, exit: child.status, match, expectedFiles: expected.size, actualFiles })}`);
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
    lastKey.set(count, runOne(count, round, position));
  }
}
const expected = hashTree(fixture);
for (const [count, key] of lastKey) {
  verifyRestore(count, key, expected);
}
