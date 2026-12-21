/**
 * Earliest timestamps for the action process, used by cold-start diagnostics.
 * Imported first by the restore/save entry points so module evaluation order
 * puts this capture before the rest of the bundle.
 */
export const startupMarks = {
    timeOriginMs: performance.timeOrigin,
    firstModulePerfMs: performance.now(),
    firstModuleEpochMs: performance.timeOrigin + performance.now()
};

function envMs(name: string): number | undefined {
    const raw = process.env[name];
    if (raw === undefined || raw === "") return undefined;
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? value : undefined;
}

function roundMs(value: number): number {
    return Math.round(value * 10) / 10;
}

/**
 * Produce meta fields relative to the harness spawn epoch when available, or
 * relative to the runtime process start otherwise. All values are milliseconds.
 */
export function startupMeta(entryPerfMs: number, beginPerfMs: number): Record<string, number> {
    const spawn = envMs("FAST_CACHE_SPAWN_EPOCH_MS");
    const bootstrapLoaded = envMs("FAST_CACHE_BOOTSTRAP_LOADED_MS");
    const bootstrapHandoff = envMs("FAST_CACHE_BOOTSTRAP_HANDOFF_MS");
    const base = spawn ?? startupMarks.timeOriginMs;
    const nowEpoch = startupMarks.timeOriginMs + beginPerfMs;
    const out: Record<string, number> = {};
    if (bootstrapLoaded !== undefined) {
        out["startupSpawnToBootstrapLoadedMs"] = roundMs(bootstrapLoaded - base);
        out["startupBootstrapLoadedToHandoffMs"] =
            bootstrapHandoff !== undefined ? roundMs(bootstrapHandoff - bootstrapLoaded) : 0;
    } else {
        out["startupSpawnToBootstrapLoadedMs"] = 0;
        out["startupBootstrapLoadedToHandoffMs"] = 0;
    }
    if (bootstrapHandoff !== undefined) {
        out["startupHandoffToRuntimeMs"] = roundMs(startupMarks.timeOriginMs - bootstrapHandoff);
    } else {
        out["startupHandoffToRuntimeMs"] = 0;
    }
    out["startupRuntimeToFirstModuleMs"] = roundMs(startupMarks.firstModulePerfMs);
    out["startupFirstModuleToEntryMs"] = roundMs(entryPerfMs - startupMarks.firstModulePerfMs);
    out["startupEntryToMetricsBeginMs"] = roundMs(beginPerfMs - entryPerfMs);
    out["startupSpawnToMetricsBeginMs"] = roundMs(nowEpoch - base);
    return out;
}
