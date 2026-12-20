import { CompressionMethod } from "../constants";

export type CacheServiceVersion = "v1" | "v2";

export function isGhes(): boolean {
    const server = process.env.GITHUB_SERVER_URL;
    if (!server) return false;
    const host = new URL(server).hostname.toLowerCase();
    return host !== "github.com" && ![".ghe.com", ".localhost"].some(suffix => host.endsWith(suffix));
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

/** True on a GitHub-hosted Linux runner. */
export function hostedLinuxRunner(
    env: Record<string, string | undefined> = process.env,
    platform: NodeJS.Platform = process.platform
): boolean {
    return (
        platform === "linux" &&
        env["GITHUB_ACTIONS"] === "true" &&
        env["RUNNER_ENVIRONMENT"] === "github-hosted"
    );
}

/** True on a GitHub-hosted macOS runner. */
export function hostedMacRunner(
    env: Record<string, string | undefined> = process.env,
    platform: NodeJS.Platform = process.platform
): boolean {
    return (
        platform === "darwin" &&
        env["GITHUB_ACTIONS"] === "true" &&
        env["RUNNER_ENVIRONMENT"] === "github-hosted"
    );
}

/** True on a GitHub-hosted Windows runner. */
export function hostedWindowsRunner(
    env: Record<string, string | undefined> = process.env,
    platform: NodeJS.Platform = process.platform
): boolean {
    return (
        platform === "win32" &&
        env["GITHUB_ACTIONS"] === "true" &&
        env["RUNNER_ENVIRONMENT"] === "github-hosted"
    );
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
