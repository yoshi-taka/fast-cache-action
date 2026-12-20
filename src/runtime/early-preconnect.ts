/**
 * Side-effect module imported before the rest of the save/restore graph so
 * the cache-service connection setup starts as soon as the bundle evaluates.
 */
const fetchImpl = (globalThis as {
    fetch?: typeof fetch & { preconnect?: (value: string | URL) => void | Promise<unknown> };
}).fetch;
if (process.platform !== "win32" && process.env["FAST_CACHE_PRECONNECT"] !== "0" && fetchImpl && typeof fetchImpl.preconnect === "function") {
    for (const key of ["ACTIONS_RESULTS_URL", "ACTIONS_CACHE_URL"]) {
        const url = process.env[key];
        if (!url) continue;
        try {
            const result: unknown = fetchImpl.preconnect(url);
            if (result && typeof (result as Promise<unknown>).catch === "function") {
                (result as Promise<unknown>).catch(() => undefined);
            }
        } catch {
            // Preconnect is only a latency hint.
        }
    }
}
