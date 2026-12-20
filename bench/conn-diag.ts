/**
 * Temporary connection diagnostic: DNS / TCP / TLS / TTFB and cache-service
 * reserve/upload behaviour. Run inside a GitHub Actions job.
 */
import * as dns from "node:dns";
import * as tls from "node:tls";
import { spawnSync } from "node:child_process";

const api = (process.env["ACTIONS_RESULTS_URL"] || process.env["ACTIONS_CACHE_URL"] || "").replace(/\/+$/, "");
const token = process.env["ACTIONS_RUNTIME_TOKEN"] || "";
const mode = process.argv[2] || "flow";
const base = new URL(api);
const version = "0123456789abcdef".repeat(4);
const fetchImpl = fetch as typeof fetch & { preconnect?: (value: string | URL) => unknown };

function emit(event: string, data: Record<string, unknown> = {}): void {
    console.log(`DIAG ${event} ${JSON.stringify(data)}`);
}

function round(ms: number): number {
    return Math.round(ms * 10) / 10;
}

async function reserve(key: string): Promise<{ url?: string; ms: number; status: number; raw: string }> {
    const url = `${api}/twirp/github.actions.results.api.v1.CacheService/CreateCacheEntry`;
    const started = performance.now();
    const response = await fetchImpl(url, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
            "User-Agent": "@actions/cache-6.2.0"
        },
        body: JSON.stringify({ key, version })
    });
    const raw = await response.text();
    const ms = performance.now() - started;
    let body: { ok?: boolean; signed_upload_url?: string } = {};
    try {
        body = raw ? JSON.parse(raw) : {};
    } catch {
        // Keep raw for the caller.
    }
    return { url: body.signed_upload_url, ms, status: response.status, raw };
}

async function finalize(key: string, size: number): Promise<number> {
    const url = `${api}/twirp/github.actions.results.api.v1.CacheService/FinalizeCacheEntryUpload`;
    const started = performance.now();
    const response = await fetchImpl(url, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
            "User-Agent": "@actions/cache-6.2.0"
        },
        body: JSON.stringify({ key, version, size_bytes: String(size) })
    });
    await response.text();
    return performance.now() - started;
}

async function putBlob(url: string, bytes: Uint8Array): Promise<number> {
    const started = performance.now();
    const response = await fetchImpl(url, {
        method: "PUT",
        headers: {
            "x-ms-blob-type": "BlockBlob",
            "x-ms-version": "2023-11-03",
            "Content-Type": "application/octet-stream",
            "Content-Length": String(bytes.byteLength)
        },
        body: bytes as unknown as BodyInit
    });
    await response.arrayBuffer().catch(() => undefined);
    if (!response.ok) {
        emit("upload_error", { status: response.status });
    }
    return performance.now() - started;
}

function reserveSummary(result: { url?: string; ms: number; status: number }): Record<string, unknown> {
    let blobHost: string | undefined;
    let blobPort: string | undefined;
    if (result.url) {
        const parsed = new URL(result.url);
        blobHost = parsed.hostname;
        blobPort = parsed.port;
    }
    return {
        reserveMs: round(result.ms),
        status: result.status,
        blobHost,
        blobPort,
        apiHost: base.hostname,
        sameHost: blobHost === base.hostname,
        blobUrlBytes: result.url?.length
    };
}

function tlsPhases(
    host: string,
    options: { session?: Buffer; alpn?: string[] } = {}
): Promise<Record<string, unknown>> {
    return new Promise((resolve, reject) => {
        const started = performance.now();
        let lookupMs: number | undefined;
        let connectMs: number | undefined;
        let secureMs: number | undefined;
        let session: Buffer | undefined;
        let reused: boolean | undefined;
        let alpn: string | false | null | undefined;
        let remote: string | undefined;
        let settled = false;
        const socket = tls.connect({
            host,
            port: 443,
            servername: host,
            ALPNProtocols: options.alpn ?? ["http/1.1"],
            ...(options.session ? { session: options.session } : {})
        });
        socket.on("lookup", (_err, address) => {
            lookupMs = performance.now() - started;
            remote = Array.isArray(address) ? address.join(",") : String(address);
        });
        socket.on("connect", () => {
            connectMs = performance.now() - started;
        });
        socket.on("session", value => {
            session = value;
        });
        const finish = (error?: Error) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            if (error) {
                try {
                    socket.destroy();
                } catch {
                    // ignore
                }
                reject(error);
                return;
            }
            secureMs = performance.now() - started;
            reused = socket.isSessionReused();
            alpn = socket.alpnProtocol;
            const cipher = socket.getCipher?.();
            const info = {
                host,
                lookupMs: lookupMs === undefined ? undefined : round(lookupMs),
                connectMs: connectMs === undefined ? undefined : round(connectMs),
                secureMs: round(secureMs),
                tlsOnlyMs: connectMs === undefined ? undefined : round(secureMs - connectMs),
                reused,
                alpn,
                cipher: cipher?.name,
                protocol: socket.getProtocol?.() ?? undefined,
                remote,
                hasSessionAfterHandshake: !!session
            };
            // Give TLS 1.3 a short moment to deliver the post-handshake ticket.
            setTimeout(() => {
                const withTicket = session !== undefined;
                try {
                    socket.end();
                    socket.destroy();
                } catch {
                    // ignore
                }
                resolve({ ...info, session, sessionAvailable: withTicket });
            }, 60);
        };
        socket.once("secureConnect", () => finish());
        socket.once("error", error => finish(error));
        const timer = setTimeout(() => finish(new Error("tls timeout")), 15_000);
    });
}

function curlPhases(label: string, url: string): void {
    const format = "%{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total} %{http_code}";
    const result = spawnSync(
        "curl",
        ["-sS", "-o", "/dev/null", "--connect-timeout", "10", "--max-time", "20", "-w", format, url],
        { encoding: "utf8", timeout: 25_000 }
    );
    const line = (result.stdout || "").trim().split(/\s+/);
    const nums = line.slice(0, 5).map(value => Number(value));
    emit("curl", {
        label,
        exit: result.status,
        nsLookupMs: round(nums[0] * 1000),
        connectMs: round(nums[1] * 1000),
        tlsMs: round(nums[2] * 1000),
        startTransferMs: round(nums[3] * 1000),
        totalMs: round(nums[4] * 1000),
        httpCode: line[5],
        stderr: result.stderr?.trim() || undefined
    });
}

async function flow(usePreconnect: boolean): Promise<void> {
    const started = performance.now();
    if (usePreconnect && typeof fetchImpl.preconnect === "function") {
        const result: unknown = fetchImpl.preconnect(api);
        if (result && typeof (result as Promise<unknown>).then === "function") {
            (result as Promise<unknown>).then(
                () => emit("preconnect_done", { ms: round(performance.now() - started) }),
                error => emit("preconnect_error", { error: String(error) })
            );
        }
    }
    const tag = `${process.env["GITHUB_RUN_ID"] ?? "local"}-${process.env["GITHUB_RUN_ATTEMPT"] ?? "0"}-${process.pid}-${Date.now()}`;
    const key1 = `diag-conn-${tag}-1`;
    const first = await reserve(key1);
    emit("flow_reserve", { index: 1, preconnect: usePreconnect, ...reserveSummary(first), sinceStartMs: round(performance.now() - started) });
    if (!first.url) {
        emit("raw", { raw: first.raw.slice(0, 300) });
        return;
    }
    const payload = new Uint8Array(1024);
    payload.fill(7);
    const reservedAt = performance.now();
    const upload1 = await putBlob(first.url, payload);
    emit("flow_upload", { index: 1, ms: round(upload1), uploadStartAfterReserveMs: round(performance.now() - upload1 - reservedAt) });
    const finalize1 = await finalize(key1, payload.byteLength);
    emit("flow_finalize", { index: 1, ms: round(finalize1) });

    const key2 = `diag-conn-${tag}-2`;
    const second = await reserve(key2);
    emit("flow_reserve", { index: 2, preconnect: usePreconnect, ...reserveSummary(second) });
    if (!second.url) return;
    const upload2 = await putBlob(second.url, payload);
    emit("flow_upload", { index: 2, ms: round(upload2) });
    const finalize2 = await finalize(key2, payload.byteLength);
    emit("flow_finalize", { index: 2, ms: round(finalize2) });
}

async function tlsMode(): Promise<void> {
    emit("env", {
        platform: process.platform,
        arch: process.arch,
        bun: typeof Bun !== "undefined" ? Bun.version : undefined,
        apiHost: base.hostname,
        apiProtocol: base.protocol,
        apiPort: base.port || undefined,
        cacheServiceV2: process.env["ACTIONS_CACHE_SERVICE_V2"],
        preconnect: typeof fetchImpl.preconnect,
        resultsHost: process.env["ACTIONS_RESULTS_URL"] ? new URL(process.env["ACTIONS_RESULTS_URL"]).hostname : undefined,
        cacheHost: process.env["ACTIONS_CACHE_URL"] ? new URL(process.env["ACTIONS_CACHE_URL"]).hostname : undefined
    });
    const lookupStart = performance.now();
    try {
        const result = await dns.promises.lookup(base.hostname, { all: true });
        emit("dns_lookup", {
            host: base.hostname,
            ms: round(performance.now() - lookupStart),
            addresses: result.map(item => `${item.address}/${item.family}`)
        });
    } catch (error) {
        emit("dns_error", { host: base.hostname, error: String(error) });
    }
    try {
        const cold = await tlsPhases(base.hostname);
        emit("tls", { label: "api_cold", ...cold, session: undefined });
        const second = await tlsPhases(base.hostname);
        emit("tls", { label: "api_warm_dns", ...second, session: undefined });
        const session = (cold as { session?: Buffer }).session;
        if (session) {
            const resumed = await tlsPhases(base.hostname, { session });
            emit("tls", { label: "api_resumed", ...resumed, session: undefined });
        }
    } catch (error) {
        emit("tls_error", { label: "api", error: String(error) });
    }
    const tag = `${process.env["GITHUB_RUN_ID"] ?? "local"}-${process.pid}-${Date.now()}`;
    const reserved = await reserve(`diag-conn-tls-${tag}`);
    const summary = reserveSummary(reserved);
    emit("tls_reserve", summary);
    if (reserved.url && summary.blobHost) {
        try {
            const blob = await tlsPhases(summary.blobHost as string);
            emit("tls", { label: "blob_cold", ...blob, session: undefined });
            const blobSession = (blob as { session?: Buffer }).session;
            if (blobSession) {
                const resumed = await tlsPhases(summary.blobHost as string, { session: blobSession });
                emit("tls", { label: "blob_resumed", ...resumed, session: undefined });
            }
        } catch (error) {
            emit("tls_error", { label: "blob", host: summary.blobHost, error: String(error) });
        }
    }
}

async function curlMode(): Promise<void> {
    emit("env", {
        platform: process.platform,
        arch: process.arch,
        bun: typeof Bun !== "undefined" ? Bun.version : undefined,
        apiOrigin: base.origin
    });
    for (let index = 1; index <= 3; index++) {
        curlPhases(`api_${index}`, `${base.origin}/`);
    }
    const tag = `${process.env["GITHUB_RUN_ID"] ?? "local"}-${process.pid}-${Date.now()}`;
    const reserved = await reserve(`diag-conn-curl-${tag}`);
    const summary = reserveSummary(reserved);
    emit("curl_reserve", summary);
    if (reserved.url && summary.blobHost) {
        const blobOrigin = new URL(reserved.url).origin;
        for (let index = 1; index <= 3; index++) {
            curlPhases(`blob_${index}`, `${blobOrigin}/`);
        }
        // Also time the actual signed URL with a tiny PUT to compare transfer.
        curlPhases(`blob_signed_get_1`, reserved.url);
    }
}

async function hostsMode(): Promise<void> {
    const tag = `${process.env["GITHUB_RUN_ID"] ?? "local"}-${process.env["GITHUB_RUN_ATTEMPT"] ?? "0"}-${process.pid}-${Date.now()}`;
    const hosts: string[] = [];
    const pairs: Array<{ key: string; host: string; ms: number }> = [];
    const count = Number(process.env["DIAG_HOST_COUNT"] ?? "64");
    for (let index = 1; index <= count; index++) {
        const key = `diag-conn-hosts-${tag}-${index}`;
        const reserved = await reserve(key);
        const summary = reserveSummary(reserved);
        if (typeof summary.blobHost === "string") hosts.push(summary.blobHost);
        pairs.push({ key, host: String(summary.blobHost), ms: summary.reserveMs as number });
        emit("host_reserve", { index, ...summary });
    }
    const indices = [...new Set(hosts.map(host => host.replace(/^productionresultssa(\d+)\..*$/, "$1")))].sort((a, b) => Number(a) - Number(b));
    emit("host_summary", { hosts, unique: [...new Set(hosts)], indices, pairs });
}

function startPreconnect(label: string, url: string, started: number, log: Map<string, { settledMs?: number; error?: string }>): void {
    if (typeof fetchImpl.preconnect !== "function") return;
    const entry: { settledMs?: number; error?: string } = {};
    log.set(label, entry);
    try {
        const result: unknown = fetchImpl.preconnect(url);
        if (result && typeof (result as Promise<unknown>).then === "function") {
            (result as Promise<unknown>).then(
                () => {
                    entry.settledMs = round(performance.now() - started);
                },
                error => {
                    entry.error = String(error);
                }
            );
        } else {
            entry.settledMs = round(performance.now() - started);
        }
    } catch (error) {
        entry.error = String(error);
    }
}

async function singleMode(speculative: boolean): Promise<void> {
    const started = performance.now();
    const key = `diag-conn-single-${process.env["GITHUB_RUN_ID"] ?? "local"}-${process.env["GITHUB_RUN_ATTEMPT"] ?? "0"}-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const preconnectLog = new Map<string, { settledMs?: number; error?: string }>();
    startPreconnect("api", api, started, preconnectLog);
    if (speculative) {
        const count = Number(process.env["DIAG_CANDIDATE_COUNT"] ?? "33");
        for (let index = 0; index < count; index++) {
            const host = `productionresultssa${index}.blob.core.windows.net`;
            startPreconnect(host, `https://${host}/`, started, preconnectLog);
        }
    }
    const preconnectCallMs = performance.now() - started;
    const reserved = await reserve(key);
    const reservedAt = performance.now();
    const summary = reserveSummary(reserved);
    const blobHost = typeof summary.blobHost === "string" ? summary.blobHost : "";
    const settledBeforeReserve = blobHost ? preconnectLog.get(blobHost)?.settledMs : undefined;
    const settledCountBeforeReserve = [...preconnectLog.values()].filter(item => item.settledMs !== undefined).length;
    let uploadMs = 0;
    let uploadSettled: number | undefined;
    let finalizeMs = 0;
    if (reserved.url) {
        const payload = new Uint8Array(1024);
        payload.fill(11);
        uploadMs = await putBlob(reserved.url, payload);
        uploadSettled = round(performance.now() - started);
        finalizeMs = await finalize(key, payload.byteLength);
    }
    const totalMs = performance.now() - started;
    const actualPreconnect = blobHost ? preconnectLog.get(blobHost) : undefined;
    const settledCountAtEnd = [...preconnectLog.values()].filter(item => item.settledMs !== undefined).length;
    const preconnectTimes = [...preconnectLog.values()]
        .map(item => item.settledMs)
        .filter((value): value is number => value !== undefined);
    const result = {
        speculative,
        totalMs: round(totalMs),
        reserveMs: round(reservedAt - started),
        uploadMs: round(uploadMs),
        finalizeMs: round(finalizeMs),
        uploadFinishedMs: uploadSettled,
        blobHost,
        blobIndex: blobHost ? Number(blobHost.replace(/^productionresultssa(\d+)\..*$/, "$1")) : undefined,
        candidateCount: preconnectLog.size,
        preconnectCallMs: round(preconnectCallMs),
        actualPreconnect: actualPreconnect ?? null,
        actualPreconnectSettledBeforeReserve: settledBeforeReserve,
        settledBeforeReserve,
        settledAtEnd: settledCountAtEnd,
        preconnectMaxSettledMs: preconnectTimes.length ? round(Math.max(...preconnectTimes)) : undefined,
        preconnectMinSettledMs: preconnectTimes.length ? round(Math.min(...preconnectTimes)) : undefined,
        key
    };
    console.log(`DIAG single_result ${JSON.stringify(result)}`);
}

async function specAbMode(): Promise<void> {
    const rounds = Number(process.env["DIAG_ROUNDS"] ?? "4");
    const results: Array<Record<string, unknown>> = [];
    for (let roundIndex = 1; roundIndex <= rounds; roundIndex++) {
        const order = roundIndex % 2 === 1 ? ["single", "single-spec"] : ["single-spec", "single"];
        const pair: Record<string, Record<string, unknown>> = {};
        for (const mode of order) {
            const child = Bun.spawnSync(["bun", "bench/conn-diag.ts", mode], {
                stdout: "pipe",
                stderr: "inherit",
                env: { ...process.env, DIAG_CHILD: "1" }
            });
            const text = new TextDecoder().decode(child.stdout);
            const line = text
                .split("\n")
                .reverse()
                .find(item => item.startsWith("DIAG single_result "));
            if (!line) {
                emit("spec_ab_child_failed", { round: roundIndex, mode, exit: child.exitCode });
                continue;
            }
            const parsed = JSON.parse(line.slice("DIAG single_result ".length)) as Record<string, unknown>;
            pair[mode] = parsed;
        }
        const base = pair["single"];
        const spec = pair["single-spec"];
        if (base && spec) {
            const delta = Number(spec.totalMs) - Number(base.totalMs);
            emit("spec_ab_pair", {
                round: roundIndex,
                order,
                baseTotalMs: base.totalMs,
                specTotalMs: spec.totalMs,
                deltaMs: round(delta),
                deltaPct: round((delta / Number(base.totalMs)) * 100),
                baseReserveMs: base.reserveMs,
                specReserveMs: spec.reserveMs,
                baseUploadMs: base.uploadMs,
                specUploadMs: spec.uploadMs,
                baseFinalizeMs: base.finalizeMs,
                specFinalizeMs: spec.finalizeMs,
                baseBlobIndex: base.blobIndex,
                specBlobIndex: spec.blobIndex,
                specActualPreconnect: spec.actualPreconnect,
                specSettledBeforeReserve: spec.settledBeforeReserve,
                specSettledAtEnd: spec.settledAtEnd,
                specPreconnectMaxMs: spec.preconnectMaxSettledMs
            });
            results.push({ round: roundIndex, deltaPct: round((delta / Number(base.totalMs)) * 100) });
        }
    }
    const wins = results.filter(item => Number(item.deltaPct) < 0).length;
    emit("spec_ab_summary", { pairs: results.length, wins, results });
}

async function main(): Promise<void> {
    emit("start", {
        mode,
        platform: process.platform,
        arch: process.arch,
        bun: typeof Bun !== "undefined" ? Bun.version : undefined,
        node: process.version,
        uptimeMs: round(performance.now())
    });
    if (mode === "flow") {
        await flow(false);
    } else if (mode === "flow-preconnect") {
        await flow(true);
    } else if (mode === "tls") {
        await tlsMode();
    } else if (mode === "curl") {
        await curlMode();
    } else if (mode === "hosts") {
        await hostsMode();
    } else if (mode === "single") {
        await singleMode(false);
    } else if (mode === "single-spec") {
        await singleMode(true);
    } else if (mode === "spec-ab") {
        await specAbMode();
    } else {
        throw new Error(`unknown mode ${mode}`);
    }
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
