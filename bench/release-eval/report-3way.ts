/**
 * Summarize three-way release evaluation artifacts:
 *   fast (v0.2.0), candidate (research branch, candidate env), upstream (actions/cache).
 *
 * Usage:
 *   bun bench/release-eval/report-3way.ts <artifacts-dir> [--out file.md] [--json file.json]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const jsonIndex = args.indexOf("--json");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const jsonFile = jsonIndex >= 0 ? args[jsonIndex + 1] : undefined;
const skip = new Set<number>();
if (outIndex >= 0) {
    skip.add(outIndex);
    skip.add(outIndex + 1);
}
if (jsonIndex >= 0) {
    skip.add(jsonIndex);
    skip.add(jsonIndex + 1);
}
const targetDir = args.find((_, index) => !skip.has(index));
if (!targetDir) {
    console.error("usage: report-3way.ts <artifacts-dir> [--out file.md] [--json file.json]");
    process.exit(2);
}

type Variant = "fast" | "candidate" | "upstream";
interface Event {
    kind: "save" | "restore" | "build" | "test";
    variant: string;
    round: number;
    ms: number;
    key?: string;
}
interface Result {
    id: string;
    ecosystem: string;
    platform: string;
    rounds: number;
    events?: Event[];
    cacheApi?: { entries?: Record<string, { sizeInBytes?: number }> };
    release?: Record<string, any>;
    failure?: string | null;
    finishedAt?: string;
}

function findResultFiles(root: string): string[] {
    const found: string[] = [];
    const visit = (dir: string): void => {
        let entries: string[];
        try {
            entries = readdirSync(dir);
        } catch {
            return;
        }
        for (const name of entries) {
            const full = path.join(dir, name);
            let info;
            try {
                info = statSync(full);
            } catch {
                continue;
            }
            if (info.isDirectory()) visit(full);
            else if (name === "result.json") found.push(full);
        }
    };
    visit(root);
    return found;
}

function percentile(values: number[], p: number): number | null {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    if (sorted.length === 1) return sorted[0];
    const rank = ((sorted.length - 1) * p) / 100;
    const lo = Math.floor(rank);
    const hi = Math.ceil(rank);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (rank - lo);
}
function median(values: number[]): number | null {
    return percentile(values, 50);
}
function mean(values: number[]): number | null {
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
}
function fmtMs(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return "–";
    if (Math.abs(value) >= 10000) return `${(value / 1000).toFixed(1)}s`;
    return `${Math.round(value)}`;
}
function fmtPct(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return "–";
    return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}
function fmtSignedMs(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return "–";
    return `${value >= 0 ? "+" : ""}${Math.round(value)}ms`;
}

const byId = new Map<string, Result>();
for (const file of findResultFiles(targetDir)) {
    let result: Result;
    try {
        result = JSON.parse(readFileSync(file, "utf8")) as Result;
    } catch {
        continue;
    }
    if (!result?.ecosystem || !result.platform || result.failure) continue;
    const id = `${result.platform}/${result.ecosystem}`;
    const previous = byId.get(id);
    if (!previous || String(result.finishedAt || "") > String(previous.finishedAt || "")) {
        byId.set(id, result);
    }
}
const results = [...byId.values()].sort((a, b) =>
    `${a.platform}/${a.ecosystem}`.localeCompare(`${b.platform}/${b.ecosystem}`)
);

interface Sample {
    variant: Variant;
    round: number;
    save: number;
    restore: number;
    build: number;
    test: number | null;
    cacheBytes: number | null;
}
function samplesFor(result: Result): Sample[] {
    const events = result.events || [];
    const get = (kind: Event["kind"], variant: string, round: number) =>
        events.find(e => e.kind === kind && e.variant === variant && e.round === round);
    const out: Sample[] = [];
    const variants: Variant[] = ["fast", "candidate", "upstream"];
    const rounds = result.rounds || Math.max(0, ...events.map(e => e.round || 0));
    for (let round = 1; round <= rounds; round++) {
        for (const variant of variants) {
            const save = get("save", variant, round);
            const restore = get("restore", variant, round);
            const build = get("build", variant, round);
            if (!save || !restore || !build) continue;
            const test = get("test", variant, round);
            const cacheBytes =
                save.key !== undefined
                    ? result.cacheApi?.entries?.[save.key]?.sizeInBytes ?? null
                    : null;
            out.push({
                variant,
                round,
                save: save.ms,
                restore: restore.ms,
                build: build.ms,
                test: test ? test.ms : null,
                cacheBytes
            });
        }
    }
    return out;
}

const samplesByResult = new Map<Result, Sample[]>();
for (const result of results) samplesByResult.set(result, samplesFor(result));

const OPS = [
    { key: "save", label: "Save", value: (s: Sample) => s.save },
    { key: "restore", label: "Restore", value: (s: Sample) => s.restore },
    {
        key: "restore_total",
        label: "Restore + install/build",
        value: (s: Sample) => s.restore + s.build
    },
    {
        key: "full_cycle",
        label: "Save + restore + install/build",
        value: (s: Sample) => s.save + s.restore + s.build
    }
] as const;

const COMPARISONS = [
    { left: "candidate" as Variant, right: "upstream" as Variant, label: "v0.3 candidate vs actions/cache" },
    { left: "fast" as Variant, right: "upstream" as Variant, label: "v0.2.0 vs actions/cache" },
    { left: "candidate" as Variant, right: "fast" as Variant, label: "v0.3 candidate vs v0.2.0" }
];

interface ComparisonStats {
    n: number;
    wins: number;
    losses: number;
    ties: number;
    leftP50: number | null;
    rightP50: number | null;
    leftP95: number | null;
    rightP95: number | null;
    deltaP50: number | null;
    deltaP95: number | null;
    deltaMean: number | null;
    lossOver5: number;
    lossOver5Pct: number | null;
    gapTo50Pts: number | null;
}

function computeStats(
    comparison: (typeof COMPARISONS)[number],
    op: (typeof OPS)[number],
    filter?: (result: Result) => boolean
): ComparisonStats {
    const left: number[] = [];
    const right: number[] = [];
    const deltas: number[] = [];
    let wins = 0;
    let losses = 0;
    let ties = 0;
    for (const result of results) {
        if (filter && !filter(result)) continue;
        const samples = samplesByResult.get(result) ?? [];
        const rounds = [...new Set(samples.map(s => s.round))];
        for (const round of rounds) {
            const leftSample = samples.find(s => s.variant === comparison.left && s.round === round);
            const rightSample = samples.find(s => s.variant === comparison.right && s.round === round);
            if (!leftSample || !rightSample) continue;
            const l = op.value(leftSample);
            const r = op.value(rightSample);
            if (!Number.isFinite(l) || !Number.isFinite(r) || r <= 0) continue;
            left.push(l);
            right.push(r);
            const delta = ((l - r) / r) * 100;
            deltas.push(delta);
            if (delta < 0) wins++;
            else if (delta > 0) losses++;
            else ties++;
        }
    }
    const deltaP50 = median(deltas);
    const lossOver5 = deltas.filter(value => value > 5).length;
    return {
        n: deltas.length,
        wins,
        losses,
        ties,
        leftP50: median(left),
        rightP50: median(right),
        leftP95: percentile(left, 95),
        rightP95: percentile(right, 95),
        deltaP50,
        deltaP95: percentile(deltas, 95),
        deltaMean: mean(deltas),
        lossOver5,
        lossOver5Pct: deltas.length ? (lossOver5 / deltas.length) * 100 : null,
        gapTo50Pts: deltaP50 === null ? null : Math.round((50 + deltaP50) * 10) / 10
    };
}

const lines: string[] = [];
const runIds = [...new Set(results.map(r => (r as any).runId).filter(Boolean))];
const candidateRelease = results.find(r => r.release?.candidateCommit || r.release?.candidateRef)?.release;
lines.push("# v0.3 three-way 36-condition performance evaluation");
lines.push("");
lines.push(
    `Conditions: ${results.length}. ` +
        (runIds.length ? `Diagnostic runs: ${runIds.map(id => `\`${id}\``).join(", ")}. ` : "") +
        "Paired delta = (left − right) / right; negative means left is faster. P50/P95 are pooled per-condition-round paired deltas."
);
lines.push("");
if (candidateRelease) {
    lines.push(
        `Arms: v0.2.0 \`${candidateRelease.fastCommit ?? candidateRelease.fastRef ?? "?"}\`; ` +
            `v0.3 candidate \`${candidateRelease.candidateCommit ?? candidateRelease.candidateRef ?? "?"}\` ` +
            `with env \`${JSON.stringify(candidateRelease.candidateEnv ?? {})}\`; ` +
            `actions/cache \`${candidateRelease.upstreamCommit ?? candidateRelease.upstreamRef ?? "?"}\`.`
    );
    lines.push("");
}
lines.push("## Summary comparisons");
lines.push("");
lines.push("Gap to 50% = 50 + median paired delta (percentage points of extra reduction required to reach a 50% speedup).");
lines.push("");
for (const comparison of COMPARISONS) {
    const rows = OPS.map(op => ({ op, stats: computeStats(comparison, op) }));
    if (!rows.some(row => row.stats.n > 0)) continue;
    lines.push(`### ${comparison.label}`);
    lines.push("");
    lines.push("| Operation | n | Wins/Losses/Ties | Loss>5% | Left P50 | Right P50 | Left P95 | Right P95 | Median delta | Mean delta | P95 delta | Gap to 50% |");
    lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
    for (const { op, stats } of rows) {
        lines.push(
            `| ${op.label} | ${stats.n} | ${stats.wins}/${stats.losses}/${stats.ties} | ` +
                `${stats.lossOver5} (${stats.lossOver5Pct === null ? "–" : `${stats.lossOver5Pct.toFixed(1)}%`}) | ` +
                `${fmtMs(stats.leftP50)} | ${fmtMs(stats.rightP50)} | ${fmtMs(stats.leftP95)} | ${fmtMs(stats.rightP95)} | ` +
                `${fmtPct(stats.deltaP50)} | ${fmtPct(stats.deltaMean)} | ${fmtPct(stats.deltaP95)} | ` +
                `${stats.gapTo50Pts === null ? "–" : `${stats.gapTo50Pts.toFixed(1)} pts`} |`
        );
    }
    lines.push("");
}

const candidateVsUpstream = COMPARISONS[0];
const candidateVsV02 = COMPARISONS[2];
for (const [title, key, values] of [
    ["By platform (candidate vs actions/cache)", "platform", ["linux-x64", "linux-arm64", "macos", "windows"]],
    [
        "By ecosystem (candidate vs actions/cache)",
        "ecosystem",
        ["c", "go", "java", "npm", "playwright", "pnpm", "python", "ruby", "rust"]
    ]
] as const) {
    lines.push(`## ${title}`);
    lines.push("");
    lines.push("| Group | Save delta (gap) | Restore delta (gap) | Restore+install/build delta | Win/Loss (Save) | Loss>5% (Save) | Win/Loss (Restore) |");
    lines.push("|---|---:|---:|---:|---:|---:|---:|");
    for (const value of values) {
        const filter = (result: Result) => (result as any)[key] === value;
        const save = computeStats(candidateVsUpstream, OPS[0], filter);
        const restore = computeStats(candidateVsUpstream, OPS[1], filter);
        const restoreTotal = computeStats(candidateVsUpstream, OPS[2], filter);
        if (!save.n) continue;
        const gap = (stats: ComparisonStats) =>
            stats.gapTo50Pts === null ? "–" : `${stats.gapTo50Pts.toFixed(1)} pts`;
        lines.push(
            `| ${value} | ${fmtPct(save.deltaP50)} (${gap(save)}) | ${fmtPct(restore.deltaP50)} (${gap(restore)}) | ` +
                `${fmtPct(restoreTotal.deltaP50)} | ${save.wins}/${save.losses} | ` +
                `${save.lossOver5}/${save.n} | ${restore.wins}/${restore.losses} |`
        );
    }
    lines.push("");
}

lines.push("## Candidate vs v0.2.0 by platform");
lines.push("");
lines.push("| Platform | Save delta | Restore delta | Restore+install/build delta | Save Wins/Losses | Loss>5% (Save) |");
lines.push("|---|---:|---:|---:|---:|---:|");
for (const value of ["linux-x64", "linux-arm64", "macos", "windows"]) {
    const filter = (result: Result) => result.platform === value;
    const save = computeStats(candidateVsV02, OPS[0], filter);
    const restore = computeStats(candidateVsV02, OPS[1], filter);
    const restoreTotal = computeStats(candidateVsV02, OPS[2], filter);
    if (!save.n) continue;
    lines.push(
        `| ${value} | ${fmtPct(save.deltaP50)} | ${fmtPct(restore.deltaP50)} | ${fmtPct(restoreTotal.deltaP50)} | ` +
            `${save.wins}/${save.losses} | ${save.lossOver5}/${save.n} |`
    );
}
lines.push("");

lines.push("## Per-condition candidate vs actions/cache (paired median)");
lines.push("");
lines.push("| Platform | Ecosystem | Save v0.2 / cand / upstream | Save delta cand vs upstream | Restore v0.2 / cand / upstream | Restore delta cand vs upstream | Restore+install/build delta cand vs upstream |");
lines.push("|---|---|---:|---:|---:|---:|---:|");
for (const result of results) {
    const perOp = (op: (typeof OPS)[number], variant: Variant): number | null => {
        const samples = (samplesByResult.get(result) ?? []).filter(s => s.variant === variant);
        const values = samples.map(op.value);
        return median(values);
    };
    const delta = (op: (typeof OPS)[number], left: Variant, right: Variant): number | null => {
        const deltas: number[] = [];
        for (const sample of samplesByResult.get(result) ?? []) {
            if (sample.variant !== left) continue;
            const other = (samplesByResult.get(result) ?? []).find(
                s => s.variant === right && s.round === sample.round
            );
            if (!other) continue;
            const l = op.value(sample);
            const r = op.value(other);
            if (r > 0) deltas.push(((l - r) / r) * 100);
        }
        return median(deltas);
    };
    const saveOp = OPS[0];
    const restoreOp = OPS[1];
    const restoreTotalOp = OPS[2];
    lines.push(
        `| ${result.platform} | ${result.ecosystem} | ` +
            `${fmtMs(perOp(saveOp, "fast"))} / ${fmtMs(perOp(saveOp, "candidate"))} / ${fmtMs(perOp(saveOp, "upstream"))} | ` +
            `${fmtPct(delta(saveOp, "candidate", "upstream"))} | ` +
            `${fmtMs(perOp(restoreOp, "fast"))} / ${fmtMs(perOp(restoreOp, "candidate"))} / ${fmtMs(perOp(restoreOp, "upstream"))} | ` +
            `${fmtPct(delta(restoreOp, "candidate", "upstream"))} | ` +
            `${fmtPct(delta(restoreTotalOp, "candidate", "upstream"))} |`
    );
}
lines.push("");
lines.push("## Mean cache sizes");
lines.push("");
lines.push("| Variant | Conditions | Mean cache MiB | Total cache MiB |");
lines.push("|---|---:|---:|---:|");
for (const variant of ["fast", "candidate", "upstream"] as Variant[]) {
    const sizes: number[] = [];
    for (const result of results) {
        const sample = (samplesByResult.get(result) ?? []).find(s => s.variant === variant);
        if (sample?.cacheBytes) sizes.push(sample.cacheBytes);
    }
    const total = sizes.reduce((a, b) => a + b, 0);
    lines.push(
        `| ${variant} | ${sizes.length} | ${sizes.length ? (mean(sizes)! / 1048576).toFixed(1) : "–"} | ${(total / 1048576).toFixed(1)} |`
    );
}
lines.push("");

const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
if (jsonFile) {
    const summary = COMPARISONS.map(comparison => ({
        comparison: comparison.label,
        operations: Object.fromEntries(
            OPS.map(op => [op.key, computeStats(comparison, op)])
        )
    }));
    writeFileSync(jsonFile, JSON.stringify({ conditions: results.length, summary }, null, 2) + "\n");
}
