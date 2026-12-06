/**
 * Public action contract.
 *
 * Names and string values are intentionally identical to actions/cache so that
 * workflows, state files and outputs keep working unchanged.
 */
export enum Inputs {
    Key = "key",
    Path = "path",
    RestoreKeys = "restore-keys",
    UploadChunkSize = "upload-chunk-size",
    EnableCrossOsArchive = "enableCrossOsArchive",
    FailOnCacheMiss = "fail-on-cache-miss",
    LookupOnly = "lookup-only"
}

export enum Outputs {
    CacheHit = "cache-hit",
    CachePrimaryKey = "cache-primary-key",
    CacheMatchedKey = "cache-matched-key"
}

export enum State {
    CachePrimaryKey = "CACHE_KEY",
    CacheMatchedKey = "CACHE_RESULT"
}

export enum Events {
    Key = "GITHUB_EVENT_NAME",
    Push = "push",
    PullRequest = "pull_request"
}

export const RefKey = "GITHUB_REF";

/** Archive names used by the cache service. */
export enum CacheFilename {
    Gzip = "cache.tgz",
    Zstd = "cache.tzst"
}

/**
 * Compression identifiers are part of the cache version hash. They must match
 * @actions/cache exactly.
 */
export enum CompressionMethod {
    Gzip = "gzip",
    ZstdWithoutLong = "zstd-without-long",
    Zstd = "zstd"
}

/** Salt that upstream includes in the cache version. */
export const versionSalt = "1.0";

export const TarFilename = "cache.tar";
export const ManifestFilename = "manifest.txt";

/** 10 GiB per repository cache limit. */
export const CacheFileSizeLimit = 10 * 1024 * 1024 * 1024;

/** @actions/cache user agent. Some service deployments gate on this prefix. */
export const USER_AGENT = "@actions/cache-6.2.0";

export const CacheReadDeniedMessagePrefix = "cache read denied:";
export const CacheWriteDeniedPrefix = "cache write denied:";

export const DefaultRetryAttempts = 2;
export const DefaultRetryDelayMs = 5000;

/** v2 twirp service name. */
export const TWIRP_SERVICE = "github.actions.results.api.v1.CacheService";
