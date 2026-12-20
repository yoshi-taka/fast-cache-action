/**
 * Starts the save-only latency probe as early as the bundle evaluates, so the
 * result is known while resolvePaths / CreateCacheEntry are in flight.
 */
import { armUploadPreconnect, releaseUploadPreconnect } from "../cache/uploadPreconnect";

/**
 * Fragment writers are short-lived child processes spawned by the parent save;
 * they must not open speculative cache connections.
 */
if (!process.argv.includes("--write-fragment")) {
    armUploadPreconnect();
}

export { releaseUploadPreconnect };
