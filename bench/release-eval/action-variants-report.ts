/**
 * Summarize real-service action variant suites (`order-action`, `ldm-memory`).
 * Usage: bun bench/release-eval/action-variants-report.ts <artifacts-dir> [--out file.md]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const targetDir = args.find((_, index) => index !== outIndex && index !== outIndex + 1);
if (!targetDir) {
    console.error("usage: action-variants-report.ts <artifacts-dir> [--out file.md]");
    process.exit(2);
}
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
function pct(value: number): string {
    return Number.isFinite(value) ? `${value >= 0 ? "+" : ""}${value.toFixed(1)}%` : "–";
}
function ms(value: number): string {
    if (!Number.isFinite(value)) return "–";
    return Math.abs(value) >= 10000 ? `${(value / 1000).toFixed(1)}s` : `${Math.round(value)}ms`;
}
function mib(value: number): string {
    return Number.isFinite(value) ? `${(value / 1048576).toFixed(1)}` : "–";
}

const byCondition = new Map<string, any>();
for (const file of findFiles(targetDir, "result.json")) {
    let result: any;
    try {
        result = JSON.parse(readFileSync(file, "utf8"));
    } catch {
        continue;
    }
    if (
        !result ||
        result.failure ||
        !["order-action", "ldm-memory"].includes(result.suite) ||
        !result.ecosystem ||
        !result.platform
    ) {
        continue;
    }
    const id = `${result.ecosystem}-${result.platform}`;
    const previous = byCondition.get(id);
    if (!previous || String(result.finishedAt || "") > String(previous.finishedAt || "")) {
        byCondition.set(id, result);
    }
}
const results = [...byCondition.values()].sort((a, b) =>
    `${a.ecosystem}-${a.platform}`.localeCompare(`${b.ecosystem}-${b.platform}`)
);
const suite = results[0]?.suite ?? "action-variants";
const variants = (results[0]?.variants ?? []).map((v: any) => v.label);
const baseline = variants[0] ?? "fast-l3";
const lines: string[] = [];
lines.push(`# ${suite} real-service Save/Restore summary`);
lines.push("");
lines.push(`Conditions: ${results.length}. Baseline: ${baseline}. Medians across condition-round samples.`);
lines.push("");
lines.push(
    "| Variant | Samples | Archive MiB | Archive saving | Save ms | Save delta | Save CPU ms | Save RSS MiB | Restore ms | Restore delta | Restore CPU ms | Restore RSS MiB | Peak RSS MiB |"
);
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
for (const label of variants) {
    const saves: any[] = [];
    const restores: any[] = [];
    for (const result of results) {
        saves.push(...(result.saves ?? []).filter((s: any) => s.label === label && s.archiveBytes));
        restores.push(...(result.restores ?? []).filter((r: any) => r.label === label));
    }
    const baseSaves: any[] = [];
    const baseRestores: any[] = [];
    for (const result of results) {
        baseSaves.push(...(result.saves ?? []).filter((s: any) => s.label === baseline && s.archiveBytes));
        baseRestores.push(...(result.restores ?? []).filter((r: any) => r.label === baseline));
    }
    const baseBytes = median(baseSaves.map(s => s.archiveBytes));
    const bytes = median(saves.map(s => s.archiveBytes));
    const saveMs = median(saves.map(s => s.ms));
    const restoreMs = median(restores.map(r => r.ms));
    const baseSaveMs = median(baseSaves.map(s => s.ms));
    const baseRestoreMs = median(baseRestores.map(r => r.ms));
    const saveRss = median(
        saves.map(s => s.treePeakRssBytes ?? s.uploadMeta?.peakRssBytes).filter(Number.isFinite)
    );
    const restoreRss = median(
        restores
            .map(r => r.treePeakRssBytes ?? r.metrics?.peakRssBytes)
            .filter(Number.isFinite)
    );
    const saveCpu = median(
        saves
            .map(s => (s.uploadMeta?.cpuUserMs ?? 0) + (s.uploadMeta?.cpuSystemMs ?? 0))
            .filter(Number.isFinite)
    );
    const restoreCpu = median(
        restores
            .map(r => (r.metrics?.cpuUserMs ?? 0) + (r.metrics?.cpuSystemMs ?? 0))
            .filter(Number.isFinite)
    );
    lines.push(
        `| ${label} | ${saves.length} | ${mib(bytes)} | ${pct(((baseBytes - bytes) / baseBytes) * 100)} | ` +
            `${ms(saveMs)} | ${pct(((saveMs - baseSaveMs) / baseSaveMs) * 100)} | ${ms(saveCpu)} | ${mib(saveRss)} | ` +
            `${ms(restoreMs)} | ${pct(((restoreMs - baseRestoreMs) / baseRestoreMs) * 100)} | ${ms(restoreCpu)} | ${mib(restoreRss)} | ${mib(Math.max(saveRss, restoreRss))} |`
    );
}
lines.push("");
lines.push("## Per condition");
lines.push("");
lines.push("| Condition | Variant | Archive MiB | Save ms | Restore ms | Save RSS MiB | Restore RSS MiB |");
lines.push("|---|---|---:|---:|---:|---:|---:|");
for (const result of results) {
    for (const label of variants) {
        const saves = (result.saves ?? []).filter((s: any) => s.label === label);
        const restores = (result.restores ?? []).filter((r: any) => r.label === label);
        if (!saves.length && !restores.length) continue;
        const bytes = median(saves.map((s: any) => s.archiveBytes).filter(Number.isFinite));
        const saveRss = median(
            saves.map((s: any) => s.treePeakRssBytes ?? s.uploadMeta?.peakRssBytes).filter(Number.isFinite)
        );
        const restoreRss = median(
            restores
                .map((r: any) => r.treePeakRssBytes ?? r.metrics?.peakRssBytes)
                .filter(Number.isFinite)
        );
        lines.push(
            `| ${result.ecosystem}-${result.platform} | ${label} | ${mib(bytes)} | ${ms(median(saves.map((s: any) => s.ms)))} | ` +
                `${ms(median(restores.map((r: any) => r.ms)))} | ${mib(saveRss)} | ${mib(restoreRss)} |`
        );
    }
}
lines.push("");
const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
