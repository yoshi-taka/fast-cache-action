/**
 * Report the range-variant restore comparison (A baseline vs B/C/D/E/F and
 * combinations). Expects downloaded artifacts containing diag-lvl-* saves and
 * diag-ranges-* range-variant-restore results.
 * Usage: bun bench/release-eval/range-variant-report.ts <artifacts-dir> [out.md]
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("usage: range-variant-report.ts <artifacts-dir> [out.md]");
const outFile = process.argv[3];

const med = (values: number[]): number => {
    const sorted = values.filter(value => Number.isFinite(value)).sort((a, b) => a - b);
    if (!sorted.length) return 0;
    return sorted.length % 2
        ? sorted[(sorted.length - 1) / 2]
        : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
};
const percentile = (values: number[], p: number): number => {
    const sorted = values.filter(value => Number.isFinite(value)).sort((a, b) => a - b);
    if (!sorted.length) return 0;
    return sorted[Math.min(sorted.length - 1, Math.floor(p * (sorted.length - 1)))];
};
const round1 = (value: number): number => Math.round(value * 10) / 10;
const pct = (value: number): string => `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;

interface Stall {
    wait: number;
    hol: number;
    net: number;
    events: number;
}

function stallOf(meta: any): Stall {
    const events: any[] = meta?.downloadRangeEvents ?? [];
    const sorted = events.filter(Boolean);
    const streamed = sorted.some(event => event.streamed === true);
    let wait = 0;
    let hol = 0;
    let net = 0;
    let eventCount = 0;
    for (let i = 1; i < events.length; i++) {
        const event = events[i];
        if (!event || !(event.consumerWaitMs > 5)) continue;
        const waitStart = event.consumerWaitStartMs ?? 0;
        const done = event.bodyDoneMs;
        if (typeof done !== "number") continue;
        eventCount++;
        wait += event.consumerWaitMs;
        const later = sorted.filter(
            other =>
                other.index > event.index &&
                other.bodyDoneMs !== null &&
                other.bodyDoneMs < done
        );
        const earliest = later.length ? Math.min(...later.map(item => item.bodyDoneMs)) : null;
        const holPart =
            earliest !== null ? Math.max(0, done - Math.max(waitStart, earliest)) : 0;
        hol += holPart;
        net += Math.max(0, event.consumerWaitMs - holPart);
    }
    if (streamed) return { wait, hol: 0, net: wait, events: eventCount };
    return { wait, hol, net, events: eventCount };
}

interface Sample {
    condition: string;
    eco: string;
    plat: string;
    replica: number;
    round: number;
    label: string;
    ms: number;
    rss: number | null;
    stall: Stall;
    duplicateBytes: number;
    duplicatePct: number;
    hedges: number;
    splits: number;
    host: string | null;
}

const saveBytes = new Map<string, Record<string, { bytes: number | null; host: string | null }>>();
const samples: Sample[] = [];
let failures = 0;
for (const entry of readdirSync(dir)) {
    const file = path.join(dir, entry, "result.json");
    if (!existsSync(file)) continue;
    const result = JSON.parse(readFileSync(file, "utf8"));
    const condition = `${result.ecosystem}-${result.platform}`;
    if (result.suite === "archive-level-save" && result.saves) {
        const map: Record<string, { bytes: number | null; host: string | null }> = {};
        for (const save of result.saves) {
            map[save.label] = { bytes: save.archiveBytes ?? null, host: save.uploadHost ?? null };
        }
        saveBytes.set(condition, map);
        continue;
    }
    if (result.suite !== "range-variant-restore") continue;
    if (result.failure || !result.restores) {
        failures++;
        continue;
    }
    for (const restore of result.restores) {
        if (restore.error || typeof restore.ms !== "number") {
            failures++;
            continue;
        }
        const meta = restore.meta ?? {};
        const logical = meta.rangeLogicalBytes ?? 0;
        const duplicateBytes = meta.rangeDuplicateBytes ?? 0;
        samples.push({
            condition,
            eco: result.ecosystem,
            plat: result.platform,
            replica: result.replica ?? 0,
            round: restore.round ?? 0,
            label: restore.label,
            ms: restore.ms,
            rss: restore.treePeakRssBytes ?? null,
            stall: stallOf(meta),
            duplicateBytes,
            duplicatePct: logical > 0 ? (duplicateBytes / logical) * 100 : 0,
            hedges: meta.rangeHedgeCount ?? 0,
            splits: meta.rangeSplitCount ?? 0,
            host: meta.downloadHost ?? null
        });
    }
}

const labels = [...new Set(samples.map(sample => sample.label))].sort((a, b) => {
    if (a === "A") return -1;
    if (b === "A") return 1;
    return a.localeCompare(b);
});
if (!labels.includes("A")) throw new Error("no A baseline samples found");

const keyOf = (sample: Sample): string =>
    `${sample.condition}:${sample.replica}:${sample.round}`;
const baselineByKey = new Map<string, Sample>();
for (const sample of samples.filter(item => item.label === "A")) {
    baselineByKey.set(keyOf(sample), sample);
}

const pairedDeltas = new Map<string, number[]>();
const allDeltas = new Map<string, number[]>();
const byVariant = new Map<string, Sample[]>();
for (const label of labels) {
    const list = samples.filter(sample => sample.label === label);
    byVariant.set(label, list);
    const deltas: number[] = [];
    for (const sample of list) {
        const baseline = baselineByKey.get(keyOf(sample));
        if (!baseline) continue;
        deltas.push(((sample.ms - baseline.ms) / baseline.ms) * 100);
    }
    pairedDeltas.set(label, deltas);
    allDeltas.set(label, deltas);
}

const conditionIds = [...new Set(samples.map(sample => sample.condition))].sort();

const lines: string[] = [];
lines.push(`# Range variant restore report (${conditionIds.length} conditions, ${samples.length} restores)`, "");
lines.push(
    "Deltas pair each restore with the same condition/VM/round A baseline; order is rotated across variants and rounds. Stall wait is the sum of per-range consumer waits >5 ms; HOL is the portion where a later range was already complete."
);
lines.push("");
lines.push("## Overall", "");
lines.push("| Variant | samples | Restore delta p50 | mean | wins (<0) | delta p95 | P90 stall wait | P90 HOL | P90 net | dup p50 / max % | RSS / A | splits | hedges |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
const aSamples = byVariant.get("A") ?? [];
const aRss = med(aSamples.map(sample => sample.rss ?? 0));
for (const label of labels) {
    const list = byVariant.get(label) ?? [];
    const deltas = pairedDeltas.get(label) ?? [];
    const waitP90 = percentile(list.map(sample => sample.stall.wait), 0.9);
    const holP90 = percentile(list.map(sample => sample.stall.hol), 0.9);
    const netP90 = percentile(list.map(sample => sample.stall.net), 0.9);
    const dupP50 = med(list.map(sample => sample.duplicatePct));
    const dupMax = Math.max(0, ...list.map(sample => sample.duplicatePct));
    const rssRatio = aRss > 0 ? med(list.map(sample => sample.rss ?? 0)) / aRss : 0;
    lines.push(
        `| ${label} | ${list.length} | ${pct(med(deltas))} | ${pct(deltas.reduce((a, b) => a + b, 0) / Math.max(1, deltas.length))} | ${deltas.filter(value => value < 0).length}/${deltas.length} | ${pct(percentile(deltas, 0.95))} | ${waitP90.toFixed(0)} ms | ${holP90.toFixed(0)} ms | ${netP90.toFixed(0)} ms | ${dupP50.toFixed(2)} / ${dupMax.toFixed(2)} | ${rssRatio.toFixed(3)} | ${med(list.map(sample => sample.splits)).toFixed(1)} | ${med(list.map(sample => sample.hedges)).toFixed(1)} |`
    );
}
lines.push("", "## Restore delta vs A per condition (paired median)", "");
lines.push("| Condition | " + labels.filter(l => l !== "A").join(" | ") + " |");
lines.push("|---|" + labels.filter(l => l !== "A").map(() => "---:").join("|") + "|");
for (const condition of conditionIds) {
    const cells = labels
        .filter(label => label !== "A")
        .map(label => {
            const deltas: number[] = [];
            for (const sample of samples.filter(
                item => item.label === label && item.condition === condition
            )) {
                const baseline = baselineByKey.get(keyOf(sample));
                if (baseline) deltas.push(((sample.ms - baseline.ms) / baseline.ms) * 100);
            }
            return deltas.length ? pct(med(deltas)) : "-";
        });
    lines.push(`| ${condition} | ${cells.join(" | ")} |`);
}
lines.push("", "## pnpm-macos stalls", "");
lines.push("| Variant | median ms | delta vs A | wait | HOL | net | events | splits | hedges | dup % |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
const pm = (label: string) => samples.filter(sample => sample.label === label && sample.condition === "pnpm-macos");
const pmA = pm("A");
const pmAMs = med(pmA.map(sample => sample.ms));
for (const label of labels) {
    const list = pm(label);
    if (!list.length) continue;
    const ms = med(list.map(sample => sample.ms));
    lines.push(
        `| ${label} | ${ms.toFixed(0)} | ${pmAMs > 0 ? pct(((ms - pmAMs) / pmAMs) * 100) : "-"} | ${med(list.map(sample => sample.stall.wait)).toFixed(0)} ms | ${med(list.map(sample => sample.stall.hol)).toFixed(0)} ms | ${med(list.map(sample => sample.stall.net)).toFixed(0)} ms | ${med(list.map(sample => sample.stall.events)).toFixed(1)} | ${med(list.map(sample => sample.splits)).toFixed(1)} | ${med(list.map(sample => sample.hedges)).toFixed(1)} | ${med(list.map(sample => sample.duplicatePct)).toFixed(2)} |`
    );
}
if (failures > 0) lines.push("", `Failed/skipped restore results: ${failures}`);
if (saveBytes.size) {
    lines.push("", `Archive save conditions found: ${saveBytes.size}`);
}
const report = lines.join("\n") + "\n";
if (outFile) writeFileSync(outFile, report);
console.log(report);
