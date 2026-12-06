import * as core from "./runtime/core";

import { Events, Inputs, Outputs, State } from "./constants";
import { restoreCache as defaultRestoreCache } from "./cache/restore";
import {
    IStateProvider,
    NullStateProvider,
    StateProvider
} from "./stateProvider";
import * as utils from "./utils/actionUtils";

export interface RestoreDeps {
    restoreCache: typeof defaultRestoreCache;
    isCacheFeatureAvailable: typeof utils.isCacheFeatureAvailable;
}

const defaultDeps: RestoreDeps = {
    restoreCache: defaultRestoreCache,
    isCacheFeatureAvailable: utils.isCacheFeatureAvailable
};

export async function restoreImpl(
    stateProvider: IStateProvider,
    earlyExit?: boolean | undefined,
    deps: RestoreDeps = defaultDeps
): Promise<string | undefined> {
    try {
        if (!deps.isCacheFeatureAvailable()) {
            core.setOutput(Outputs.CacheHit, "false");
            return;
        }

        if (!utils.isValidEvent()) {
            utils.logWarning(
                `Event Validation Error: The event type ${
                    process.env[Events.Key]
                } is not supported because it's not tied to a branch or tag ref.`
            );
            return;
        }

        const primaryKey = core.getInput(Inputs.Key, { required: true });
        stateProvider.setState(State.CachePrimaryKey, primaryKey);

        const restoreKeys = utils.getInputAsArray(Inputs.RestoreKeys);
        const cachePaths = utils.getInputAsArray(Inputs.Path, {
            required: true
        });
        const enableCrossOsArchive = utils.getInputAsBool(
            Inputs.EnableCrossOsArchive
        );
        const failOnCacheMiss = utils.getInputAsBool(Inputs.FailOnCacheMiss);
        const lookupOnly = utils.getInputAsBool(Inputs.LookupOnly);

        const cacheKey = await deps.restoreCache(
            cachePaths,
            primaryKey,
            restoreKeys,
            { lookupOnly },
            enableCrossOsArchive
        );

        if (!cacheKey) {
            // `cache-hit` is intentionally not set to `false` here to preserve
            // existing behavior (actions/cache#1466).
            if (failOnCacheMiss) {
                throw new Error(
                    `Failed to restore cache entry. Exiting as fail-on-cache-miss is set. Input key: ${primaryKey}`
                );
            }
            core.info(
                `Cache not found for input keys: ${[
                    primaryKey,
                    ...restoreKeys
                ].join(", ")}`
            );
            return;
        }

        stateProvider.setState(State.CacheMatchedKey, cacheKey);

        const isExactKeyMatch = utils.isExactKeyMatch(
            core.getInput(Inputs.Key, { required: true }),
            cacheKey
        );

        core.setOutput(Outputs.CacheHit, isExactKeyMatch.toString());
        if (lookupOnly) {
            core.info(`Cache found and can be restored from key: ${cacheKey}`);
        } else {
            core.info(`Cache restored from key: ${cacheKey}`);
        }

        return cacheKey;
    } catch (error: unknown) {
        core.setFailed((error as Error).message);
        if (earlyExit) {
            process.exit(1);
        }
    }
}

async function run(
    stateProvider: IStateProvider,
    earlyExit: boolean | undefined,
    deps?: RestoreDeps
): Promise<void> {
    await restoreImpl(stateProvider, earlyExit, deps);

    if (earlyExit) {
        process.exit(0);
    }
}

export async function restoreOnlyRun(
    earlyExit?: boolean | undefined,
    deps?: RestoreDeps
): Promise<void> {
    await run(new NullStateProvider(), earlyExit, deps);
}

export async function restoreRun(
    earlyExit?: boolean | undefined,
    deps?: RestoreDeps
): Promise<void> {
    await run(new StateProvider(), earlyExit, deps);
}
