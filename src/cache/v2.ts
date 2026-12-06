/**
 * Cache Service v2 (Twirp over JSON).
 *
 * Field names follow the proto JSON mapping used by @actions/cache
 * (`useProtoFieldName: true`), so they are snake_case on the wire.
 */
import { CompressionMethod, TWIRP_SERVICE } from "../constants";
import {
    CacheWriteDeniedError,
    FinalizeCacheError,
    HttpError,
    ReserveCacheError
} from "../errors";
import * as core from "../runtime/core";
import {
    getCacheServiceURL,
    getRuntimeToken,
    type CacheClient,
    type RestoreResult
} from "./config";
import { fetchJson } from "./http";
import { getCacheVersion } from "./version";

function twirpUrl(method: string): string {
    const base = getCacheServiceURL();
    if (!base) {
        throw new Error("Cache Service Url not found, unable to restore cache.");
    }
    return new URL(`/twirp/${TWIRP_SERVICE}/${method}`, base).href;
}

async function call<T>(method: string, body: Record<string, unknown>): Promise<T> {
    const response = await fetchJson<T>(
        twirpUrl(method),
        {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(body)
        },
        { token: getRuntimeToken(), attempts: 5, delayMs: 3000 }
    );
    return response.body;
}

export interface GetCacheEntryResponse {
    ok?: boolean;
    signed_download_url?: string;
    matched_key?: string;
}

export interface CreateCacheEntryResponse {
    ok?: boolean;
    signed_upload_url?: string;
    message?: string;
}

export interface FinalizeCacheEntryResponse {
    ok?: boolean;
    entry_id?: string;
    message?: string;
}

export const v2Client: CacheClient = {
    version: "v2",

    async getCacheEntry(
        primaryKey: string,
        restoreKeys: string[],
        paths: string[],
        compressionMethod: CompressionMethod,
        enableCrossOsArchive: boolean
    ): Promise<RestoreResult | null> {
        const version = getCacheVersion(paths, compressionMethod, enableCrossOsArchive);
        const body: Record<string, unknown> = { key: primaryKey, version };
        if (restoreKeys.length > 0) {
            body.restore_keys = restoreKeys;
        }
        let response: GetCacheEntryResponse;
        try {
            response = await call<GetCacheEntryResponse>("GetCacheEntryDownloadURL", body);
        } catch (err) {
            if (err instanceof HttpError && err.statusCode === 403 && err.message.includes("cache read denied:")) {
                throw err;
            }
            throw err;
        }
        if (!response.ok) {
            core.debug(
                `Cache not found for version ${version} of keys: ${[primaryKey, ...restoreKeys].join(", ")}`
            );
            return null;
        }
        if (!response.signed_download_url) {
            throw new Error("Cache not found.");
        }
        core.setSecret(response.signed_download_url);
        return {
            cacheKey: response.matched_key || primaryKey,
            archiveLocation: response.signed_download_url,
            version
        };
    }
};

export async function createCacheEntryV2(
    key: string,
    paths: string[],
    compressionMethod: CompressionMethod,
    enableCrossOsArchive: boolean
): Promise<{ uploadUrl: string; version: string }> {
    const version = getCacheVersion(paths, compressionMethod, enableCrossOsArchive);
    let response: CreateCacheEntryResponse;
    try {
        response = await call<CreateCacheEntryResponse>("CreateCacheEntry", { key, version });
    } catch (err) {
        const message = (err as Error).message ?? "";
        if (message.includes("cache write denied:")) {
            throw new CacheWriteDeniedError(
                `Unable to reserve cache with key ${key}. More details: ${message}`
            );
        }
        if (err instanceof HttpError) {
            throw new ReserveCacheError(
                `Unable to reserve cache with key ${key}, another job may be creating this cache.`
            );
        }
        throw new ReserveCacheError(`Unable to reserve cache with key ${key}.`);
    }
    if (!response.ok) {
        const message = response.message ?? "";
        if (message.startsWith("cache write denied:")) {
            throw new CacheWriteDeniedError(
                `Unable to reserve cache with key ${key}. More details: ${message}`
            );
        }
        if (message) {
            core.warning(`Cache reservation failed: ${message}`);
        }
        throw new ReserveCacheError(
            `Unable to reserve cache with key ${key}, another job may be creating this cache.`
        );
    }
    if (!response.signed_upload_url) {
        throw new ReserveCacheError(`Unable to reserve cache with key ${key}.`);
    }
    core.setSecret(response.signed_upload_url);
    return { uploadUrl: response.signed_upload_url, version };
}

export async function finalizeCacheEntryV2(
    key: string,
    version: string,
    sizeBytes: number
): Promise<number> {
    const response = await call<FinalizeCacheEntryResponse>("FinalizeCacheEntryUpload", {
        key,
        version,
        size_bytes: String(sizeBytes)
    });
    if (!response.ok) {
        if (response.message) {
            throw new FinalizeCacheError(response.message);
        }
        throw new Error(
            `Unable to finalize cache with key ${key}, another job may be finalizing this cache.`
        );
    }
    const id = parseInt(response.entry_id ?? "0", 10);
    return Number.isFinite(id) ? id : 0;
}
