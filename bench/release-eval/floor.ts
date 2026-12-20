/**
 * All-condition physical floor measurements for the v0.3 cache pipeline.
 *
 * For one ecosystem/platform condition it prepares the same warmed cache as
 * the release evaluation and then measures four lower bounds on one VM:
 *
 *  - localArchive: run the exact save archive pipeline (adaptive sample,
 *    walk/encode, framing/compression) into a discard sink with no upload.
 *  - uploadOnly: reserve + upload a fixed prebuilt archive through the fast
 *    v2 block uploader + finalize, with no archive production.
 *  - downloadOnly: v2 lookup + open the signed URL (parallel ranges where the
 *    real restore uses them) + drain the response bytes, with no decompression
 *    or extraction.
 *  - localExtract: read the fixed prebuilt archive from local disk through the
 *    exact restore decompression/framing/TarExtractor pipeline into an empty
 *    cache path, with no network.
 *
 * Each round uses fresh keys and deletes them after the download measurement.
 * Results are written to <run-root>/floor-results/result.json for the workflow
 * artifact; host/expected metadata comes from eval.sh warm.
 */
import { spawnSync } from "node:child_process";
import {
    closeSync,
    existsSync,
    mkdirSync,
    openSync,
    readFileSync,
    readSync,
    rmSync,
    statSync,
    writeFileSync,
    writeSync
} from "node:fs";
import * as path from "node:path";

import { CompressionMethod } from "../../src/constants";
import { streamArchive } from "../../src/cache/save";
import { createCacheEntryV2, finalizeCacheEntryV2, v2Client } from "../../src/cache/v2";
import { AzureBlockSink, openDownload } from "../../src/cache/http";
import { downloadConcurrency, isAzureBlobUrl, openRanges } from "../../src/cache/ranges";
import { detectCompressionMethod } from "../../src/cache/version";
import {
    createDecompressor,
    detectArchiveFormat,
    waitForDrain
} from "../../src/archive/compression";
import {
    isFramedArchiveMagic,
    isOwnArchiveMagic,
    SINGLE_STREAM_MARKER
} from "../../src/archive/framed";
import { feedFramedStream } from "../../src/archive/framedRestore";
import { TarExtractor } from "../../src/archive/reader";
import { allowedRootsForPatterns, workspacePath } from "../../src/archive/paths";
import { noatimeRootsFromEnv } from "../../src/cache/restore";

const root = path.resolve(import.meta.dir, "../..");
const evalSh = path.join(root, "bench", "release-eval", "eval.sh");
const removeTs = path.join(root, "bench", "release-eval", "remove.ts");
const workspace = process.env.GITHUB_WORKSPACE || root;
const work = process.env.RUNNER_TEMP || process.env.TMPDIR || "/tmp";
const runRoot = process.env.EVAL_RUN_DIR ? path.resolve(process.env.EVAL_RUN_DIR) : work;
const cachePath = path.join(runRoot, "cache");
// eval.sh keeps results under RUN_ROOT/results (default: the runner temp dir).
const resultsDir = path.join(runRoot, "results");
const floorDir = path.join(runRoot, "floor-results");
const floorTmp = path.join(runRoot, "floor-tmp");

const ecosystem = process.env.ECOSYSTEM!;
const platform = process.env.PLATFORM!;
const evalId = process.env.EVAL_ID || `${ecosystem}-${platform}`;
const runId = process.env.GITHUB_RUN_ID || "local";
const runAttempt = process.env.GITHUB_RUN_ATTEMPT || "1";
// Keep the diag- prefix so the existing cleanup job also removes leftovers.
const keyPrefix = `diag-${runId}-${runAttempt}-${evalId}`;
const rounds = Math.max(1, Math.min(3, Number(process.env.FLOOR_ROUNDS || process.env.DIAG_ROUNDS || "2")));
const bunBin = Bun.which("bun") || "bun";

for (const dir of [floorDir, floorTmp, resultsDir]) {
    mkdirSync(dir, { recursive: true });
}

// Match what src/cli-save.ts sets for a real save so streamArchive can spawn
// fragment workers and use the same archive framing decisions.
process.env["FAST_CACHE_FRAGMENT_SCRIPT"] = path.join(root, "src", "cli-save.ts");
process.env["FAST_CACHE_FRAGMENT_READY"] = "1";

function bashPath(): string {
    if (process.platform !== "win32") return "bash";
    const candidates = [
        process.env.EVAL_BASH,
        path.join(process.env.ProgramFiles || "C:\\Program Files", "Git", "bin", "bash.exe"),
        path.join(process.env.ProgramFiles || "C:\\Program Files", "Git", "usr", "bin", "bash.exe"),
        "bash"
    ].filter(Boolean) as string[];
    for (const candidate of candidates) {
        if (candidate === "bash" || existsSync(candidate)) return candidate;
    }
    return "bash";
}
const bash = bashPath();

function runHelper(args: string[]): void {
    const result = spawnSync(bash, [evalSh, ...args], {
        cwd: root,
        env: { ...process.env, ECOSYSTEM: ecosystem, PLATFORM: platform },
        stdio: "inherit"
    });
    if (result.error) throw result.error;
    if (result.status !== 0) {
        throw new Error(`eval.sh ${args.join(" ")} failed with status ${result.status}`);
    }
}

function roundMs(value: number): number {
    return Math.round(value);
}

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function cacheApiBase(): string {
    return `${process.env.GITHUB_API_URL || "https://api.github.com"}/repos/${process.env.GITHUB_REPOSITORY}`;
}

function cacheApiHeaders(): Record<string, string> {
    const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
    return {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "fast-cache-action-floor-eval"
    };
}

async function listCaches(query: string): Promise<any[]> {
    if (!process.env.GITHUB_REPOSITORY) return [];
    const response = await fetch(`${cacheApiBase()}/actions/caches?per_page=100&${query}`, {
        headers: cacheApiHeaders()
    });
    if (!response.ok) {
        throw new Error(`cache list HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`);
    }
    const body = (await response.json()) as { actions_caches?: any[] };
    return body.actions_caches || [];
}

async function findCacheByKey(key: string): Promise<any | undefined> {
    const items = await listCaches(`key=${encodeURIComponent(key)}`);
    return items.find((item: any) => item.key === key);
}

async function waitForCacheVisible(key: string, timeoutMs = 60000): Promise<any> {
    const deadline = performance.now() + timeoutMs;
    while (performance.now() < deadline) {
        const found = await findCacheByKey(key);
        if (found) {
            await sleep(1000);
            return found;
        }
        await sleep(500);
    }
    throw new Error(`cache entry did not become visible: ${key}`);
}

async function deleteCacheById(id: number): Promise<void> {
    if (!process.env.GITHUB_REPOSITORY) return;
    const response = await fetch(`${cacheApiBase()}/actions/caches/${id}`, {
        method: "DELETE",
        headers: cacheApiHeaders()
    });
    if (!response.ok && response.status !== 404) {
        throw new Error(`cache delete HTTP ${response.status} for id ${id}`);
    }
}

async function deleteCacheByKey(key: string): Promise<void> {
    const found = await findCacheByKey(key);
    if (found?.id) await deleteCacheById(found.id);
}

async function cleanupPrefix(): Promise<void> {
    if (!process.env.GITHUB_REPOSITORY) return;
    const seen = new Set<number>();
    for (let page = 1; page <= 10; page++) {
        const response = await fetch(`${cacheApiBase()}/actions/caches?per_page=100&page=${page}`, {
            headers: cacheApiHeaders()
        });
        if (!response.ok) break;
        const body = (await response.json()) as { actions_caches?: any[] };
        const items = body.actions_caches || [];
        for (const item of items) {
            if (typeof item.key === "string" && item.key.startsWith(keyPrefix + "-") && !seen.has(item.id)) {
                seen.add(item.id);
                await deleteCacheById(item.id).catch(() => undefined);
            }
        }
        if (items.length < 100) break;
    }
}

class DiscardSink {
    bytes = 0;
    async write(chunk: Uint8Array): Promise<void> {
        this.bytes += chunk.byteLength;
    }
    async finish(): Promise<{ size: number }> {
        return { size: this.bytes };
    }
}

class FileSink {
    bytes = 0;
    constructor(private readonly fd: number) {}
    async write(chunk: Uint8Array): Promise<void> {
        let offset = 0;
        while (offset < chunk.byteLength) {
            const written = writeSync(this.fd, chunk, offset, chunk.byteLength - offset);
            if (written <= 0) throw new Error("short write while creating floor archive");
            offset += written;
        }
        this.bytes += chunk.byteLength;
    }
    async finish(): Promise<{ size: number }> {
        return { size: this.bytes };
    }
}

async function measureArchiveOnly(roots: string[], workspaceDir: string, method: CompressionMethod): Promise<any> {
    const sink = new DiscardSink();
    let tarStats: any = null;
    const started = performance.now();
    const result = await streamArchive(roots, workspaceDir, method, sink, stats => {
        tarStats = stats;
    });
    const ms = roundMs(performance.now() - started);
    return { ms, bytes: result.size, tarStats };
}

async function produceArchiveFile(
    archivePath: string,
    roots: string[],
    workspaceDir: string,
    method: CompressionMethod
): Promise<any> {
    rmSync(archivePath, { force: true });
    const fd = openSync(archivePath, "w");
    const sink = new FileSink(fd);
    let tarStats: any = null;
    const started = performance.now();
    try {
        const result = await streamArchive(roots, workspaceDir, method, sink, stats => {
            tarStats = stats;
        });
        const ms = roundMs(performance.now() - started);
        const size = statSync(archivePath).size;
        if (result.size !== size) {
            throw new Error(`archive file size mismatch: sink=${result.size}, file=${size}`);
        }
        return { ms, bytes: size, tarStats };
    } finally {
        closeSync(fd);
    }
}

async function measureUpload(
    key: string,
    archivePath: string,
    archiveBytes: number,
    method: CompressionMethod
): Promise<any> {
    const reserveStart = performance.now();
    const reservation = await createCacheEntryV2(key, [cachePath], method, false);
    const reserveMs = roundMs(performance.now() - reserveStart);
    const blockSize = 4 * 1024 * 1024;
    const concurrency = 8;
    const sink = new AzureBlockSink(reservation.uploadUrl, {
        blockSize,
        concurrency,
        startedAt: performance.now()
    });
    const uploadStart = performance.now();
    const fd = openSync(archivePath, "r");
    try {
        let position = 0;
        for (;;) {
            const buffer = Buffer.allocUnsafe(blockSize);
            const count = readSync(fd, buffer, 0, blockSize, position);
            if (count <= 0) break;
            position += count;
            await sink.write(count === blockSize ? buffer : buffer.subarray(0, count), { owned: true });
        }
        const finished = await sink.finish();
        if (finished.size !== archiveBytes) {
            throw new Error(`uploaded size mismatch: sink=${finished.size}, archive=${archiveBytes}`);
        }
    } finally {
        closeSync(fd);
    }
    const uploadMs = roundMs(performance.now() - uploadStart);
    const finalizeStart = performance.now();
    const cacheId = await finalizeCacheEntryV2(key, reservation.version, archiveBytes);
    const finalizeMs = roundMs(performance.now() - finalizeStart);
    const totalMs = roundMs(performance.now() - reserveStart);
    const internal = sink as any;
    return {
        key,
        reserveMs,
        uploadMs,
        finalizeMs,
        totalMs,
        archiveBytes,
        cacheId,
        requests: (internal.ids?.length ?? 0) + 1,
        uploadRequestMs: internal.uploadRequestMs ?? null
    };
}

async function measureDownload(
    key: string,
    method: CompressionMethod
): Promise<any> {
    const totalStart = performance.now();
    const lookupStart = performance.now();
    const entry = await v2Client.getCacheEntry(key, [], [cachePath], method, false);
    const lookupMs = roundMs(performance.now() - lookupStart);
    if (!entry) {
        throw new Error(`download-only lookup missed key ${key}`);
    }
    const connectStart = performance.now();
    const idleTimeoutMs = parseInt(process.env.FAST_CACHE_SOCKET_TIMEOUT_MS ?? "30000", 10);
    const concurrency = downloadConcurrency();
    const parallel = concurrency > 1 && isAzureBlobUrl(entry.archiveLocation);
    const stream = parallel
        ? await openRanges(entry.archiveLocation, { concurrency, idleTimeoutMs })
        : await openDownload(entry.archiveLocation, { idleTimeoutMs });
    const connectMs = roundMs(performance.now() - connectStart);
    const downloadStart = performance.now();
    let bytes = stream.first.byteLength;
    for await (const chunk of stream.rest) {
        bytes += chunk.byteLength;
    }
    const downloadMs = roundMs(performance.now() - downloadStart);
    if (stream.contentLength !== undefined && bytes !== stream.contentLength) {
        throw new Error(
            `download-only size mismatch: expected ${stream.contentLength}, got ${bytes}`
        );
    }
    const totalMs = roundMs(performance.now() - totalStart);
    return {
        key,
        lookupMs,
        connectMs,
        downloadMs,
        totalMs,
        bytes,
        contentLength: stream.contentLength ?? null,
        parallel,
        concurrency: stream.concurrency ?? concurrency
    };
}

function readFully(fd: number, buffer: Buffer, length: number, position: number): void {
    let done = 0;
    while (done < length) {
        const count = readSync(fd, buffer, done, length - done, position + done);
        if (count <= 0) throw new Error(`unexpected EOF reading floor archive at ${position + done}`);
        done += count;
    }
}

async function feedCompressedLocal(
    first: Uint8Array,
    rest: AsyncIterable<Uint8Array>,
    extractor: TarExtractor
): Promise<void> {
    const format = detectArchiveFormat(first);
    const decompressor = createDecompressor(format);
    if (!decompressor) {
        if (first.byteLength > 0) await extractor.write(first);
        for await (const chunk of rest) await extractor.write(chunk);
        return;
    }
    const consumer = (async () => {
        for await (const chunk of decompressor) {
            await extractor.write(chunk as Uint8Array);
        }
    })();
    consumer.catch(error => decompressor.destroy(error as Error));
    try {
        if (first.byteLength > 0) {
            if (!decompressor.write(first)) await waitForDrain(decompressor);
        }
        for await (const chunk of rest) {
            if (!decompressor.write(chunk)) await waitForDrain(decompressor);
        }
        decompressor.end();
        await consumer;
    } catch (error) {
        decompressor.destroy(error as Error);
        await consumer.catch(() => undefined);
        throw error;
    }
}

function clearCachePath(): void {
    const result = spawnSync(bunBin, [removeTs, cachePath], {
        cwd: root,
        env: process.env,
        stdio: "inherit"
    });
    if (result.error || result.status !== 0) {
        rmSync(cachePath, { recursive: true, force: true, maxRetries: 3 });
    }
}

async function measureLocalExtract(archivePath: string, expectedBytes: number): Promise<any> {
    clearCachePath();
    const size = statSync(archivePath).size;
    const started = performance.now();
    const fd = openSync(archivePath, "r");
    let closed = false;
    const close = (): void => {
        if (closed) return;
        closed = true;
        try {
            closeSync(fd);
        } catch {
            // already closed
        }
    };
    const prefixSize = Math.min(64 * 1024, size);
    const prefix = Buffer.allocUnsafe(prefixSize);
    readFully(fd, prefix, prefixSize, 0);
    let position = prefixSize;
    const rest: AsyncIterable<Uint8Array> = {
        [Symbol.asyncIterator]() {
            return (async function* () {
                try {
                    while (position < size) {
                        const length = Math.min(1024 * 1024, size - position);
                        const buffer = Buffer.allocUnsafe(length);
                        readFully(fd, buffer, length, position);
                        position += length;
                        yield buffer;
                    }
                } finally {
                    close();
                }
            })();
        }
    };

    try {
        const framed = isFramedArchiveMagic(prefix);
        const own = isOwnArchiveMagic(prefix);
        let first: Uint8Array = prefix;
        if (own && !framed) {
            const markerLength = SINGLE_STREAM_MARKER.byteLength;
            if (first.byteLength < markerLength) {
                throw new Error("single-stream archive is shorter than its skippable marker");
            }
            first = first.subarray(markerLength);
        }
        if (first.byteLength < 4 && size < 4) {
            throw new Error("floor archive is too short to detect its format");
        }
        const workspaceDir = workspacePath();
        const allowedRoots = allowedRootsForPatterns([cachePath], workspaceDir);
        const noatimeRoots = noatimeRootsFromEnv([cachePath], workspaceDir);
        const extractor = new TarExtractor({
            destination: workspaceDir,
            allowedRoots,
            noatimeRoots,
            concurrency: parseInt(process.env["FAST_CACHE_EXTRACT_CONCURRENCY"] ?? "64", 10),
            maxBufferedBytes: parseInt(
                process.env["FAST_CACHE_MAX_BUFFERED_BYTES"] ?? String(128 * 1024 * 1024),
                10
            ),
            onWarning: message => console.error(`floor extract warning: ${message}`)
        });
        if (own && process.env["FAST_CACHE_FAST_TAR"] !== "0") {
            extractor.setFastTar(true);
        }
        extractor.setArchiveBytes(expectedBytes);
        if (framed) {
            await feedFramedStream(first, rest, extractor);
        } else {
            await feedCompressedLocal(first, rest, extractor);
        }
        const stats = await extractor.finish();
        const ms = roundMs(performance.now() - started);
        return {
            ms,
            archiveBytes: size,
            format: detectArchiveFormat(first),
            framed,
            fastTar: own && process.env["FAST_CACHE_FAST_TAR"] !== "0",
            entries: stats.entries,
            files: stats.files,
            directories: stats.directories,
            symlinks: stats.symlinks,
            hardlinks: stats.hardlinks,
            inlineNativeFiles: stats.inlineNativeFiles,
            noatimeRoots: stats.noatimeRoots
        };
    } finally {
        close();
    }
}

function readJson(file: string): any {
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
}

let failure: string | undefined;
let payload: any;
let archivePath: string | null = null;
try {
    console.log(`floor evaluation ${ecosystem}/${platform} rounds=${rounds} prefix=${keyPrefix}`);
    runHelper(["warm"]);
    if (!existsSync(cachePath)) {
        throw new Error(`warm did not create cache path: ${cachePath}`);
    }
    const method = detectCompressionMethod();
    const roots = [cachePath];
    const workspaceDir = workspacePath();

    const localArchive: any[] = [];
    for (let round = 1; round <= rounds; round++) {
        const measured = await measureArchiveOnly(roots, workspaceDir, method);
        localArchive.push({ round, ...measured });
        console.log(`floor localArchive r${round}: ${measured.ms}ms, ${measured.bytes} bytes`);
    }

    archivePath = path.join(
        floorTmp,
        method === CompressionMethod.Gzip ? "floor-cache.tar.gz" : "floor-cache.tar.zst"
    );
    const archiveSetup = await produceArchiveFile(archivePath, roots, workspaceDir, method);
    const archiveBytes = archiveSetup.bytes;
    console.log(`floor archive file prepared: ${archiveBytes} bytes in ${archiveSetup.ms}ms`);

    const uploadOnly: any[] = [];
    const downloadOnly: any[] = [];
    for (let round = 1; round <= rounds; round++) {
        const key = `${keyPrefix}-r${round}`;
        const upload = await measureUpload(key, archivePath, archiveBytes, method);
        const visible = await waitForCacheVisible(key);
        upload.round = round;
        upload.cacheSizeBytes = visible.size_in_bytes ?? null;
        uploadOnly.push(upload);
        console.log(
            `floor uploadOnly r${round}: total=${upload.totalMs}ms (reserve=${upload.reserveMs}, upload=${upload.uploadMs}, finalize=${upload.finalizeMs})`
        );
        const download = await measureDownload(key, method);
        downloadOnly.push({ round, ...download });
        console.log(
            `floor downloadOnly r${round}: total=${download.totalMs}ms (lookup=${download.lookupMs}, connect=${download.connectMs}, download=${download.downloadMs}, ${download.bytes} bytes)`
        );
        await deleteCacheByKey(key);
    }

    const localExtract: any[] = [];
    for (let round = 1; round <= rounds; round++) {
        const measured = await measureLocalExtract(archivePath, archiveBytes);
        localExtract.push({ round, ...measured });
        console.log(
            `floor localExtract r${round}: ${measured.ms}ms (${measured.files} files, ${measured.hardlinks} hardlinks)`
        );
        runHelper(["stats-check", `floor-extract-r${round}`]);
    }

    payload = {
        method: method === CompressionMethod.Gzip ? "gzip" : "zstd-without-long",
        archivePath: path.basename(archivePath),
        archiveBytes,
        archiveSetupMs: archiveSetup.ms,
        archiveTarStats: archiveSetup.tarStats,
        localArchive,
        uploadOnly,
        downloadOnly,
        localExtract
    };
} catch (error) {
    failure = String((error as Error)?.stack || error);
    console.error(failure);
    process.exitCode = 1;
} finally {
    try {
        await cleanupPrefix();
    } catch (error) {
        console.error(`floor cleanup failed: ${error}`);
    }
    try {
        if (archivePath) rmSync(archivePath, { force: true });
        clearCachePath();
    } catch (error) {
        console.error(`floor local cleanup failed: ${error}`);
    }
    const host = readJson(path.join(resultsDir, "host.json"));
    const expected = readJson(path.join(resultsDir, "expected.json"));
    const out = {
        schema: 1,
        suite: "floor",
        ecosystem,
        platform,
        evalId,
        runId,
        runAttempt,
        rounds,
        host,
        expected,
        failure: failure || null,
        finishedAt: new Date().toISOString(),
        ...(payload || {})
    };
    writeFileSync(path.join(floorDir, "result.json"), JSON.stringify(out, null, 2) + "\n");
    console.log(`wrote ${path.join(floorDir, "result.json")}`);
}
