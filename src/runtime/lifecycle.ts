/**
 * Restore and save lifecycle for the cache action.
 *
 * This module owns the workflow-facing contract around the streaming cache
 * implementation: inputs, outputs, state, exact-match detection and the
 * non-fatal save failure policy.
 */
import * as core from "./core";
import * as metrics from "../metrics";
import { isFeatureAvailable } from "../cache/config";
import { restoreCache } from "../cache/restore";
import { saveCache } from "../cache/save";
import {
    CacheWriteDeniedError,
    FinalizeCacheError,
    HttpError,
    ReserveCacheError
} from "../errors";

/** Public input names. Kept as literals so this module has no constants dependency. */
const InputPath = "path";
const InputKey = "key";
const InputRestoreKeys = "restore-keys";
const InputUploadChunkSize = "upload-chunk-size";
const InputEnableCrossOsArchive = "enableCrossOsArchive";
const InputFailOnCacheMiss = "fail-on-cache-miss";
const InputLookupOnly = "lookup-only";

/** Public output names. */
const OutputCacheHit = "cache-hit";
const OutputCachePrimaryKey = "cache-primary-key";
const OutputCacheMatchedKey = "cache-matched-key";

/** Public state names shared with actions/cache. */
const StateCacheKey = "CACHE_KEY";
const StateCacheResult = "CACHE_RESULT";

const RefKey = "GITHUB_REF";

export type RestoreCacheFn = (
    paths: string[],
    primaryKey: string,
    restoreKeys?: string[],
    options?: { lookupOnly?: boolean },
    enableCrossOsArchive?: boolean
) => Promise<string | undefined>;

export type SaveCacheFn = (
    paths: string[],
    key: string,
    options?: { uploadChunkSize?: number },
    enableCrossOsArchive?: boolean
) => Promise<number>;

export interface RestoreDependencies {
    isCacheFeatureAvailable?: () => boolean | Promise<boolean>;
    restoreCache?: RestoreCacheFn;
}

export interface SaveDependencies {
    isCacheFeatureAvailable?: () => boolean | Promise<boolean>;
    saveCache?: SaveCacheFn;
}

/** Minimal state surface used by the lifecycle. */
export interface CacheStateProvider {
    saveState(name: string, value: string): void;
    getState(name: string): string;
}

/**
 * State goes through the runner's GITHUB_STATE file and STATE_* environment.
 * Used by the combined restore/save action.
 */
export class StateProvider implements CacheStateProvider {
    saveState(name: string, value: string): void {
        core.saveState(name, value);
    }

    getState(name: string): string {
        return core.getState(name);
    }
}

/**
 * State-less variant used by the restore-only and save-only sub-actions.
 * Restore publishes the values as outputs instead; save ignores them and uses
 * the key input.
 */
export class NullStateProvider implements CacheStateProvider {
    saveState(name: string, value: string): void {
        if (name === StateCacheKey) {
            core.setOutput(OutputCachePrimaryKey, value);
        } else if (name === StateCacheResult && value) {
            core.setOutput(OutputCacheMatchedKey, value);
        }
    }

    getState(): string {
        return "";
    }
}

function getInputAsArray(name: string, options?: core.InputOptions): string[] {
    const entries: string[] = [];
    for (const raw of core.getInput(name, options).split("\n")) {
        const item = raw.startsWith("!") ? "!" + raw.slice(1).trim() : raw.trim();
        if (item) entries.push(item);
    }
    return entries;
}

function getBooleanInput(name: string): boolean {
    // Actions booleans are case-insensitive; anything but "true" is false.
    return core.getInput(name).toLowerCase() === "true";
}

function isExactKeyMatch(primaryKey: string, matchedKey: string): boolean {
    // "accent" compares accents but ignores case, like the cache key contract.
    return matchedKey.localeCompare(primaryKey, undefined, { sensitivity: "accent" }) === 0;
}

function hasRef(): boolean {
    if (process.env[RefKey]) return true;
    core.warning("Caching requires a branch or tag ref.");
    return false;
}

function logSaveFailure(error: unknown): void {
    const typed = error as { message?: string };
    const message = typed?.message ?? String(error);
    if (error instanceof CacheWriteDeniedError) {
        core.warning(`Failed to save cache: ${message}`);
    } else if (error instanceof ReserveCacheError) {
        core.info(`Cache save was not reserved: ${message}`);
    } else if (error instanceof FinalizeCacheError) {
        core.warning(`Failed to finalize cache: ${message}`);
    } else if (error instanceof HttpError && (error.statusCode ?? 0) >= 500) {
        core.error(`Failed to save cache: ${message}`);
    } else {
        core.warning(`Failed to save cache: ${message}`);
    }
}

const onUncaughtException = (error: unknown): void => {
    const typed = error as { message?: string };
    core.warning(`Uncaught exception during cache save: ${typed?.message ?? String(error)}`);
};

function registerSaveExceptionHandler(): void {
    if (!process.listeners("uncaughtException").includes(onUncaughtException)) {
        process.on("uncaughtException", onUncaughtException);
    }
}

/**
 * Restore a cache entry.
 *
 * The primary key is recorded before the lookup so the post save step can
 * reuse it. A hit publishes cache-hit (true only for an exact match); a miss
 * leaves cache-hit unset unless fail-on-cache-miss is enabled.
 */
export async function restoreImpl(
    stateProvider: CacheStateProvider,
    earlyExit = false,
    deps: RestoreDependencies = {}
): Promise<string | undefined> {
    try {
        return await lookup(stateProvider, deps);
    } catch (error) {
        core.setFailed(error instanceof Error ? error : String(error));
        if (earlyExit) process.exit(1);
    }
}

async function lookup(stateProvider: CacheStateProvider, deps: RestoreDependencies) {
    const isAvailable = deps.isCacheFeatureAvailable ?? isFeatureAvailable;
    const restore = deps.restoreCache ?? restoreCache;

    if (!(await isAvailable())) {
        core.warning("Cache service is not available. Skipping restore.");
        core.setOutput(OutputCacheHit, "false");
        return;
    }

    if (!hasRef()) return;

    const primaryKey = core.getInput(InputKey, { required: true });
    stateProvider.saveState(StateCacheKey, primaryKey);
    const cachePaths = getInputAsArray(InputPath, { required: true });
    const restoreKeys = getInputAsArray(InputRestoreKeys);
    const lookupOnly = getBooleanInput(InputLookupOnly);
    const failOnCacheMiss = getBooleanInput(InputFailOnCacheMiss);
    const crossOs = getBooleanInput(InputEnableCrossOsArchive);
    const matchedKey = await restore(cachePaths, primaryKey, restoreKeys, { lookupOnly }, crossOs);

    if (!matchedKey) {
        if (failOnCacheMiss) {
            throw new Error(`No cache entry was found for key: ${primaryKey}`);
        } else {
            core.info(`Cache not found for key: ${primaryKey}`);
        }
        return;
    }

    stateProvider.saveState(StateCacheResult, matchedKey);
    const exact = isExactKeyMatch(primaryKey, matchedKey);
    core.setOutput(OutputCacheHit, exact ? "true" : "false");
    core.info(exact ? `Cache hit for: ${matchedKey}` : `Cache hit for restore-key: ${matchedKey}`);
    return matchedKey;
}

/**
 * Save a cache entry.
 *
 * The restored primary key wins over the key input, and an exact primary hit
 * suppresses the save. Failures are reported but never fail the job; they
 * return -1 instead.
 */
export async function saveImpl(
    stateProvider: CacheStateProvider,
    deps: SaveDependencies = {}
): Promise<number | undefined> {
    registerSaveExceptionHandler();
    try {
        return await upload(stateProvider, deps);
    } catch (error) {
        logSaveFailure(error);
        return -1;
    }
}

async function upload(stateProvider: CacheStateProvider, deps: SaveDependencies) {
    const isAvailable = deps.isCacheFeatureAvailable ?? isFeatureAvailable;
    const save = deps.saveCache ?? saveCache;
    metrics.start("save.lifecycle");

    if (!(await isAvailable())) {
        metrics.end("save.lifecycle");
        core.warning("Cache service is not available. Skipping save.");
        return;
    }
    if (!hasRef()) {
        metrics.end("save.lifecycle");
        return;
    }

    const primaryKey = stateProvider.getState(StateCacheKey) || core.getInput(InputKey);
    if (!primaryKey) {
        metrics.end("save.lifecycle");
        core.info("No cache key was found. Skipping save.");
        return;
    }

    const matchedKey = stateProvider.getState(StateCacheResult);
    if (matchedKey && isExactKeyMatch(primaryKey, matchedKey)) {
        metrics.end("save.lifecycle");
        core.info(`Cache hit occurred on the primary key ${primaryKey}. Not saving cache.`);
        return;
    }

    const cachePaths = getInputAsArray(InputPath, { required: true });
    const crossOs = getBooleanInput(InputEnableCrossOsArchive);
    const uploadChunkSize = core.getIntInput(InputUploadChunkSize);
    metrics.end("save.lifecycle");
    const cacheId = await save(cachePaths, primaryKey, { uploadChunkSize }, crossOs);
    if (cacheId !== -1) core.info(`Cache saved successfully (id ${cacheId}).`);
    return cacheId;
}
