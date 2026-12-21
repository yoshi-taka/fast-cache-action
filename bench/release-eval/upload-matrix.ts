/**
 * Upload-only matrix on the real cache service: isolate block size and
 * upload concurrency from tar generation and compression, with several
 * alternating rounds so random storage shard assignment averages out.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import * as path from "node:path";

import { AzureBlockSink } from "../../src/cache/http";
import { createCacheEntryV2, finalizeCacheEntryV2 } from "../../src/cache/v2";
import { CompressionMethod } from "../../src/constants";

const work = process.env.RUNNER_TEMP || process.env.TMPDIR || "/tmp";
const diagDir = path.join(work, "diag-results");
mkdirSync(diagDir, { recursive: true });
const platform =
    process.platform === "darwin"
        ? "macos"
        : process.platform === "win32"
          ? "windows"
          : process.platform;
const runId = process.env.GITHUB_RUN_ID || "local";
const runAttempt = process.env.GITHUB_RUN_ATTEMPT || "1";
const rounds = Math.max(1, Number(process.env.UPLOAD_MATRIX_ROUNDS || "5"));
const MiB = 1024 * 1024;
const ARCHIVE_BYTES = 256 * MiB;
const CHUNK = 4 * MiB;
const keyPrefix = `diag-${runId}-${runAttempt}-uploadmatrix-${platform}`;
const cachePath = path.join(work, "upload-matrix-cache");

interface Variant {
    label: string;
    blockSize: number;
    concurrency: number;
}

const variants: Variant[] = [
    { label: "4m-c8", blockSize: 4 * MiB, concurrency: 8 },
    { label: "4m-c16", blockSize: 4 * MiB, concurrency: 16 },
    { label: "4m-c32", blockSize: 4 * MiB, concurrency: 32 },
    { label: "4m-c64", blockSize: 4 * MiB, concurrency: 64 },
    { label: "8m-c16", blockSize: 8 * MiB, concurrency: 16 },
    { label: "8m-c32", blockSize: 8 * MiB, concurrency: 32 }
];

async function deleteCacheKey(key: string): Promise<void> {
    const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
    const repository = process.env.GITHUB_REPOSITORY;
    if (!token || !repository) return;
    const apiBase = process.env.GITHUB_API_URL || "https://api.github.com";
    const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "fast-cache-action-upload-matrix"
    };
    for (let attempt = 0; attempt < 5; attempt++) {
        try {
            const response = await fetch(
                `${apiBase}/repos/${repository}/actions/caches?per_page=100&key=${encodeURIComponent(key)}`,
                { headers }
            );
            if (!response.ok) return;
            const body = (await response.json()) as { actions_caches?: Array<{ id: number; key: string }> };
            const matches = (body.actions_caches || []).filter(item => item.key === key);
            if (matches.length === 0) {
                if (attempt < 4) {
                    await new Promise(resolve => setTimeout(resolve, 300));
                    continue;
                }
                return;
            }
            for (const match of matches) {
                await fetch(`${apiBase}/repos/${repository}/actions/caches/${match.id}`, {
                    method: "DELETE",
                    headers
                }).catch(() => undefined);
            }
            return;
        } catch {
            return;
        }
    }
}

async function main(): Promise<void> {
    const payload = Buffer.alloc(CHUNK, 0x5a);
    const rows: any[] = [];
    for (let round = 1; round <= rounds; round++) {
        const ordered = round % 2 === 1 ? variants : [...variants].reverse();
        for (const variant of ordered) {
            const key = `${keyPrefix}-${variant.label}-r${round}`;
            const reserveStart = performance.now();
            const reservation = await createCacheEntryV2(
                key,
                [cachePath],
                CompressionMethod.ZstdWithoutLong,
                false
            );
            const reserveMs = Math.round(performance.now() - reserveStart);
            let shardHost = "";
            try {
                shardHost = new URL(reservation.uploadUrl).hostname;
            } catch {
                // leave empty
            }
            const sink = new AzureBlockSink(reservation.uploadUrl, {
                blockSize: variant.blockSize,
                concurrency: variant.concurrency,
                startedAt: performance.now()
            });
            const uploadStart = performance.now();
            const blockCount = Math.ceil(ARCHIVE_BYTES / variant.blockSize);
            let remaining = ARCHIVE_BYTES;
            for (let block = 0; block < blockCount; block++) {
                let left = Math.min(variant.blockSize, remaining);
                while (left > 0) {
                    const take = Math.min(CHUNK, left);
                    await sink.write(take === CHUNK ? payload : payload.subarray(0, take), {
                        owned: true
                    });
                    left -= take;
                }
                remaining -= Math.min(variant.blockSize, remaining);
            }
            await sink.finish();
            const uploadMs = Math.round(performance.now() - uploadStart);
            const finalizeStart = performance.now();
            await finalizeCacheEntryV2(key, reservation.version, ARCHIVE_BYTES);
            const finalizeMs = Math.round(performance.now() - finalizeStart);
            const internal = sink as any;
            const requests = (internal.ids?.length ?? 0) + 1;
            rows.push({
                label: variant.label,
                shardHost,
                blockSize: variant.blockSize,
                concurrency: variant.concurrency,
                round,
                reserveMs,
                uploadMs,
                finalizeMs,
                totalMs: reserveMs + uploadMs + finalizeMs,
                archiveBytes: ARCHIVE_BYTES,
                requests,
                uploadRequestMs: internal.uploadRequestMs ?? null,
                firstUploadMs: internal.firstUploadAt
                    ? internal.firstUploadAt - (internal.startedAt ?? 0)
                    : null,
                mbPerSec: Math.round(ARCHIVE_BYTES / MiB / (uploadMs / 1000))
            });
            console.log(
                `upload-matrix ${variant.label} r${round}: upload=${uploadMs}ms (${rows[rows.length - 1].mbPerSec} MiB/s) reserve=${reserveMs} finalize=${finalizeMs} requests=${requests}`
            );
            await deleteCacheKey(key);
        }
    }
    const out = {
        schema: 1,
        suite: "upload-matrix",
        ecosystem: "synthetic",
        platform,
        runId,
        runAttempt,
        archiveBytes: ARCHIVE_BYTES,
        rounds,
        variants,
        rows
    };
    writeFileSync(path.join(diagDir, "result.json"), JSON.stringify(out, null, 2) + "\n");
}
await main().catch(error => {
    writeFileSync(
        path.join(diagDir, "result.json"),
        JSON.stringify(
            {
                schema: 1,
                suite: "upload-matrix",
                ecosystem: "synthetic",
                platform,
                failure: String(error?.stack || error)
            },
            null,
            2
        ) + "\n"
    );
    console.error(error);
    process.exitCode = 1;
});
