/**
 * L2 extraction comparison on an uncompressed tar of a real tree.
 *
 * Variants, all writing the same archive into a fresh directory:
 *   production  current TarExtractor through bench/worker.ts extract-only
 *   native      fused native prototype (bench/native-extract.c, cc -O2)
 *   tar         GNU/BSD tar -xf
 *
 * Runs on a normal ext4/APFS directory and, when available, tmpfs. Every
 * command runs through /usr/bin/time so user/sys CPU and peak RSS are
 * recorded next to wall time.
 *
 * Usage: bun run bench:l2 --tree <dir> --out <workdir> [--runs 2]
 */
import { createReadStream } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { lstat, mkdir, readFile, readdir, readlink, rm, stat, symlink, writeFile } from "node:fs/promises";
import * as path from "node:path";

import { resolvePaths } from "../src/archive/paths";
import { compressIterable } from "../src/archive/compression";
import { CompressionMethod } from "../src/constants";
import { createArchiveStream } from "../src/archive/writer";

function arg(name: string, fallback: string): string {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 ? process.argv[index + 1] : fallback;
}

const root = path.resolve(import.meta.dir, "..");
const tree = path.resolve(arg("tree", "."));
const out = path.resolve(arg("out", path.join(process.env["TMPDIR"] ?? "/tmp", "fast-cache-l2")));
const runs = parseInt(arg("runs", "2"), 10);
// --trace wraps each variant in strace -c -f and prints the syscall split.
// Wall times under strace are not comparable, so it is a separate mode.
const trace = process.argv.includes("--trace");

async function removeTree(dir: string): Promise<void> {
    try {
        await rm(dir, { recursive: true, force: true });
    } catch {
        // Go module caches restore read-only directories.
        spawnSync("chmod", ["-R", "u+w", dir]);
        await rm(dir, { recursive: true, force: true });
    }
}

await mkdir(out, { recursive: true });

// ---- raw tar of the tree ----
const workspace = path.dirname(tree);
const { roots } = await resolvePaths([path.basename(tree)], workspace);
const rawTar = path.join(out, "raw.tar");
{
    const stream = Bun.file(rawTar).writer();
    for await (const chunk of createArchiveStream({ workspace, roots })) {
        stream.write(chunk);
    }
    await stream.end();
}
const tarBytes = (await stat(rawTar)).size;
const rawTarZst = path.join(out, "raw.tar.zst");
{
    const writer = Bun.file(rawTarZst).writer();
    for await (const chunk of compressIterable(createReadStream(rawTar), CompressionMethod.ZstdWithoutLong)) {
        writer.write(chunk);
    }
    await writer.end();
}

// ---- native prototype ----
const nativeBin = path.join(out, "native-extract");
const compiled = spawnSync("cc", ["-O2", "-o", nativeBin, "bench/native-extract.c"], {
    cwd: root,
    encoding: "utf8"
});
const haveNative = compiled.status === 0;
const streamBin = path.join(out, "native-stream");
const streamCompiled = spawnSync("cc", ["-O2", "-o", streamBin, "bench/native-stream.c"], {
    cwd: root,
    encoding: "utf8"
});
const haveStream = streamCompiled.status === 0;
const zstdStreamBin = path.join(out, "native-stream-zstd");
const zstdFlags = process.platform === "darwin" ? ["-I/opt/homebrew/include", "-L/opt/homebrew/lib"] : [];
const zstdStreamCompiled = spawnSync(
    "cc",
    ["-O2", "-DHAVE_ZSTD", ...zstdFlags, "-o", zstdStreamBin, "bench/native-stream.c", "-lzstd"],
    { cwd: root, encoding: "utf8" }
);
const haveZstdStream = zstdStreamCompiled.status === 0;
if (!haveZstdStream) {
    console.log(`stream-zstd skipped: cc failed: ${(zstdStreamCompiled.stderr ?? "").trim().split("\n").slice(-1)[0]}`);
}
if (!haveStream) {
    console.log(`stream skipped: cc failed: ${(streamCompiled.stderr ?? "").trim().split("\n").slice(-1)[0]}`);
}
if (!haveNative) {
    console.log(`native skipped: cc failed:\n${compiled.stderr ?? ""}`);
}

// ---- security: a pre-existing symlink ancestor must not be a bridge ----
if (haveNative) {
    const source = path.join(out, "evil-src");
    const victim = path.join(out, "victim");
    const outside = path.join(out, "outside");
    await mkdir(path.join(source, "pre"), { recursive: true });
    await writeFile(path.join(source, "pre", "pwn.txt"), "pwned");
    await mkdir(victim, { recursive: true });
    await mkdir(outside, { recursive: true });
    await symlink(outside, path.join(victim, "pre"));
    const evilTar = path.join(out, "evil.tar");
    spawnSync("tar", ["-cf", evilTar, "-C", source, "pre"]);
    const attempt = spawnSync(nativeBin, [victim], { input: await readFile(evilTar) });
    const leaked = existsSync(path.join(outside, "pwn.txt"));
    console.log(`security: pre-existing symlink ancestor ${attempt.status !== 0 && !leaked ? "ok (rejected)" : "FAIL"}`);
}

// ---- filesystems ----
interface FsTarget { name: string; root: string }
const targets: FsTarget[] = [{ name: "work", root: path.join(out, "fs") }];
if (!trace && process.platform === "linux" && spawnSync("test", ["-w", "/dev/shm"]).status === 0) {
    targets.push({ name: "tmpfs", root: path.join("/dev/shm", `fast-cache-l2-${process.pid}`) });
}

interface Timing { wall: number; user: number; sys: number; rss: number; text: string }
interface Sample extends Timing {
    variant: string;
    fs: string;
    run: number;
    files: number;
    bytes: number;
    digest: string;
    batches: number;
    batchedEntries: number;
    poolWaits: number;
    casFailures: number;
    refOps: number;
    wakeups: number;
    segmentLifetimeMs: number;
    writerBusyMs: number;
}
const samples: Sample[] = [];

function timed(command: string[], cwd: string): Promise<Timing> {
    const started = performance.now();
    const time = process.platform === "darwin" ? ["/usr/bin/time", "-l"] : ["/usr/bin/time", "-v"];
    const child = spawn(time[0], [...time.slice(1), command[0], ...command.slice(1)], {
        cwd,
        stdio: ["ignore", "ignore", "pipe"]
    });
    let stderr = "";
    child.stderr.on("data", chunk => (stderr += chunk));
    return new Promise((resolve, reject) => {
        child.on("error", reject);
        child.on("exit", exitCode => {
            const wall = performance.now() - started;
            if (exitCode !== 0) {
                reject(new Error(`${command.join(" ")} exited ${exitCode}\n${stderr.slice(-2000)}`));
                return;
            }
            const cpu = /([\d.]+)\s+user\s+([\d.]+)\s+sys/i.exec(stderr);
            const linuxUser = /User time \(seconds\):\s*([\d.]+)/i.exec(stderr);
            const linuxSys = /System time \(seconds\):\s*([\d.]+)/i.exec(stderr);
            const macRss = /(\d+)\s+maximum resident set size/i.exec(stderr);
            const linuxRss = /Maximum resident set size \(kbytes\):\s*(\d+)/i.exec(stderr);
            resolve({
                wall,
                user: cpu ? Number(cpu[1]) * 1000 : linuxUser ? Number(linuxUser[1]) * 1000 : 0,
                sys: cpu ? Number(cpu[2]) * 1000 : linuxSys ? Number(linuxSys[1]) * 1000 : 0,
                rss: macRss ? Number(macRss[1]) : linuxRss ? Number(linuxRss[1]) * 1024 : 0,
                text: stderr
            });
        });
    });
}

async function treeStats(dir: string): Promise<{ files: number; bytes: number; digest: string }> {
    let files = 0;
    let bytes = 0;
    const hash = createHash("sha256");
    const inodes = new Map<string, string[]>();
    const walk = async (current: string): Promise<void> => {
        for (const name of (await readdir(current)).sort()) {
            const item = path.join(current, name);
            const info = await lstat(item);
            const rel = path.relative(dir, item);
            if (info.isDirectory()) {
                hash.update(`d:${rel}:${info.mode & 0o7777}\n`);
                await walk(item);
            } else if (info.isSymbolicLink()) {
                hash.update(`l:${rel}:${await readlink(item)}\n`);
            } else if (info.isFile()) {
                files++;
                bytes += info.size;
                if (info.nlink > 1) {
                    const key = `${info.dev}:${info.ino}`;
                    inodes.set(key, [...(inodes.get(key) ?? []), rel]);
                }
                hash.update(`f:${rel}:${info.mode & 0o7777}:${Math.floor(info.mtimeMs / 1000)}:${info.size}:`);
                hash.update(await readFile(item));
            }
        }
    };
    await walk(dir);
    for (const members of [...inodes.values()].sort()) {
        hash.update(`h:${[...members].sort().join("+")}\n`);
    }
    return { files, bytes, digest: hash.digest("hex").slice(0, 12) };
}

type Variant = readonly [string, (dir: string) => string[]];
const variants: Variant[] = [
    ["production", dir => [process.execPath, "bench/worker.ts", "--mode", "extract-only", "--workspace", dir, "--archive", rawTar]],
    ...(haveNative
        ? ([
              ["native-1", (dir: string) => [nativeBin, rawTar, dir, "1"]],
              ["native-2", (dir: string) => [nativeBin, rawTar, dir, "2"]],
              ["native-4", (dir: string) => [nativeBin, rawTar, dir, "4"]]
          ] as Variant[])
        : []),
    ...(haveStream
        ? ([
              ["stream-zero-1", (dir: string) => ["bash", "-c", `exec '${streamBin}' '${dir}' 1 zero < '${rawTar}'`]],
              ["stream-zero-4", (dir: string) => ["bash", "-c", `exec '${streamBin}' '${dir}' 4 zero < '${rawTar}'`]],
              ["stream-batch-1", (dir: string) => ["bash", "-c", `exec '${streamBin}' '${dir}' 1 batch < '${rawTar}'`]],
              ["stream-batch-4", (dir: string) => ["bash", "-c", `exec '${streamBin}' '${dir}' 4 batch < '${rawTar}'`]],
              ...(haveZstdStream
                  ? ([["stream-zstd-batch-4", (dir: string) => ["bash", "-c", `exec '${zstdStreamBin}' '${dir}' 4 batch --zstd < '${rawTarZst}'`]]] as Variant[])
                  : [])
          ] as Variant[])
        : []),
    ["tar", dir => ["tar", "-xf", rawTar, "-C", dir]]
];

const wanted = arg("variants", "");
const selected = wanted ? variants.filter(([name]) => wanted.split(",").includes(name)) : variants;
for (let run = 0; run < runs; run++) {
    const order = run % 2 === 0 ? selected : [...selected].reverse();
    for (const target of targets) {
        await removeTree(target.root);
        for (const [variant, command] of order) {
            const dir = path.join(target.root, `${variant}-${run}`);
            await mkdir(dir, { recursive: true });
            const straceFile = path.join(out, `${target.name}-${variant}-${run}.strace`);
            const timing = await timed(
                trace ? ["strace", "-c", "-f", "-o", straceFile, ...command(dir)] : command(dir),
                root
            );
            const stats = await treeStats(dir);
            const counter = (name: string): number => Number(new RegExp(`${name}=(\\d+)`).exec(timing.text)?.[1] ?? 0);
            samples.push({
                variant,
                fs: target.name,
                run,
                ...timing,
                ...stats,
                batches: counter("batches"),
                batchedEntries: counter("entries_batched"),
                poolWaits: counter("pool_waits"),
                casFailures: counter("cas_failures"),
                refOps: counter("ref_ops"),
                wakeups: counter("wakeups"),
                segmentLifetimeMs: Number(/seg_lifetime_ms=([\d.]+)/.exec(timing.text)?.[1] ?? 0),
                writerBusyMs: Number(/writer_busy_ms=([\d.]+)/.exec(timing.text)?.[1] ?? 0)
            });
            await removeTree(dir);
        }
        await removeTree(target.root);
    }
}

const median = (values: number[]): number => {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
};
console.log(`\ntar ${(tarBytes / 1024 / 1024).toFixed(1)} MiB, runs=${runs}`);
console.log("| fs | variant | wall ms | user ms | sys ms | files | MiB | q-ops/entry | atomics/entry | wakeups/entry | seg life ms | writer busy ms | digest |");
console.log("|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|");
for (const target of targets) {
    for (const variant of ["production", "native-1", "native-2", "native-4", "stream-zero-1", "stream-zero-4", "stream-batch-1", "stream-batch-4", "stream-zstd-batch-4", "tar"]) {
        const group = samples.filter(s => s.fs === target.name && s.variant === variant);
        if (group.length === 0) continue;
        const batches = median(group.map(s => s.batches));
        const entries = median(group.map(s => s.batchedEntries));
        const queueOps = entries > 0 ? (batches / entries).toFixed(3) : "-";
        const perEntry = (value: number): string => (entries > 0 ? (value / entries).toFixed(2) : "-");
        console.log(
            `| ${target.name} | ${variant} | ${median(group.map(s => s.wall)).toFixed(0)} | ${median(group.map(s => s.user)).toFixed(0)} | ${median(group.map(s => s.sys)).toFixed(0)} | ${median(group.map(s => s.files))} | ${(median(group.map(s => s.bytes)) / 1048576).toFixed(0)} | ${queueOps} | ${perEntry(median(group.map(s => s.refOps)))} | ${perEntry(median(group.map(s => s.wakeups)))} | ${median(group.map(s => s.segmentLifetimeMs)).toFixed(1)} | ${median(group.map(s => s.writerBusyMs)).toFixed(0)} | ${group[0].digest} |`
        );
    }
}
await Bun.write(path.join(out, "samples.json"), JSON.stringify(samples, null, 2));

if (trace) {
    // strace -c table: "% time seconds usecs/call calls errors syscall"
    console.log("\ntop syscalls by kernel time:");
    for (const target of targets) {
        for (const variant of [...new Set(samples.map(s => s.variant))]) {
            const file = path.join(out, `${target.name}-${variant}-0.strace`);
            const text = await Bun.file(file).text().catch(() => "");
            const rows = text
                .split("\n")
                .map(line => /^\s*[\d.]+\s+([\d.]+)\s+\d+\s+(\d+)\s+\d*\s*(\S+)$/.exec(line))
                .filter((m): m is RegExpExecArray => m !== null)
                .map(m => ({ seconds: Number(m[1]), calls: Number(m[2]), name: m[3] }))
                .sort((a, b) => b.seconds - a.seconds)
                .slice(0, 6);
            const total = rows.reduce((sum, row) => sum + row.seconds, 0);
            console.log(`  ${target.name}/${variant}: ` + rows.map(r => `${r.name}=${(r.seconds * 1000).toFixed(0)}ms/${r.calls}`).join(" "));
            void total;
        }
    }
}
