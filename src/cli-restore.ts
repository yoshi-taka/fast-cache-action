/**
 * Restore-only entry point. Separate from cli.ts so the Bun/Node bundle used
 * by restore actions does not carry tar encoding, the native walker source or
 * upload code.
 */
import { startupMeta } from "./runtime/startup";
import "./runtime/early-preconnect";
import * as core from "./runtime/core";
import * as metrics from "./metrics";
import { NullStateProvider, restoreImpl, StateProvider } from "./runtime/lifecycle";

const entryPerfMs = performance.now();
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
    stamp("before runMain");
    metrics.begin();
    for (const [key, value] of Object.entries(startupMeta(entryPerfMs, performance.now()))) {
        metrics.setMeta(key, value);
    }
    let code = 0;
    try {
        await restoreImpl(
            mode === "restore-only" ? new NullStateProvider() : new StateProvider(),
            false
        );
    } finally {
        metrics.mark("actionWorkDone");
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
