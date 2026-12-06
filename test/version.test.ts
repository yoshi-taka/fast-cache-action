import { createHash } from "node:crypto";
import { expect, test } from "bun:test";

import { CompressionMethod } from "../src/constants";
import { detectCompressionMethod, getCacheVersion } from "../src/cache/version";

function expected(components: string[]): string {
    return createHash("sha256").update(components.join("|")).digest("hex");
}

test("matches the upstream cache version algorithm", () => {
    const paths = ["node_modules", "dist"];
    expect(getCacheVersion(paths, CompressionMethod.ZstdWithoutLong, false, "linux")).toBe(
        expected([...paths, "zstd-without-long", "1.0"])
    );
    expect(getCacheVersion(paths, CompressionMethod.Gzip, false, "linux")).toBe(
        expected([...paths, "gzip", "1.0"])
    );
});

test("adds windows-only on Windows unless cross-os is enabled", () => {
    const paths = ["node_modules"];
    expect(getCacheVersion(paths, CompressionMethod.ZstdWithoutLong, false, "win32")).toBe(
        expected([...paths, "zstd-without-long", "windows-only", "1.0"])
    );
    expect(getCacheVersion(paths, CompressionMethod.ZstdWithoutLong, true, "win32")).toBe(
        expected([...paths, "zstd-without-long", "1.0"])
    );
});

test("an absent compression method is not included", () => {
    expect(getCacheVersion(["a"], undefined, false, "linux")).toBe(expected(["a", "1.0"]));
});

test("compression override is honoured", () => {
    const previous = process.env["FAST_CACHE_COMPRESSION"];
    try {
        process.env["FAST_CACHE_COMPRESSION"] = "gzip";
        expect(detectCompressionMethod()).toBe(CompressionMethod.Gzip);
        process.env["FAST_CACHE_COMPRESSION"] = "zstd";
        expect(detectCompressionMethod()).toBe(CompressionMethod.ZstdWithoutLong);
    } finally {
        if (previous === undefined) {
            delete process.env["FAST_CACHE_COMPRESSION"];
        } else {
            process.env["FAST_CACHE_COMPRESSION"] = previous;
        }
    }
});
