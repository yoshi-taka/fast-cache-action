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
if (typeof process.execve === "function") {
  const bun = findBun();
  if (bun) {
    try { process.execve(bun, [bun, script, mode], process.env); } catch {}
  }
}
const child = spawn("bun", [script, mode], { stdio: "inherit", env: process.env });
child.on("error", () => process.exit(1));
child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
