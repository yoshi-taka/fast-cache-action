/**
 * Summarize the `pdecompress` diagnostic suite.
 *
 * Usage:
 *   bun bench/release-eval/pdecompress-report.ts <pdec-artifacts-dir> [--out file.md]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const targetDir = args.find((_, index) => index !== outIndex && index !== outIndex + 1);
if (!targetDir) {
    console.error("usage: pdecompress-report.ts <pdec-artifacts-dir> [--out file.md]");
    process.exit(2);
}
const FRAME_LABELS = ["16", "32", "64"] as const;
const CONCURRENCIES = [1, 2, 4, 8] as const;

function findFiles(root: string, name: string): string[] {
    const found: string[] = [];
    const visit = (dir: string): void => {
        let entries: string[];
        try {
            entries = readdirSync(dir);
        } catch {
            return;
        }
        for (const entry of entries) {
            const full = path.join(dir, entry);
            let info;
            try {
                info = statSync(full);
            } catch {
                continue;
            }
            if (info.isDirectory()) visit(full);
            else if (entry === name) found.push(full);
        }
    };
    visit(root);
    return found;
}

function median(values: number[]): number {
    if (!values.length) return NaN;
    const sorted = [...values].sort((a, b) => a - b);
    if (sorted.length === 1) return sorted[0];
    const rank = ((sorted.length - 1) * 50) / 100;
    const lo = Math.floor(rank);
    const hi = Math.ceil(rank);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (rank - lo);
}

function mean(values: number[]): number {
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : NaN;
}

function fmtMs(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return "–";
    if (Math.abs(value) >= 10000) return `${(value / 1000).toFixed(1)}s`;
    return `${Math.round(value)}ms`;
}

function fmtPct(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return "–";
    return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}

const byId = new Map<string, any>();
for (const file of findFiles(targetDir, "result.json")) {
    let result: any;
    try {
        result = JSON.parse(readFileSync(file, "utf8"));
    } catch {
        continue;
    }
    if (result?.suite !== "pdecompress" || result.failure || !result.ecosystem || !result.platform) {
        continue;
    }
    const id = `${result.ecosystem}-${result.platform}`;
    const previous = byId.get(id);
    if (!previous || String(result.finishedAt || "") > String(previous.finishedAt || "")) {
        byId.set(id, result);
    }
}

interface Medians {
    A: Record<string, number>;
    B: Record<string, Record<number, number>>;
    C: Record<string, Record<number, number>>;
    frames: Record<string, number>;
    archiveBytes: Record<string, number>;
}

const conditions = [...byId.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, result]) => {
        const medians: Medians = { A: {}, B: {}, C: {}, frames: {}, archiveBytes: {} };
        for (const item of result.archives || []) {
            medians.archiveBytes[item.label] = item.fileBytes;
            if (typeof item.frames === "number") medians.frames[item.label] = item.frames;
        }
        const msFor = (archive: string, mode: string, concurrency: number | null) => {
            const rows = (result.results || []).filter(
                (row: any) =>
                    row.archive === archive &&
                    row.mode === mode &&
                    (concurrency === null ? row.concurrency === null : row.concurrency === concurrency)
            );
            return median(rows.map((row: any) => row.ms));
        };
        for (const archive of ["single", ...FRAME_LABELS]) {
            const ms = msFor(archive, "A", null);
            if (Number.isFinite(ms)) medians.A[archive] = ms;
        }
        for (const archive of FRAME_LABELS) {
            medians.B[archive] = {};
            medians.C[archive] = {};
            for (const concurrency of CONCURRENCIES) {
                const b = msFor(archive, "B", concurrency);
                const c = msFor(archive, "C", concurrency);
                if (Number.isFinite(b)) medians.B[archive][concurrency] = b;
                if (Number.isFinite(c)) medians.C[archive][concurrency] = c;
            }
        }
        return {
            id,
            result,
            medians
        };
    });

const runIds = [...new Set(conditions.map(item => item.result.runId).filter(Boolean))];
const lines: string[] = [];
lines.push("# v0.3 parallel decompression study");
lines.push("");
lines.push(
    `Conditions: ${conditions.length} × 2 rounds per configuration. ` +
        (runIds.length ? `Diagnostic run${runIds.length > 1 ? "s" : ""}: ${runIds.map(id => `\`${id}\``).join(", ")}. ` : "") +
        "Each condition creates single/16/32/64 MiB archives with the current Save path once, downloads them to a local file, deletes the cache entry, then times local decode/extract only."
);
lines.push("");
lines.push("Modes and grids:");
lines.push("");
lines.push("- `A`: current single zstd decompressor streaming the whole archive into the existing `TarExtractor` writer (same configuration as production restore aside from action/network overhead).");
lines.push("- `B`: parallel per-frame zstd decode in persistent worker threads (`node:zlib zstdDecompressSync`), decompressed output discarded in the worker (decompression ceiling; no writer, no output transfer).");
lines.push("- `C`: parallel per-frame zstd decode in the same worker pool, returned output emitted strictly in archive order into the existing `TarExtractor` writer.");
lines.push("- Frame sizes 16/32/64 MiB; parallel concurrency 1/2/4/8. `A` is also measured on the single-stream archive as the default-path reference.");
lines.push("");
lines.push("## Summary: speedup versus A on the same frame archive");
lines.push("");
lines.push("Positive = faster than A on the same 16/32/64 MiB archive. Condition value is median of 2 rounds; aggregate is across conditions.");
lines.push("");
lines.push("| Frame | Concurrency | B median speedup | B mean | B wins | C median speedup | C mean | C wins | B median ms | C median ms | A median ms |");
lines.push("|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
for (const archive of FRAME_LABELS) {
    for (const concurrency of CONCURRENCIES) {
        const bDeltas: number[] = [];
        const cDeltas: number[] = [];
        let bWins = 0;
        let cWins = 0;
        for (const { medians } of conditions) {
            const base = medians.A[archive];
            const b = medians.B[archive]?.[concurrency];
            const c = medians.C[archive]?.[concurrency];
            if (!Number.isFinite(base)) continue;
            if (Number.isFinite(b)) {
                const speedup = ((base - b) / base) * 100;
                bDeltas.push(speedup);
                if (b < base) bWins++;
            }
            if (Number.isFinite(c)) {
                const speedup = ((base - c) / base) * 100;
                cDeltas.push(speedup);
                if (c < base) cWins++;
            }
        }
        const bTimes = conditions
            .map(item => item.medians.B[archive]?.[concurrency])
            .filter((value): value is number => Number.isFinite(value));
        const cTimes = conditions
            .map(item => item.medians.C[archive]?.[concurrency])
            .filter((value): value is number => Number.isFinite(value));
        const aTimes = conditions
            .map(item => item.medians.A[archive])
            .filter((value): value is number => Number.isFinite(value));
        lines.push(
            `| ${archive} | ${concurrency} | ${fmtPct(median(bDeltas))} | ${fmtPct(mean(bDeltas))} | ${bWins}/${bDeltas.length} | ` +
                `${fmtPct(median(cDeltas))} | ${fmtPct(mean(cDeltas))} | ${cWins}/${cDeltas.length} | ` +
                `${fmtMs(median(bTimes))} | ${fmtMs(median(cTimes))} | ${fmtMs(median(aTimes))} |`
        );
    }
}
lines.push("");
lines.push("## A reference: single-stream vs framed archives (single decompressor + writer)");
lines.push("");
lines.push("| Condition | A single | A 16 | A 32 | A 64 | B-window | C-window |");
lines.push("|---|---:|---:|---:|---:|---:|---:|");
for (const { id, medians } of conditions) {
    lines.push(
        `| ${id} | ${fmtMs(medians.A.single)} | ${fmtMs(medians.A["16"])} | ${fmtMs(medians.A["32"])} | ${fmtMs(medians.A["64"])} | ` +
            `${medians.frames["16"] ?? "–"} | ${medians.frames["32"] ?? "–"} | ${medians.frames["64"] ?? "–"} |`
    );
}
for (const archive of FRAME_LABELS) {
    lines.push("");
    lines.push(`## Per-condition times: ${archive} MiB frames (ms, median of 2 rounds)`);
    lines.push("");
    lines.push("| Condition | A | B c1 | B c2 | B c4 | B c8 | C c1 | C c2 | C c4 | C c8 | C c4 / A |");
    lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
    for (const { id, medians } of conditions) {
        const a = medians.A[archive];
        const ratio = Number.isFinite(a) && Number.isFinite(medians.C[archive]?.[4])
            ? ((medians.C[archive][4] - a) / a) * 100
            : NaN;
        lines.push(
            `| ${id} | ${fmtMs(a)} | ${CONCURRENCIES.map(c => fmtMs(medians.B[archive]?.[c])).join(" | ")} | ` +
                `${CONCURRENCIES.map(c => fmtMs(medians.C[archive]?.[c])).join(" | ")} | ${fmtPct(ratio)} |`
        );
    }
}
lines.push("");

const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
