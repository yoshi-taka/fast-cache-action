/**
 * E1 framed-save matrix: frames x zstd workers on one real tree.
 *
 * Each configuration saves through the production save path against a local
 * v2 cache server that spools uploaded blocks to disk, then restores the
 * resulting archive and compares a full tree manifest with the source.
 *
 * Usage:
 *   bun bench/e1-matrix.ts --tree /path/to/cache --workdir /tmp/e1-matrix
 *
 * The save runs under bench/rss-tree.ts so peak RSS covers fragment children.
 */
import { createReadStream } from "node:fs";
import { appendFile, mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { cpus, platform, release } from "node:os";
import * as path from "node:path";

const root = path.resolve(import.meta.dir, "..");

function arg(name: string, fallback = ""): string {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 ? (process.argv[index + 1] ?? fallback) : fallback;
}

function flag(name: string): boolean {
    return process.argv.includes(`--${name}`);
}

const MiB = 1024 * 1024;

interface Config {
    name: string;
    frames: number;
    /** Fragment children compressing at once; 0 means all frames. */
    concurrent: number;
    workers: number;
    /** Explicit ZSTD_c_jobSize in MiB; unset keeps the libzstd default. */
    jobSizeMiB?: number;
}

const CONFIGS: Config[] = [
    { name: "E1-baseline", frames: 1, concurrent: 1, workers: 0 },
    { name: "A", frames: 1, concurrent: 1, workers: 4 },
    { name: "B", frames: 1, concurrent: 1, workers: 8 },
    { name: "C", frames: 2, concurrent: 2, workers: 0 },
    { name: "D", frames: 4, concurrent: 4, workers: 0 },
    { name: "E", frames: 2, concurrent: 2, workers: 2 },
    { name: "F", frames: 4, concurrent: 4, workers: 2 },
    // Frames x concurrent x zstd workers. G repeats D on purpose: under the
    // three-way notation D is 4 frames x 4 concurrent x 0 workers.
    { name: "G", frames: 4, concurrent: 4, workers: 0 },
    { name: "H", frames: 8, concurrent: 4, workers: 0 },
    { name: "I", frames: 16, concurrent: 4, workers: 0 },
    { name: "J", frames: 8, concurrent: 2, workers: 0 },
    { name: "K", frames: 8, concurrent: 4, workers: 2 },
    // Single-frame intra-zstd parallelism and bounded job sizes.
    { name: "L", frames: 1, concurrent: 1, workers: 1 },
    { name: "M", frames: 1, concurrent: 1, workers: 2 },
    { name: "N", frames: 1, concurrent: 1, workers: 3 },
    { name: "O", frames: 1, concurrent: 1, workers: 2, jobSizeMiB: 1 },
    { name: "P", frames: 1, concurrent: 1, workers: 2, jobSizeMiB: 4 },
    { name: "Q", frames: 1, concurrent: 1, workers: 4, jobSizeMiB: 1 },
    { name: "R", frames: 1, concurrent: 1, workers: 4, jobSizeMiB: 4 }
];

interface MetricsLine {
    wallMs: number;
    cpuUserMs: number;
    cpuSystemMs: number;
    spans: Record<string, number>;
    bytes: Record<string, number>;
    meta: Record<string, unknown>;
}

async function run(command: string[], env: Record<string, string> = {}): Promise<number> {
    const child = Bun.spawn(command, {
        cwd: root,
        env: { ...process.env, ...env },
        stdout: "inherit",
        stderr: "inherit"
    });
    return await child.exited;
}

// --- warm mode ----------------------------------------------------------

/** Read every file once so each configuration starts from a warm cache. */
async function warmMode(): Promise<void> {
    const tree = path.resolve(arg("tree"));
    let bytes = 0;
    async function walk(dir: string): Promise<void> {
        for (const entry of await readdir(dir, { withFileTypes: true })) {
            const absolute = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                await walk(absolute);
            } else if (entry.isFile()) {
                for await (const chunk of Bun.file(absolute).stream()) {
                    bytes += (chunk as Uint8Array).byteLength;
                }
            }
        }
    }
    await walk(tree);
    console.log(`warmed ${bytes} bytes`);
}

// --- save mode ----------------------------------------------------------

async function saveMode(): Promise<void> {
    const tree = path.resolve(arg("tree"));
    const workspace = path.dirname(tree);
    const rootName = path.basename(tree);
    const archive = path.resolve(arg("archive"));
    const metricsFile = path.resolve(arg("metrics"));
    const blocksDir = path.resolve(arg("blocks"));
    const frames = parseInt(arg("frames", "1"), 10);
    const concurrent = parseInt(arg("concurrent", "0"), 10);
    const workers = parseInt(arg("workers", "0"), 10);
    const jobSizeMiB = parseFloat(arg("job-size", "0"));

    await rm(blocksDir, { recursive: true, force: true });
    await mkdir(blocksDir, { recursive: true });
    await writeFile(metricsFile, "");

    process.env["FAST_CACHE_METRICS_FILE"] = metricsFile;
    process.env["FAST_CACHE_NATIVE_COMPRESS"] = "1";
    process.env["FAST_CACHE_NATIVE_WALK"] = "1";
    process.env["FAST_CACHE_NATIVE_ENCODE"] = "1";
    process.env["FAST_CACHE_ZSTD_WORKERS"] = String(workers);
    if (jobSizeMiB > 0) {
        process.env["FAST_CACHE_ZSTD_JOB_SIZE"] = String(Math.round(jobSizeMiB * MiB));
    } else {
        delete process.env["FAST_CACHE_ZSTD_JOB_SIZE"];
    }
    process.env["FAST_CACHE_PARALLEL_SAVE"] = frames === 1 ? "0" : "1";
    process.env["FAST_CACHE_PARALLEL_WORKERS"] = String(frames);
    process.env["FAST_CACHE_FRAGMENT_CONCURRENCY"] =
        String(concurrent > 0 ? concurrent : frames);
    // The etcd module cache has 31 top-level children, below the production
    // minimum of 64. Lower it so the 2- and 4-frame configurations really run.
    process.env["FAST_CACHE_PARALLEL_MIN_CHILDREN"] = "2";
    process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
    process.env["FAST_CACHE_FRAGMENT_SCRIPT"] = path.join(root, "src/cli.ts");
    process.env["GITHUB_WORKSPACE"] = workspace;
    process.env["GITHUB_REF"] = "refs/heads/bench";
    process.env["GITHUB_SERVER_URL"] = "https://github.com";
    process.env["ACTIONS_CACHE_SERVICE_V2"] = "1";
    process.env["ACTIONS_RUNTIME_TOKEN"] = "bench";

    const base = (): string => `http://127.0.0.1:${server.port}`;
    const server = Bun.serve({
        port: 0,
        async fetch(request) {
            const url = new URL(request.url);
            if (url.pathname.endsWith("/CreateCacheEntry")) {
                return Response.json({ ok: true, signed_upload_url: `${base()}/blob` });
            }
            if (url.pathname.endsWith("/FinalizeCacheEntryUpload")) {
                return Response.json({ ok: true, entry_id: "1" });
            }
            if (url.pathname === "/blob") {
                const body = Buffer.from(await request.arrayBuffer());
                if (url.searchParams.get("comp") === "blocklist") {
                    return new Response(null, { status: 201 });
                }
                const blockId = url.searchParams.get("blockid");
                const name = blockId
                    ? Buffer.from(blockId, "base64").toString("ascii")
                    : "single";
                await writeFile(path.join(blocksDir, name), body);
                return new Response(null, { status: 201 });
            }
            return new Response("unexpected", { status: 500 });
        }
    });
    process.env["ACTIONS_RESULTS_URL"] = base();

    const metrics = await import("../src/metrics");
    const { saveCache } = await import("../src/cache/save");
    metrics.begin();
    try {
        await saveCache([rootName], `e1-${Date.now()}`);
    } finally {
        metrics.finish();
        server.stop(true);
    }

    // Reassemble the uploaded archive in block order.
    const names = (await readdir(blocksDir)).sort();
    if (names.length === 1 && names[0] === "single") {
        await rename(path.join(blocksDir, "single"), archive);
    } else if (names.length > 0) {
        const out = await Bun.file(archive).writer();
        try {
            for (const name of names) {
                out.write(await readFile(path.join(blocksDir, name)));
            }
        } finally {
            await out.end();
        }
    } else {
        throw new Error("no uploaded blocks");
    }
}

// --- restore mode -------------------------------------------------------

async function restoreMode(): Promise<void> {
    const archive = path.resolve(arg("archive"));
    const destination = path.resolve(arg("out"));
    await rm(destination, { recursive: true, force: true });
    await mkdir(destination, { recursive: true });

    const { TarExtractor } = await import("../src/archive/reader");
    const { createDecompressor } = await import("../src/archive/compression");
    const { feedFramedStream } = await import("../src/archive/framedRestore");
    const { isSkippableMagic } = await import("../src/archive/framed");

    const extractor = new TarExtractor({ destination });
    const source = createReadStream(archive, { highWaterMark: 1024 * 1024 });

    const magic = Buffer.from(await Bun.file(archive).slice(0, 4).arrayBuffer());
    if (isSkippableMagic(magic)) {
        await feedFramedStream(new Uint8Array(0), source, extractor);
    } else {
        const decompressor = createDecompressor("zstd");
        if (!decompressor) {
            throw new Error("not zstd");
        }
        const consumer = (async () => {
            for await (const chunk of decompressor) {
                await extractor.write(chunk as Uint8Array);
            }
        })();
        consumer.catch(error => decompressor.destroy(error as Error));
        for await (const chunk of source) {
            if (!decompressor.write(chunk)) {
                await new Promise<void>((resolve, reject) => {
                    decompressor.once("drain", resolve);
                    decompressor.once("error", reject);
                });
            }
        }
        decompressor.end();
        await consumer;
    }
    await extractor.finish();
}

// --- driver -------------------------------------------------------------

async function removeTree(dir: string): Promise<void> {
    try {
        await rm(dir, { recursive: true, force: true });
    } catch {
        const chmod = Bun.spawn(["chmod", "-R", "u+w", dir], { stdout: "ignore", stderr: "ignore" });
        await chmod.exited;
        await rm(dir, { recursive: true, force: true });
    }
}

function cpuModel(): string {
    const result = Bun.spawnSync(["sysctl", "-n", "machdep.cpu.brand_string"]);
    const text = result.stdout.toString().trim();
    return text || cpus()[0]?.model || "unknown";
}

async function driver(): Promise<void> {
    const tree = path.resolve(arg("tree"));
    const workdir = path.resolve(arg("workdir"));
    await mkdir(workdir, { recursive: true });
    const { treeManifest } = await import("../test/helpers");
    const expected = await treeManifest(tree);
    const rows: string[] = [];
    const results: Record<string, unknown>[] = [];
    const filter = arg("configs");
    const selected = filter
        ? CONFIGS.filter(config => filter.split(",").includes(config.name))
        : CONFIGS;
    if (selected.length === 0) {
        throw new Error(`no configuration matches --configs ${filter}`);
    }
    const configs = flag("reverse") ? [...selected].reverse() : selected;

    for (const config of configs) {
        const tag = `${config.name}-${config.frames}x${config.concurrent}x${config.workers}` +
            (config.jobSizeMiB ? `-job${config.jobSizeMiB}MiB` : "");
        const archive = path.join(workdir, `${tag}.zst`);
        const metricsFile = path.join(workdir, `${tag}.jsonl`);
        const blocks = path.join(workdir, `${tag}-blocks`);
        const rssFile = path.join(workdir, `${tag}.rss.json`);

        console.log(`\n=== ${tag} ===`);
        await run([process.execPath, "bench/e1-matrix.ts", "--warm", "--tree", tree]);
        const started = performance.now();
        const code = await run([
            process.execPath,
            "bench/rss-tree.ts",
            "--out",
            rssFile,
            "--",
            process.execPath,
            "bench/e1-matrix.ts",
            "--save",
            "--tree",
            tree,
            "--archive",
            archive,
            "--metrics",
            metricsFile,
            "--blocks",
            blocks,
            "--frames",
            String(config.frames),
            "--concurrent",
            String(config.concurrent),
            "--workers",
            String(config.workers),
            ...(config.jobSizeMiB ? ["--job-size", String(config.jobSizeMiB)] : [])
        ], { FAST_CACHE_METRICS_FILE: metricsFile });
        const driverWallMs = performance.now() - started;
        if (code !== 0) {
            throw new Error(`${tag}: save failed (${code})`);
        }
        const rss = JSON.parse(await readFile(rssFile, "utf8")) as {
            totalPeakMiB: number;
            totalCpuSeconds: number;
        };
        const lines = (await readFile(metricsFile, "utf8"))
            .split("\n")
            .filter(Boolean)
            .map(line => JSON.parse(line) as MetricsLine);
        const metrics = lines.find(line => line.meta["saveWallMs"] !== undefined) ?? lines[lines.length - 1];
        if (!metrics) {
            throw new Error(`${tag}: no metrics`);
        }
        const actualFrames = Number(metrics.meta["parallelFragments"] ?? 1);
        if (actualFrames !== config.frames) {
            throw new Error(`${tag}: expected ${config.frames} frames, planner produced ${actualFrames}`);
        }

        const out = path.join(workdir, `restore-${tag}`);
        const restoreStarted = performance.now();
        const restoreCode = await run([
            process.execPath,
            "bench/e1-matrix.ts",
            "--restore",
            "--archive",
            archive,
            "--out",
            out
        ]);
        const restoreMs = performance.now() - restoreStarted;
        if (restoreCode !== 0) {
            throw new Error(`${tag}: restore failed (${restoreCode})`);
        }
        const actual = await treeManifest(path.join(out, path.basename(tree)));
        const restored = JSON.stringify(actual) === JSON.stringify(expected);
        await removeTree(out);
        await rm(blocks, { recursive: true, force: true });

        const archiveBytes = (await readFile(archive)).byteLength;
        const uncompressed = metrics.bytes["archive.uncompressed"] ?? 0;
        const zstdMemoryBytes = Number(
            metrics.meta["frameZstdMemory"] ?? metrics.meta["nativeWalk.zstdMemory"] ?? 0
        );
        const orderWaitBytes = Number(metrics.meta["frameOrderWaitMaxBytes"] ?? 0);
        const spoolMaxBytes = Number(metrics.meta["frameSpoolMaxBytes"] ?? 0);
        const spoolWrittenBytes = Number(metrics.meta["frameSpoolWrittenBytes"] ?? 0);
        const spoolReadBytes = Number(metrics.meta["frameSpoolReadBytes"] ?? 0);
        const spoolHeapBytes = Number(metrics.meta["frameSpoolMaxHeapUsedBytes"] ?? 0);
        const firstUploadMs = Number(metrics.meta["firstUploadMs"] ?? 0);
        const uploadRequestMs = Number(metrics.meta["uploadRequestMs"] ?? 0);
        const workerCpuMs = Number(metrics.meta["frameWorkerCpuMs"] ?? 0);
        const parentCpuMs = metrics.cpuUserMs + metrics.cpuSystemMs;
        const concurrencyLimit = Number(metrics.meta["frameConcurrencyLimit"] ?? 1);
        const concurrencyMax = Number(metrics.meta["frameConcurrencyMax"] ?? 1);
        const saveWallMs = Number(metrics.meta["saveWallMs"] ?? metrics.wallMs);
        const cpuSeconds = rss.totalCpuSeconds;
        const row = {
            config: config.name,
            frames: config.frames,
            concurrent: config.concurrent,
            workers: config.workers,
            jobSizeMiB: config.jobSizeMiB ?? 0,
            concurrencyLimit,
            concurrencyMax,
            saveWallMs,
            driverWallMs,
            firstUploadMs,
            peakRssMiB: rss.totalPeakMiB,
            cpuSeconds,
            cpuPercent: (cpuSeconds * 1000 * 100) / saveWallMs,
            archiveMiB: archiveBytes / MiB,
            ratio: uncompressed / archiveBytes,
            zstdMemoryMiB: zstdMemoryBytes / MiB,
            orderWaitMiB: orderWaitBytes / MiB,
            spoolMaxMiB: spoolMaxBytes / MiB,
            spoolWrittenMiB: spoolWrittenBytes / MiB,
            spoolReadMiB: spoolReadBytes / MiB,
            spoolHeapMiB: spoolHeapBytes / MiB,
            workerCpuMs,
            compressorUtilPercent: (workerCpuMs * 100) / saveWallMs,
            uploadRequestMs,
            uploadUtilPercent: (uploadRequestMs * 100) / saveWallMs,
            parentCpuMs,
            uploadMiB: Number(metrics.meta["uploadBytes"] ?? 0) / MiB,
            restoreMs,
            restoreOk: restored
        };
        results.push(row);
        console.log(JSON.stringify(row));
        if (!restored) {
            const first = actual.findIndex((entry, index) => JSON.stringify(entry) !== JSON.stringify(expected[index]));
            console.log(`RESTORE MISMATCH at ${first}:`, actual[first], expected[first]);
        }
    }

    const header =
        "| cfg | frames x conc x workers | job MiB | save ms | 1st up ms | RSS MiB | CPU s | CPU % | archive MiB | ratio | zstd ctx MiB | order wait MiB | spool max MiB | spool heap MiB | compr util % | upload util % | restore ms | restore |\n" +
        "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|";
    rows.push(header);
    for (const row of results as Array<Record<string, number | string | boolean>>) {
        rows.push(
            `| ${row.config} | ${row.frames} x ${row.concurrent} x ${row.workers} | ${
                Number(row.jobSizeMiB) > 0 ? Number(row.jobSizeMiB).toFixed(0) : "default"
            } | ${Number(
                row.saveWallMs
            ).toFixed(0)} | ${Number(row.firstUploadMs).toFixed(0)} | ${Number(
                row.peakRssMiB
            ).toFixed(1)} | ${Number(row.cpuSeconds).toFixed(2)} | ${Number(row.cpuPercent).toFixed(0)} | ${Number(
                row.archiveMiB
            ).toFixed(1)} | ${Number(row.ratio).toFixed(2)} | ${Number(row.zstdMemoryMiB).toFixed(1)} | ${Number(
                row.orderWaitMiB
            ).toFixed(1)} | ${Number(row.spoolMaxMiB).toFixed(1)} | ${Number(row.spoolHeapMiB).toFixed(1)} | ${Number(
                row.compressorUtilPercent
            ).toFixed(0)} | ${Number(row.uploadUtilPercent).toFixed(0)} | ${Number(
                row.restoreMs
            ).toFixed(0)} | ${row.restoreOk ? "ok" : "MISMATCH"} |`
        );
    }
    const host = `${platform()} ${release()} ${cpuModel()} ${cpus().length} cpus, Bun ${Bun.version}`;
    const text = `# E1 matrix\n\nHost: ${host}\n\n${rows.join("\n")}\n`;
    await writeFile(path.join(workdir, "table.md"), text);
    await appendFile(path.join(workdir, "results.jsonl"), results.map(row => JSON.stringify(row)).join("\n") + "\n");
    console.log(`\n${text}`);
}

if (flag("save")) {
    await saveMode();
} else if (flag("restore")) {
    await restoreMode();
} else if (flag("warm")) {
    await warmMode();
} else {
    await driver();
}
