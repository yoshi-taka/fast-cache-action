/**
 * Summarize the `frame-ldm` suite (LDM window sweep + frame-split compatibility).
 *
 * Usage:
 *   bun bench/release-eval/frame-ldm-report.ts <artifacts-dir> [--out file.md]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const targetDir = args.find((_, index) => index !== outIndex && index !== outIndex + 1);
if (!targetDir) {
    console.error("usage: frame-ldm-report.ts <artifacts-dir> [--out file.md]");
    process.exit(2);
}
const WINDOWS = ["24", "25", "26", "27", "28", "29"] as const;
const FRAME_SIZES = [16, 32, 64] as const;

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

function fmt2(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return "–";
    return `${value.toFixed(2)}%`;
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
    if (result?.suite !== "frame-ldm" || result.failure || !result.ecosystem || !result.platform) {
        continue;
    }
    const id = `${result.ecosystem}-${result.platform}`;
    const previous = byId.get(id);
    if (!previous || String(result.finishedAt || "") > String(previous.finishedAt || "")) {
        byId.set(id, result);
    }
}

const conditions = [...byId.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, result]) => {
        const med = (predicate: (row: any) => boolean) => {
            const rows = (result.results || []).filter(predicate);
            return {
                ratio: median(rows.map((row: any) => row.ratioPct)),
                bytes: median(rows.map((row: any) => row.bytes)),
                ms: median(rows.map((row: any) => row.ms)),
                frames: median(rows.map((row: any) => row.frames))
            };
        };
        const single = (suffix: string) =>
            med((row: any) => row.kind === "single" && row.variant === `single-${suffix}`);
        const frames = (mib: number, suffix: string) =>
            med(
                (row: any) =>
                    row.kind === "frame" &&
                    row.frameMiB === mib &&
                    row.variant === `frames${mib}-${suffix}`
            );
        return { id, result, single, frames };
    });

const runIds = [...new Set(conditions.map(item => item.result.runId).filter(Boolean))];
const lines: string[] = [];
lines.push("# v0.3 LDM vs frame-split compatibility and distance window sweep");
lines.push("");
lines.push(
    `Conditions: ${conditions.length}, 2 rounds per variant (medians). ` +
        (runIds.length ? `Diagnostic run${runIds.length > 1 ? "s" : ""}: ${runIds.map(id => `\`${id}\``).join(", ")}. ` : "") +
        "Each condition materializes the exact uncompressed tar once, then compresses it with zstd CLI through stdin using production default threads. Ratios are archive bytes / raw tar bytes (lower is better). The single-stream window sweep uses `--long=24..29`; frame variants split raw tar into independent 16/32/64 MiB frames and compress each frame separately with L3 or per-frame `--long=29`."
);
lines.push("");
lines.push("## Summary (median / mean across conditions)");
lines.push("");
lines.push("| Operation | Ratio median | Ratio mean | Saving vs single L3 median | Saving vs single L3 mean |");
lines.push("|---|---:|---:|---:|---:|");
const singleL3 = conditions.map(item => item.single("l3").ratio);
lines.push(
    `| single L3 | ${fmt2(median(singleL3))} | ${fmt2(mean(singleL3))} | 0.0% | 0.0% |`
);
const summaryRows: Array<[string, (item: any) => number, (item: any) => number]> = [];
for (const window of WINDOWS) {
    summaryRows.push([
        `single long${window}`,
        item => item.single(`long${window}`).ratio,
        item => item.single("l3").ratio
    ]);
}
for (const mib of FRAME_SIZES) {
    for (const suffix of ["l3", "long29"]) {
        summaryRows.push([
            `frames${mib} ${suffix}`,
            item => item.frames(mib, suffix).ratio,
            item => item.single("l3").ratio
        ]);
    }
}
for (const [name, current, baseline] of summaryRows) {
    const currentRatios = conditions.map(current);
    const savings = conditions.map(item => ((baseline(item) - current(item)) / baseline(item)) * 100);
    lines.push(
        `| ${name} | ${fmt2(median(currentRatios))} | ${fmt2(mean(currentRatios))} | ${fmtPct(median(savings))} | ${fmtPct(mean(savings))} |`
    );
}
lines.push("");
lines.push("### LDM gain retained by frames (versus single-stream long29)");
lines.push("");
lines.push("Additional archive growth when long29 is applied per frame instead of one single-stream long29 frame; lower is better. Shows how much LDM cross-frame history is lost.");
lines.push("");
lines.push("| Frame size | Extra bytes vs single long29 (median) | Extra bytes (mean) | LDM gain on single median | LDM gain inside frames median |");
lines.push("|---:|---:|---:|---:|---:|");
for (const mib of FRAME_SIZES) {
    const lost: number[] = [];
    const singleGain: number[] = [];
    const frameGain: number[] = [];
    let ok = false;
    for (const item of conditions) {
        const base = item.single("l3").bytes;
        const sLong = item.single("long29").bytes;
        const fL3 = item.frames(mib, "l3").bytes;
        const fLong = item.frames(mib, "long29").bytes;
        if ([base, sLong, fL3, fLong].every(Number.isFinite) && base) {
            ok = true;
            lost.push(((fLong - sLong) / base) * 100);
            singleGain.push(((base - sLong) / base) * 100);
            frameGain.push(((fL3 - fLong) / fL3) * 100);
        }
    }
    if (!ok) continue;
    lines.push(
        `| ${mib} MiB | ${fmtPct(median(lost))} | ${fmtPct(mean(lost))} | ${fmtPct(median(singleGain))} | ${fmtPct(median(frameGain))} |`
    );
}
lines.push("");
lines.push("## Window sweep: single-stream ratio by `--long` window log");
lines.push("");
lines.push("Window log 24/25/26/27/28/29 = 16/32/64/128/256/512 MiB window radius; marginal drops indicate useful similarity at that distance range.");
lines.push("");
lines.push("| Condition | L3 | long24 | long25 | long26 | long27 | long28 | long29 |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|");
for (const item of conditions) {
    lines.push(
        `| ${item.id} | ${fmt2(item.single("l3").ratio)} | ${WINDOWS.map(window => fmt2(item.single(`long${window}`).ratio)).join(" | ")} |`
    );
}
lines.push("");
lines.push("## Frame compatibility: single vs independent frames");
lines.push("");
lines.push("| Condition | single L3 | single long29 | frames16 L3 | frames16 long29 | frames32 L3 | frames32 long29 | frames64 L3 | frames64 long29 |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|");
for (const item of conditions) {
    lines.push(
        `| ${item.id} | ${fmt2(item.single("l3").ratio)} | ${fmt2(item.single("long29").ratio)} | ` +
            FRAME_SIZES.map(
                mib =>
                    `${fmt2(item.frames(mib, "l3").ratio)} | ${fmt2(item.frames(mib, "long29").ratio)}`
            ).join(" | ") +
            " |"
    );
}
lines.push("");

const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
