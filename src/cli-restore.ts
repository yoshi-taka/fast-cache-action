/**
 * Restore-only entry point. Separate from cli.ts so the Bun/Node bundle used
 * by restore actions does not carry tar encoding, the native walker source or
 * upload code.
 */
import * as core from "./runtime/core";
import * as metrics from "./metrics";
import { preconnectCacheService } from "./runtime/preconnect";
import { NullStateProvider, restoreImpl, StateProvider } from "./runtime/lifecycle";

const trace = process.env["FAST_CACHE_STARTUP_TRACE"] === "1";
const stamp = (label: string): void => {
    if (trace) process.stderr.write(`[startup] cli ${label} t=${process.uptime().toFixed(3)}s\n`);
};
stamp("entry");

async function main(): Promise<void> {
    const mode = process.argv[2] ?? process.env["FAST_CACHE_MODE"] ?? "restore";
    if (mode !== "restore" && mode !== "restore-only") {
        throw new Error(`Unknown cache action mode: ${mode}`);
    }
    preconnectCacheService();
    stamp("before runMain");
    metrics.begin();
    let code = 0;
    try {
        await restoreImpl(
            mode === "restore-only" ? new NullStateProvider() : new StateProvider(),
            false
        );
    } finally {
        metrics.finish();
        code = core.hasFailed() ? 1 : 0;
    }
    stamp("after runMain");
    process.exit(code);
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
