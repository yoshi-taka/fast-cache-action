/**
 * Summarize the `frames` diagnostics suite: current single stream versus
 * fixed stream-frame targets (16/32/64/128 MiB), the dynamic target and
 * upstream actions/cache on the same VM.
 *
 * Usage:
 *   bun bench/release-eval/frames-report.ts <frames-artifacts-dir> [--out file.md]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const targetDir = args.find((_, index) => index !== outIndex && index !== outIndex + 1);
if (!targetDir) {
    console.error("usage: frames-report.ts <frames-artifacts-dir> [--out file.md]");
    process.exit(2);
}

const ORDER = [
    ["fast-single", "single"],
    ["fast-frame16", "16"],
    ["fast-frame32", "32"],
    ["fast-frame64", "64"],
    ["fast-frame128", "128"],
    ["fast-dynamic", "dyn"],
    ["upstream", "upstream"]
] as const;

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
    if (result?.suite !== "frames" || result.failure || !result.ecosystem || !result.platform) continue;
    const id = `${result.ecosystem}-${result.platform}`;
    const previous = byId.get(id);
    if (!previous || String(result.finishedAt || "") > String(previous.finishedAt || "")) {
        byId.set(id, result);
    }
}

const results = [...byId.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, result]) => ({ id, result }));

interface ArmStats {
    save: Record<string, number>;
    restore: Record<string, number>;
    saveMeta: Record<string, any>;
    bytes: Record<string, number>;
    savePairs: Record<string, Record<number, number>>;
    restorePairs: Record<string, Record<number, number>>;
}

const rows: any[] = [];
for (const { id, result } of results) {
    const stats: ArmStats = {
        save: {},
        restore: {},
        saveMeta: {},
        bytes: {},
        savePairs: {},
        restorePairs: {}
    };
    for (const [full, short] of ORDER) {
        const saves = (result.saves || []).filter((item: any) => item.label === full);
        const restores = (result.restores || []).filter((item: any) => item.label === full);
        if (saves.length) {
            stats.save[short] = median(saves.map((item: any) => item.ms));
            stats.bytes[short] = median(
                saves.map((item: any) => item.archiveBytes).filter((value: any) => typeof value === "number")
            );
            stats.saveMeta[short] = saves[0]?.uploadMeta?.meta ?? {};
            stats.savePairs[short] = Object.fromEntries(
                saves.map((item: any) => [item.round, item.ms])
            );
        }
        if (restores.length) {
            stats.restore[short] = median(restores.map((item: any) => item.ms));
            stats.restorePairs[short] = Object.fromEntries(
                restores.map((item: any) => [item.round, item.ms])
            );
        }
    }
    rows.push({
        id,
        ecosystem: result.ecosystem,
        platform: result.platform,
        runId: result.runId,
        stats
    });
}

const single = "single";
const arms = ORDER.map(([, short]) => short);

function pairedDelta(
    arm: string,
    kind: "savePairs" | "restorePairs",
    subset: any[] = rows
): { median: number; mean: number; wins: number; losses: number; conditionWins: number; conditionLosses: number } {
    const deltas: number[] = [];
    let conditionWins = 0;
    let conditionLosses = 0;
    for (const row of subset) {
        const baseline = row.stats[kind][single] || {};
        const current = row.stats[kind][arm] || {};
        for (const round of Object.keys(current)) {
            if (!(round in baseline) || !baseline[round]) continue;
            const delta = ((current[round] - baseline[round]) / baseline[round]) * 100;
            deltas.push(delta);
        }
        if (Object.keys(current).length && Object.keys(baseline).length) {
            const baseMs = median(Object.values(baseline) as number[]);
            const armMs = median(Object.values(current) as number[]);
            if (armMs < baseMs) conditionWins++;
            else if (armMs > baseMs) conditionLosses++;
        }
    }
    return {
        median: median(deltas),
        mean: mean(deltas),
        wins: deltas.filter(value => value < 0).length,
        losses: deltas.filter(value => value > 0).length,
        conditionWins,
        conditionLosses
    };
}

const runIds = [...new Set(rows.map(row => row.runId).filter(Boolean))];
const lines: string[] = [];
lines.push("# v0.3 stream frame comparison");
lines.push("");
lines.push(
    `Conditions: ${rows.length} (${rows.length * 2} save/restore samples per variant). ` +
        (runIds.length ? `Diagnostic run${runIds.length > 1 ? "s" : ""}: ${runIds.map(id => `\`${id}\``).join(", ")}. ` : "") +
        "Floors are out; this is the actual branch action save + restore on one warmed VM per condition, alternating variant order over two rounds. Medians per condition; paired delta = (variant − fast-single) / fast-single; negative means faster."
);
lines.push("");
lines.push("Variants:");
lines.push("");
lines.push("- `single`: current single-stream save path.");
lines.push("- `16/32/64/128`: tar byte stream split into independent zstd frames of approximately that uncompressed MiB size, compressed concurrently by per-frame zstd (-T1) processes in archive order.");
lines.push("- `dyn`: dynamic target from the bounded adaptive scan: complete scans <16 MiB stay single-stream, otherwise total/8 clamped 16–128 MiB; truncated small-file-heavy trees use 64 MiB (or 32 MiB mixed), large-file trees use 16 MiB.");
lines.push("- `upstream`: actions/cache v6.1.0 on the same VM.");
lines.push("");
lines.push("## Overall paired summary");
lines.push("");
lines.push("| Variant | Save median delta | Save mean delta | Save wins (samples / conditions) | Restore median delta | Restore mean delta | Restore wins (samples / conditions) | Archive bytes delta median | Median frames |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|");
for (const arm of arms) {
    const save = pairedDelta(arm, "savePairs");
    const restore = pairedDelta(arm, "restorePairs");
    const sizeDeltas = rows
        .map(row => {
            const base = row.stats.bytes[single];
            const value = row.stats.bytes[arm];
            return base && value ? ((value - base) / base) * 100 : null;
        })
        .filter((value): value is number => value !== null);
    const frameCounts = rows
        .map(row => row.stats.saveMeta[arm]?.streamFrames)
        .filter((value: any) => typeof value === "number");
    const winText =
        arm === single
            ? "–"
            : `${save.wins}/${save.wins + save.losses} / ${save.conditionWins}/${save.conditionWins + save.conditionLosses}`;
    const restoreWinText =
        arm === single
            ? "–"
            : `${restore.wins}/${restore.wins + restore.losses} / ${restore.conditionWins}/${restore.conditionWins + restore.conditionLosses}`;
    lines.push(
        `| ${arm} | ${arm === single ? "–" : fmtPct(save.median)} | ${arm === single ? "–" : fmtPct(save.mean)} | ${winText} | ` +
            `${arm === single ? "–" : fmtPct(restore.median)} | ${arm === single ? "–" : fmtPct(restore.mean)} | ${restoreWinText} | ` +
            `${sizeDeltas.length ? fmtPct(median(sizeDeltas)) : "–"} | ${frameCounts.length ? median(frameCounts).toFixed(1) : "–"} |`
    );
}
lines.push("");
lines.push("## Multi-frame subset (variant actually emitted >= 2 frames)");
lines.push("");
lines.push("Paired against `single` only within the conditions where this variant split the archive into at least two frames, so sub-target frames do not dilute the comparison.");
lines.push("");
lines.push("| Variant | Conditions | Save median delta | Save mean delta | Save condition wins/losses | Restore median delta | Restore mean delta | Restore condition wins/losses | Median frames |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|");
for (const arm of arms) {
    if (arm === single) continue;
    const subset = rows.filter(row => {
        const frames = row.stats.saveMeta[arm]?.streamFrames;
        return typeof frames === "number" && frames >= 2;
    });
    if (!subset.length) continue;
    const save = pairedDelta(arm, "savePairs", subset);
    const restore = pairedDelta(arm, "restorePairs", subset);
    const frameCounts = subset.map(row => row.stats.saveMeta[arm]?.streamFrames ?? 0);
    lines.push(
        `| ${arm} | ${subset.length} | ${fmtPct(save.median)} | ${fmtPct(save.mean)} | ${save.conditionWins}/${save.conditionLosses} | ` +
            `${fmtPct(restore.median)} | ${fmtPct(restore.mean)} | ${restore.conditionWins}/${restore.conditionLosses} | ${median(frameCounts).toFixed(1)} |`
    );
}
lines.push("");
lines.push("## Dynamic target choices");
lines.push("");
lines.push("| Condition | Dynamic frames | Target MiB | Max compression concurrency |");
lines.push("|---|---:|---:|---:|");
for (const row of rows) {
    const meta = row.stats.saveMeta.dyn ?? {};
    lines.push(
        `| ${row.id} | ${meta.streamFrames ?? "single"} | ${meta.streamFrameTargetBytes ? (meta.streamFrameTargetBytes / 1048576).toFixed(0) : "–"} | ${meta.streamFrameConcurrencyMax ?? "–"} |`
    );
}
lines.push("");
lines.push("## Per-condition save (ms, median of 2 rounds)");
lines.push("");
lines.push("| Condition | single | 16 | 32 | 64 | 128 | dyn | upstream |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|");
for (const row of rows) {
    lines.push(
        `| ${row.id} | ${arms.map(arm => fmtMs(row.stats.save[arm])).join(" | ")} |`
    );
}
lines.push("");
lines.push("## Per-condition restore (ms, median of 2 rounds)");
lines.push("");
lines.push("| Condition | single | 16 | 32 | 64 | 128 | dyn | upstream |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|");
for (const row of rows) {
    lines.push(
        `| ${row.id} | ${arms.map(arm => fmtMs(row.stats.restore[arm])).join(" | ")} |`
    );
}
lines.push("");

const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
