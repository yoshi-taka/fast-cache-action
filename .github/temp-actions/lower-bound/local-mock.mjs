import { spawn } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
const repo = process.env.GITHUB_WORKSPACE;
const tree = process.env.MODCACHE;
const work = process.env.RUNNER_TEMP + "/local-mock";
fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });
let next = 1;
const server = Bun.serve({
  port: 0,
  async fetch(req) {
    const url = new URL(req.url);
    const base = `http://127.0.0.1:${server.port}`;
    if (url.pathname.endsWith("/CreateCacheEntry")) {
      return Response.json({ ok: true, signed_upload_url: `${base}/blob/${next++}` });
    }
    if (url.pathname.endsWith("/FinalizeCacheEntryUpload")) {
      return Response.json({ ok: true, entry_id: "42" });
    }
    if (url.pathname.startsWith("/blob/")) {
      if (req.body) for await (const _ of req.body) {}
      return new Response(null, { status: 201 });
    }
    return new Response("no", { status: 404 });
  },
});
const port = server.port;
const rows = [];
for (let round = 0; round < 5; round++) {
  const metrics = path.join(work, `m-${round}.jsonl`);
  const output = path.join(work, `o-${round}`);
  const state = path.join(work, `s-${round}`);
  fs.writeFileSync(metrics, "");
  fs.writeFileSync(output, "");
  fs.writeFileSync(state, "");
  const env = {
    ...process.env,
    GITHUB_ACTIONS: "true",
    GITHUB_REF: "refs/heads/main",
    GITHUB_WORKSPACE: "/tmp",
    GITHUB_OUTPUT: output,
    GITHUB_STATE: state,
    RUNNER_ENVIRONMENT: "github-hosted",
    ACTIONS_RUNTIME_TOKEN: "test-token",
    ACTIONS_RESULTS_URL: `http://127.0.0.1:${port}`,
    ACTIONS_CACHE_SERVICE_V2: "1",
    INPUT_PATH: tree,
    INPUT_KEY: `local-lb-${round}-${Date.now()}`,
    INPUT_ENABLECROSSOSARCHIVE: "false",
    FAST_CACHE_METRICS_FILE: metrics,
  };
  const start = performance.now();
  const child = spawn("bun", [path.join(repo, "dist/bun/save.js"), "save-only"], { cwd: repo, env, stdio: "ignore" });
  const code = await new Promise(resolve => child.on("exit", c => resolve(c ?? 1)));
  const wall = performance.now() - start;
  const text = fs.readFileSync(metrics, "utf8").trim();
  const metric = text ? JSON.parse(text.split("\n").at(-1)) : {};
  rows.push({ round, wall, code, spans: metric.spans, meta: metric.meta });
}
server.stop(true);
const summary = { samples: rows.map(r => +r.wall.toFixed(2)), median: 0, rows };
const sorted = rows.map(r => r.wall).sort((a, b) => a - b);
summary.median = +sorted[Math.floor(sorted.length / 2)].toFixed(2);
console.log(JSON.stringify(summary, null, 2));
if (process.env.MOCK_OUT) await Bun.write(process.env.MOCK_OUT, JSON.stringify(summary, null, 2) + "\n");
