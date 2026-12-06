import * as core from "./runtime/core";
import * as metrics from "./metrics";
import { restoreImpl } from "./restoreImpl";
import { saveImpl } from "./saveImpl";
import { NullStateProvider, StateProvider } from "./stateProvider";

export type RunMode = "restore" | "save" | "restore-only" | "save-only";

/**
 * One process entry point shared by the compiled binary, the Bun bundle and
 * the Node fallback. Returns the process exit code instead of calling exit so
 * the caller can flush metrics first.
 */
export async function runMain(mode: RunMode): Promise<number> {
    metrics.begin();
    try {
        switch (mode) {
            case "restore":
                await restoreImpl(new StateProvider(), false);
                break;
            case "restore-only":
                await restoreImpl(new NullStateProvider(), false);
                break;
            case "save":
                await saveImpl(new StateProvider());
                break;
            case "save-only":
                await saveImpl(new NullStateProvider());
                break;
            default:
                core.setFailed(`Unknown cache action mode: ${mode}`);
        }
    } finally {
        metrics.finish();
    }
    return core.hasFailed() ? 1 : 0;
}

export function modeFromArgv(argv: string[] = process.argv): RunMode {
    const value = argv[2] ?? process.env["FAST_CACHE_MODE"] ?? "restore";
    if (value === "restore" || value === "save" || value === "restore-only" || value === "save-only") {
        return value;
    }
    throw new Error(`Unknown cache action mode: ${value}`);
}
