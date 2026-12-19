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

export interface JsonResponse<T> {
    status: number;
    headers: Headers;
    body: T;
    text: string;
}

function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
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

async function putWithRetry(
    url: string,
    body: Uint8Array,
    headers: Record<string, string>,
    options: BlobUploadOptions
): Promise<void> {
    const attempts = 4;
    let last: unknown;
    for (let attempt = 1; attempt <= attempts; attempt++) {
        try {
            const response = await fetch(url, {
                method: "PUT",
                headers: {
                    ...headers,
                    "Content-Length": String(body.byteLength)
                },
                body: body as unknown as BodyInit,
                signal: options.signal
            });
            noteResponse(response.status, !response.ok && attempt < attempts && retryable(response.status));
            if (response.ok) {
                addBytes("upload", body.byteLength);
                options.onUploaded?.(body.byteLength);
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
    private buffer: Buffer;
    private used = 0;
    private index = 0;
    private readonly ids: string[] = [];
    private readonly inflight = new Set<Promise<void>>();
    private startedBlocks = false;
    private totalSize = 0;
    private uploadRequestMs = 0;
    private firstUploadAt?: number;

    constructor(url: string, options: BlobUploadOptions = {}) {
        this.url = url;
        this.blockSize = Math.max(4 * 1024 * 1024, options.blockSize ?? 32 * 1024 * 1024);
        this.concurrency = Math.max(1, options.concurrency ?? 6);
        this.signal = options.signal;
        this.startedAt = options.startedAt;
        this.buffer = Buffer.allocUnsafe(this.blockSize);
    }

    async write(chunk: Uint8Array): Promise<void> {
        this.totalSize += chunk.byteLength;
        let offset = 0;
        while (offset < chunk.byteLength) {
            const take = Math.min(chunk.byteLength - offset, this.blockSize - this.used);
            this.buffer.set(chunk.subarray(offset, offset + take), this.used);
            this.used += take;
            offset += take;
            if (this.used === this.blockSize) {
                await this.flushBlock();
            }
        }
    }

    private async flushBlock(): Promise<void> {
        if (this.used === 0) {
            return;
        }
        this.startedBlocks = true;
        const index = this.index++;
        const id = blockId(index);
        this.ids.push(id);
        const length = this.used;
        const data = this.buffer.subarray(0, length);
        this.buffer = Buffer.allocUnsafe(this.blockSize);
        this.used = 0;
        const url = withQuery(this.url, { comp: "block", blockid: id });
        if (this.firstUploadAt === undefined) {
            this.firstUploadAt = performance.now();
        }
        const requestStart = performance.now();
        const promise = putWithRetry(
            url,
            data,
            {
                "x-ms-blob-type": "BlockBlob",
                "x-ms-version": "2023-11-03",
                "Content-Type": "application/octet-stream"
            },
            { signal: this.signal }
        )
            .finally(() => {
                this.uploadRequestMs += performance.now() - requestStart;
                this.inflight.delete(promise);
            });
        this.inflight.add(promise);
        if (this.inflight.size >= this.concurrency) {
            await Promise.race(this.inflight);
        }
    }

    async finish(): Promise<{ size: number }> {
        if (!this.startedBlocks) {
            // Single Put Blob. This is the common path for small caches and
            // avoids the block-list round trip entirely.
            const body = this.buffer.subarray(0, this.used);
            if (this.firstUploadAt === undefined) {
                this.firstUploadAt = performance.now();
            }
            const requestStart = performance.now();
            await putWithRetry(
                this.url,
                body,
                {
                    "x-ms-blob-type": "BlockBlob",
                    "x-ms-version": "2023-11-03",
                    "Content-Type": "application/octet-stream"
                },
                { signal: this.signal }
            );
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
        setMeta("uploadRequestMs", this.uploadRequestMs);
        setMeta("uploadBytes", this.totalSize);
        setMeta("httpRequests", httpCounters.requests);
        setMeta("httpRetries", httpCounters.retries);
        setMeta("http429", httpCounters.status429);
        setMeta("http503", httpCounters.status503);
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
    private buffer: Buffer;
    private used = 0;
    private offset = 0;
    private readonly inflight = new Set<Promise<void>>();
    private totalSize = 0;
    private uploadRequestMs = 0;

    constructor(
        url: string,
        options: BlobUploadOptions & { token?: string; uploadChunkSize?: number } = {}
    ) {
        this.url = url;
        this.chunkSize = Math.max(1, options.uploadChunkSize ?? options.blockSize ?? 32 * 1024 * 1024);
        this.concurrency = Math.max(1, options.concurrency ?? 4);
        this.token = options.token;
        this.signal = options.signal;
        this.buffer = Buffer.allocUnsafe(this.chunkSize);
    }

    async write(chunk: Uint8Array): Promise<void> {
        this.totalSize += chunk.byteLength;
        let offset = 0;
        while (offset < chunk.byteLength) {
            const take = Math.min(chunk.byteLength - offset, this.chunkSize - this.used);
            this.buffer.set(chunk.subarray(offset, offset + take), this.used);
            this.used += take;
            offset += take;
            if (this.used === this.chunkSize) {
                await this.flush();
            }
        }
    }

    private async flush(): Promise<void> {
        if (this.used === 0) {
            return;
        }
        const data = this.buffer;
        const length = this.used;
        const start = this.offset;
        const end = start + length - 1;
        this.offset += length;
        this.used = 0;
        this.buffer = Buffer.allocUnsafe(this.chunkSize);
        const headers: Record<string, string> = {
            "Content-Type": "application/octet-stream",
            "Content-Range": `bytes ${start}-${end}/*`
        };
        if (this.token) {
            headers["Authorization"] = `Bearer ${this.token}`;
        }
        const promise = (async () => {
            const requestStart = performance.now();
            let lastError: unknown;
            for (let attempt = 1; attempt <= 3; attempt++) {
                let response: Response;
                try {
                    response = await fetch(this.url, {
                        method: "PATCH",
                        headers: { ...headers, "User-Agent": USER_AGENT },
                        body: data.subarray(0, length) as unknown as BodyInit,
                        signal: this.signal
                    });
                } catch (err) {
                    lastError = err;
                    if (attempt === 3) {
                        throw err;
                    }
                    await sleep(250 * attempt);
                    continue;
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
                if (!retryable(response.status) || attempt === 3) {
                    throw lastError;
                }
                await sleep(250 * attempt);
            }
            throw lastError instanceof Error ? lastError : new Error(String(lastError));
        })().finally(() => this.inflight.delete(promise));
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
        setMeta("uploadRequestMs", this.uploadRequestMs);
        setMeta("uploadBytes", this.totalSize);
        setMeta("httpRequests", httpCounters.requests);
        setMeta("httpRetries", httpCounters.retries);
        setMeta("http429", httpCounters.status429);
        setMeta("http503", httpCounters.status503);
        return { size: this.totalSize };
    }
}
