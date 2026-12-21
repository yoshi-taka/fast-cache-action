/**
 * Compare the Rust cache produced on host ext4 versus a ci-os RustFS mount.
 *
 * Usage (invoked twice by the workflow with different EVAL_RUN_DIR):
 *   ECOSYSTEM=rust PLATFORM=linux-x64 EVAL_RUN_DIR=... bun rustfs-diff.ts
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
    closeSync,
    createReadStream,
    existsSync,
    lstatSync,
    mkdirSync,
    openSync,
    readdirSync,
    readFileSync,
    readlinkSync,
    readSync,
    rmSync,
    statSync,
    writeFileSync,
    writeSync
} from "node:fs";
import { cpus } from "node:os";
import * as path from "node:path";

import { CompressionMethod } from "../../src/constants";
import { createArchiveStream } from "../../src/archive/writer";
import { applyPax, isZeroBlock, parseHeader, parsePax, type TarEntry } from "../../src/archive/tar";
import { sampleAdaptiveCompression } from "../../src/archive/adaptive";
import { workspacePath } from "../../src/archive/paths";
import { detectCompressionMethod } from "../../src/cache/version";

const root = path.resolve(import.meta.dir, "../..");
const evalSh = path.join(root, "bench", "release-eval", "eval.sh");
const workspace = process.env.GITHUB_WORKSPACE || root;
const work = process.env.RUNNER_TEMP || process.env.TMPDIR || "/tmp";
const runRoot = process.env.EVAL_RUN_DIR ? path.resolve(process.env.EVAL_RUN_DIR) : work;
const cachePath = path.join(runRoot, "cache");
const resultsDir = path.join(runRoot, "results");
const diagDir = path.join(runRoot, "diag-results");
const ecosystem = process.env.ECOSYSTEM || "rust";
const platform = process.env.PLATFORM || "linux-x64";
const runId = process.env.GITHUB_RUN_ID || "local";
const runAttempt = process.env.GITHUB_RUN_ATTEMPT || "1";
for (const dir of [resultsDir, diagDir]) mkdirSync(dir, { recursive: true });

function runHelper(args: string[]): void {
    const result = spawnSync("bash", [evalSh, ...args], {
        cwd: root,
        env: { ...process.env, ECOSYSTEM: ecosystem, PLATFORM: platform },
        stdio: "inherit"
    });
    if (result.error) throw result.error;
    if (result.status !== 0) {
        throw new Error(`eval.sh ${args.join(" ")} failed with ${result.status}`);
    }
}

function sha256File(file: string): { hash: string; bytes: number } {
    const hash = createHash("sha256");
    const fd = openSync(file, "r");
    const buffer = Buffer.allocUnsafe(1024 * 1024);
    let bytes = 0;
    try {
        for (;;) {
            const count = readSync(fd, buffer, 0, buffer.length, null);
            if (count <= 0) break;
            bytes += count;
            hash.update(buffer.subarray(0, count));
        }
    } finally {
        closeSync(fd);
    }
    return { hash: hash.digest("hex"), bytes };
}

function analyzeSource(rootDir: string): any {
    const dirs: string[] = [];
    const symlinks: Array<{ rel: string; link: string; mtime: number; mode: number }> = [];
    const files: Array<{
        rel: string;
        size: number;
        mode: number;
        mtime: number;
        ino: string;
        nlink: number;
        hash: string;
    }> = [];
    const inodeMap = new Map<string, { paths: string[]; size: number; nlink: number }>();
    const stack = [rootDir];
    while (stack.length > 0) {
        const dir = stack.pop()!;
        let names: string[];
        try {
            names = readdirSync(dir);
        } catch {
            continue;
        }
        names.sort();
        for (const name of names) {
            const full = path.join(dir, name);
            let stat;
            try {
                stat = lstatSync(full);
            } catch {
                continue;
            }
            const rel = path.relative(rootDir, full).split(path.sep).join("/");
            if (stat.isDirectory()) {
                dirs.push(rel);
                stack.push(full);
            } else if (stat.isSymbolicLink()) {
                symlinks.push({
                    rel,
                    link: readFileLink(full),
                    mtime: Math.floor(stat.mtimeMs / 1000),
                    mode: stat.mode & 0o7777
                });
            } else if (stat.isFile()) {
                const content = sha256File(full);
                const ino = `${stat.dev}:${stat.ino}`;
                files.push({
                    rel,
                    size: stat.size,
                    mode: stat.mode & 0o7777,
                    mtime: Math.floor(stat.mtimeMs / 1000),
                    ino,
                    nlink: stat.nlink,
                    hash: content.hash
                });
                const group = inodeMap.get(ino) ?? { paths: [], size: stat.size, nlink: stat.nlink };
                group.paths.push(rel);
                inodeMap.set(ino, group);
            }
        }
    }
    const hardlinkGroups = [...inodeMap.entries()]
        .filter(([, group]) => group.paths.length > 1)
        .map(([ino, group]) => ({
            ino,
            size: group.size,
            nlink: group.nlink,
            paths: group.paths.sort()
        }))
        .sort((a, b) => a.paths[0].localeCompare(b.paths[0]));
    const hashGroups = new Map<string, string[]>();
    for (const file of files) {
        const list = hashGroups.get(file.hash);
        if (list) list.push(file.rel);
        else hashGroups.set(file.hash, [file.rel]);
    }
    const duplicateGroups = [...hashGroups.values()]
        .filter(paths => paths.length > 1)
        .map(paths => paths.sort())
        .sort((a, b) => a[0].localeCompare(b[0]));
    const byPrefix = new Map<string, { files: number; bytes: number }>();
    for (const file of files) {
        const parts = file.rel.split("/");
        const key = parts.slice(0, Math.min(3, parts.length)).join("/");
        const item = byPrefix.get(key) ?? { files: 0, bytes: 0 };
        item.files++;
        item.bytes += file.size;
        byPrefix.set(key, item);
    }
    const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
    const names = files.map(file => file.rel).sort();
    const contentLines = files
        .map(file => `${file.rel}\0${file.size}\0${file.hash}`)
        .sort();
    const contentHash = createHash("sha256").update(contentLines.join("\n")).digest("hex");
    const namesHash = createHash("sha256").update(names.join("\n")).digest("hex");
    return {
        counts: {
            dirs: dirs.length,
            symlinks: symlinks.length,
            files: files.length,
            bytes: totalBytes,
            uniqueInodes: inodeMap.size,
            hardlinkExtraPaths: hardlinkGroups.reduce(
                (sum, group) => sum + group.paths.length - 1,
                0
            ),
            hardlinkGroups: hardlinkGroups.length,
            exactDuplicateGroups: duplicateGroups.length,
            exactDuplicateExtraFiles: duplicateGroups.reduce(
                (sum, group) => sum + group.length - 1,
                0
            )
        },
        namesHash,
        contentHash,
        prefixSummary: [...byPrefix.entries()]
            .sort((a, b) => b[1].bytes - a[1].bytes)
            .slice(0, 25)
            .map(([key, value]) => ({ key, ...value })),
        hardlinkGroups,
        duplicateGroups,
        symlinks,
        files
    };
}

function readFileLink(file: string): string {
    try {
        return readlinkSync(file);
    } catch {
        return "";
    }
}

function readAt(fd: number, position: number, length: number): Buffer {
    const buffer = Buffer.allocUnsafe(length);
    let filled = 0;
    while (filled < length) {
        const count = readSync(fd, buffer, filled, length - filled, position + filled);
        if (count <= 0) throw new Error("unexpected EOF while scanning tar");
        filled += count;
    }
    return buffer;
}

interface TarMetaRecord {
    index: number;
    headerOffset: number;
    type: string;
    name: string;
    size: number;
    mode: number;
    mtime: number;
    uid: number;
    gid: number;
    linkname: string;
    uname: string;
    gname: string;
}

function analyzeTar(tarFile: string): any {
    const fd = openSync(tarFile, "r");
    const rawBytes = statSync(tarFile).size;
    const records: TarMetaRecord[] = [];
    let pos = 0;
    let trailerStart: number | null = null;
    const pendingPax = new Map<string, string>();
    const globalPax = new Map<string, string>();
    let pendingName: string | undefined;
    let pendingLink: string | undefined;
    try {
        while (pos + 512 <= rawBytes) {
            const header = readAt(fd, pos, 512);
            if (isZeroBlock(header)) {
                trailerStart = pos;
                break;
            }
            let entry: TarEntry = parseHeader(header, pos, true).entry;
            const rawSize = entry.size;
            if (
                entry.type === "pax" ||
                entry.type === "globalPax" ||
                entry.type === "longname" ||
                entry.type === "longlink"
            ) {
                if (rawSize > 0) {
                    const payload = readAt(fd, pos + 512, rawSize);
                    if (entry.type === "pax") {
                        for (const [key, value] of parsePax(payload)) pendingPax.set(key, value);
                    } else if (entry.type === "globalPax") {
                        for (const [key, value] of parsePax(payload)) globalPax.set(key, value);
                    } else if (entry.type === "longname") {
                        pendingName = payload.toString("utf8").replace(/\0+$/, "");
                    } else if (entry.type === "longlink") {
                        pendingLink = payload.toString("utf8").replace(/\0+$/, "");
                    }
                }
                pos += 512 + Math.ceil(rawSize / 512) * 512;
                continue;
            }
            if (globalPax.size > 0) entry = applyPax(entry, globalPax);
            if (pendingPax.size > 0) entry = applyPax(entry, pendingPax);
            if (pendingName !== undefined) entry.name = pendingName;
            if (pendingLink !== undefined) entry.linkname = pendingLink;
            records.push({
                index: records.length,
                headerOffset: pos,
                type: entry.type,
                name: entry.name,
                size: entry.size,
                mode: entry.mode,
                mtime: entry.mtime,
                uid: entry.uid,
                gid: entry.gid,
                linkname: entry.linkname,
                uname: entry.uname,
                gname: entry.gname
            });
            pos += 512 + Math.ceil(entry.size / 512) * 512;
            pendingPax.clear();
            pendingName = undefined;
            pendingLink = undefined;
        }
    } finally {
        closeSync(fd);
    }
    const lines = records.map(
        record =>
            `${record.type}\0${record.name}\0${record.size}\0${record.mode}\0${record.mtime}\0${record.uid}\0${record.gid}\0${record.uname}\0${record.gname}\0${record.linkname}`
    );
    const orderHash = createHash("sha256").update(lines.join("\n")).digest("hex");
    const typeCounts: Record<string, number> = {};
    const mtimes = new Map<number, number>();
    const modes = new Map<number, number>();
    for (const record of records) {
        typeCounts[record.type] = (typeCounts[record.type] ?? 0) + 1;
        mtimes.set(record.mtime, (mtimes.get(record.mtime) ?? 0) + 1);
        modes.set(record.mode, (modes.get(record.mode) ?? 0) + 1);
    }
    const top = (map: Map<number, number>, limit: number) =>
        [...map.entries()]
            .sort((a, b) => b[1] - a[1] || a[0] - b[0])
            .slice(0, limit)
            .map(([value, count]) => ({ value, count }));
    return {
        rawBytes,
        trailerStart,
        recordCount: records.length,
        orderHash,
        typeCounts,
        mtimeDistribution: { unique: mtimes.size, top: top(mtimes, 10) },
        modeDistribution: { unique: modes.size, top: top(modes, 10) },
        firstEntries: records.slice(0, 20),
        lastEntries: records.slice(-20),
        entries: records
    };
}

function compressFixed(input: string, output: string, args: string[]): { ms: number; bytes: number } {
    rmSync(output, { force: true });
    const inputFd = openSync(input, "r");
    const outputFd = openSync(output, "w");
    const started = performance.now();
    let proc;
    try {
        proc = spawnSync("zstd", args, { stdio: [inputFd, outputFd, "ignore"] });
    } finally {
        closeSync(inputFd);
        closeSync(outputFd);
    }
    const ms = Math.round(performance.now() - started);
    if (proc.error) throw proc.error;
    if (proc.status !== 0) throw new Error(`zstd ${args.join(" ")} failed (${proc.status})`);
    const bytes = statSync(output).size;
    rmSync(output, { force: true });
    return { ms, bytes };
}

let failure: string | undefined;
let payload: any;
let tarFile: string | null = null;
try {
    console.log(`rustfs-diff warm ${ecosystem}/${platform} runRoot=${runRoot}`);
    runHelper(["warm"]);
    const host = existsSync(path.join(resultsDir, "host.json"))
        ? JSON.parse(readFileSync(path.join(resultsDir, "host.json"), "utf8"))
        : null;
    const expected = existsSync(path.join(resultsDir, "expected.json"))
        ? JSON.parse(readFileSync(path.join(resultsDir, "expected.json"), "utf8"))
        : null;
    const source = analyzeSource(cachePath);
    tarFile = path.join(runRoot, "rustfs-diff-raw.tar");
    rmSync(tarFile, { force: true });
    const fd = openSync(tarFile, "w");
    let tarBytes = 0;
    const tarStart = performance.now();
    try {
        const sourceStream = createArchiveStream(
            { workspace: workspacePath(), roots: [cachePath] },
            null
        );
        for await (const chunk of sourceStream) {
            let offset = 0;
            while (offset < chunk.byteLength) {
                const written = writeSync(fd, chunk, offset, chunk.byteLength - offset);
                if (written <= 0) throw new Error("short write creating raw tar");
                offset += written;
            }
            tarBytes += chunk.byteLength;
        }
    } finally {
        closeSync(fd);
    }
    const tarMs = Math.round(performance.now() - tarStart);
    const rawHash = sha256File(tarFile);
    const tar = analyzeTar(tarFile);
    const method = detectCompressionMethod();
    const adaptive = sampleAdaptiveCompression([cachePath]);
    const threads = process.platform === "darwin"
        ? "0"
        : Math.max(1, cpus().length - 1).toString();
    const fixedArgs = ["-q", "-3", `-T${threads}`];
    const fixed = compressFixed(tarFile, path.join(runRoot, "rustfs-diff-fixed.zst"), fixedArgs);
    const adaptiveArgs = [
        "-q",
        `-${adaptive.enabled ? adaptive.level : 3}`,
        `-T${adaptive.enabled && adaptive.threads === "all" ? "0" : threads}`
    ];
    const adaptiveCompressed = compressFixed(
        tarFile,
        path.join(runRoot, "rustfs-diff-adaptive.zst"),
        adaptiveArgs
    );
    payload = {
        method: method === CompressionMethod.Gzip ? "gzip" : "zstd-without-long",
        tarFile: path.basename(tarFile),
        tarBytes,
        tarMs,
        rawSha256: rawHash.hash,
        rawSha256Bytes: rawHash.bytes,
        compressionSettings: {
            env: {
                FAST_CACHE_ZSTD_LEVEL: process.env.FAST_CACHE_ZSTD_LEVEL ?? null,
                FAST_CACHE_ZSTD_LONG: process.env.FAST_CACHE_ZSTD_LONG ?? null,
                FAST_CACHE_ADAPTIVE_COMPRESSION: process.env.FAST_CACHE_ADAPTIVE_COMPRESSION ?? null,
                FAST_CACHE_ADAPTIVE_UPLOAD_MBPS: process.env.FAST_CACHE_ADAPTIVE_UPLOAD_MBPS ?? null
            },
            adaptive,
            fixedArgs,
            fixed,
            adaptiveArgs,
            adaptiveCompressed
        },
        source,
        tar
    };
    console.log(
        `rustfs-diff source files=${source.counts.files} bytes=${source.counts.bytes} hardlinks=${source.counts.hardlinkGroups} tar=${tarBytes} fixed=${fixed.bytes} adaptive=${adaptiveCompressed.bytes}`
    );
} catch (error) {
    failure = String((error as Error)?.stack || error);
    console.error(failure);
    process.exitCode = 1;
} finally {
    if (tarFile) rmSync(tarFile, { force: true });
    const out = {
        schema: 1,
        suite: "rustfs-diff",
        ecosystem,
        platform,
        evalId: `rustfs-diff-${process.env.EVAL_ID || ""}`,
        runId,
        runAttempt,
        failure: failure || null,
        finishedAt: new Date().toISOString(),
        ...(payload || {})
    };
    writeFileSync(path.join(diagDir, "result.json"), JSON.stringify(out, null, 2) + "\n");
    console.log(`wrote ${path.join(diagDir, "result.json")}`);
}
