// These wire values also participate in cache version hashing.
export enum CompressionMethod {
    Gzip = "gzip",
    ZstdWithoutLong = "zstd-without-long",
    Zstd = "zstd"
}

export const versionSalt = "1.0";
export const CacheFileSizeLimit = 10 * 1024 ** 3;
export const TWIRP_SERVICE = "github.actions.results.api.v1.CacheService";
export const USER_AGENT = "@actions/cache-6.2.0";

export const DefaultRetryAttempts = 2;
export const DefaultRetryDelayMs = 5000;
export const CacheReadDeniedMessagePrefix = "cache read denied:";
export const CacheWriteDeniedPrefix = "cache write denied:";
