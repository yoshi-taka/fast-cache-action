const { spawnSync } = require("node:child_process");
const result = spawnSync("bun", ["bench/conn-diag.ts", process.env.INPUT_MODE], {
  stdio: "inherit",
  env: process.env
});
process.exit(result.status ?? 1);
