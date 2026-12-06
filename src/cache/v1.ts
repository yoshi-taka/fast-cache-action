/**
 * Legacy `_apis/artifactcache` client (v1, used on GHES and when the v2
 * feature flag is absent).
 */
import { CompressionMethod, USER_AGENT } from "../constants";
import { CacheWriteDeniedPrefix } from "../constants";
import { CacheWriteDeniedError, HttpError, ReserveCacheError } from "../errors";
import * as core from "../runtime/core";
import { fetchJson, joinBase } from "./http";
import { getCacheServiceURL, getRuntimeToken, type CacheClient, type RestoreResult } from "./config";
import { getCacheVersion } from "./version";

function apiUrl(resource: string): string {
    const base = getCacheServiceURL();
    if (!base) {
        throw new Error("Cache Service Url not found, unable to restore cache.");
    }
    return joinBase(base, `_apis/artifactcache/${resource}`);
}

const ACCEPT = "application/json;api-version=6.0-preview.1";

export interface CacheEntryResponse {
    cacheKey?: string;
    archiveLocation?: string;
    [key: string]: unknown;
}

export const v1Client: CacheClient = {
    version: "v1",

    async getCacheEntry(
        primaryKey: string,
        restoreKeys: string[],
        paths: string[],
        compressionMethod: CompressionMethod,
        enableCrossOsArchive: boolean
    ): Promise<RestoreResult | null> {
        const keys = [primaryKey, ...restoreKeys];
        const version = getCacheVersion(paths, compressionMethod, enableCrossOsArchive);
        const resource = `cache?keys=${encodeURIComponent(keys.join(","))}&version=${version}`;
        const response = await fetchJson<CacheEntryResponse>(
            apiUrl(resource),
            { method: "GET" },
            {
                token: getRuntimeToken(),
                headers: { Accept: ACCEPT },
                attempts: 2
            }
        );
        if (response.status === 204) {
            return null;
        }
        const archiveLocation = response.body.archiveLocation;
        if (!archiveLocation) {
            const message = `Cache service responded with ${response.status}`;
            if (response.status === 403 && response.text.includes("cache read denied:")) {
                throw new HttpError(response.text, response.status);
            }
            throw new Error(message);
        }
        core.setSecret(archiveLocation);
        return {
            cacheKey: response.body.cacheKey ?? "",
            archiveLocation,
            version
        };
    }
};

export interface V1Reservation {
    cacheId: number;
    version: string;
}

export async function reserveCacheV1(
    key: string,
    paths: string[],
    compressionMethod: CompressionMethod,
    enableCrossOsArchive: boolean,
    cacheSize?: number
): Promise<V1Reservation> {
    const version = getCacheVersion(paths, compressionMethod, enableCrossOsArchive);
    const body: Record<string, unknown> = { key, version };
    if (cacheSize !== undefined) {
        body.cacheSize = cacheSize;
    }
    let response;
    try {
        response = await fetchJson<{ cacheId?: number; message?: string }>(
            apiUrl("caches"),
            {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: ACCEPT },
                body: JSON.stringify(body)
            },
            { token: getRuntimeToken(), attempts: 2 }
        );
    } catch (err) {
        if (err instanceof HttpError && err.message.includes(CacheWriteDeniedPrefix)) {
            throw new CacheWriteDeniedError(
                `Unable to reserve cache with key ${key}. More details: ${err.message}`
            );
        }
        if (err instanceof HttpError && err.statusCode === 400) {
            throw new ReserveCacheError(err.message);
        }
        if (err instanceof HttpError && err.statusCode !== undefined) {
            throw new ReserveCacheError(
                `Unable to reserve cache with key ${key}, another job may be creating this cache.`
            );
        }
        throw err;
    }
    if (!response.body.cacheId) {
        throw new ReserveCacheError(
            `Unable to reserve cache with key ${key}, another job may be creating this cache. More details: ${response.body.message ?? ""}`
        );
    }
    return { cacheId: response.body.cacheId, version };
}

export async function commitCacheV1(cacheId: number, size: number): Promise<void> {
    const response = await fetchJson<unknown>(
        apiUrl(`caches/${cacheId}`),
        {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: ACCEPT },
            body: JSON.stringify({ size })
        },
        { token: getRuntimeToken(), attempts: 2 }
    );
    if (response.status < 200 || response.status >= 300) {
        throw new Error(`Cache service responded with ${response.status} during commit cache.`);
    }
}

export function chunkUploadUrl(cacheId: number): string {
    return apiUrl(`caches/${cacheId}`);
}

export { USER_AGENT };
