/**
 * Summarize the `placement` suite (A-G tar ordering × compression configs).
 *
 * Usage:
 *   bun bench/release-eval/placement-report.ts <artifacts-dir> [--out file.md]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const targetDir = args.find((_, index) => index !== outIndex && index !== outIndex + 1);
if (!targetDir) {
    console.error("usage: placement-report.ts <artifacts-dir> [--out file.md]");
    process.exit(2);
}
const PLACEMENTS = ["A", "B", "C", "D", "E", "F", "G"] as const;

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

function fmtMs(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return "–";
    if (Math.abs(value) >= 10000) return `${(value / 1000).toFixed(1)}s`;
    return `${Math.round(value)}ms`;
}

const byId = new Map<string, any>();
for (const file of findFiles(targetDir, "result.json")) {
    let result: any;
    try {
        result = JSON.parse(readFileSync(file, "utf8"));
    } catch {
        continue;
    }
    if (result?.suite !== "placement" || result.failure || !result.ecosystem || !result.platform) {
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
        const ratio = (placement: string, config: string) =>
            median(
                (result.results || [])
                    .filter((row: any) => row.placement === placement && row.config === config)
                    .map((row: any) => row.ratioPct)
            );
        const ms = (placement: string, config: string) =>
            median(
                (result.results || [])
                    .filter((row: any) => row.placement === placement && row.config === config)
                    .map((row: any) => row.ms)
            );
        const plan = (placement: string) =>
            (result.placements || []).find((entry: any) => entry.method === placement);
        return { id, result, ratio, ms, plan };
    });

const configs = (conditions[0]?.result.configs ?? []).map((config: any) => ({
    label: config.label as string,
    kind: config.kind as string,
    level: config.level as number,
    ldm: config.ldm as number | null,
    frameMiB: config.frameMiB as number | null
}));
const runIds = [...new Set(conditions.map(item => item.result.runId).filter(Boolean))];
const lines: string[] = [];
lines.push("# v0.3 tar entry placement study (A–G)");
lines.push("");
lines.push(
    `Conditions: ${conditions.length}, ${conditions.length ? conditions[0].result.rounds || 1 : 1} round(s) per config. ` +
        (runIds.length ? `Diagnostic runs: ${runIds.map(id => `\`${id}\``).join(", ")}. ` : "") +
        "Every placement reorders the exact same raw tar bytes (headers, PAX metadata, hardlink targets, directories) using dependency-preserving topological order. Ratios are archive bytes / raw tar bytes."
);
lines.push("");
lines.push("Placement methods:");
for (const placement of PLACEMENTS) {
    const description =
        conditions
            .map(item => item.plan(placement)?.description)
            .find((value: unknown): value is string => typeof value === "string") ?? "";
    lines.push(`- **${placement}**: ${description}`);
}
lines.push("");
lines.push("## Summary by compression configuration (median across conditions)");
lines.push("");
lines.push(
    "| Configuration | " +
        PLACEMENTS.map(placement => `${placement} ratio`).join(" | ") +
        " | Best placement | Median saving vs A | Mean saving | Conditions improved |"
);
lines.push("|---|---:|" + PLACEMENTS.map(() => "---:").join("|") + "|---|---:|---:|---:|");
for (const config of configs) {
    const ratios = PLACEMENTS.map(placement =>
        median(conditions.map(item => item.ratio(placement, config.label)))
    );
    const aRatios = conditions.map(item => item.ratio("A", config.label));
    let bestPlacement = "–";
    let bestMedian = Infinity;
    let bestSaving = NaN;
    let bestMean = NaN;
    let bestImproved = 0;
    for (let i = 1; i < PLACEMENTS.length; i++) {
        const placement = PLACEMENTS[i];
        const medianRatio = ratios[i];
        if (medianRatio < bestMedian) {
            bestMedian = medianRatio;
            bestPlacement = placement;
        }
        const savings = conditions.map(item =>
            ((item.ratio("A", config.label) - item.ratio(placement, config.label)) /
                item.ratio("A", config.label)) *
            100
        );
        if (median(savings) > bestSaving || Number.isNaN(bestSaving)) {
            bestSaving = median(savings);
            bestMean = mean(savings);
            bestImproved = savings.filter(value => value > 0.01).length;
        }
    }
    lines.push(
        `| ${config.label} | ${ratios.map(fmt2).join(" | ")} | ${bestPlacement} | ` +
            `${fmtPct(bestSaving)} | ${fmtPct(bestMean)} | ${bestImproved}/${conditions.length} |`
    );
}
lines.push("");
lines.push("## Placement preparation overhead (median across conditions)");
lines.push("");
lines.push(
    "Raw creation is the baseline tar walk/write time. Placement extra is scan+fingerprint+sort+rewrite (an upper bound because production could integrate ordering into the walk); fingerprint bytes are content bytes sampled/read for F/G."
);
lines.push("");
lines.push("| Method | Raw creation | Scan | Fingerprint | Sort | Rewrite | Placement extra | Extra vs raw | Fingerprint read | Components (median) | Grouped files (median) |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
for (const placement of PLACEMENTS) {
    const plans = conditions.map(item => item.plan(placement)).filter(Boolean);
    if (!plans.length) continue;
    const raw = median(plans.map((plan: any) => plan.rawCreationMs));
    const extra = median(plans.map((plan: any) => plan.totalMs));
    const extraPct = median(
        plans.map((plan: any) =>
            plan.rawCreationMs > 0 ? (plan.totalMs / plan.rawCreationMs) * 100 : 0
        )
    );
    lines.push(
        `| ${placement} | ${fmtMs(raw)} | ${fmtMs(median(plans.map((p: any) => p.scanMs)))} | ` +
            `${fmtMs(median(plans.map((p: any) => p.fingerprintMs)))} | ` +
            `${fmtMs(median(plans.map((p: any) => p.sortMs)))} | ` +
            `${fmtMs(median(plans.map((p: any) => p.writeMs)))} | ${fmtMs(extra)} | ${fmtPct(extraPct)} | ` +
            `${(median(plans.map((p: any) => p.fingerprintBytesRead ?? 0)) / 1048576).toFixed(1)} MiB | ` +
            `${median(plans.map((p: any) => p.components ?? 0)) || "–"} | ` +
            `${median(plans.map((p: any) => p.groupedFiles ?? 0)) || "–"} |`
    );
}
lines.push("");
lines.push("## Per-condition ratios for key configurations");
lines.push("");
const keyConfigs = [
    "single-l1",
    "single-l3",
    "single-l3-long24",
    "single-l3-long27",
    "single-l3-long28",
    "single-l3-long29",
    "frames16-l3",
    "frames16-l3-long24",
    "frames32-l3",
    "frames32-l3-long25",
    "frames64-l3",
    "frames64-l3-long26"
];
for (const config of keyConfigs) {
    if (!configs.some(item => item.label === config)) continue;
    lines.push("");
    lines.push(`### ${config} (archive ratio %)`);
    lines.push("");
    lines.push("| Condition | " + PLACEMENTS.join(" | ") + " |");
    lines.push("|---|" + PLACEMENTS.map(() => "---:").join("|") + "|");
    for (const item of conditions) {
        lines.push(
            `| ${item.id} | ` +
                PLACEMENTS.map(placement => fmt2(item.ratio(placement, config))).join(" | ") +
                " |"
        );
    }
}
lines.push("");

const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
