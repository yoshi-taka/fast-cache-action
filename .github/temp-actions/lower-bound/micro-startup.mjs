import { spawn } from "node:child_process";
const repo = process.env.GITHUB_WORKSPACE;
const baseEnv = { ...process.env };
delete baseEnv.ACTIONS_RESULTS_URL;
delete baseEnv.ACTIONS_CACHE_URL;
delete baseEnv.ACTIONS_RUNTIME_TOKEN;
const commands = [
  ["node-e", "node", ["-e", ""]],
  ["bun-e", "bun", ["-e", ""]],
  ["node-wrapper", "node", ["dist/save-only/index.js"]],
  ["bun-save-bundle", "bun", ["dist/bun/save.js", "save-only"]],
];
const samples = Object.fromEntries(commands.map(([name]) => [name, []]));
for (let round = 0; round < 9; round++) {
  const order = round % 2 === 0 ? commands : [...commands].reverse();
  for (const [name, command, args] of order) {
    const start = performance.now();
    const child = spawn(command, args, { cwd: repo, env: baseEnv, stdio: "ignore" });
    const code = await new Promise(resolve => child.on("exit", c => resolve(c ?? 1)));
    if (code !== 0) throw new Error(`${name} exited ${code}`);
    samples[name].push(+(performance.now() - start).toFixed(2));
  }
}
const summary = {};
for (const [name, values] of Object.entries(samples)) {
  const sorted = [...values].sort((a, b) => a - b);
  summary[name] = {
    median: sorted[Math.floor(sorted.length / 2)],
    min: sorted[0],
    samples: values,
  };
}
console.log("MICRO_STARTUP " + JSON.stringify(summary, null, 2));
if (process.env.MICRO_OUT) await Bun.write(process.env.MICRO_OUT, JSON.stringify(summary, null, 2) + "\n");
