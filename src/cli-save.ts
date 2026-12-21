/**
 * Save-only entry point. Separate from cli.ts so the Bun/Node bundle used by
 * save actions does not carry the restore parser and download graph.
 */
import { startupMeta } from "./runtime/startup";
import "./runtime/early-preconnect";
import * as core from "./runtime/core";
import * as metrics from "./metrics";
import { NullStateProvider, saveImpl, StateProvider } from "./runtime/lifecycle";
import { releaseUploadPreconnect } from "./cache/uploadPreconnect";

const entryPerfMs = performance.now();
const trace = process.env["FAST_CACHE_STARTUP_TRACE"] === "1";
const stamp = (label: string): void => {
    if (trace) process.stderr.write(`[startup] cli ${label} t=${process.uptime().toFixed(3)}s\n`);
};
stamp("entry");

async function main(): Promise<void> {
    const fragmentIndex = process.argv.indexOf("--write-fragment");
    if (fragmentIndex >= 0) {
        const output = process.argv[fragmentIndex + 1];
        const workspace = process.argv[fragmentIndex + 2];
        const roots = process.argv.slice(fragmentIndex + 3);
        const { writeFragment } = await import("./archive/fragment");
        await writeFragment(output, workspace, roots);
        return;
    }
    const entry = process.argv[1];
    process.env["FAST_CACHE_FRAGMENT_SCRIPT"] =
        entry && /\.[cm]?[jt]s$/.test(entry) ? entry : "";
    process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
    const mode = process.argv[2] ?? process.env["FAST_CACHE_MODE"] ?? "save";
    if (mode !== "save" && mode !== "save-only") {
        throw new Error(`Unknown cache action mode: ${mode}`);
    }
    stamp("before runMain");
    metrics.begin();
    for (const [key, value] of Object.entries(startupMeta(entryPerfMs, performance.now()))) {
        metrics.setMeta(key, value);
    }
    let code = 0;
    try {
        await saveImpl(mode === "save-only" ? new NullStateProvider() : new StateProvider());
    } finally {
        releaseUploadPreconnect();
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
