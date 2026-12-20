const path = require("node:path");
const fs = require("node:fs");
const { spawn } = require("node:child_process");
const script = path.join(__dirname, "probe.mjs");
function findBun() {
  for (const dir of (process.env.PATH || "").split(":")) {
    if (!dir) continue;
    const candidate = path.join(dir, "bun");
    if (fs.existsSync(candidate)) return candidate;
  }
  return "bun";
}
if (process.platform !== "win32" && typeof process.execve === "function") {
  const bun = findBun();
  try {
    process.execve(bun, [bun, script], process.env);
  } catch {}
}
const child = spawn(findBun(), [script], { stdio: "inherit", env: process.env });
child.on("error", () => process.exit(1));
child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
