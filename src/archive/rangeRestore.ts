import { createReadStream } from "node:fs";
import { spawn } from "node:child_process";
import { openSync, readSync, closeSync, readFileSync, writeFileSync } from "node:fs";
import { chmod, link, mkdir, rm, unlink, utimes } from "node:fs/promises";
import { cpus } from "node:os";
import * as path from "node:path";

import { ArchiveError } from "../errors";
import { BLOCK_SIZE, applyPax, parseHeader, parsePax } from "./tar";
import { TarExtractor, isUnderRoot } from "./reader";

interface DirMeta {
    name: string;
    mode: number;
    mtime: number;
}

interface ScanResult {
    starts: number[];
    ends: number[];
    size: number;
    dirs: DirMeta[];
    symlinks: string[];
}

const MAX_META = 16 * 1024 * 1024;

function readAt(fd: number, position: number, length: number): Buffer {
    const buffer = Buffer.allocUnsafe(length);
    let offset = 0;
    while (offset < length) {
        const read = readSync(fd, buffer, offset, length - offset, position + offset);
        if (read <= 0) {
            break;
        }
        offset += read;
    }
    return offset === length ? buffer : buffer.subarray(0, offset);
}

/**
 * Scan a tar without writing anything. Returns logical entry boundaries
 * (including preceding PAX/long-name blocks), directory metadata and symlink
 * names. This is the only full pass over the tar in range mode.
 */
function scanTar(tarPath: string, size: number): ScanResult {
    const fd = openSync(tarPath, "r");
    const starts: number[] = [];
    const ends: number[] = [];
    const dirs: DirMeta[] = [];
    const symlinks: string[] = [];
    let globalPax = new Map<string, string>();
    let pendingPax: Map<string, string> | undefined;
    let pendingName: string | undefined;
    let pendingLink: string | undefined;
    let pendingStart = -1;
    let position = 0;

    try {
        while (position + BLOCK_SIZE <= size) {
            const block = readAt(fd, position, BLOCK_SIZE);
            if (block.length < BLOCK_SIZE) {
                break;
            }
            if (block.every(byte => byte === 0)) {
                break;
            }
            let entry = parseHeader(block, position).entry;
            const meta =
                entry.type === "pax" ||
                entry.type === "globalPax" ||
                entry.type === "longname" ||
                entry.type === "longlink";
            if (meta) {
                if (pendingStart < 0) {
                    pendingStart = position;
                }
                if (entry.size > MAX_META) {
                    throw new ArchiveError(`Tar metadata entry is too large: ${entry.size}`);
                }
                const payload = readAt(fd, position + BLOCK_SIZE, entry.size);
                switch (entry.type) {
                    case "globalPax": {
                        for (const [key, value] of parsePax(payload)) {
                            globalPax.set(key, value);
                        }
                        break;
                    }
                    case "pax": {
                        const pax = new Map(globalPax);
                        for (const [key, value] of parsePax(payload)) {
                            pax.set(key, value);
                        }
                        pendingPax = pax;
                        break;
                    }
                    case "longname":
                        pendingName = payload.toString("utf8").replace(/\0.*$/s, "");
                        break;
                    case "longlink":
                        pendingLink = payload.toString("utf8").replace(/\0.*$/s, "");
                        break;
                }
                position += BLOCK_SIZE + entry.size;
                position += (BLOCK_SIZE - (entry.size % BLOCK_SIZE)) % BLOCK_SIZE;
                continue;
            }

            if (pendingName !== undefined) {
                entry.name = pendingName;
            }
            if (pendingLink !== undefined) {
                entry.linkname = pendingLink;
            }
            if (pendingPax) {
                entry = applyPax(entry, pendingPax);
            }
            const start = pendingStart >= 0 ? pendingStart : position;
            const end = position + BLOCK_SIZE + entry.size +
                (BLOCK_SIZE - (entry.size % BLOCK_SIZE)) % BLOCK_SIZE;
            starts.push(start);
            ends.push(end);
            if (entry.type === "dir") {
                dirs.push({ name: entry.name, mode: entry.mode, mtime: entry.mtime });
            } else if (entry.type === "symlink") {
                symlinks.push(entry.name);
            }
            pendingStart = -1;
            pendingPax = undefined;
            pendingName = undefined;
            pendingLink = undefined;
            position = end;
        }
    } finally {
        closeSync(fd);
    }
    return { starts, ends, size, dirs, symlinks };
}

function splitRanges(scan: ScanResult, workers: number): Array<[number, number]> {
    if (scan.starts.length === 0) {
        return [[0, scan.size]];
    }
    const cuts: number[] = [0];
    for (let i = 1; i < workers; i++) {
        const target = (scan.size * i) / workers;
        let index = cuts.length - 1;
        while (index < scan.starts.length && scan.starts[index] < target) {
            index++;
        }
        // Do not split inside a logical entry: the next entry's start is the cut.
        const cut = index < scan.starts.length ? scan.starts[index] : scan.size;
        if (cut > cuts[cuts.length - 1] && cut < scan.size) {
            cuts.push(cut);
        }
    }
    cuts.push(scan.size);
    const ranges: Array<[number, number]> = [];
    for (let i = 0; i + 1 < cuts.length; i++) {
        ranges.push([cuts[i], cuts[i + 1]]);
    }
    return ranges;
}

function commandPrefix(): string[] {
    const script = process.env["FAST_CACHE_FRAGMENT_SCRIPT"] || "";
    return script ? [script, "--extract-range"] : ["--extract-range"];
}

interface ChildProcessInfo {
    child: ReturnType<typeof spawn>;
    sidecar: string;
    exited: Promise<number>;
    stderr: Buffer[];
}

async function applyDirectoryMetadata(
    dirs: DirMeta[],
    destination: string,
    allowedRoots: string[]
): Promise<void> {
    const umask = process.umask();
    const resolved = dirs
        .map(dir => {
            const target = path.resolve(destination, dir.name);
            return { ...dir, target };
        })
        .filter(dir => allowedRoots.some(root => isUnderRoot(dir.target, root)))
        .sort((a, b) => b.target.length - a.target.length);
    for (const dir of resolved) {
        try {
            await chmod(dir.target, (dir.mode || 0o755) & ~umask);
            const date = new Date(dir.mtime * 1000);
            await utimes(dir.target, date, date);
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
                throw error;
            }
        }
    }
}

async function resolveSidecars(files: string[]): Promise<void> {
    let pending: Array<[string, string]> = [];
    for (const file of files) {
        let text = "";
        try {
            text = readFileSync(file, "utf8");
        } catch {
            continue;
        }
        const parts = text.split("\0");
        for (let i = 0; i + 1 < parts.length; i += 2) {
            if (parts[i]) {
                pending.push([parts[i], parts[i + 1]]);
            }
        }
    }
    let progress = true;
    while (pending.length > 0 && progress) {
        progress = false;
        const next: Array<[string, string]> = [];
        for (const [target, linkTarget] of pending) {
            try {
                await mkdir(path.dirname(target), { recursive: true });
                try {
                    await unlink(target);
                } catch {
                    // target may not exist yet
                }
                await link(linkTarget, target);
                progress = true;
            } catch (error) {
                if ((error as NodeJS.ErrnoException).code === "ENOENT") {
                    next.push([target, linkTarget]);
                } else {
                    throw error;
                }
            }
        }
        pending = next;
    }
    if (pending.length > 0) {
        throw new ArchiveError(`Unresolved cross-range hardlinks: ${pending.length}`);
    }
}

async function extractSequential(
    tarPath: string,
    destination: string,
    allowedRoots: string[]
): Promise<void> {
    const extractor = new TarExtractor({ destination, allowedRoots, concurrency: 32 });
    for await (const chunk of createReadStream(tarPath, { highWaterMark: 1024 * 1024 })) {
        await extractor.write(chunk);
    }
    await extractor.finish();
}

/**
 * Decompress-to-file then split extraction at tar entry boundaries.
 * Each child parses only its byte range; the parent scans once for security
 * and directory metadata.
 */
export async function extractRanges(
    tarPath: string,
    destination: string,
    allowedRoots: string[],
    workerCount = Math.min(4, Math.max(1, cpus().length - 1))
): Promise<{ workers: number }> {
    const { stat } = await import("node:fs/promises");
    const info = await stat(tarPath);
    let scan: ScanResult;
    try {
        scan = scanTar(tarPath, info.size);
    } catch {
        await extractSequential(tarPath, destination, allowedRoots);
        return { workers: 1 };
    }
    const count = Math.max(1, Math.min(workerCount, scan.starts.length || 1));
    const ranges = splitRanges(scan, count);
    if (ranges.length <= 1) {
        await extractSequential(tarPath, destination, allowedRoots);
        return { workers: 1 };
    }

    const symlinkFile = `${tarPath}.symlinks`;
    writeFileSync(
        symlinkFile,
        scan.symlinks.length > 0 ? `${scan.symlinks.join("\0")}\0` : ""
    );
    const prefix = commandPrefix();
    const processes: ChildProcessInfo[] = [];
    for (let i = 0; i < ranges.length; i++) {
        const [start, end] = ranges[i];
        const sidecar = `${tarPath}.links-${i}`;
        const child = spawn(
            process.execPath,
            [
                ...prefix,
                String(start),
                String(end),
                tarPath,
                destination,
                sidecar
            ],
            {
                env: {
                    ...process.env,
                    FAST_CACHE_ALLOWED_ROOTS: JSON.stringify(allowedRoots),
                    FAST_CACHE_BLOCKED_SYMLINKS_FILE: symlinkFile,
                    FAST_CACHE_WRITE_WORKERS: "0"
                },
                stdio: ["ignore", "ignore", "pipe"]
            }
        );
        const stderr: Buffer[] = [];
        child.stderr?.on("data", chunk => stderr.push(chunk));
        const exited = new Promise<number>((resolve, reject) => {
            child.on("error", reject);
            child.on("exit", code => resolve(code ?? 1));
        });
        processes.push({ child, sidecar, exited, stderr });
    }

    try {
        for (const item of processes) {
            const code = await item.exited;
            if (code !== 0) {
                throw new ArchiveError(
                    `Range extraction failed (${code}): ${Buffer.concat(item.stderr).toString("utf8").slice(-2000)}`
                );
            }
        }
        await resolveSidecars(processes.map(item => item.sidecar));
        await applyDirectoryMetadata(scan.dirs, destination, allowedRoots);
        return { workers: ranges.length };
    } catch {
        // A range bug must not corrupt the restore: stop every child, then
        // rewrite sequentially from the already-decompressed tar.
        for (const item of processes) {
            if (item.child.exitCode === null) {
                item.child.kill("SIGKILL");
            }
        }
        await Promise.allSettled(processes.map(item => item.exited));
        await extractSequential(tarPath, destination, allowedRoots);
        return { workers: 1 };
    } finally {
        for (const item of processes) {
            if (item.child.exitCode === null) {
                item.child.kill("SIGKILL");
            }
            await rm(item.sidecar, { force: true });
        }
        await rm(symlinkFile, { force: true });
    }
}
