// Local Node action wrapper: the runner exposes the Actions cache service
// credentials to action steps. Spawn the Bun orchestrator with the same
// environment so the released action entry points inherit those credentials.
"use strict";
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const script = process.env.EVAL_SCRIPT || "run.ts";
const result = spawnSync(
  "bun",
  [path.join(__dirname, script), ...process.argv.slice(2)],
  {
    cwd: process.env.GITHUB_WORKSPACE || path.resolve(__dirname, "../.."),
    env: process.env,
    stdio: "inherit",
  },
);
if (result.error) {
  console.error(result.error);
  process.exit(1);
}
process.exit(result.status ?? 1);
