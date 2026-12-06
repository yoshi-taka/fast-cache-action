import * as core from "./runtime/core";

import { Events, Inputs, State } from "./constants";
import { saveCache as defaultSaveCache } from "./cache/save";
import { CacheWriteDeniedError, FinalizeCacheError, HttpError, ReserveCacheError } from "./errors";
import {
    IStateProvider,
    NullStateProvider,
    StateProvider
} from "./stateProvider";
import * as utils from "./utils/actionUtils";

let uncaughtHandlerInstalled = false;

function installUncaughtHandler(): void {
    if (uncaughtHandlerInstalled) {
        return;
    }
    uncaughtHandlerInstalled = true;
    // Catch and log any unhandled exceptions (for example from a file read
    // that races with an upload). A cache save failure must not fail the job.
    process.on("uncaughtException", e => utils.logWarning(e.message));
}

export interface SaveDeps {
    saveCache: typeof defaultSaveCache;
    isCacheFeatureAvailable: typeof utils.isCacheFeatureAvailable;
}

const defaultDeps: SaveDeps = {
    saveCache: defaultSaveCache,
    isCacheFeatureAvailable: utils.isCacheFeatureAvailable
};

export async function saveImpl(
    stateProvider: IStateProvider,
    deps: SaveDeps = defaultDeps
): Promise<number | void> {
    installUncaughtHandler();
    let cacheId = -1;
    try {
        if (!deps.isCacheFeatureAvailable()) {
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

        // If restore stored a primary key in state, reuse that.
        // Otherwise re-evaluate from inputs (save-only action).
        const primaryKey =
            stateProvider.getState(State.CachePrimaryKey) ||
            core.getInput(Inputs.Key);

        if (!primaryKey) {
            utils.logWarning(`Key is not specified.`);
            return;
        }

        const restoredKey = stateProvider.getCacheState();

        if (utils.isExactKeyMatch(primaryKey, restoredKey)) {
            core.info(
                `Cache hit occurred on the primary key ${primaryKey}, not saving cache.`
            );
            return;
        }

        const cachePaths = utils.getInputAsArray(Inputs.Path, {
            required: true
        });

        const enableCrossOsArchive = utils.getInputAsBool(
            Inputs.EnableCrossOsArchive
        );

        cacheId = await deps.saveCache(
            cachePaths,
            primaryKey,
            { uploadChunkSize: utils.getInputAsInt(Inputs.UploadChunkSize) },
            enableCrossOsArchive
        );

        if (cacheId != -1) {
            core.info(`Cache saved with key: ${primaryKey}`);
        }
    } catch (error: unknown) {
        const typed = error as Error;
        if (typed instanceof ReserveCacheError && !(typed instanceof CacheWriteDeniedError)) {
            core.info(`Failed to save: ${typed.message}`);
        } else if (typed instanceof FinalizeCacheError) {
            core.warning(typed.message);
        } else if (typed instanceof HttpError && typeof typed.statusCode === "number" && typed.statusCode >= 500) {
            core.error(`Failed to save: ${typed.message}`);
        } else {
            utils.logWarning(typed.message);
        }
    }
    return cacheId;
}

export async function saveOnlyRun(
    earlyExit?: boolean | undefined,
    deps?: SaveDeps
): Promise<void> {
    try {
        const cacheId = await saveImpl(new NullStateProvider(), deps);
        if (cacheId === -1) {
            core.debug(`Cache was not saved.`);
        }
    } catch (err) {
        console.error(err);
        if (earlyExit) {
            process.exit(1);
        }
    }

    if (earlyExit) {
        process.exit(0);
    }
}

export async function saveRun(
    earlyExit?: boolean | undefined,
    deps?: SaveDeps
): Promise<void> {
    try {
        await saveImpl(new StateProvider(), deps);
    } catch (err) {
        console.error(err);
        if (earlyExit) {
            process.exit(1);
        }
    }

    if (earlyExit) {
        process.exit(0);
    }
}
