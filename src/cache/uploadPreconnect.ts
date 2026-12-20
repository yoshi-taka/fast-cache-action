/**
 * Speculative upload-socket preconnect for small cache saves.
 *
 * The cache service hands out a signed upload URL only after CreateCacheEntry,
 * and the URL points at one of a fixed set of Azure storage shards. On a
 * high-latency runner the blob TLS handshake can be longer than the reserve
 * round trip. When the first TCP probe shows a slow link, open TLS connections
 * to the known shard hosts while the reservation is still in flight; once the
 * reservation names the shard, keep that one socket and drop the rest.
 *
 * Everything here is a latency hint. A missing, failed, or slow socket falls
 * back to the normal upload path.
 */
import { Duplex } from "node:stream";
import * as https from "node:https";
import * as tls from "node:tls";

import { setMeta } from "../metrics";

/**
 * Current production result-storage shards observed in cache URLs, ordered
 * by frequency in connection diagnostics. When fewer candidate connections
 * are configured, the most frequently observed shards are tried first.
 */
const ShardHostOrder = [8, 0, 3, 6, 19, 31, 12, 4, 11, 14, 5, 32, 2, 10, 7, 13, 15, 30, 1, 18, 9, 16, 17];
const ShardHosts = ShardHostOrder.map(index => `productionresultssa${index}.blob.core.windows.net`);

const DefaultCandidateCount = 16;
const DefaultProbeThresholdMs = 50;
const DefaultWaitMs = 120;
const CandidateConnectTimeoutMs = 3_000;
const DefaultUploadTimeoutMs = 30_000;

function candidateHosts(): string[] {
    const raw = process.env["FAST_CACHE_PRECONNECT_COUNT"];
    const requested = raw === undefined ? DefaultCandidateCount : Number(raw);
    if (!Number.isFinite(requested)) return ShardHosts.slice(0, DefaultCandidateCount);
    return ShardHosts.slice(0, Math.max(0, Math.min(ShardHosts.length, Math.floor(requested))));
}

export function uploadPreconnectWaitMs(): number {
    const value = Number(process.env["FAST_CACHE_PRECONNECT_WAIT_MS"]);
    return Number.isFinite(value) && value >= 0 ? value : DefaultWaitMs;
}

interface Candidate {
    host: string;
    socket: tls.TLSSocket;
    ready: Promise<void>;
    readyMs?: number;
    error?: string;
    timer?: ReturnType<typeof setTimeout>;
}

export interface UploadPreconnectHandle {
    readonly host: string;
    readonly socket: tls.TLSSocket;
    readonly ready: Promise<void>;
    isReady(): boolean;
    isUsable(): boolean;
    release(): void;
}

let armed = false;
let armedAt = 0;
let token = 0;
let candidates: Map<string, Candidate> | undefined;
let activeHandle: UploadPreconnectHandle | undefined;
let launchTimer: ReturnType<typeof setTimeout> | undefined;
let launchQueue: string[] = [];
let launchedCount = 0;
let plannedCount = 0;

function preconnectDisabled(): boolean {
    if (process.platform === "win32") return true;
    if (process.env["FAST_CACHE_PRECONNECT"] === "0") return true;
    for (const key of ["HTTPS_PROXY", "https_proxy", "HTTP_PROXY", "http_proxy", "ALL_PROXY", "all_proxy"]) {
        if (process.env[key]) return true;
    }
    if (typeof Bun === "undefined" || typeof (Bun as { connect?: unknown }).connect !== "function") {
        return true;
    }
    return false;
}

function probeThresholdMs(): number {
    const value = Number(process.env["FAST_CACHE_PRECONNECT_THRESHOLD_MS"]);
    return Number.isFinite(value) && value >= 0 ? value : DefaultProbeThresholdMs;
}

function startTcpProbe(host: string, port: number): Promise<number> {
    const started = performance.now();
    return new Promise((resolve, reject) => {
        let settled = false;
        const timer = setTimeout(() => {
            if (settled) return;
            settled = true;
            reject(new Error("TCP probe timed out"));
        }, 3_000);
        (timer as { unref?: () => void }).unref?.();
        const bunConnect = (Bun as unknown as {
            connect: (options: Record<string, unknown>) => Promise<unknown>;
        }).connect;
        bunConnect({
            hostname: host,
            port,
            socket: {
                open(socket: { end?: () => void; terminate?: () => void }) {
                    if (settled) return;
                    settled = true;
                    clearTimeout(timer);
                    const ms = performance.now() - started;
                    try {
                        if (typeof socket.end === "function") {
                            socket.end();
                        } else {
                            socket.terminate?.();
                        }
                    } catch {
                        // The probe result is already known.
                    }
                    resolve(ms);
                },
                data() {},
                close() {},
                error() {}
            }
        }).catch((error: unknown) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            reject(error);
        });
    });
}

function destroyCandidate(candidate: Candidate): void {
    if (candidate.timer) {
        clearTimeout(candidate.timer);
        candidate.timer = undefined;
    }
    try {
        candidate.socket.destroy();
    } catch {
        // Already closed.
    }
}

function clearLaunchTimer(): void {
    if (launchTimer) {
        clearTimeout(launchTimer);
        launchTimer = undefined;
    }
    launchQueue = [];
}

function launchCandidate(host: string, map: Map<string, Candidate>, started: number): void {
    const socket = tls.connect({
        host,
        port: 443,
        servername: host,
        rejectUnauthorized: true,
        ALPNProtocols: ["http/1.1"]
    });
    const candidate: Candidate = {
        host,
        socket,
        ready: Promise.resolve()
    };
    candidate.ready = new Promise<void>((resolve, reject) => {
        candidate.timer = setTimeout(() => {
            if (candidate.readyMs !== undefined || candidate.error) return;
            candidate.error = "preconnect timed out";
            destroyCandidate(candidate);
            reject(new Error(candidate.error));
        }, CandidateConnectTimeoutMs);
        (candidate.timer as { unref?: () => void }).unref?.();
        socket.once("secureConnect", () => {
            if (candidate.error) return;
            if (candidate.timer) {
                clearTimeout(candidate.timer);
                candidate.timer = undefined;
            }
            candidate.readyMs = performance.now() - started;
            resolve();
        });
        socket.once("error", error => {
            if (candidate.error) return;
            if (candidate.timer) {
                clearTimeout(candidate.timer);
                candidate.timer = undefined;
            }
            candidate.error = String(error);
            reject(error);
        });
    });
    // The rejection is consumed through the handle; never leave it unhandled.
    candidate.ready.catch(() => undefined);
    socket.on("error", () => undefined);
    map.set(host, candidate);
    launchedCount++;
    setMeta("uploadPreconnectLaunched", launchedCount);
}

function startCandidates(hosts: string[]): Map<string, Candidate> {
    const map = new Map<string, Candidate>();
    const started = performance.now();
    plannedCount = hosts.length;
    launchedCount = 0;
    launchQueue = hosts.slice();
    setMeta("uploadPreconnectPlanned", plannedCount);
    setMeta("uploadPreconnectLaunched", 0);
    const batchValue = Number(process.env["FAST_CACHE_PRECONNECT_BATCH"]);
    const batchSize = Number.isFinite(batchValue) && batchValue >= 1 ? Math.floor(batchValue) : 4;
    const staggerValue = Number(process.env["FAST_CACHE_PRECONNECT_STAGGER_MS"]);
    const staggerMs = Number.isFinite(staggerValue) && staggerValue >= 0 ? Math.floor(staggerValue) : 10;
    const launchBatch = () => {
        launchTimer = undefined;
        const batch = launchQueue.splice(0, batchSize);
        for (const host of batch) {
            launchCandidate(host, map, started);
        }
        if (launchQueue.length > 0) {
            launchTimer = setTimeout(launchBatch, staggerMs);
            (launchTimer as { unref?: () => void }).unref?.();
        }
    };
    launchBatch();
    return map;
}

/** Start the latency probe once. Safe to call on every save entry point. */
export function armUploadPreconnect(): void {
    if (armed || preconnectDisabled()) return;
    if (!process.env["ACTIONS_CACHE_SERVICE_V2"]) return;
    if (candidateHosts().length === 0) return;
    const raw = process.env["ACTIONS_RESULTS_URL"];
    if (!raw) return;
    let parsed: URL;
    try {
        parsed = new URL(raw);
    } catch {
        return;
    }
    if (parsed.protocol !== "https:" || parsed.port) return;
    armed = true;
    armedAt = performance.now();
    const myToken = ++token;
    const threshold = probeThresholdMs();
    let candidatesStarted = false;
    let probeSettled = false;
    const startOnce = () => {
        if (candidatesStarted) return;
        candidatesStarted = true;
        const hosts = candidateHosts();
        setMeta("uploadPreconnectCandidateDelayMs", Math.round((performance.now() - armedAt) * 10) / 10);
        if (hosts.length === 0) {
            setMeta("uploadPreconnectCandidates", 0);
            setMeta("uploadPreconnectPlanned", 0);
            armed = false;
            return;
        }
        candidates = startCandidates(hosts);
        setMeta("uploadPreconnectCandidates", candidates.size);
    };
    let deferredTimerCheck = false;
    const onThreshold = () => {
        if (myToken !== token || !armed || probeSettled) return;
        if (!deferredTimerCheck) {
            // Let any already-completed TCP probe callback run before concluding
            // that the link is slow. A blocked event loop can delay both.
            deferredTimerCheck = true;
            const next = setTimeout(onThreshold, 0);
            (next as { unref?: () => void }).unref?.();
            return;
        }
        // The probe has not completed even after a poll turn: treat the link as
        // slow and begin speculative sockets without waiting for it.
        startOnce();
    };
    const timer = setTimeout(onThreshold, threshold);
    (timer as { unref?: () => void }).unref?.();
    startTcpProbe(parsed.hostname, 443).then(
        ms => {
            probeSettled = true;
            clearTimeout(timer);
            if (myToken !== token || !armed) return;
            setMeta("uploadPreconnectProbeMs", Math.round(ms * 10) / 10);
            if (ms > threshold) {
                startOnce();
            } else {
                if (candidates) {
                    clearLaunchTimer();
                    for (const candidate of candidates.values()) {
                        destroyCandidate(candidate);
                    }
                    candidates = undefined;
                }
                armed = false;
            }
        },
        () => {
            probeSettled = true;
            clearTimeout(timer);
            if (myToken !== token) return;
            if (!candidates) {
                armed = false;
            }
        }
    );
}

/**
 * Claim the preconnected socket for the shard named by the signed URL.
 * Non-matching candidates are discarded immediately. Returns undefined when
 * no matching connection is in flight, so the caller uses the normal path.
 */
export function claimUploadPreconnect(hostname: string): UploadPreconnectHandle | undefined {
    if (activeHandle) {
        activeHandle.release();
    }
    clearLaunchTimer();
    const map = candidates;
    candidates = undefined;
    token++;
    if (!map) {
        armed = false;
        return undefined;
    }
    const host = hostname.toLowerCase();
    const chosen = map.get(host);
    setMeta("uploadPreconnectHost", host);
    setMeta("uploadPreconnectCandidates", launchedCount);
    setMeta("uploadPreconnectLaunchedAtClaim", launchedCount);
    setMeta("uploadPreconnectClaimed", chosen !== undefined);
    setMeta("uploadPreconnectClaimMs", Math.round((performance.now() - armedAt) * 10) / 10);
    setMeta("uploadPreconnectReadyMs", chosen?.readyMs === undefined ? null : Math.round(chosen.readyMs * 10) / 10);
    for (const candidate of map.values()) {
        if (candidate !== chosen) {
            destroyCandidate(candidate);
        }
    }
    armed = false;
    if (!chosen) {
        return undefined;
    }
    let released = false;
    const handle: UploadPreconnectHandle = {
        host,
        socket: chosen.socket,
        ready: chosen.ready,
        isReady: () => chosen.readyMs !== undefined && !chosen.error,
        isUsable: () => !chosen.error && !chosen.socket.destroyed,
        release: () => {
            if (released) return;
            released = true;
            destroyCandidate(chosen);
            if (activeHandle === handle) {
                activeHandle = undefined;
            }
        }
    };
    activeHandle = handle;
    return handle;
}

/** Discard every speculative socket, including a claimed but unused one. */
export function releaseUploadPreconnect(): void {
    token++;
    armed = false;
    clearLaunchTimer();
    if (candidates) {
        for (const candidate of candidates.values()) {
            destroyCandidate(candidate);
        }
        candidates = undefined;
    }
    if (activeHandle) {
        activeHandle.release();
        activeHandle = undefined;
    }
}

class PreconnectedAgent extends https.Agent {
    private socket: tls.TLSSocket | undefined;

    constructor(socket: tls.TLSSocket) {
        super({ keepAlive: false, maxSockets: 1 });
        this.socket = socket;
    }

    override createConnection(
        options: https.RequestOptions,
        callback?: (err: Error | null, stream: Duplex) => void
    ): Duplex | null | undefined {
        const socket = this.socket;
        this.socket = undefined;
        if (socket) {
            return socket;
        }
        return super.createConnection(options, callback);
    }
}

export interface SocketUploadResult {
    status: number;
    statusText: string;
    body: string;
}

/**
 * Send one HTTP PUT over a pre-established TLS socket. Used for the single
 * Put Blob request of a small cache save.
 */
export function putWithPreconnectedSocket(
    url: string,
    body: Uint8Array,
    headers: Record<string, string>,
    handle: UploadPreconnectHandle,
    signal?: AbortSignal
): Promise<SocketUploadResult> {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") {
        return Promise.reject(new Error("preconnected upload requires https"));
    }
    const timeoutValue = Number(process.env["FAST_CACHE_SOCKET_TIMEOUT_MS"]);
    const timeoutMs = Number.isFinite(timeoutValue) && timeoutValue > 0 ? timeoutValue : DefaultUploadTimeoutMs;
    const agent = new PreconnectedAgent(handle.socket);
    const payload = Buffer.isBuffer(body) ? body : Buffer.from(body.buffer, body.byteOffset, body.byteLength);
    return new Promise<SocketUploadResult>((resolve, reject) => {
        let settled = false;
        const finish = (error: Error | null, result?: SocketUploadResult) => {
            if (settled) return;
            settled = true;
            signal?.removeEventListener("abort", onAbort);
            if (error) {
                reject(error);
            } else {
                resolve(result!);
            }
        };
        const request = https.request(
            {
                protocol: "https:",
                hostname: parsed.hostname,
                port: parsed.port || 443,
                path: `${parsed.pathname}${parsed.search}`,
                method: "PUT",
                agent,
                signal,
                headers: {
                    ...headers,
                    "Content-Length": String(payload.byteLength)
                }
            },
            response => {
                const chunks: Buffer[] = [];
                let kept = 0;
                response.on("data", (chunk: Buffer | Uint8Array) => {
                    if (kept >= 64 * 1024) return;
                    const buffer = Buffer.from(chunk);
                    const take = Math.min(buffer.byteLength, 64 * 1024 - kept);
                    chunks.push(buffer.subarray(0, take));
                    kept += take;
                });
                response.on("error", error => finish(error));
                response.on("aborted", () => finish(new Error("upload response aborted")));
                response.on("end", () => {
                    if (response.complete === false) {
                        finish(new Error("upload response incomplete"));
                        return;
                    }
                    finish(null, {
                        status: response.statusCode ?? 0,
                        statusText: response.statusMessage ?? "",
                        body: Buffer.concat(chunks).toString("utf8")
                    });
                });
            }
        );
        function onAbort() {
            request.destroy(new Error("upload aborted"));
        }
        if (signal?.aborted) {
            onAbort();
        } else {
            signal?.addEventListener("abort", onAbort, { once: true });
        }
        request.setTimeout(timeoutMs, () => {
            request.destroy(new Error("upload timed out"));
        });
        request.on("error", error => finish(error));
        request.end(payload);
    }).finally(() => {
        agent.destroy();
        handle.release();
    });
}
