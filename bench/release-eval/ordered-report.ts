/**
 * Summarize `ordered` single-pass writer artifacts.
 * Usage: bun bench/release-eval/ordered-report.ts <artifacts-dir> [--out file.md]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const targetDir = args.find((_, index) => index !== outIndex && index !== outIndex + 1);
if (!targetDir) {
    console.error("usage: ordered-report.ts <artifacts-dir> [--out file.md]");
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
const byId = new Map<string, any>();
for (const file of findFiles(targetDir, "result.json")) {
    let result: any;
    try {
        result = JSON.parse(readFileSync(file, "utf8"));
    } catch {
        continue;
    }
    if (result?.suite !== "ordered" || result.failure || !result.ecosystem || !result.platform) continue;
    const id = `${result.ecosystem}-${result.platform}`;
    const previous = byId.get(id);
    if (!previous || String(result.finishedAt || "") > String(previous.finishedAt || "")) {
        byId.set(id, result);
    }
}
const results = [...byId.values()].sort((a, b) =>
    `${a.ecosystem}-${a.platform}`.localeCompare(`${b.ecosystem}-${b.platform}`)
);
const modes = (results[0]?.modes ?? []).map((m: any) => m.label);
const configs = (results[0]?.configs ?? []).map((c: any) => c.label);
const lines: string[] = [];
lines.push("# Single-pass ordered writer study");
lines.push("");
lines.push(
    `Conditions: ${results.length}. The ordered writer builds a metadata index (native walker on Linux, JS walk on other hosts) and streams the tar directly; no intermediate raw tar is written. Generation is measured into a null sink; write includes writing the raw tar to disk for compression comparisons.`
);
lines.push("");
lines.push("| Mode | Gen ms | Write ms | Write MiB/s | Raw MiB | " + configs.map(c => `${c} ratio`).join(" | "));
lines.push("|---|---:|---:|---:|---:|" + configs.map(() => "---:").join("|") + "|");
for (const mode of modes) {
    const entries = results
        .map(result => result.modes?.find((m: any) => m.label === mode))
        .filter(Boolean);
    const ratios = configs.map(config => {
        const values = results.map(result => {
            const row = result.results?.find((r: any) => r.mode === mode && r.config === config);
            return row?.ratioPct;
        }).filter((v): v is number => typeof v === "number");
        return `${median(values).toFixed(2)}%`;
    });
    lines.push(
        `| ${mode} | ${Math.round(median(entries.map((e: any) => e.genMs)))} | ` +
            `${Math.round(median(entries.map((e: any) => e.writeMs)))} | ` +
            `${median(entries.map((e: any) => e.writeMiBPerSec)).toFixed(1)} | ` +
            `${median(entries.map((e: any) => e.rawBytes / 1048576)).toFixed(0)} | ` +
            ratios.join(" | ") +
            " |"
    );
}
lines.push("");
lines.push("## Per condition (median ratios, generation/write ms)");
lines.push("");
for (const result of results) {
    lines.push(`### ${result.ecosystem}-${result.platform}`);
    lines.push("");
    lines.push("| Mode | Gen ms | Write ms | " + configs.join(" | ") + " |");
    lines.push("|---|---:|---:|" + configs.map(() => "---:").join("|") + "|");
    for (const mode of modes) {
        const entry = result.modes?.find((m: any) => m.label === mode);
        const ratios = configs.map(config => {
            const row = result.results?.find((r: any) => r.mode === mode && r.config === config);
            return row ? `${row.ratioPct}%` : "–";
        });
        lines.push(
            `| ${mode} | ${entry?.genMs ?? "–"} | ${entry?.writeMs ?? "–"} | ${ratios.join(" | ")} |`
        );
    }
    lines.push("");
}
const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
