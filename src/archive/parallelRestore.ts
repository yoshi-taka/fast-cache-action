import { spawn } from "node:child_process";
import { createReadStream, readFileSync, writeFileSync } from "node:fs";
import { link, mkdir, rm, unlink } from "node:fs/promises";
import { cpus } from "node:os";
import * as path from "node:path";

import { ArchiveError } from "../errors";
import { TarExtractor } from "./reader";

interface ShardProcess {
    child: ReturnType<typeof spawn>;
    sidecar: string;
    exited: Promise<number>;
    stderr: Buffer[];
}

function resolveCommand(): string[] {
    const script = process.env["FAST_CACHE_FRAGMENT_SCRIPT"] || "";
    return script ? [script, "--extract-shard"] : ["--extract-shard"];
}

/**
 * Extract a decompressed tar file in N processes. Entries are sharded by the
 * first two path components; hardlinks whose target landed in another shard
 * are reported by the child and resolved by the parent afterwards.
 */
export async function extractTarShards(
    tarPath: string,
    destination: string,
    allowedRoots: string[],
    workerCount = Math.min(4, Math.max(1, cpus().length - 1))
): Promise<{ workers: number }> {
    const count = Math.max(1, workerCount);
    if (count === 1) {
        const { extractShard } = await import("./shardExtract");
        await extractShard(0, 1, tarPath, destination, allowedRoots, `${tarPath}.links-0`);
        await resolveSidecars([`${tarPath}.links-0`]);
        return { workers: 1 };
    }

    const symlinkFile = `${tarPath}.symlinks`;
    try {
        const scanner = new TarExtractor({ destination, scanOnly: true });
        for await (const chunk of createReadStream(tarPath, { highWaterMark: 1024 * 1024 })) {
            await scanner.write(chunk);
        }
        await scanner.finish();
        if (scanner.symlinkNames.length > 0) {
            writeFileSync(symlinkFile, `${scanner.symlinkNames.join("\0")}\0`);
        }
    } catch {
        // The extraction pass will report the real error.
    }

    const prefix = resolveCommand();
    const processes: ShardProcess[] = [];
    for (let index = 0; index < count; index++) {
        const sidecar = `${tarPath}.links-${index}`;
        const child = spawn(
            process.execPath,
            [
                ...prefix,
                String(index),
                String(count),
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
                    `Shard extraction failed (${code}): ${Buffer.concat(item.stderr).toString("utf8").slice(-2000)}`
                );
            }
        }
        await resolveSidecars(processes.map(item => item.sidecar));
        return { workers: count };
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
                    // the target may not exist yet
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
        throw new ArchiveError(`Unresolved cross-shard hardlinks: ${pending.length}`);
    }
}
