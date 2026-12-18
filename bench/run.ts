/**
 * Benchmark fast-cache-action against the exact archive pipeline used by
 * actions/cache on Linux (GNU tar + zstd/unzstd).
 *
 * Usage:
 *   bun run bench:fixture --files 200000 --out /tmp/fca-bench
 *   bun run bench --workdir /tmp/fca-bench --runs 3
 */
import { createReadStream } from "node:fs";
import { createRequire } from "node:module";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import * as path from "node:path";

import { resolvePaths } from "../src/archive/paths";
import { isSkippableMagic } from "../src/archive/framed";

interface RunResult {
    name: string;
    failed?: string;
    run: number;
    wallMs: number;
    cpuUserMs?: number;
    cpuSystemMs?: number;
    peakRssBytes?: number;
    archiveBytes?: number;
    metrics?: Record<string, unknown>;
}

function arg(name: string, fallback: string): string {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 ? process.argv[index + 1] : fallback;
}

function flag(name: string): boolean {
    return process.argv.includes(`--${name}`);
}

/** Walk variants, alternating the order on every run. */
function walkVariants(run: number, label: string): Array<[string, Record<string, string>]> {
    const variants: Array<[string, Record<string, string>]> = [
        [`${label} (js walk)`, { FAST_CACHE_NATIVE_WALK: "0", FAST_CACHE_NATIVE_READERS: "0" }],
        [`${label} (native walk)`, { FAST_CACHE_NATIVE_WALK: "1", FAST_CACHE_NATIVE_READERS: "0" }],
        [`${label} (native walk, 4 readers)`, { FAST_CACHE_NATIVE_WALK: "1", FAST_CACHE_NATIVE_READERS: "4" }]
    ];
    return run % 2 === 0 ? variants : [...variants].reverse();
}

const require = createRequire(import.meta.url);
const host = require("./race/host.cjs") as {
    collectHost: (options?: { dir?: string }) => Record<string, unknown>;
    formatHost: (host: Record<string, unknown>) => string;
};

const root = path.resolve(import.meta.dir, "..");
const workdir = path.resolve(arg("workdir", path.join(Bun.env.TMPDIR ?? "/tmp", "fast-cache-bench")));
const runs = parseInt(arg("runs", "3"), 10);
const explicitTree = arg("tree", "");
const treeRoot = explicitTree ? path.resolve(explicitTree) : path.join(workdir, "fixture", "tree");
const fixture = path.dirname(treeRoot);
const treeName = path.basename(treeRoot);
const method = arg("method", "zstd");
const saveAb = flag("save-ab");

async function runCommand(
    name: string,
    command: string[],
    options: { cwd?: string; env?: Record<string, string>; run?: number } = {}
): Promise<RunResult> {
    const run = options.run ?? 0;
    const started = performance.now();
    const proc = Bun.spawn(command, {
        cwd: options.cwd ?? root,
        env: { ...process.env, ...(options.env ?? {}) },
        stdout: "pipe",
        stderr: "pipe"
    });
    const [stdout, stderr, exitCode] = await Promise.all([
        new Response(proc.stdout).text(),
        new Response(proc.stderr).text(),
        proc.exited
    ]);
    const wallMs = performance.now() - started;
    if (exitCode !== 0) {
        throw new Error(`${name} failed (${exitCode}):\n${stderr.slice(-4000)}`);
    }
    return { name, run, wallMs, metrics: parseMetrics(stderr), ...parseTime(stderr) };
}

function parseMetrics(stderr: string): Record<string, unknown> | undefined {
    const match = /^\{.*"wallMs".*\}$/m.exec(stderr);
    if (!match) {
        return undefined;
    }
    try {
        return JSON.parse(match[0]) as Record<string, unknown>;
    } catch {
        return undefined;
    }
}

function parseTime(stderr: string): { cpuUserMs?: number; cpuSystemMs?: number; peakRssBytes?: number } {
    const macRss = /(\d+)\s+maximum resident set size/i.exec(stderr);
    const linuxRss = /Maximum resident set size \(kbytes\):\s*(\d+)/i.exec(stderr);
    const user = /([\d.]+)\s+user\s+([\d.]+)\s+sys/i.exec(stderr);
    return {
        peakRssBytes: macRss ? Number(macRss[1]) : linuxRss ? Number(linuxRss[1]) * 1024 : undefined,
        cpuUserMs: user ? Number(user[1]) * 1000 : undefined,
        cpuSystemMs: user ? Number(user[2]) * 1000 : undefined
    };
}

function tarIsGnu(): boolean {
    const result = Bun.spawnSync(["tar", "--version"]);
    return result.stdout.toString().toLowerCase().includes("gnu tar");
}

function restoreTarCommand(archive: string, out: string): string {
    if (tarIsGnu()) {
        return `tar --use-compress-program=unzstd -xf '${archive}' -P -C '${out}'`;
    }
    return `zstd -dc '${archive}' | tar -xf - -P -C '${out}'`;
}

function timeWrapper(script: string): string[] {
    const time = "/usr/bin/time";
    return process.platform === "darwin" ? [time, "-l", "bash", "-c", script] : [time, "-v", "bash", "-c", script];
}

async function isFramedArchive(archive: string): Promise<boolean> {
    const chunks: Buffer[] = [];
    for await (const chunk of createReadStream(archive, { start: 0, end: 3 })) {
        chunks.push(chunk as Buffer);
    }
    return isSkippableMagic(Buffer.concat(chunks));
}

/** Remove a tree that may contain read-only directories (Go module caches). */
async function removeTree(dir: string): Promise<void> {
    try {
        await rm(dir, { recursive: true, force: true });
    } catch {
        const chmod = Bun.spawn(["chmod", "-R", "u+w", dir], { stdout: "ignore", stderr: "ignore" });
        await chmod.exited;
        await rm(dir, { recursive: true, force: true });
    }
}

async function prepare(): Promise<void> {
    await mkdir(workdir, { recursive: true });
    if (!explicitTree && !(await Bun.file(path.join(fixture, "fixture.json")).exists())) {
        console.log("generating fixture...");
        const proc = Bun.spawn(
            [process.execPath, "bench/gen-fixture.ts", "--out", fixture, "--files", arg("files", "120000")],
            { cwd: root, stdout: "inherit", stderr: "inherit" }
        );
        const code = await proc.exited;
        if (code !== 0) {
            throw new Error("fixture generation failed");
        }
    }
    const resolved = await resolvePaths([treeName], fixture);
    const manifest = path.join(workdir, "manifest.txt");
    await writeFile(manifest, resolved.names.join("\n"));
    const refArchive = path.join(workdir, "upstream.tzst");
    if (!saveAb && !(await Bun.file(refArchive).exists())) {
        console.log("creating upstream (tar + zstd) archive...");
        const result = await runCommand(
            "upstream-save",
            timeWrapper(
                `tar --posix -cf - -C '${fixture}' -P --files-from '${manifest}' | zstd -q -T0 -o '${refArchive}'`
            )
        );
        console.log(`  upstream archive: ${(await stat(refArchive)).size} bytes in ${result.wallMs.toFixed(0)} ms`);
    }
}

function applyWorkerMetrics(result: RunResult, file: string, text: string): void {
    const line = text.trim().split("\n").pop();
    if (!line) {
        return;
    }
    const timing = JSON.parse(line) as {
        wallMs?: number;
        cpuUserMs?: number;
        cpuSystemMs?: number;
        peakRssBytes?: number;
        meta?: Record<string, unknown>;
    };
    result.metrics = { ...(result.metrics ?? {}), ...timing, ...(timing.meta ?? {}) };
    result.cpuUserMs = timing.cpuUserMs;
    result.cpuSystemMs = timing.cpuSystemMs;
    result.peakRssBytes = timing.peakRssBytes;
}

async function collect(name: string, result: RunResult, archive?: string): Promise<RunResult> {
    let archiveBytes: number | undefined;
    if (archive) {
        archiveBytes = (await stat(archive)).size;
    } else if (typeof result.metrics?.["uploadBytes"] === "number") {
        archiveBytes = result.metrics["uploadBytes"] as number;
    }
    return { ...result, name, archiveBytes };
}

async function main(): Promise<void> {
    await prepare();
    const fingerprint = host.collectHost({ dir: workdir });
    console.log(host.formatHost(fingerprint));
    const fixtureInfo = explicitTree
        ? { files: 0, bytes: 0 }
        : (JSON.parse(await readFile(path.join(fixture, "fixture.json"), "utf8")) as {
              files: number;
              bytes: number;
          });
    console.log(
        explicitTree
            ? `tree: ${treeRoot}`
            : `fixture: ${fixtureInfo.files} files, ${(fixtureInfo.bytes / 1024 / 1024).toFixed(1)} MiB`
    );

    const oursArchive = path.join(workdir, `ours.${method === "gzip" ? "tgz" : "tzst"}`);
    const refArchive = path.join(workdir, "upstream.tzst");
    const oursFlatArchive = path.join(workdir, `ours-flat.${method === "gzip" ? "tgz" : "tzst"}`);
    let framedArchive: boolean | undefined;
    const rawTar = path.join(workdir, "raw.tar");
    if (!saveAb) {
        await runCommand(
            "raw-tar",
            [process.execPath, "bench/worker.ts", "--mode", "tar-only", "--workspace", fixture, "--archive", rawTar, "--root", treeName, "--write"]
        );
    }
    const results: RunResult[] = [];
    // Persist after every variant so one failure does not lose the others.
    const writeReport = async (): Promise<void> => {
        await writeFile(
            path.join(workdir, "results.json"),
            JSON.stringify({ fixture: fixtureInfo, tree: explicitTree ? treeRoot : undefined, host: fingerprint, method, results, raw: results }, null, 2)
        );
    };
    const record = async (result: RunResult): Promise<void> => {
        results.push(result);
        await writeReport();
    };

    for (let run = 0; run < runs; run++) {
        // Save
        for (const [stageName, stageMode] of run === 0 ? [
            ["walk-only", "walk-only"],
            ["read-only (walk+read)", "read-only"]
        ] as const : []) {
            const stageMetrics = path.join(workdir, `${stageMode}-${run}.jsonl`);
            await writeFile(stageMetrics, "");
            const stage = await runCommand(
                stageName,
                [process.execPath, "bench/worker.ts", "--mode", stageMode, "--workspace", fixture, "--archive", path.join(workdir, "unused"), "--root", treeName],
                { env: { FAST_CACHE_METRICS_FILE: stageMetrics }, run }
            );
            applyWorkerMetrics(stage, stageMetrics, await readFile(stageMetrics, "utf8"));
            await record(await collect(stageName, stage));
        }
        if (run === 0) {
            const nativeWalk = path.join(workdir, "native-walk");
            const compiledWalk = Bun.spawnSync(["cc", "-O2", "-o", nativeWalk, "bench/native-walk.c"], {
                cwd: root,
                stdout: "ignore",
                stderr: "pipe"
            });
            if (compiledWalk.exitCode === 0) {
                await record(await collect(
                    "walk-native (C prototype)",
                    await runCommand("walk-native (C prototype)", [nativeWalk, treeRoot])
                ));
            } else {
                const message = compiledWalk.stderr.toString().trim().split("\n").slice(-1)[0];
                console.log(`walk-native skipped: ${message}`);
            }
            const walkAbMetrics = path.join(workdir, "walk-ab.jsonl");
            await writeFile(walkAbMetrics, "");
            const walkAb = await runCommand(
                "walk-ab (JS/native alternating)",
                [
                    process.execPath, "bench/worker.ts", "--mode", "walk-ab",
                    "--workspace", fixture, "--archive", path.join(workdir, "unused"),
                    "--root", treeName, "--rounds", "5"
                ],
                { env: { FAST_CACHE_METRICS_FILE: walkAbMetrics, FAST_CACHE_NATIVE_WALK: "1" }, run }
            );
            applyWorkerMetrics(walkAb, walkAbMetrics, await readFile(walkAbMetrics, "utf8"));
            await record(await collect("walk-ab (JS/native alternating)", walkAb));
        }
        const oursOut = path.join(workdir, "ours-out");
        await removeTree(oursOut);
        await mkdir(oursOut, { recursive: true });
        for (const [label, walkEnv] of walkVariants(run, "save-ours")) {
            const tag = `${walkEnv["FAST_CACHE_NATIVE_WALK"]}-${walkEnv["FAST_CACHE_NATIVE_READERS"]}`;
            const oursMetrics = path.join(workdir, `ours-save-${tag}-${run}.jsonl`);
            await writeFile(oursMetrics, "");
            const oursSave = await runCommand(
                label,
                [
                    process.execPath,
                    "bench/worker.ts",
                    "--mode",
                    "save-ours",
                    "--workspace",
                    fixture,
                    "--archive",
                    oursArchive,
                    "--root",
                    treeName,
                    "--method",
                    method
                ],
                { env: { FAST_CACHE_METRICS_FILE: oursMetrics, ...walkEnv, FAST_CACHE_PARALLEL_SAVE: "0" }, run }
            );
            applyWorkerMetrics(oursSave, oursMetrics, await readFile(oursMetrics, "utf8"));
            await record(await collect(label, oursSave, oursArchive));
        }
        for (const [label, walkEnv] of walkVariants(run, "tar-only (walk+encode)")) {
            const tag = `${walkEnv["FAST_CACHE_NATIVE_WALK"]}-${walkEnv["FAST_CACHE_NATIVE_READERS"]}`;
            const tarOnlyMetrics = path.join(workdir, `tar-only-${tag}-${run}.jsonl`);
            await writeFile(tarOnlyMetrics, "");
            const tarOnly = await runCommand(
                label,
                [process.execPath, "bench/worker.ts", "--mode", "tar-only", "--workspace", fixture, "--archive", path.join(workdir, "raw.tar"), "--root", treeName],
                { env: { FAST_CACHE_METRICS_FILE: tarOnlyMetrics, ...walkEnv, FAST_CACHE_PARALLEL_SAVE: "0" }, run }
            );
            applyWorkerMetrics(tarOnly, tarOnlyMetrics, await readFile(tarOnlyMetrics, "utf8"));
            await record(await collect(label, tarOnly));
        }
        if (saveAb) {
            continue;
        }
        const compressOnlyMetrics = path.join(workdir, `compress-only-${run}.jsonl`);
        await writeFile(compressOnlyMetrics, "");
        const compressOnly = await runCommand(
            "compress-only",
            [process.execPath, "bench/worker.ts", "--mode", "compress-only", "--workspace", fixture, "--archive", rawTar, "--root", treeName],
            { env: { FAST_CACHE_METRICS_FILE: compressOnlyMetrics }, run }
        );
        applyWorkerMetrics(compressOnly, compressOnlyMetrics, await readFile(compressOnlyMetrics, "utf8"));
        await record(await collect("compress-only", compressOnly));
        if (run === 0) {
            framedArchive = await isFramedArchive(oursArchive);
            if (framedArchive && method === "zstd") {
                // Same tree and content, but one unframed zstd stream, so the
                // restore variants can be compared on identical input.
                const flatMetrics = path.join(workdir, "ours-flat-save.jsonl");
                await writeFile(flatMetrics, "");
                await runCommand(
                    "save-ours-flat",
                    [process.execPath, "bench/worker.ts", "--mode", "save-ours", "--workspace", fixture, "--archive", oursFlatArchive, "--root", treeName, "--method", method],
                    { env: { FAST_CACHE_METRICS_FILE: flatMetrics, FAST_CACHE_PARALLEL_SAVE: "0" } }
                );
            }
        }
        const httpMetrics = path.join(workdir, `save-http-${run}.jsonl`);
        await writeFile(httpMetrics, "");
        const saveHttp = await runCommand(
            "save-http",
            [
                process.execPath,
                "bench/worker.ts",
                "--mode",
                "save-http",
                "--workspace",
                fixture,
                "--root",
                treeName,
                "--archive",
                oursArchive
            ],
            { env: { FAST_CACHE_METRICS_FILE: httpMetrics }, run }
        );
        applyWorkerMetrics(saveHttp, httpMetrics, await readFile(httpMetrics, "utf8"));
        await record(await collect("save-http (v2 upload)", saveHttp));
        const restoreVariant = (
            name: string,
            mode: string,
            archive: string,
            extraEnv: Record<string, string> = {}
        ): [string, () => Promise<RunResult>] => [
            name,
            async () => {
                const out = path.join(workdir, `extract-${name}-${run}`);
                await removeTree(out);
                await mkdir(out, { recursive: true });
                const metricsFile = path.join(workdir, `${name}-${run}.jsonl`);
                await writeFile(metricsFile, "");
                const result = await runCommand(
                    name,
                    [process.execPath, "bench/worker.ts", "--mode", mode, "--workspace", out, "--archive", archive, "--method", method],
                    { env: { FAST_CACHE_METRICS_FILE: metricsFile, ...extraEnv }, run }
                );
                applyWorkerMetrics(result, metricsFile, await readFile(metricsFile, "utf8"));
                const collected = await collect(name, result);
                await removeTree(out);
                return collected;
            }
        ];
        const variants: Array<[string, () => Promise<RunResult>]> = [];
        if (framedArchive && method === "zstd") {
            variants.push(restoreVariant("restore-flat", "restore-ours", oursFlatArchive));
        }
        variants.push(restoreVariant("restore-ours", "restore-ours", oursArchive));
        if (flag("sweep")) {
            // A/A control: identical configuration under two labels, run
            // next to each other. The paired difference is the noise floor.
            variants.push(restoreVariant("restore-aa1", "restore-ours", oursArchive));
            variants.push(restoreVariant("restore-aa2", "restore-ours", oursArchive));
            // Write pool concurrency on the same input. "auto" is the
            // platform default; explicit values override it.
            for (const workers of ["1", "2", "3", "4"]) {
                variants.push(
                    restoreVariant(`restore-ww${workers}`, "restore-ours", oursArchive, {
                        FAST_CACHE_WRITE_WORKERS: workers
                    })
                );
            }
        }
        variants.push([
            "restore-tar+unzstd",
            async () => {
                const out = path.join(workdir, `extract-tar-${run}`);
                await removeTree(out);
                await mkdir(out, { recursive: true });
                const collected = collect(
                    "restore-tar+unzstd",
                    await runCommand(
                        "restore-tar+unzstd",
                        timeWrapper(restoreTarCommand(refArchive, out)),
                        { run }
                    )
                );
                await removeTree(out);
                return collected;
            }
        ]);
        if (framedArchive && method === "zstd") {
            variants.push(restoreVariant("restore-framed", "restore-framed", oursArchive));
        }
        for (const [variantName, measure] of run % 2 === 0 ? variants : [...variants].reverse()) {
            try {
                await record(await measure());
            } catch (error) {
                await record({ name: variantName, run, wallMs: Number.NaN, failed: String(error) });
            }
        }

        // Streaming download + extraction
        const outDownload = path.join(workdir, `download-${run}`);
        await rm(outDownload, { recursive: true, force: true });
        await mkdir(outDownload, { recursive: true });
        const downloadMetrics = path.join(workdir, `download-${run}.jsonl`);
        await writeFile(downloadMetrics, "");
        const download = await runCommand(
            "download-ours",
            [
                process.execPath,
                "bench/worker.ts",
                "--mode",
                "download-ours",
                "--workspace",
                outDownload,
                "--archive",
                oursArchive,
                "--method",
                method
            ],
            { env: { FAST_CACHE_METRICS_FILE: downloadMetrics }, run }
        );
        applyWorkerMetrics(download, downloadMetrics, await readFile(downloadMetrics, "utf8"));
        await record(await collect("download-ours", download));
    }

    const grouped = new Map<string, RunResult[]>();
    for (const result of results) {
        const list = grouped.get(result.name) ?? [];
        list.push(result);
        grouped.set(result.name, list);
    }

    const percentile = (values: number[], p: number): number => {
        if (values.length === 0) {
            return 0;
        }
        const sorted = [...values].sort((a, b) => a - b);
        const rank = Math.ceil((p / 100) * sorted.length) - 1;
        return sorted[Math.min(sorted.length - 1, Math.max(0, rank))];
    };
    const rows: Array<Record<string, string | number>> = [];
    for (const [name, list] of grouped) {
        const median = (values: number[]) =>
            [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
        const walls = list.map(x => x.wallMs);
        const row: Record<string, string | number> = {
            name,
            runs: list.length,
            // The first run is the only fresh one; later runs are warm.
            firstMs: Math.round(list.find(x => x.run === 0)?.wallMs ?? walls[0]),
            p50Ms: Math.round(percentile(walls, 50)),
            p95Ms: Math.round(percentile(walls, 95)),
            wallMs: Math.round(median(walls)),
            cpuMs: Math.round(
                median(list.map(x => (x.cpuUserMs ?? 0) + (x.cpuSystemMs ?? 0)))
            ),
            peakRssMiB: Math.round(median(list.map(x => (x.peakRssBytes ?? 0) / 1024 / 1024))),
            archiveMiB: Number(
                (median(list.map(x => x.archiveBytes ?? 0)) / 1024 / 1024).toFixed(2)
            )
        };
        const metrics = list.find(x => x.metrics)?.metrics;
        if (metrics) {
            const spans = (metrics.spans ?? {}) as Record<string, number>;
            for (const key of Object.keys(spans)) {
                if (key === "save.pack" || key === "restore.stream" || key === "download.stream") {
                    row[`${key}Ms`] = Math.round(spans[key]);
                }
            }
        }
        rows.push(row);
    }

    console.log("\n| benchmark | runs | first ms | p50 ms | p95 ms | cpu ms | peak RSS MiB | archive MiB |");
    console.log("|---|---:|---:|---:|---:|---:|---:|---:|");
    for (const row of rows) {
        console.log(
            `| ${row.name} | ${row.runs} | ${row.firstMs} | ${row.p50Ms} | ${row.p95Ms} | ${row.cpuMs} | ${row.peakRssMiB} | ${row.archiveMiB} |`
        );
    }

    await writeReport();
    console.log(`\nwrote ${path.join(workdir, "results.json")}`);
    if (flag("strict")) {
        // Smoke assertions for CI: our restore must not regress wildly.
        const ours = rows.find(row => row.name === "restore-ours");
        const tar = rows.find(row => row.name === "restore-tar+unzstd");
        if (ours && tar && (ours.wallMs as number) > (tar.wallMs as number) * 2.0) {
            throw new Error("restore-ours is more than 2x slower than tar+unzstd");
        }
    }
}

await main();
