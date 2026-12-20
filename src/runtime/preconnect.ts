/**
 * Optional fetch preconnect. Bun exposes `fetch.preconnect` to start DNS,
 * TCP and TLS setup before a request is built; Node's fetch has no such
 * helper, so every call is best-effort and ignored where unavailable.
 */
type PreconnectFetch = typeof fetch & {
    preconnect?: (url: string | URL) => void | Promise<unknown>;
};

export function preconnectUrl(url: string | undefined): void {
    if (!url || process.platform === "win32" || process.env["FAST_CACHE_PRECONNECT"] === "0") return;
    const fetchImpl = (globalThis as { fetch?: PreconnectFetch }).fetch;
    if (!fetchImpl || typeof fetchImpl.preconnect !== "function") return;
    try {
        const result: unknown = fetchImpl.preconnect(url);
        if (result && typeof (result as Promise<unknown>).catch === "function") {
            (result as Promise<unknown>).catch(() => undefined);
        }
    } catch {
        // Preconnect is only a latency hint; the request still creates its own connection.
    }
}

/** Warm the cache service connection as early as the runtime allows. */
export function preconnectCacheService(): void {
    preconnectUrl(process.env["ACTIONS_RESULTS_URL"]);
    preconnectUrl(process.env["ACTIONS_CACHE_URL"]);
}
