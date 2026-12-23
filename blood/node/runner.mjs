// Shared launcher for the Blood binary behind the JS action shim.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

function binaryName() {
  const os = process.platform;
  const arch = process.arch;
  if (os === "darwin" && arch === "arm64") return "fast-cache-macos-arm64";
  if (os === "linux" && arch === "x64") return "fast-cache-linux-x86_64";
  if (os === "linux" && arch === "arm64") return "fast-cache-linux-arm64";
  throw new Error(`unsupported platform: ${os}-${arch} (supported: macOS arm64, Linux x86_64/arm64)`);
}

export function run(mode) {
  const bin = path.join(here, "..", "bin", binaryName());
  if (!existsSync(bin)) {
    throw new Error(`missing Blood binary ${bin}`);
  }
  // The runner injects ACTIONS_* into JS actions; forward them to the child.
  const result = spawnSync(bin, [mode], { stdio: "inherit", env: process.env });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
  }
}
