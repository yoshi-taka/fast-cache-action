const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const small = process.env.INPUT_SMALL_FIXTURE;
const large = process.env.INPUT_LARGE_FIXTURE;
const prefix = process.env.INPUT_KEY_PREFIX || `precheck-${process.env.GITHUB_RUN_ID}`;
const rounds = Number(process.env.INPUT_ROUNDS || "4");
const tmp = process.env.RUNNER_TEMP || os.tmpdir();

function runOne(label, fixture, arm, round) {
  const key = `${prefix}-${round}-${label}-${arm}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const work = fs.mkdtempSync(path.join(tmp, "precheck-"));
  const metricsPath = path.join(work, "metrics.jsonl");
  const env = {
    ...process.env,
    INPUT_PATH: fixture,
    INPUT_KEY: key,
    INPUT_ENABLECROSSOSARCHIVE: "false",
    FAST_CACHE_METRICS_FILE: metricsPath,
    GITHUB_OUTPUT: path.join(work, "output"),
    GITHUB_STATE: path.join(work, "state")
  };
  if (arm === "off") env.FAST_CACHE_PRECONNECT = "0";
  const child = spawnSync(process.execPath, ["dist/save-only/index.js"], {
    cwd: process.cwd(),
    env,
    encoding: "utf8",
    timeout: 180000,
    stdio: ["ignore", "pipe", "pipe"]
  });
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
    `CK ${JSON.stringify({
      label,
      arm,
      round,
      exit: child.status,
      cacheId: meta.cacheId,
      metricsWallMs: metrics.wallMs,
      cpuUserMs: metrics.cpuUserMs,
      cpuSystemMs: metrics.cpuSystemMs,
      peakRssBytes: metrics.peakRssBytes,
      reserveMs: spans["save.reserve"],
      uploadMs: spans["save.upload"],
      finalizeMs: spans["save.finalize"],
      uploadBytes: meta.uploadBytes,
      eligible: meta.uploadPreconnectEligible,
      probeMs: meta.uploadPreconnectProbeMs,
      planned: meta.uploadPreconnectPlanned,
      candidates: meta.uploadPreconnectCandidates,
      launched: meta.uploadPreconnectLaunched,
      launchedAtClaim: meta.uploadPreconnectLaunchedAtClaim,
      claimed: meta.uploadPreconnectClaimed,
      used: meta.uploadPreconnectUsed,
      waitMs: meta.uploadPreconnectWaitMs
    })}`
  );
  try {
    fs.rmSync(work, { recursive: true, force: true });
  } catch {
    // ignore
  }
}

for (let round = 1; round <= rounds; round++) {
  const arms = round % 2 === 1 ? ["off", "default"] : ["default", "off"];
  for (const arm of arms) {
    runOne("small", small, arm, round);
    runOne("large", large, arm, round);
  }
}
