const { spawnSync } = require("node:child_process");
const result = spawnSync("bun", ["bench/macos-restore-diag.ts"], {
  stdio: "inherit",
  env: process.env
});
process.exit(result.status ?? 1);
