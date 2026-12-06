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

test("matches known upstream version hashes", () => {
    expect(getCacheVersion(["node_modules"], CompressionMethod.ZstdWithoutLong, false, "linux")).toBe(
        "7fcda33c1e1d849a13bcc06f49b9ab64efc01ca9dabe4d7a8d0d387feef4fc88"
    );
    expect(getCacheVersion(["node_modules"], CompressionMethod.ZstdWithoutLong, false, "win32")).toBe(
        "809ada9ac328ef09e7a0035d561946e904cc9cb3e1af153caf2fb96ccee78675"
    );
    expect(getCacheVersion(["path/to/cache"], CompressionMethod.Gzip, false, "linux")).toBe(
        "a923f2b503cb268cbcc22563c290db8fb8c1231beb07e81c640323a47490b493"
    );
});
