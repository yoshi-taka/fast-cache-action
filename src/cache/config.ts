import { CompressionMethod } from "../constants";

export type CacheServiceVersion = "v1" | "v2";

export function isGhes(): boolean {
    const ghUrl = new URL(process.env["GITHUB_SERVER_URL"] || "https://github.com");
    const hostname = ghUrl.hostname.trimEnd().toUpperCase();
    const isGitHubHost = hostname === "GITHUB.COM";
    const isGitHubEnterpriseCloudHost = hostname.endsWith(".GHE.COM");
    const isLocalHost = hostname.endsWith(".LOCALHOST");
    return !isGitHubHost && !isGitHubEnterpriseCloudHost && !isLocalHost;
}

export function getCacheServiceVersion(): CacheServiceVersion {
    if (isGhes()) {
        return "v1";
    }
    return process.env["ACTIONS_CACHE_SERVICE_V2"] ? "v2" : "v1";
}

export function getCacheServiceURL(): string {
    if (getCacheServiceVersion() === "v2") {
        return process.env["ACTIONS_RESULTS_URL"] || "";
    }
    return process.env["ACTIONS_CACHE_URL"] || process.env["ACTIONS_RESULTS_URL"] || "";
}

export function isFeatureAvailable(): boolean {
    if (getCacheServiceVersion() === "v2") {
        return !!process.env["ACTIONS_RESULTS_URL"];
    }
    return !!process.env["ACTIONS_CACHE_URL"];
}

const KNOWN_CACHE_MODES = ["none", "read", "write", "write-only"];

export function getCacheMode(): string {
    return (process.env["ACTIONS_CACHE_MODE"] || "").trim().toLowerCase();
}

export function isCacheReadable(mode = getCacheMode()): boolean {
    if (!KNOWN_CACHE_MODES.includes(mode)) {
        return true;
    }
    return mode === "read" || mode === "write";
}

export function isCacheWritable(mode = getCacheMode()): boolean {
    if (!KNOWN_CACHE_MODES.includes(mode)) {
        return true;
    }
    return mode === "write" || mode === "write-only";
}

export function getRuntimeToken(): string {
    const token = process.env["ACTIONS_RUNTIME_TOKEN"];
    if (!token) {
        throw new Error("Unable to get the ACTIONS_RUNTIME_TOKEN env variable");
    }
    return token;
}

export interface CacheOptions {
    lookupOnly?: boolean;
    uploadChunkSize?: number;
}

export interface RestoreResult {
    cacheKey: string;
    archiveLocation: string;
    version: string;
}

export interface SaveResult {
    cacheId: number;
}

export interface CacheClient {
    version: CacheServiceVersion;
    getCacheEntry(
        primaryKey: string,
        restoreKeys: string[],
        paths: string[],
        compressionMethod: CompressionMethod,
        enableCrossOsArchive: boolean
    ): Promise<RestoreResult | null>;
}
