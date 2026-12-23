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

async function debugProbe() {
  const names = Object.keys(process.env)
    .filter((k) => k.startsWith("ACTIONS_") || k.startsWith("STATE_"))
    .sort();
  console.error("debug env:", names.join(", "));
  const raw = process.env.ACTIONS_RESULTS_URL ?? process.env.ACTIONS_CACHE_URL ?? "";
  if (!raw) {
    console.error("debug: no service URL in env");
    return;
  }
  const origin = new URL(raw).origin;
  console.error("debug service origin:", origin);
  const token = process.env.ACTIONS_RUNTIME_TOKEN ?? "";
  try {
    const res = await fetch(origin, { headers: { authorization: `Bearer ${token}` } });
    console.error("debug probe status:", res.status);
  } catch (e) {
    console.error("debug probe error:", e.message);
  }
  try {
    const res = await fetch(
      `${origin}/twirp/github.actions.results.api.v1.CacheService/GetCacheEntryDownloadURL`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ key: "blood-probe", version: "probe" }),
      },
    );
    const text = await res.text();
    console.error("debug twirp status:", res.status, text.slice(0, 300));
  } catch (e) {
    console.error("debug twirp error:", e.message);
  }
}

export async function run(mode) {
  if (process.env.BLOOD_DEBUG === "1") {
    await debugProbe();
  }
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
