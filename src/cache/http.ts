/**
 * HTTP primitives for the cache service and Azure Blob Storage.
 *
 * fetch() is used everywhere. Large bodies are streamed; no archive is ever
 * buffered in full. The only retry loop here is idempotent metadata/block
 * requests; a body stream that dies mid-flight is reported to the caller.
 */
import { spawn } from "node:child_process";
import * as http from "node:http";
import * as https from "node:https";

import * as core from "./../runtime/core";
import {
    DefaultRetryAttempts,
    DefaultRetryDelayMs,
    USER_AGENT
} from "../constants";
import { HttpError } from "../errors";
import { addBytes, setMeta } from "../metrics";
import {
    claimUploadPreconnect,
    putWithPreconnectedSocket,
    type UploadPreconnectHandle
} from "./uploadPreconnect";

export interface JsonResponse<T> {
    status: number;
    headers: Headers;
    body: T;
    text: string;
}

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/** Start DNS/TCP/TLS for an upload URL while the producer fills a block. */
function preconnectUpload(url: string): void {
    if (process.platform === "win32" || process.env["FAST_CACHE_PRECONNECT"] === "0") return;
    const fetchImpl = (globalThis as {
        fetch?: typeof fetch & { preconnect?: (value: string | URL) => unknown };
    }).fetch;
    if (!fetchImpl || typeof fetchImpl.preconnect !== "function") return;
    try {
        const result: unknown = fetchImpl.preconnect(url);
        if (result && typeof (result as Promise<unknown>).catch === "function") {
            (result as Promise<unknown>).catch(() => undefined);
        }
    } catch {
        // Preconnect is optional; a failed warm-up must not fail the upload.
    }
}

function retryable(status: number): boolean {
    return status === 429 || status === 502 || status === 503 || status === 504 || status >= 500;
}

/** HTTP behaviour of the cache service for the benchmark report. */
export const httpCounters = { requests: 0, retries: 0, status429: 0, status503: 0 };

function noteResponse(status: number, retried: boolean): void {
    httpCounters.requests++;
    if (status === 429) httpCounters.status429++;
    if (status === 503) httpCounters.status503++;
    if (retried) httpCounters.retries++;
}

export function joinBase(base: string, suffix: string): string {
    const normalized = base.endsWith("/") ? base : `${base}/`;
    return `${normalized}${suffix}`;
}

export interface RequestOptions {
    token?: string;
    headers?: Record<string, string>;
    signal?: AbortSignal;
    attempts?: number;
    delayMs?: number;
}

export async function fetchJson<T>(
    url: string,
    init: RequestInit,
    options: RequestOptions = {}
): Promise<JsonResponse<T>> {
    const attempts = options.attempts ?? DefaultRetryAttempts;
    const delay = options.delayMs ?? DefaultRetryDelayMs;
    let lastError: unknown;
    for (let attempt = 1; attempt <= attempts; attempt++) {
        const headers = new Headers(init.headers);
        headers.set("User-Agent", USER_AGENT);
        if (options.token) {
            headers.set("Authorization", `Bearer ${options.token}`);
        }
        for (const [key, value] of Object.entries(options.headers ?? {})) {
            headers.set(key, value);
        }
        try {
            const response = await fetch(url, {
                ...init,
                headers,
                signal: options.signal
            });
            noteResponse(response.status, !response.ok && attempt < attempts && retryable(response.status));
            const text = await response.text();
            let body: T;
            try {
                body = text ? (JSON.parse(text) as T) : ({} as T);
            } catch {
                body = {} as T;
            }
            if (response.ok) {
                return { status: response.status, headers: response.headers, body, text };
            }
            const message =
                (body as { message?: string; msg?: string }).message ??
                (body as { msg?: string }).msg ??
                text ??
                `Cache service responded with ${response.status}`;
            if (attempt < attempts && retryable(response.status)) {
                core.debug(`HTTP ${response.status} from ${url}; retrying in ${delay} ms`);
                await sleep(delay);
                lastError = new HttpError(message, response.status);
                continue;
            }
            throw new HttpError(message, response.status);
        } catch (err) {
            if (err instanceof HttpError && !retryable(err.statusCode ?? 0)) {
                throw err;
            }
            lastError = err;
            if (attempt < attempts) {
                core.debug(`Request to ${url} failed: ${(err as Error).message}; retrying`);
                await sleep(delay);
                continue;
            }
            throw err;
        }
    }
    throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

export interface DownloadStream {
    status: number;
    contentLength?: number;
    first: Uint8Array;
    rest: AsyncIterable<Uint8Array>;
    bytesRead: () => number;
    url: string;
    /** Effective parallel range window when the download used ranged requests. */
    concurrency?: number;
}

/**
 * Wrap the remaining body so every chunk updates the shared byte counter (and
 * the download metric) exactly once, no matter who consumes it. The idle timer
 * aborts the request, and an early consumer exit closes the underlying body.
 */
function idleTimeoutIterator(
    iterator: AsyncIterator<Uint8Array>,
    idleMs: number,
    controller: AbortController,
    onChunk: (chunk: Uint8Array) => void
): AsyncIterable<Uint8Array> {
    return {
        async *[Symbol.asyncIterator]() {
            let finished = false;
            try {
                while (true) {
                    let timer: ReturnType<typeof setTimeout> | undefined;
                    const timeout = new Promise<never>((_, reject) => {
                        timer = setTimeout(() => {
                            controller.abort();
                            reject(new Error(`Download made no progress for ${idleMs} ms`));
                        }, idleMs);
                    });
                    let next: IteratorResult<Uint8Array>;
                    try {
                        next = await Promise.race([iterator.next(), timeout]);
                    } finally {
                        if (timer) {
                            clearTimeout(timer);
                        }
                    }
                    if (next.done) {
                        finished = true;
                        return;
                    }
                    const chunk =
                        next.value instanceof Uint8Array
                            ? next.value
                            : new Uint8Array(next.value as ArrayBuffer);
                    if (chunk.byteLength === 0) {
                        continue;
                    }
                    onChunk(chunk);
                    yield chunk;
                }
            } finally {
                if (!finished) {
                    controller.abort();
                    try {
                        await iterator.return?.();
                    } catch {
                        // The abort may already have torn down the body.
                    }
                }
            }
        }
    };
}

export interface StreamResponseOptions {
    idleTimeoutMs?: number;
    /** Called exactly once for every body byte, including the first chunk. */
    onChunk?: (chunk: Uint8Array) => void;
}

/**
 * Turn an already-received response into a DownloadStream.
 *
 * The first non-empty chunk is read eagerly so the caller can sniff the format
 * before choosing a decompressor. The idle timer aborts the request when the
 * body stops making progress, and an early consumer exit closes the body.
 */
export async function streamResponse(
    url: string,
    response: Response,
    controller: AbortController,
    options: StreamResponseOptions = {}
): Promise<DownloadStream> {
    const contentLengthHeader = response.headers.get("content-length");
    const contentLength = contentLengthHeader ? parseInt(contentLengthHeader, 10) : undefined;
    const body = response.body;
    if (!body) {
        throw new HttpError("Download response has no body", response.status);
    }
    const iterator = body[Symbol.asyncIterator]() as AsyncIterator<Uint8Array>;
    const idleMs = options.idleTimeoutMs ?? 30_000;
    const onChunk = options.onChunk ?? (() => undefined);
    let bytes = 0;
    let first: Uint8Array = new Uint8Array(0);
    // The archive magic can span TCP chunks. Never wait for more than
    // the four bytes required to identify zstd or a skippable frame.
    while (first.byteLength < 4) {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const timeout = new Promise<never>((_, reject) => {
            timer = setTimeout(() => {
                controller.abort();
                reject(new Error(`Download made no progress for ${idleMs} ms`));
            }, idleMs);
        });
        let next: IteratorResult<Uint8Array>;
        try {
            next = await Promise.race([iterator.next(), timeout]);
        } finally {
            if (timer) {
                clearTimeout(timer);
            }
        }
        if (next.done) {
            break;
        }
        const chunk = next.value instanceof Uint8Array ? next.value : new Uint8Array(next.value as ArrayBuffer);
        if (chunk.byteLength === 0) {
            continue;
        }
        bytes += chunk.byteLength;
        onChunk(chunk);
        first = first.byteLength ? Buffer.concat([first, chunk]) : chunk;
    }
    const rest = idleTimeoutIterator(iterator, idleMs, controller, chunk => {
        bytes += chunk.byteLength;
        onChunk(chunk);
    });
    return {
        status: response.status,
        contentLength,
        first,
        rest,
        bytesRead: () => bytes,
        url
    };
}

/**
 * Open a cache download and read the first chunk so the caller can sniff the
 * compression format before choosing a decompressor.
 */
/**
 * Turn any async chunk source into a DownloadStream: read until the archive
 * magic is complete, then hand the rest to the idle-timeout iterator.
 */
async function fromSource(
    url: string,
    status: number,
    contentLength: number | undefined,
    source: AsyncIterable<Uint8Array>,
    onChunk: (chunk: Uint8Array) => void
): Promise<DownloadStream> {
    const iterator = source[Symbol.asyncIterator]();
    let first: Uint8Array = new Uint8Array(0);
    while (first.byteLength < 4) {
        const next = await iterator.next();
        if (next.done) break;
        const chunk = next.value;
        onChunk(chunk);
        first = first.byteLength ? Buffer.concat([first, chunk]) : chunk;
    }
    const controller = new AbortController();
    const rest: AsyncIterable<Uint8Array> = {
        [Symbol.asyncIterator]() {
            return (async function* () {
                try {
                    while (true) {
                        const next = await iterator.next();
                        if (next.done) return;
                        onChunk(next.value);
                        yield next.value;
                    }
                } finally {
                    await iterator.return?.();
                }
            })();
        }
    };
    void controller;
    return { status, contentLength, first, rest, bytesRead: () => 0, url };
}

async function openNodeDownload(url: string, idleTimeoutMs: number): Promise<DownloadStream> {
    const requester = url.startsWith("https:") ? https : http;
    return new Promise((resolve, reject) => {
        const request = requester.get(url, { headers: { "User-Agent": USER_AGENT } }, response => {
            const length = response.headers["content-length"]
                ? parseInt(String(response.headers["content-length"]), 10)
                : undefined;
            fromSource(url, response.statusCode ?? 0, length, response, chunk => addBytes("download", chunk.byteLength))
                .then(resolve, reject);
        });
        request.on("error", reject);
        request.setTimeout(idleTimeoutMs, () => request.destroy(new Error("download idle timeout")));
    });
}

/**
 * Native range downloader (bench/native-http.c). The signed URL travels in
 * the child's environment, never on its command line.
 */
async function openNativeDownload(url: string, idleTimeoutMs: number): Promise<DownloadStream> {
    const binary = process.env["FAST_CACHE_NATIVE_HTTP_BIN"] ?? "";
    if (!binary) {
        throw new Error("FAST_CACHE_NATIVE_HTTP_BIN is required for the native HTTP client");
    }
    const child = spawn(
        binary,
        [
            process.env["FAST_CACHE_NATIVE_HTTP_PARALLEL"] ?? "16",
            process.env["FAST_CACHE_NATIVE_HTTP_BLOCK_MIB"] ?? "8"
        ],
        { stdio: ["ignore", "pipe", "inherit"], env: { ...process.env, FAST_CACHE_URL: url } }
    );
    let failure: Error | undefined;
    child.on("error", error => (failure = error));
    const stream = await fromSource(
        url,
        200,
        undefined,
        child.stdout as AsyncIterable<Uint8Array>,
        chunk => addBytes("download", chunk.byteLength)
    );
    void idleTimeoutMs;
    return {
        ...stream,
        rest: {
            [Symbol.asyncIterator]() {
                const inner = stream.rest[Symbol.asyncIterator]();
                return {
                    async next() {
                        const result = await inner.next();
                        if (result.done && failure) throw failure;
                        return result;
                    },
                    async return() {
                        child.kill("SIGTERM");
                        return inner.return?.() ?? { done: true, value: undefined };
                    }
                };
            }
        }
    };
}

async function openCurlDownload(url: string, idleTimeoutMs: number): Promise<DownloadStream> {
    const child = spawn("curl", ["-sSL", "--http1.1", url], { stdio: ["ignore", "pipe", "inherit"] });
    let failure: Error | undefined;
    child.on("error", error => (failure = error));
    void idleTimeoutMs;
    const stream = await fromSource(
        url,
        200,
        undefined,
        child.stdout as AsyncIterable<Uint8Array>,
        chunk => addBytes("download", chunk.byteLength)
    );
    return {
        ...stream,
        rest: {
            [Symbol.asyncIterator]() {
                const inner = stream.rest[Symbol.asyncIterator]();
                return {
                    async next() {
                        const result = await inner.next();
                        if (result.done && failure) throw failure;
                        return result;
                    },
                    async return() {
                        child.kill("SIGTERM");
                        return inner.return?.() ?? { done: true, value: undefined };
                    }
                };
            }
        }
    };
}

export async function openDownload(
    url: string,
    options: { signal?: AbortSignal; idleTimeoutMs?: number; headers?: Record<string, string> } = {}
): Promise<DownloadStream> {
    const client = (process.env["FAST_CACHE_HTTP_CLIENT"] ?? "bun").toLowerCase();
    if (client === "node") {
        return openNodeDownload(url, options.idleTimeoutMs ?? 30_000);
    }
    if (client === "curl") {
        return openCurlDownload(url, options.idleTimeoutMs ?? 30_000);
    }
    if (client === "native") {
        return openNativeDownload(url, options.idleTimeoutMs ?? 30_000);
    }
    const controller = new AbortController();
    const onAbort = () => controller.abort();
    options.signal?.addEventListener("abort", onAbort, { once: true });
    const headers = new Headers(options.headers);
    headers.set("User-Agent", USER_AGENT);
    let response: Response;
    try {
        response = await fetch(url, {
            method: "GET",
            headers,
            redirect: "follow",
            signal: controller.signal
        });
    } catch (err) {
        options.signal?.removeEventListener("abort", onAbort);
        throw err;
    }
    if (!response.ok) {
        const text = await response.text().catch(() => "");
        options.signal?.removeEventListener("abort", onAbort);
        throw new HttpError(text || `Download failed with ${response.status}`, response.status);
    }
    return streamResponse(url, response, controller, {
        idleTimeoutMs: options.idleTimeoutMs,
        onChunk: chunk => addBytes("download", chunk.byteLength)
    });
}

/** Feed all chunks of a download body into a callback. */
export async function consumeDownload(
    stream: DownloadStream,
    onChunk: (chunk: Uint8Array) => Promise<void> | void
): Promise<number> {
    let bytes = stream.first.byteLength;
    if (stream.first.byteLength > 0) {
        await onChunk(stream.first);
    }
    for await (const chunk of stream.rest) {
        // stream.rest already accounts bytes and the download metric.
        bytes += chunk.byteLength;
        await onChunk(chunk);
    }
    if (stream.contentLength !== undefined && bytes !== stream.contentLength) {
        throw new Error(
            `Incomplete download. Expected ${stream.contentLength} bytes, got ${bytes}`
        );
    }
    return bytes;
}

export interface BlobUploadOptions {
    blockSize?: number;
    concurrency?: number;
    signal?: AbortSignal;
    onUploaded?: (bytes: number) => void;
    /** Save start, so the first request can be reported relative to it. */
    startedAt?: number;
}

function uploadPartsLength(parts: Uint8Array[]): number {
    let total = 0;
    for (const part of parts) {
        total += part.byteLength;
    }
    return total;
}

/**
 * A request body made from already-owned buffers. Bun and Node both read the
 * stream lazily instead of copying the whole body up front, so the upload
 * keeps ownership of the parts until the request settles. Retries build a new
 * stream over the same unmodified parts.
 */
interface BodyStreamState {
    settled: boolean;
}

function uploadStreamBody(
    parts: Uint8Array[],
    state?: BodyStreamState
): ReadableStream<Uint8Array> {
    // Snapshot the list so a sink can drop its own reference after the request
    // settles without mutating the stream's still-pending pull closure.
    const source = parts.slice();
    let index = 0;
    return new ReadableStream<Uint8Array>({
        pull(controller) {
            while (index < source.length) {
                const part = source[index++];
                if (part.byteLength > 0) {
                    controller.enqueue(part);
                    return;
                }
            }
            if (state) {
                state.settled = true;
            }
            controller.close();
        },
        cancel() {
            if (state) {
                state.settled = true;
            }
        }
    });
}

function streamBodyInit(parts: Uint8Array[], length: number, state?: BodyStreamState): {
    body: BodyInit;
    duplex?: "half";
} {
    if (length === 0) {
        if (state) {
            state.settled = true;
        }
        return { body: new Uint8Array(0) as unknown as BodyInit };
    }
    return { body: uploadStreamBody(parts, state) as unknown as BodyInit, duplex: "half" };
}

/** Fixed-capacity pool of block buffers; buffers return only after HTTP settles. */
class UploadBufferPool {
    private readonly free: Buffer[] = [];
    private allocated = 0;

    constructor(
        readonly blockSize: number,
        readonly capacity: number
    ) {}

    acquire(): Buffer {
        const buffer = this.free.pop();
        if (buffer) {
            return buffer;
        }
        if (this.allocated >= this.capacity) {
            throw new Error(
                `Upload buffer pool exhausted (${this.capacity} blocks of ${this.blockSize} bytes)`
            );
        }
        this.allocated++;
        return Buffer.allocUnsafe(this.blockSize);
    }

    release(buffer: Buffer): void {
        this.free.push(buffer);
    }

    stats(): { capacity: number; allocated: number; free: number } {
        return {
            capacity: this.capacity,
            allocated: this.allocated,
            free: this.free.length
        };
    }
}

interface UploadBlock {
    parts: Uint8Array[];
    size: number;
    pooled?: Buffer;
}

/**
 * Collects uploaded bytes into fixed-size blocks. Chunks marked owned are
 * handed to the HTTP stream without copying; borrowed chunks are copied into
 * a pooled block buffer so the producer may reuse its storage immediately.
 */
class UploadBlockBuilder {
    private parts: Uint8Array[] = [];
    private used = 0;
    private pooled: Buffer | undefined;
    private mode: "owned" | "pooled" | undefined;
    private readonly pool: UploadBufferPool;
    private copiedBytes = 0;
    private ownedBytes = 0;
    private compactedBytes = 0;
    private quarantined = 0;

    constructor(
        readonly blockSize: number,
        concurrency: number
    ) {
        this.pool = new UploadBufferPool(blockSize, concurrency + 1);
    }

    get pending(): number {
        return this.used;
    }

    append(chunk: Uint8Array, offset: number, take: number, owned: boolean): void {
        if (this.used === 0 && this.mode === undefined) {
            this.mode = owned ? "owned" : "pooled";
        }
        let part = chunk.subarray(offset, offset + take);
        if (this.mode === "owned") {
            if (owned) {
                // Do not let a small slice pin a much larger backing buffer.
                const backingBytes = (chunk.buffer as ArrayBuffer).byteLength;
                if (backingBytes > take * 2) {
                    part = Buffer.from(part);
                    this.compactedBytes += take;
                } else {
                    this.ownedBytes += take;
                }
            } else {
                // A borrowed chunk in an owned stream must survive the
                // producer's next call, so copy it.
                part = Buffer.from(part);
                this.copiedBytes += take;
            }
            this.parts.push(part);
        } else {
            let buffer = this.pooled;
            if (!buffer) {
                buffer = this.pool.acquire();
                this.pooled = buffer;
            }
            buffer.set(part, this.used);
            this.copiedBytes += take;
        }
        this.used += take;
    }

    take(): UploadBlock | undefined {
        if (this.used === 0) {
            return undefined;
        }
        if (this.pooled) {
            this.parts.push(this.pooled.subarray(0, this.used));
        }
        const block: UploadBlock = {
            parts: this.parts,
            size: this.used,
            pooled: this.pooled
        };
        this.parts = [];
        this.used = 0;
        this.pooled = undefined;
        return block;
    }

    release(block: UploadBlock, recyclePooled = true): void {
        block.parts.length = 0;
        if (block.pooled) {
            if (recyclePooled) {
                this.pool.release(block.pooled);
            } else {
                this.quarantined++;
            }
            block.pooled = undefined;
        }
    }

    stats(): Record<string, number> {
        const pool = this.pool.stats();
        return {
            uploadBufferPoolCapacity: pool.capacity,
            uploadBufferPoolAllocated: pool.allocated,
            uploadBufferPoolQuarantined: this.quarantined,
            uploadSinkCopiedBytes: this.copiedBytes,
            uploadSinkOwnedBytes: this.ownedBytes,
            uploadSinkCompactedBytes: this.compactedBytes
        };
    }
}

function recordSocketUpload(result: { status: number; body: string }): void {
    const retryableFailure = result.status === 429 || result.status === 502 || result.status === 503 || result.status === 504 || result.status >= 500;
    noteResponse(result.status, retryableFailure);
    if (result.status < 200 || result.status >= 300) {
        throw new HttpError(result.body || `Upload failed with ${result.status}`, result.status);
    }
}

/**
 * Single Put Blob upload that uses the speculative TLS socket when one is
 * available. If the socket is still connecting, race it against the normal
 * fetch path so a stalled preconnect can never make the save slower.
 */
async function putSingleBlockPreconnected(
    url: string,
    body: Buffer,
    headers: Record<string, string>,
    options: BlobUploadOptions,
    handle: UploadPreconnectHandle
): Promise<void> {
    const complete = () => {
        addBytes("upload", body.byteLength);
        options.onUploaded?.(body.byteLength);
    };
    if (handle.isReady()) {
        try {
            const result = await putWithPreconnectedSocket(url, body, headers, handle, options.signal);
            recordSocketUpload(result);
            setMeta("uploadPreconnectUsed", "ready");
            complete();
            return;
        } catch (error) {
            setMeta("uploadPreconnectUsed", "ready-failed");
            handle.release();
            if (options.signal?.aborted) throw error;
        }
        await putWithRetry(url, body, headers, options);
        return;
    }
    if (!handle.isUsable()) {
        setMeta("uploadPreconnectUsed", "unusable");
        handle.release();
        await putWithRetry(url, body, headers, options);
        return;
    }
    if (options.signal?.aborted) {
        handle.release();
        await putWithRetry(url, body, headers, options);
        return;
    }

    const controller = new AbortController();
    const raceStarted = performance.now();
    let settled = false;
    let failures = 0;
    let resolveOutcome!: () => void;
    let rejectOutcome!: (error: unknown) => void;
    const outcome = new Promise<void>((resolve, reject) => {
        resolveOutcome = resolve;
        rejectOutcome = reject;
    });
    const cleanup = () => {
        options.signal?.removeEventListener("abort", onOuterAbort);
        handle.release();
        controller.abort();
    };
    const onOuterAbort = () => {
        if (settled) return;
        settled = true;
        cleanup();
        rejectOutcome(new Error("upload aborted"));
    };
    options.signal?.addEventListener("abort", onOuterAbort, { once: true });
    const succeed = () => {
        if (settled) return;
        settled = true;
        cleanup();
        resolveOutcome();
    };
    const fail = (error: unknown) => {
        if (settled) return;
        failures++;
        if (failures >= 2) {
            settled = true;
            cleanup();
            rejectOutcome(error);
        }
    };

    putWithRetry(url, body, headers, { ...options, signal: controller.signal }).then(
        () => {
            setMeta("uploadPreconnectUsed", "race-cold");
            setMeta("uploadPreconnectRaceWaitMs", Math.round((performance.now() - raceStarted) * 10) / 10);
            succeed();
        },
        error => {
            if (!settled) fail(error);
        }
    );
    handle.ready.then(
        async () => {
            if (settled || controller.signal.aborted) return;
            setMeta("uploadPreconnectRaceWaitMs", Math.round((performance.now() - raceStarted) * 10) / 10);
            try {
                const result = await putWithPreconnectedSocket(
                    url,
                    body,
                    headers,
                    handle,
                    controller.signal
                );
                recordSocketUpload(result);
                setMeta("uploadPreconnectUsed", "race-preconnected");
                complete();
                succeed();
            } catch (error) {
                if (!settled) fail(error);
            }
        },
        error => {
            if (!settled) fail(error);
        }
    );

    try {
        await outcome;
    } catch (error) {
        setMeta("uploadPreconnectUsed", "race-failed");
        if (options.signal?.aborted) throw error;
        await putWithRetry(url, body, headers, options);
    }
}

async function putWithRetry(
    url: string,
    body: Uint8Array | Uint8Array[],
    headers: Record<string, string>,
    options: BlobUploadOptions,
    bodyState?: BodyStreamState
): Promise<void> {
    const parts = Array.isArray(body) ? body : undefined;
    const length = parts ? uploadPartsLength(parts) : (body as Uint8Array).byteLength;
    const attempts = 4;
    let last: unknown;
    for (let attempt = 1; attempt <= attempts; attempt++) {
        const streamState = parts && length > 0 ? { settled: false } : undefined;
        try {
            const init: RequestInit & { duplex?: "half" } = {
                method: "PUT",
                headers: {
                    ...headers,
                    "Content-Length": String(length)
                },
                signal: options.signal
            };
            if (parts) {
                const streamed = streamBodyInit(parts, length, streamState);
                init.body = streamed.body;
                if (streamed.duplex) {
                    init.duplex = streamed.duplex;
                }
            } else {
                init.body = body as unknown as BodyInit;
            }
            let response: Response;
            try {
                response = await fetch(url, init);
            } finally {
                if (streamState && !streamState.settled && bodyState) {
                    bodyState.settled = false;
                }
            }
            noteResponse(response.status, !response.ok && attempt < attempts && retryable(response.status));
            if (response.ok) {
                addBytes("upload", length);
                options.onUploaded?.(length);
                // Drain a small response body so the connection can be reused.
                await response.arrayBuffer().catch(() => undefined);
                return;
            }
            const text = await response.text().catch(() => "");
            if (attempt < attempts && retryable(response.status)) {
                await sleep(250 * attempt);
                last = new HttpError(text || `Upload failed with ${response.status}`, response.status);
                continue;
            }
            throw new HttpError(text || `Upload failed with ${response.status}`, response.status);
        } catch (err) {
            last = err;
            if (options.signal?.aborted) {
                throw err;
            }
            if (attempt < attempts) {
                await sleep(250 * attempt);
                continue;
            }
            throw err;
        }
    }
    throw last instanceof Error ? last : new Error(String(last));
}

function blockId(index: number): string {
    return Buffer.from(index.toString(16).padStart(16, "0"), "ascii").toString("base64");
}

function withQuery(url: string, params: Record<string, string>): string {
    const parsed = new URL(url);
    for (const [key, value] of Object.entries(params)) {
        parsed.searchParams.set(key, value);
    }
    return parsed.toString();
}

/**
 * Uploads a stream as an Azure block blob. Blocks are sent as they fill up,
 * so compression and upload overlap. If the whole archive fits in one block
 * we use a single Put Blob request.
 */
export class AzureBlockSink {
    private readonly url: string;
    private readonly blockSize: number;
    private readonly concurrency: number;
    private readonly signal?: AbortSignal;
    private readonly startedAt?: number;
    private readonly builder: UploadBlockBuilder;
    private index = 0;
    private readonly ids: string[] = [];
    private readonly inflight = new Set<Promise<void>>();
    private startedBlocks = false;
    private totalSize = 0;
    private uploadRequestMs = 0;
    private firstUploadAt?: number;
    private failure: unknown;
    private preconnected: UploadPreconnectHandle | undefined;

    constructor(url: string, options: BlobUploadOptions = {}) {
        this.url = url;
        this.blockSize = Math.max(4 * 1024 * 1024, options.blockSize ?? 32 * 1024 * 1024);
        this.concurrency = Math.max(1, options.concurrency ?? 6);
        this.signal = options.signal;
        this.startedAt = options.startedAt;
        this.builder = new UploadBlockBuilder(this.blockSize, this.concurrency);
        try {
            const parsed = new URL(url);
            if (parsed.protocol === "https:") {
                this.preconnected = claimUploadPreconnect(parsed.hostname);
            }
        } catch {
            // Invalid URLs are reported by the upload itself.
        }
        if (!this.preconnected) {
            preconnectUpload(this.url);
        }
    }

    async write(chunk: Uint8Array, options: { owned?: boolean } = {}): Promise<void> {
        this.totalSize += chunk.byteLength;
        const owned = options.owned === true;
        let offset = 0;
        while (offset < chunk.byteLength) {
            const take = Math.min(chunk.byteLength - offset, this.blockSize - this.builder.pending);
            this.builder.append(chunk, offset, take, owned);
            offset += take;
            if (this.builder.pending === this.blockSize) {
                await this.flushBlock();
            }
        }
    }

    private async flushBlock(): Promise<void> {
        const block = this.builder.take();
        if (!block) {
            return;
        }
        if (this.preconnected) {
            this.preconnected.release();
            this.preconnected = undefined;
        }
        this.startedBlocks = true;
        const index = this.index++;
        const id = blockId(index);
        this.ids.push(id);
        const url = withQuery(this.url, { comp: "block", blockid: id });
        if (this.firstUploadAt === undefined) {
            this.firstUploadAt = performance.now();
        }
        const requestStart = performance.now();
        const bodyState: BodyStreamState = { settled: true };
        let promise!: Promise<void>;
        promise = putWithRetry(
            url,
            block.parts,
            {
                "x-ms-blob-type": "BlockBlob",
                "x-ms-version": "2023-11-03",
                "Content-Type": "application/octet-stream"
            },
            { signal: this.signal },
            bodyState
        )
            .then(
                () => {
                    this.builder.release(block, bodyState.settled);
                },
                error => {
                    this.builder.release(block, false);
                    this.failure ??= error;
                    throw error;
                }
            )
            .finally(() => {
                this.uploadRequestMs += performance.now() - requestStart;
                this.inflight.delete(promise);
            });
        // A rejected block may settle before finish() attaches its waiter.
        void promise.catch(() => undefined);
        this.inflight.add(promise);
        if (this.inflight.size >= this.concurrency) {
            await Promise.race(this.inflight);
        }
    }

    async finish(): Promise<{ size: number }> {
        if (!this.startedBlocks) {
            // Single Put Blob. This is the common path for small caches and
            // avoids the block-list round trip entirely.
            const block = this.builder.take();
            const parts = block?.parts ?? [];
            if (this.firstUploadAt === undefined) {
                this.firstUploadAt = performance.now();
            }
            const requestStart = performance.now();
            // A single Put Blob is at most one block. Sending one contiguous
            // body avoids the streaming-body wrapper on tiny caches and lets
            // every borrowed buffer be released as soon as the request ends.
            const body = Buffer.concat(parts);
            const preconnected = this.preconnected;
            this.preconnected = undefined;
            const headers = {
                "x-ms-blob-type": "BlockBlob",
                "x-ms-version": "2023-11-03",
                "Content-Type": "application/octet-stream"
            };
            try {
                if (preconnected) {
                    await putSingleBlockPreconnected(
                        this.url,
                        body,
                        headers,
                        { signal: this.signal },
                        preconnected
                    );
                } else {
                    await putWithRetry(this.url, body, headers, { signal: this.signal });
                }
            } finally {
                preconnected?.release();
                if (block) {
                    this.builder.release(block, true);
                }
            }
            this.uploadRequestMs += performance.now() - requestStart;
        } else {
            await this.flushBlock();
            while (this.inflight.size > 0) {
                const settled = await Promise.allSettled([...this.inflight]);
                const failed = settled.find((item): item is PromiseRejectedResult => item.status === "rejected");
                if (failed) {
                    throw failed.reason;
                }
            }
            if (this.failure !== undefined) {
                throw this.failure;
            }
            const xml =
                `<?xml version="1.0" encoding="utf-8"?><BlockList>` +
                this.ids.map(id => `<Latest>${id}</Latest>`).join("") +
                `</BlockList>`;
            const url = withQuery(this.url, { comp: "blocklist" });
            await putWithRetry(
                url,
                Buffer.from(xml, "utf8"),
                {
                    "x-ms-version": "2023-11-03",
                    "Content-Type": "application/xml"
                },
                { signal: this.signal }
            );
        }
        if (this.preconnected) {
            this.preconnected.release();
            this.preconnected = undefined;
        }
        setMeta("uploadRequestMs", this.uploadRequestMs);
        setMeta("uploadBytes", this.totalSize);
        setMeta("httpRequests", httpCounters.requests);
        setMeta("httpRetries", httpCounters.retries);
        setMeta("http429", httpCounters.status429);
        setMeta("http503", httpCounters.status503);
        for (const [key, value] of Object.entries(this.builder.stats())) {
            setMeta(key, value);
        }
        if (this.startedAt !== undefined && this.firstUploadAt !== undefined) {
            setMeta("firstUploadMs", this.firstUploadAt - this.startedAt);
        }
        return { size: this.totalSize };
    }
}

/**
 * Legacy v1 chunk uploader. Uses PATCH with Content-Range, matching the
 * actions/cache client.
 */
export class ChunkUploadSink {
    private readonly url: string;
    private readonly chunkSize: number;
    private readonly concurrency: number;
    private readonly token?: string;
    private readonly signal?: AbortSignal;
    private readonly builder: UploadBlockBuilder;
    private offset = 0;
    private readonly inflight = new Set<Promise<void>>();
    private totalSize = 0;
    private uploadRequestMs = 0;
    private failure: unknown;

    constructor(
        url: string,
        options: BlobUploadOptions & { token?: string; uploadChunkSize?: number } = {}
    ) {
        this.url = url;
        this.chunkSize = Math.max(1, options.uploadChunkSize ?? options.blockSize ?? 32 * 1024 * 1024);
        this.concurrency = Math.max(1, options.concurrency ?? 4);
        this.token = options.token;
        this.signal = options.signal;
        this.builder = new UploadBlockBuilder(this.chunkSize, this.concurrency);
        preconnectUpload(this.url);
    }

    async write(chunk: Uint8Array, options: { owned?: boolean } = {}): Promise<void> {
        this.totalSize += chunk.byteLength;
        const owned = options.owned === true;
        let offset = 0;
        while (offset < chunk.byteLength) {
            const take = Math.min(chunk.byteLength - offset, this.chunkSize - this.builder.pending);
            this.builder.append(chunk, offset, take, owned);
            offset += take;
            if (this.builder.pending === this.chunkSize) {
                await this.flush();
            }
        }
    }

    private async flush(): Promise<void> {
        const block = this.builder.take();
        if (!block) {
            return;
        }
        const length = block.size;
        const start = this.offset;
        const end = start + length - 1;
        this.offset += length;
        const headers: Record<string, string> = {
            "Content-Type": "application/octet-stream",
            "Content-Range": `bytes ${start}-${end}/*`,
            "Content-Length": String(length)
        };
        if (this.token) {
            headers["Authorization"] = `Bearer ${this.token}`;
        }
        const bodyState: BodyStreamState = { settled: true };
        let promise!: Promise<void>;
        promise = (async () => {
            const requestStart = performance.now();
            let lastError: unknown;
            for (let attempt = 1; attempt <= 3; attempt++) {
                const streamState: BodyStreamState = { settled: false };
                const streamed = streamBodyInit(block.parts, length, streamState);
                const init: RequestInit & { duplex?: "half" } = {
                    method: "PATCH",
                    headers: { ...headers, "User-Agent": USER_AGENT },
                    body: streamed.body,
                    signal: this.signal
                };
                if (streamed.duplex) {
                    init.duplex = streamed.duplex;
                }
                let response: Response;
                try {
                    response = await fetch(this.url, init);
                } catch (err) {
                    if (!streamState.settled) {
                        bodyState.settled = false;
                    }
                    lastError = err;
                    if (this.signal?.aborted) {
                        throw err;
                    }
                    if (attempt === 3) {
                        throw err;
                    }
                    await sleep(250 * attempt);
                    continue;
                }
                if (!streamState.settled) {
                    bodyState.settled = false;
                }
                if (response.ok) {
                    addBytes("upload", length);
                    await response.arrayBuffer().catch(() => undefined);
                    this.uploadRequestMs += performance.now() - requestStart;
                    return;
                }
                const text = await response.text().catch(() => "");
                lastError = new HttpError(
                    text || `Cache service responded with ${response.status} during upload chunk`,
                    response.status
                );
                if (this.signal?.aborted) {
                    throw lastError;
                }
                if (!retryable(response.status) || attempt === 3) {
                    throw lastError;
                }
                await sleep(250 * attempt);
            }
            throw lastError instanceof Error ? lastError : new Error(String(lastError));
        })()
            .then(
                () => {
                    this.builder.release(block, bodyState.settled);
                },
                error => {
                    this.builder.release(block, false);
                    this.failure ??= error;
                    throw error;
                }
            )
            .finally(() => {
                this.inflight.delete(promise);
            });
        void promise.catch(() => undefined);
        this.inflight.add(promise);
        if (this.inflight.size >= this.concurrency) {
            await Promise.race(this.inflight);
        }
    }

    async finish(): Promise<{ size: number }> {
        await this.flush();
        while (this.inflight.size > 0) {
            const settled = await Promise.allSettled([...this.inflight]);
            const failed = settled.find((item): item is PromiseRejectedResult => item.status === "rejected");
            if (failed) {
                throw failed.reason;
            }
        }
        if (this.failure !== undefined) {
            throw this.failure;
        }
        setMeta("uploadRequestMs", this.uploadRequestMs);
        setMeta("uploadBytes", this.totalSize);
        setMeta("httpRequests", httpCounters.requests);
        setMeta("httpRetries", httpCounters.retries);
        setMeta("http429", httpCounters.status429);
        setMeta("http503", httpCounters.status503);
        for (const [key, value] of Object.entries(this.builder.stats())) {
            setMeta(key, value);
        }
        return { size: this.totalSize };
    }
}
