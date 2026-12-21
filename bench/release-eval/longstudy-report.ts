/**
 * Summarize the `longstudy` action save+restore comparison.
 *
 * Usage:
 *   bun bench/release-eval/longstudy-report.ts <longstudy-artifacts-dir> [--out file.md]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const targetDir = args.find((_, index) => index !== outIndex && index !== outIndex + 1);
if (!targetDir) {
    console.error("usage: longstudy-report.ts <longstudy-artifacts-dir> [--out file.md]");
    process.exit(2);
}
const LABELS = ["fast-l3", "fast-long27", "fast-long28", "fast-long29"] as const;
const BASELINE = "fast-l3";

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

function fmtMs(value: number): string {
    if (!Number.isFinite(value)) return "–";
    if (Math.abs(value) >= 10000) return `${(value / 1000).toFixed(1)}s`;
    return `${Math.round(value)}ms`;
}

function fmtPct(value: number): string {
    if (!Number.isFinite(value)) return "–";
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
    if (result?.suite !== "longstudy" || result.failure || !result.ecosystem || !result.platform) {
        continue;
    }
    const id = `${result.ecosystem}-${result.platform}`;
    const previous = byId.get(id);
    if (!previous || String(result.finishedAt || "") > String(previous.finishedAt || "")) {
        byId.set(id, result);
    }
}

const rows = [...byId.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, result]) => {
        const med = (kind: "saves" | "restores", label: string, field: string) => {
            const items = (result[kind] || []).filter((item: any) => item.label === label);
            return median(items.map((item: any) => item[field]));
        };
        const stats: Record<string, { save: number; restore: number; bytes: number }> = {};
        for (const label of LABELS) {
            stats[label] = {
                save: med("saves", label, "ms"),
                restore: med("restores", label, "ms"),
                bytes: med("saves", label, "archiveBytes")
            };
        }
        return { id, result, stats };
    });

const runIds = [...new Set(rows.map(row => row.result.runId).filter(Boolean))];
const lines: string[] = [];
lines.push("# v0.3 LDM actual Save + Restore validation");
lines.push("");
lines.push(
    `Conditions: ${rows.length} × 2 rounds. ` +
        (runIds.length ? `Diagnostic run${runIds.length > 1 ? "s" : ""}: ${runIds.map(id => `\`${id}\``).join(", ")}. ` : "") +
        "The branch action was run with default level 3 (`fast-l3`) and `FAST_CACHE_ZSTD_LONG=27/29`, with the same warmed source and a stats-checked restore after every save."
);
lines.push("");
lines.push("## Summary versus default L3");
lines.push("");
lines.push("Archive saving = (baseline bytes − variant bytes)/baseline; positive is smaller. Time delta = (variant − baseline)/baseline; negative is faster. Medians/means are pooled paired condition-round deltas.");
lines.push("");
lines.push("| Variant | Save median delta | Save mean delta | Save wins/losses | Restore median delta | Restore mean delta | Restore wins/losses | Archive saving median | Archive saving mean |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|");
for (const label of LABELS) {
    if (label === BASELINE) continue;
    const saveDeltas: number[] = [];
    const restoreDeltas: number[] = [];
    const sizeSavings: number[] = [];
    let saveWins = 0;
    let saveLosses = 0;
    let restoreWins = 0;
    let restoreLosses = 0;
    for (const row of rows) {
        for (const round of [1, 2]) {
            const baseSave = row.result.saves.find((item: any) => item.label === BASELINE && item.round === round);
            const varSave = row.result.saves.find((item: any) => item.label === label && item.round === round);
            if (baseSave && varSave) {
                const delta = ((varSave.ms - baseSave.ms) / baseSave.ms) * 100;
                saveDeltas.push(delta);
                if (delta < 0) saveWins++;
                else if (delta > 0) saveLosses++;
                if (baseSave.archiveBytes && varSave.archiveBytes) {
                    sizeSavings.push(((baseSave.archiveBytes - varSave.archiveBytes) / baseSave.archiveBytes) * 100);
                }
            }
            const baseRestore = row.result.restores.find((item: any) => item.label === BASELINE && item.round === round);
            const varRestore = row.result.restores.find((item: any) => item.label === label && item.round === round);
            if (baseRestore && varRestore) {
                const delta = ((varRestore.ms - baseRestore.ms) / baseRestore.ms) * 100;
                restoreDeltas.push(delta);
                if (delta < 0) restoreWins++;
                else if (delta > 0) restoreLosses++;
            }
        }
    }
    lines.push(
        `| ${label} | ${fmtPct(median(saveDeltas))} | ${fmtPct(mean(saveDeltas))} | ${saveWins}/${saveLosses} | ` +
            `${fmtPct(median(restoreDeltas))} | ${fmtPct(mean(restoreDeltas))} | ${restoreWins}/${restoreLosses} | ` +
            `${fmtPct(median(sizeSavings))} | ${fmtPct(mean(sizeSavings))} |`
    );
}
lines.push("");
lines.push("## Per-condition action save / restore (median of 2 rounds)");
lines.push("");
lines.push("| Condition | Save L3 | Save long27 | Save long28 | Save long29 | Bytes saving long27 | Bytes saving long28 | Bytes saving long29 | Restore L3 | Restore long27 | Restore long28 | Restore long29 |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
for (const row of rows) {
    const base = row.stats[BASELINE];
    const l27 = row.stats["fast-long27"];
    const l28 = row.stats["fast-long28"];
    const l29 = row.stats["fast-long29"];
    const saving = (value: number) =>
        base.bytes && value ? fmtPct(((base.bytes - value) / base.bytes) * 100) : "–";
    lines.push(
        `| ${row.id} | ${fmtMs(base.save)} | ${fmtMs(l27.save)} | ${fmtMs(l28.save)} | ${fmtMs(l29.save)} | ` +
            `${saving(l27.bytes)} | ${saving(l28.bytes)} | ${saving(l29.bytes)} | ` +
            `${fmtMs(base.restore)} | ${fmtMs(l27.restore)} | ${fmtMs(l28.restore)} | ${fmtMs(l29.restore)} |`
    );
}
lines.push("");

const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
