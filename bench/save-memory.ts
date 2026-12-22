/**
 * Save-memory matrix on one host.
 *
 * Runs the production save action for the Bun and Node bundles with different
 * compressed-backlog caps against a local mock v2 service. Each measured
 * command runs under bench/rss-tree.ts, so the peak is the simultaneous RSS of
 * the action process and its fragment children.
 *
 * Usage:
 *   bun bench/save-memory.ts --workspace <fixture> --root tree \
 *     [--rounds 2] [--delay 300] [--out <dir>]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";

function arg(name: string, fallback: string): string {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 ? process.argv[index + 1] : fallback;
}

const workspace = path.resolve(arg("workspace", ""));
const root = arg("root", "tree");
const rounds = Math.max(1, Number(arg("rounds", "2")));
const delayMs = Math.max(0, Number(arg("delay", "300")));
const outDir = path.resolve(
    arg("out", path.join(process.env["RUNNER_TEMP"] ?? "/tmp", "save-memory-results"))
);
mkdirSync(outDir, { recursive: true });

const server = Bun.serve({
    port: 0,
    async fetch(request) {
        const url = new URL(request.url);
        // Consume the body so the mock never retains uploaded blocks.
        await request.arrayBuffer();
        if (url.pathname.endsWith("/CreateCacheEntry")) {
            return Response.json({
                ok: true,
                signed_upload_url: `http://127.0.0.1:${server.port}/blob`
            });
        }
        if (url.pathname.endsWith("/FinalizeCacheEntryUpload")) {
            return Response.json({ ok: true, entry_id: "1" });
        }
        if (url.pathname === "/blob") {
            if (delayMs > 0) await new Promise(resolve => setTimeout(resolve, delayMs));
            return new Response(null, { status: 201 });
        }
        return new Response("unexpected", { status: 500 });
    }
});

const base = `http://127.0.0.1:${server.port}`;
const env: Record<string, string | undefined> = {
    ...process.env,
    GITHUB_ACTIONS: "true",
    GITHUB_WORKSPACE: workspace,
    GITHUB_REF: "refs/heads/bench",
    GITHUB_SERVER_URL: "https://github.com",
    ACTIONS_CACHE_SERVICE_V2: "1",
    ACTIONS_RESULTS_URL: base,
    ACTIONS_RUNTIME_TOKEN: "bench",
    INPUT_PATH: root,
    FAST_CACHE_FRAGMENT_CONCURRENCY: process.env["FAST_CACHE_FRAGMENT_CONCURRENCY"] ?? "4"
};

const variants = [
    { label: "bun-cap8", runtime: "bun", entry: "dist/bun/save.js", cap: "8" },
    { label: "bun-cap64", runtime: "bun", entry: "dist/bun/save.js", cap: "64" },
    { label: "node-cap8", runtime: "node", entry: "dist/node/save.js", cap: "8" },
    { label: "node-cap64", runtime: "node", entry: "dist/node/save.js", cap: "64" }
];

interface Row {
    label: string;
    round: number;
    treeMiB: number;
    cpuSeconds: number;
    wallMs: number;
}

const rows: Row[] = [];
type Variant = (typeof variants)[number];

async function measure(variant: Variant, round: number, record: boolean): Promise<void> {
    const out = path.join(outDir, `${variant.label}-r${round}.json`);
    const started = performance.now();
    const proc = Bun.spawn(
        ["bun", "bench/rss-tree.ts", "--out", out, "--", variant.runtime, variant.entry, "save-only"],
        {
            cwd: process.cwd(),
            env: {
                ...env,
                FAST_CACHE_COMPRESS_BUFFER_MIB: variant.cap,
                INPUT_KEY: `save-memory-${variant.label}-${round}-${Date.now()}`
            },
            stdout: "ignore",
            stderr: "pipe"
        }
    );
    const stderr = await new Response(proc.stderr).text();
    const code = await proc.exited;
    const wallMs = performance.now() - started;
    if (code !== 0) {
        throw new Error(
            `${variant.label} round ${round} failed (${code}):\n` + stderr.slice(-4000)
        );
    }
    const report = JSON.parse(readFileSync(out, "utf8")) as {
        totalPeakMiB: number;
        totalCpuSeconds: number;
    };
    if (!record) {
        console.log(`warm-up ${variant.label}: tree=${report.totalPeakMiB.toFixed(1)} MiB wall=${wallMs.toFixed(0)}ms`);
        return;
    }
    rows.push({
        label: variant.label,
        round,
        treeMiB: report.totalPeakMiB,
        cpuSeconds: report.totalCpuSeconds,
        wallMs
    });
    console.log(
        `${variant.label} r${round}: tree=${report.totalPeakMiB.toFixed(1)} MiB ` +
            `cpu=${report.totalCpuSeconds.toFixed(2)}s wall=${wallMs.toFixed(0)}ms`
    );
}

try {
    // Warm the fixture into the page cache; otherwise the first recorded
    // variant pays the cold-read cost for the whole tree.
    await measure(variants[0], 0, false);
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 1 ? variants : [...variants].reverse();
        for (const variant of ordered) {
            await measure(variant, round, true);
        }
    }
} finally {
    server.stop(true);
}

const byVariant = new Map<string, Row[]>();
for (const row of rows) {
    const list = byVariant.get(row.label) ?? [];
    list.push(row);
    byVariant.set(row.label, list);
}
const median = (values: number[]): number => {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] ?? 0;
};
const lines = [
    `| variant | rounds | tree RSS MiB (median) | cpu s (median) | wall ms (median) |`,
    `| --- | ---: | ---: | ---: | ---: |`
];
for (const [label, list] of byVariant) {
    lines.push(
        `| ${label} | ${list.length} | ${median(list.map(x => x.treeMiB)).toFixed(1)} | ` +
            `${median(list.map(x => x.cpuSeconds)).toFixed(2)} | ${median(list.map(x => x.wallMs)).toFixed(0)} |`
    );
}
const summary = lines.join("\n");
console.log(summary);
writeFileSync(path.join(outDir, "summary.json"), JSON.stringify(rows, null, 2) + "\n");
writeFileSync(path.join(outDir, "summary.md"), `# Save memory\n\n${summary}\n`);
