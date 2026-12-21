/**
 * Summarize the real-service `restore-parallel` diagnostic suite.
 *
 * Usage:
 *   bun bench/release-eval/restore-parallel-report.ts <artifacts-dir> [--out file.md]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const targetDir = args.find((_, index) => index !== outIndex && index !== outIndex + 1);
if (!targetDir) {
    console.error("usage: restore-parallel-report.ts <artifacts-dir> [--out file.md]");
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
    if (result?.suite !== "restore-parallel" || result.failure || !result.ecosystem || !result.platform) {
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
        const ms = (archive: string, variant: string, round?: number) =>
            median(
                (result.results || [])
                    .filter(
                        (row: any) =>
                            row.archive === archive &&
                            row.variant === variant &&
                            (round === undefined || row.round === round)
                    )
                    .map((row: any) => row.ms)
            );
        return { id, result, ms };
    });

const archives = ["single", "16", "32", "64"] as const;
const variantsByArchive: Record<string, string[]> = {
    single: ["current"],
    "16": ["current", "par2", "par4"],
    "32": ["current", "par2", "par4"],
    "64": ["current", "par4"]
};
const runIds = [...new Set(conditions.map(item => item.result.runId).filter(Boolean))];
const lines: string[] = [];
lines.push("# v0.3 real-service parallel restore validation");
lines.push("");
lines.push(
    `Conditions: ${conditions.length}, 2 alternating rounds per restore variant. ` +
        (runIds.length ? `Diagnostic run${runIds.length > 1 ? "s" : ""}: ${runIds.map(id => `\`${id}\``).join(", ")}. ` : "") +
        "The branch action performs the real cache-service lookup/download/restore; the archive entry is reused for all restore variants of a frame size and deleted afterward. Positive speedup = faster than current restore on the same archive."
);
lines.push("");
lines.push("## Summary versus current restore on the same archive");
lines.push("");
lines.push("| Archive | Variant | Median speedup | Mean speedup | Condition wins/losses | Sample wins/losses | Current median ms | Variant median ms |");
lines.push("|---|---|---:|---:|---:|---:|---:|---:|");
for (const archive of archives) {
    const variants = variantsByArchive[archive];
    for (const variant of variants) {
        if (variant === "current") continue;
        const speedups: number[] = [];
        let sampleWins = 0;
        let sampleLosses = 0;
        let conditionWins = 0;
        let conditionLosses = 0;
        for (const item of conditions) {
            let wins = 0;
            let losses = 0;
            for (const round of [1, 2]) {
                const base = item.ms(archive, "current", round);
                const value = item.ms(archive, variant, round);
                if (!Number.isFinite(base) || !Number.isFinite(value) || !base) continue;
                const speedup = ((base - value) / base) * 100;
                speedups.push(speedup);
                if (speedup > 0) {
                    sampleWins++;
                    wins++;
                } else if (speedup < 0) {
                    sampleLosses++;
                    losses++;
                }
            }
            if (wins > losses) conditionWins++;
            else if (losses > wins) conditionLosses++;
        }
        lines.push(
            `| ${archive} | ${variant} | ${fmtPct(median(speedups))} | ${fmtPct(mean(speedups))} | ` +
                `${conditionWins}/${conditionLosses} | ${sampleWins}/${sampleLosses} | ` +
                `${fmtMs(median(conditions.map(item => item.ms(archive, "current"))))} | ` +
                `${fmtMs(median(conditions.map(item => item.ms(archive, variant))))} |`
        );
    }
}
lines.push("");
lines.push("## Current restore on single-stream baseline");
lines.push("");
lines.push("| Condition | Single current | 16 current | 32 current | 64 current | Archive 16 frames | Archive 32 frames | Archive 64 frames |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|");
for (const item of conditions) {
    const frames = (label: string) =>
        (item.result.archives || []).find((entry: any) => entry.label === label)?.frames ?? "–";
    lines.push(
        `| ${item.id} | ${fmtMs(item.ms("single", "current"))} | ${fmtMs(item.ms("16", "current"))} | ` +
            `${fmtMs(item.ms("32", "current"))} | ${fmtMs(item.ms("64", "current"))} | ` +
            `${frames("16")} | ${frames("32")} | ${frames("64")} |`
    );
}
for (const archive of ["16", "32", "64"] as const) {
    const variants = variantsByArchive[archive];
    lines.push("");
    lines.push(`## Per-condition restore action: ${archive} MiB frames (ms, median of 2 rounds)`);
    lines.push("");
    lines.push("| Condition | " + variants.join(" | ") + " |");
    lines.push("|---|" + variants.map(() => "---:").join("|") + "|");
    for (const item of conditions) {
        lines.push(
            `| ${item.id} | ` +
                variants.map(variant => fmtMs(item.ms(archive, variant))).join(" | ") +
                " |"
        );
    }
}
lines.push("");

const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
