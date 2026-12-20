const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../../..");
const script = path.join(root, "dist", "bun", "index.js");
const mode = "save-only";
function findBun() {
  const p = process.env.PATH || "";
  for (const dir of p.split(path.delimiter)) {
    if (!dir) continue;
    const candidate = path.join(dir, "bun");
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}
function argsFor(bun) {
  const list = [bun];
  const url = process.env.ACTIONS_RESULTS_URL;
  if (url && process.platform !== "win32") list.push(`--fetch-preconnect=${url}`);
  list.push(script, mode);
  return list;
}
if (typeof process.execve === "function") {
  const bun = findBun();
  if (bun) {
    try { process.execve(bun, argsFor(bun), process.env); } catch {}
  }
}
const bun = findBun() || "bun";
const child = spawn(bun, argsFor(bun), { stdio: "inherit", env: process.env });
child.on("error", () => process.exit(1));
child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
