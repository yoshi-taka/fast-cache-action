import { createHash } from "node:crypto";
import { accessSync, constants, statSync } from "node:fs";
import * as path from "node:path";

function sha256Hex(value: string): string {
    const BunCrypto = (globalThis as {
        Bun?: { CryptoHasher?: new (algorithm: string) => { update(data: string): { digest(encoding: string): string } } };
    }).Bun?.CryptoHasher;
    if (BunCrypto) {
        try {
            return new BunCrypto("sha256").update(value).digest("hex");
        } catch {
            // fall through to node:crypto
        }
    }
    return createHash("sha256").update(value).digest("hex");
}

import { CompressionMethod, versionSalt } from "../constants";

/**
 * Cache version algorithm from @actions/cache. This value is part of the
 * service lookup key; any difference is a cache miss.
 */
export function getCacheVersion(
    paths: string[],
    compressionMethod?: CompressionMethod,
    enableCrossOsArchive = false,
    platform: NodeJS.Platform = process.platform
): string {
    const components = paths.slice();
    if (compressionMethod) {
        components.push(compressionMethod);
    }
    if (platform === "win32" && !enableCrossOsArchive) {
        components.push("windows-only");
    }
    components.push(versionSalt);
    return sha256Hex(components.join("|"));
}

function findExecutable(name: string): string | undefined {
    const pathValue = process.env["PATH"] ?? "";
    const separator = process.platform === "win32" ? ";" : ":";
    const suffixes =
        process.platform === "win32"
            ? (process.env["PATHEXT"] ?? ".EXE;.CMD;.BAT;.COM").split(";")
            : [""];
    for (const dir of pathValue.split(separator)) {
        if (!dir) {
            continue;
        }
        for (const suffix of suffixes) {
            const candidate = path.join(dir, `${name}${suffix}`);
            try {
                const stat = statSync(candidate);
                if (!stat.isFile()) {
                    continue;
                }
                if (process.platform !== "win32") {
                    accessSync(candidate, constants.X_OK);
                }
                return candidate;
            } catch {
                // keep looking
            }
        }
    }
    return undefined;
}

/**
 * Upstream chooses zstd when a `zstd` executable is on PATH, otherwise gzip.
 * We never execute it, we only reproduce the same version decision so that
 * caches written by either implementation remain mutually readable.
 */
export function detectCompressionMethod(): CompressionMethod {
    const override = (process.env["FAST_CACHE_COMPRESSION"] ?? "").trim().toLowerCase();
    if (override === "gzip") {
        return CompressionMethod.Gzip;
    }
    if (override === "zstd" || override === "zstd-without-long") {
        return CompressionMethod.ZstdWithoutLong;
    }
    const which = (globalThis as { Bun?: { which?: (name: string) => string | null } }).Bun?.which;
    if (typeof which === "function") {
        try {
            if (which("zstd")) {
                return CompressionMethod.ZstdWithoutLong;
            }
            return CompressionMethod.Gzip;
        } catch {
            // fall through to the PATH scan
        }
    }
    return findExecutable("zstd") ? CompressionMethod.ZstdWithoutLong : CompressionMethod.Gzip;
}

export function cacheFileName(method: CompressionMethod): string {
    return method === CompressionMethod.Gzip ? "cache.tgz" : "cache.tzst";
}
