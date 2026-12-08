/**
 * Parallel restore for self-indexed archives.
 *
 * Each tar fragment is compressed independently, so a child process can
 * decompress and extract its own frame without a temporary tar or a full
 * archive scan. The parent only applies root metadata and cross-fragment
 * hardlinks after every child has finished.
 */
import { createReadStream } from "node:fs";
import { spawn } from "node:child_process";
import { chmod, link, lstat, mkdir, rm, unlink, utimes, writeFile } from "node:fs/promises";
import { mkdtemp } from "node:fs/promises";
import * as path from "node:path";
import { cpus, tmpdir } from "node:os";

import * as core from "../runtime/core";
import * as metrics from "../metrics";
import { createDecompressor, waitForDrain } from "./compression";
import { TarExtractor, isUnderRoot, normalizeAllowedRoot } from "./reader";
import type { FrameIndex } from "./framed";
import { INDEX_FOOTER_MAGIC, INDEX_FOOTER_SIZE } from "./framed";
import type { TarEntry } from "./tar";

class ByteReader {
    private buffer = Buffer.alloc(0);
    private readonly iterator: AsyncIterator<Uint8Array>;

    constructor(first: Uint8Array, rest: AsyncIterable<Uint8Array>) {
        this.iterator = (async function* () {
            if (first.byteLength > 0) {
                yield first;
            }
            yield* rest;
        })()[Symbol.asyncIterator]();
    }

    async read(length: number): Promise<Buffer> {
        while (this.buffer.byteLength < length) {
            const next = await this.iterator.next();
            if (next.done) {
                throw new Error(`Framed archive ended ${length - this.buffer.byteLength} bytes early`);
            }
            this.buffer = Buffer.concat([this.buffer, Buffer.from(next.value)]);
        }
        const result = this.buffer.subarray(0, length);
        this.buffer = this.buffer.subarray(length);
        return result;
    }

    /** Yield exactly `length` bytes without buffering the whole frame. */
    async *take(length: number): AsyncGenerator<Uint8Array> {
        let remaining = length;
        while (remaining > 0) {
            if (this.buffer.byteLength === 0) {
                const next = await this.iterator.next();
                if (next.done) {
                    throw new Error(`Framed archive ended ${remaining} bytes early`);
                }
                this.buffer = Buffer.from(next.value);
            }
            const take = Math.min(remaining, this.buffer.byteLength);
            yield this.buffer.subarray(0, take);
            this.buffer = this.buffer.subarray(take);
            remaining -= take;
        }
    }

    /** Consume the rest of the source so an HTTP body or file stream closes. */
    async drain(): Promise<void> {
        this.buffer = Buffer.alloc(0);
        while (!(await this.iterator.next()).done) {
            // Discard trailing bytes.
        }
    }
}

async function* singleChunk(data: Uint8Array): AsyncGenerator<Uint8Array> {
    yield data;
}

async function readSkippable(reader: ByteReader): Promise<{ t?: string; n?: number; [key: string]: unknown }> {
    const head = await reader.read(8);
    const magic = head.readUInt32LE(0);
    if (magic < 0x184d2a50 || magic > 0x184d2a5f) {
        throw new Error(`Expected a skippable frame, got magic 0x${magic.toString(16)}`);
    }
    const size = head.readUInt32LE(4);
    if (size > 16 * 1024 * 1024) {
        throw new Error(`Framed archive metadata is too large: ${size} bytes`);
    }
    const payload = await reader.read(size);
    let jsonEnd = payload.byteLength;
    if (jsonEnd >= INDEX_FOOTER_SIZE) {
        const footerStart = jsonEnd - INDEX_FOOTER_SIZE;
        if (
            payload
                .subarray(footerStart, footerStart + INDEX_FOOTER_MAGIC.byteLength)
                .equals(INDEX_FOOTER_MAGIC)
        ) {
            jsonEnd = footerStart;
        }
    }
    return JSON.parse(payload.toString("utf8", 0, jsonEnd)) as { t?: string; n?: number };
}

async function decompressFrames(
    source: AsyncIterable<Uint8Array>,
    extractor: TarExtractor
): Promise<void> {
    const decompressor = createDecompressor("zstd");
    if (!decompressor) {
        throw new Error("Frame is not zstd compressed");
    }
    const consumer = (async () => {
        for await (const chunk of decompressor) {
            metrics.addBytes("decompressed", chunk.byteLength);
            await extractor.write(chunk as Uint8Array);
        }
    })();
    consumer.catch(error => decompressor.destroy(error as Error));
    try {
        for await (const chunk of source) {
            if (!decompressor.write(chunk)) {
                await waitForDrain(decompressor);
            }
        }
        decompressor.end();
        await consumer;
    } catch (error) {
        decompressor.destroy(error as Error);
        await consumer.catch(() => undefined);
        throw error;
    }
}

/**
 * Stream a framed archive through one decompressor per frame. Node's zstd
 * decoder stops after the first frame, so feeding the whole concatenated
 * stream would silently lose later fragments.
 */
export async function feedFramedStream(
    first: Uint8Array,
    rest: AsyncIterable<Uint8Array>,
    extractor: TarExtractor
): Promise<void> {
    const reader = new ByteReader(first, rest);
    while (true) {
        const header = await readSkippable(reader);
        if (header.t === "f") {
            if (typeof header.n !== "number" || header.n < 0) {
                throw new Error("Framed archive has an invalid frame length");
            }
            await decompressFrames(reader.take(header.n), extractor);
            continue;
        }
        if (header.t === "FCA") {
            continue;
        }
        // The trailing index frame ends the stream.
        await reader.drain();
        return;
    }
}

/** Sequential fallback for a buffered archive whose frame index is known. */
export async function feedFramedBuffer(
    archive: Uint8Array,
    index: FrameIndex,
    extractor: TarExtractor
): Promise<void> {
    for (const frame of index.frames) {
        await decompressFrames(
            singleChunk(archive.subarray(frame.offset, frame.offset + frame.length)),
            extractor
        );
    }
}

export async function extractFrame(
    file: string,
    destination: string,
    allowedRoots: string[]
): Promise<void> {
    const extractor = new TarExtractor({
        destination,
        allowedRoots,
        concurrency: parseInt(process.env["FAST_CACHE_EXTRACT_CONCURRENCY"] ?? "32", 10),
        maxBufferedBytes: parseInt(
            process.env["FAST_CACHE_MAX_BUFFERED_BYTES"] ?? String(128 * 1024 * 1024),
            10
        ),
        onWarning: message => core.debug(message)
    });
    await decompressFrames(createReadStream(file), extractor);
    await extractor.finish();
}

function resolveInside(workspace: string, name: string, allowedRoots: string[]): string {
    const target = path.isAbsolute(name)
        ? path.normalize(name)
        : path.resolve(workspace, name);
    if (!allowedRoots.some(root => isUnderRoot(target, root))) {
        throw new Error(`Frame metadata escapes allowed roots: ${name}`);
    }
    return target;
}

async function applyDirectories(
    workspace: string,
    dirs: Array<{ name: string; mode: number; mtime: number }>,
    allowedRoots: string[]
): Promise<void> {
    const umask = process.umask();
    for (const dir of [...dirs].sort((a, b) => b.name.length - a.name.length)) {
        const target = resolveInside(workspace, dir.name, allowedRoots);
        await mkdir(target, { recursive: true });
        await chmod(target, (dir.mode || 0o755) & ~umask);
        const date = new Date(dir.mtime * 1000);
        await utimes(target, date, date);
    }
}

async function applyRoot(workspace: string, root: FrameIndex["root"], allowedRoots: string[]): Promise<void> {
    const target = resolveInside(workspace, root.name, allowedRoots);
    await mkdir(target, { recursive: true });
    const umask = process.umask();
    await chmod(target, (root.mode || 0o755) & ~umask);
    const date = new Date(root.mtime * 1000);
    await utimes(target, date, date);
}

async function applyHardlinks(
    workspace: string,
    hardlinks: TarEntry[],
    allowedRoots: string[]
): Promise<void> {
    for (const entry of hardlinks) {
        const target = resolveInside(workspace, entry.name, allowedRoots);
        const linkTarget = resolveInside(workspace, entry.linkname, allowedRoots);
        await mkdir(path.dirname(target), { recursive: true });
        try {
            const existing = await lstat(target);
            if (existing.isDirectory() && !existing.isSymbolicLink()) {
                throw new Error(`Cannot replace directory with hardlink: ${entry.name}`);
            }
            await unlink(target);
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
                throw error;
            }
        }
        await link(linkTarget, target);
    }
}

function childPrefix(): string[] {
    const script = process.env["FAST_CACHE_FRAGMENT_SCRIPT"] || "";
    return script ? [script, "--extract-frame"] : ["--extract-frame"];
}

/**
 * Extract every fragment frame in its own child process. Returns undefined on
 * any failure so the caller can fall back to sequential streaming extraction.
 */
export async function tryExtractFramed(
    archive: Uint8Array,
    index: FrameIndex,
    workspace: string,
    allowedRoots: string[]
): Promise<{ workers: number } | undefined> {
    const fragments = index.frames.filter(frame => frame.kind === "fragment");
    if (fragments.length < 2) {
        return undefined;
    }
    const requested = parseInt(process.env["FAST_CACHE_PARALLEL_RESTORE_WORKERS"] ?? "0", 10);
    const workers = Math.min(
        requested > 0 ? requested : 4,
        Math.max(1, cpus().length - 1),
        fragments.length
    );
    if (workers < 2) {
        return undefined;
    }

    const roots = allowedRoots.map(normalizeAllowedRoot);
    const temp = await mkdtemp(path.join(tmpdir(), "fast-cache-frames-"));
    const prefix = childPrefix();
    const children: Array<{
        child: ReturnType<typeof spawn>;
        exited: Promise<number>;
        stderr: Buffer[];
    }> = [];
    try {
        for (let i = 0; i < fragments.length; i++) {
            const frame = fragments[i];
            const file = path.join(temp, `${i}.zst`);
            await writeFile(
                file,
                archive.subarray(frame.offset, frame.offset + frame.length)
            );
            const child = spawn(process.execPath, [...prefix, file, workspace], {
                env: {
                    ...process.env,
                    FAST_CACHE_ALLOWED_ROOTS: JSON.stringify(roots),
                    FAST_CACHE_WRITE_WORKERS: "0",
                    FAST_CACHE_SYNC_EXTRACT_LIMIT: "1048576",
                    FAST_CACHE_EXTRACT_CONCURRENCY: "32"
                },
                stdio: ["ignore", "ignore", "pipe"]
            });
            const stderr: Buffer[] = [];
            child.stderr?.on("data", chunk => stderr.push(chunk));
            const exited = new Promise<number>((resolve, reject) => {
                child.on("error", reject);
                child.on("exit", code => resolve(code ?? 1));
            });
            children.push({ child, exited, stderr });
        }

        for (const item of children) {
            const code = await item.exited;
            if (code !== 0) {
                core.debug(
                    `Frame extraction failed (${code}): ${Buffer.concat(item.stderr)
                        .toString("utf8")
                        .slice(-2000)}`
                );
                return undefined;
            }
        }

        await applyHardlinks(workspace, index.hardlinks, roots);
        await applyDirectories(workspace, index.dirs ?? [], roots);
        await applyRoot(workspace, index.root, roots);
        return { workers };
    } catch (error) {
        core.debug(`Framed restore failed: ${(error as Error).message ?? String(error)}`);
        return undefined;
    } finally {
        for (const item of children) {
            if (item.child.exitCode === null) {
                item.child.kill("SIGKILL");
            }
        }
        await rm(temp, { recursive: true, force: true });
    }
}
