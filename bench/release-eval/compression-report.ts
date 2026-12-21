/**
 * Summarize the `compression` diagnostic suite.
 *
 * Usage:
 *   bun bench/release-eval/compression-report.ts <compression-artifacts-dir> [--out file.md]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const targetDir = args.find((_, index) => index !== outIndex && index !== outIndex + 1);
if (!targetDir) {
    console.error("usage: compression-report.ts <compression-artifacts-dir> [--out file.md]");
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

function fmtPct(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return "–";
    return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}

function fmt2(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return "–";
    return `${value.toFixed(2)}%`;
}

const byId = new Map<string, any>();
for (const file of findFiles(targetDir, "result.json")) {
    let result: any;
    try {
        result = JSON.parse(readFileSync(file, "utf8"));
    } catch {
        continue;
    }
    if (result?.suite !== "compression" || result.failure || !result.ecosystem || !result.platform) {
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
        const variants: Record<string, { ms: number; ratio: number; bytes: number }> = {};
        const labels = (result.variants || []).map((variant: any) => variant.label as string);
        for (const label of labels) {
            const rows = (result.results || []).filter((row: any) => row.variant === label);
            if (!rows.length) continue;
            variants[label] = {
                ms: median(rows.map((row: any) => row.ms)),
                ratio: median(rows.map((row: any) => row.ratioPct)),
                bytes: median(rows.map((row: any) => row.bytes))
            };
        }
        return { id, result, variants, labels };
    });

const labels: string[] = [];
for (const item of conditions) {
    for (const label of item.labels) if (!labels.includes(label)) labels.push(label);
}
const baseline = "l3";
const runIds = [...new Set(conditions.map(item => item.result.runId).filter(Boolean))];
const lines: string[] = [];
lines.push("# v0.3 compression ratio / speed study");
lines.push("");
lines.push(
    `Conditions: ${conditions.length}, 2 rounds per variant (medians). ` +
        (runIds.length ? `Diagnostic run${runIds.length > 1 ? "s" : ""}: ${runIds.map(id => `\`${id}\``).join(", ")}. ` : "") +
        "Each condition materializes the exact uncompressed tar stream once and compresses it with zstd CLI through stdin, using the same default thread count as Save. Upload and action startup are excluded."
);
lines.push("");
lines.push("Variants:");
for (const variant of conditions[0]?.result.variants ?? []) {
    lines.push(`- \`${variant.label}\`: \`zstd ${variant.args.join(" ")}\``);
}
lines.push("");
lines.push("## Overall versus level-3 baseline");
lines.push("");
lines.push("Size saving = (baseline bytes - variant bytes) / baseline bytes; positive means smaller archive. Time change = (variant ms - baseline ms) / baseline ms; negative means faster.");
lines.push("");
lines.push("| Variant | Median ratio | Mean ratio | Median size saving vs L3 | Mean size saving | Smaller / larger conditions | Median time change | Mean time change | Faster / slower conditions |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|");
for (const label of labels) {
    const ratios = conditions
        .map(item => item.variants[label]?.ratio)
        .filter((value): value is number => Number.isFinite(value));
    const savings: number[] = [];
    const timeDeltas: number[] = [];
    let smaller = 0;
    let larger = 0;
    let faster = 0;
    let slower = 0;
    for (const item of conditions) {
        const base = item.variants[baseline];
        const current = item.variants[label];
        if (!base || !current) continue;
        const saving = ((base.bytes - current.bytes) / base.bytes) * 100;
        savings.push(saving);
        if (current.bytes < base.bytes) smaller++;
        else if (current.bytes > base.bytes) larger++;
        const timeDelta = ((current.ms - base.ms) / base.ms) * 100;
        timeDeltas.push(timeDelta);
        if (current.ms < base.ms) faster++;
        else if (current.ms > base.ms) slower++;
    }
    lines.push(
        `| ${label} | ${fmt2(median(ratios))} | ${fmt2(mean(ratios))} | ${fmtPct(median(savings))} | ${fmtPct(mean(savings))} | ` +
            `${smaller}/${larger} | ${fmtPct(median(timeDeltas))} | ${fmtPct(mean(timeDeltas))} | ${faster}/${slower} |`
    );
}
lines.push("");
lines.push("## Per-condition archive ratio (% of uncompressed tar)");
lines.push("");
lines.push("| Condition | Raw MiB | " + labels.map(label => `${label} ratio`).join(" | ") + " |");
lines.push("|---|---:|" + labels.map(() => "---:").join("|") + "|");
for (const item of conditions) {
    lines.push(
        `| ${item.id} | ${(item.result.rawBytes / 1048576).toFixed(1)} | ` +
            labels.map(label => fmt2(item.variants[label]?.ratio)).join(" | ") +
            " |"
    );
}
lines.push("");
lines.push("## Per-condition zstd wall time (ms, median of 2 rounds)");
lines.push("");
lines.push("| Condition | " + labels.map(label => label).join(" | ") + " |");
lines.push("|---|" + labels.map(() => "---:").join("|") + "|");
for (const item of conditions) {
    lines.push(
        `| ${item.id} | ` +
            labels.map(label => (Number.isFinite(item.variants[label]?.ms) ? `${Math.round(item.variants[label].ms)}` : "–")).join(" | ") +
            " |"
    );
}
lines.push("");

const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
