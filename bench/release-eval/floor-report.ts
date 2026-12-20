/**
 * Combine the v0.2.0 36-condition matrix with the v0.3 physical floor
 * artifacts and emit the updated 50%-target / floor analysis as markdown.
 *
 * Usage:
 *   bun bench/release-eval/floor-report.ts <v0.2.0-artifacts> <floor-artifacts> [--out file.md]
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const targets = args.filter((_, index) => index !== outIndex && index !== outIndex + 1);
if (targets.length < 2) {
    console.error("usage: floor-report.ts <v0.2.0-artifacts> <floor-artifacts> [--out file.md]");
    process.exit(2);
}
const [baselineDir, floorDir] = targets;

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

function readJson(file: string): any {
    return JSON.parse(readFileSync(file, "utf8"));
}

function p50(values: number[]): number {
    if (!values.length) return NaN;
    const sorted = [...values].sort((a, b) => a - b);
    if (sorted.length === 1) return sorted[0];
    const rank = ((sorted.length - 1) * 50) / 100;
    const lo = Math.floor(rank);
    const hi = Math.ceil(rank);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (rank - lo);
}

function fmtMs(value: number): string {
    if (!Number.isFinite(value)) return "–";
    if (Math.abs(value) >= 10000) return `${(value / 1000).toFixed(1)}s`;
    return `${Math.round(value)}ms`;
}

function fmtNeed(fast: number, target: number): string {
    if (fast <= target) return "0%";
    return `${Math.round((1 - target / fast) * 100)}%`;
}

function keyOf(ecosystem: string, platform: string): string {
    return `${ecosystem}-${platform}`;
}

interface Baseline {
    id: string;
    ecosystem: string;
    platform: string;
    finishedAt: string;
    failure?: string | null;
    events: Array<{ kind: string; variant: string; round: number; ms: number }>;
}

const baselineById = new Map<string, Baseline>();
for (const file of findFiles(baselineDir, "result.json")) {
    let result: Baseline;
    try {
        result = readJson(file) as Baseline;
    } catch {
        continue;
    }
    if (!result?.ecosystem || !result?.platform || !Array.isArray(result.events)) continue;
    // v0.2 baseline condition ids are ecosystem-platform; ignore report files.
    const id = keyOf(result.ecosystem, result.platform);
    const previous = baselineById.get(id);
    if (!previous) {
        baselineById.set(id, result);
        continue;
    }
    const previousOk = !previous.failure;
    const currentOk = !result.failure;
    if (currentOk && !previousOk) baselineById.set(id, result);
    else if (previousOk === currentOk && String(result.finishedAt || "") > String(previous.finishedAt || "")) {
        baselineById.set(id, result);
    }
}

const floors = new Map<string, any>();
for (const file of findFiles(floorDir, "result.json")) {
    let result: any;
    try {
        result = readJson(file);
    } catch {
        continue;
    }
    if (result?.suite !== "floor" || !result.ecosystem || !result.platform) continue;
    if (result.failure) continue;
    floors.set(keyOf(result.ecosystem, result.platform), result);
}

const conditions = [...baselineById.keys()].sort();
const rows: any[] = [];
for (const id of conditions) {
    const baseline = baselineById.get(id)!;
    const floorResult = floors.get(id);
    const values = (kind: string, variant: string) =>
        baseline.events.filter(event => event.kind === kind && event.variant === variant).map(event => event.ms);
    const saveFast = p50(values("save", "fast"));
    const saveUpstream = p50(values("save", "upstream"));
    const restoreFast = p50(values("restore", "fast"));
    const restoreUpstream = p50(values("restore", "upstream"));
    const buildFast = p50(values("build", "fast"));
    const buildUpstream = p50(values("build", "upstream"));
    const totalFast = p50(
        baseline.events
            .filter(event => event.kind === "restore" && event.variant === "fast")
            .map(event => {
                const build = baseline.events.find(
                    item => item.kind === "build" && item.variant === "fast" && item.round === event.round
                );
                return event.ms + (build?.ms ?? 0);
            })
    );
    const totalUpstream = p50(
        baseline.events
            .filter(event => event.kind === "restore" && event.variant === "upstream")
            .map(event => {
                const build = baseline.events.find(
                    item => item.kind === "build" && item.variant === "upstream" && item.round === event.round
                );
                return event.ms + (build?.ms ?? 0);
            })
    );
    const workFloor = Math.min(buildFast, buildUpstream);
    const saveTarget = 0.5 * saveUpstream;
    const restoreTarget = 0.5 * restoreUpstream;
    const totalTarget = 0.5 * totalUpstream;
    if (!floorResult) {
        rows.push({
            id,
            ecosystem: baseline.ecosystem,
            platform: baseline.platform,
            saveFast,
            saveUpstream,
            restoreFast,
            restoreUpstream,
            totalFast,
            totalUpstream,
            workFloor,
            saveTarget,
            restoreTarget,
            totalTarget,
            missingFloor: true
        });
        continue;
    }
    const localArchiveMs = p50((floorResult.localArchive || []).map((item: any) => item.ms));
    const upload = floorResult.uploadOnly || [];
    const reserveMs = p50(upload.map((item: any) => item.reserveMs));
    const uploadMs = p50(upload.map((item: any) => item.uploadMs));
    const finalizeMs = p50(upload.map((item: any) => item.finalizeMs));
    const uploadOnlyMs = p50(upload.map((item: any) => item.totalMs));
    const download = floorResult.downloadOnly || [];
    const lookupMs = p50(download.map((item: any) => item.lookupMs));
    const connectMs = p50(download.map((item: any) => item.connectMs));
    const downloadMs = p50(download.map((item: any) => item.downloadMs));
    const downloadOnlyMs = p50(download.map((item: any) => item.totalMs));
    const localExtractMs = p50((floorResult.localExtract || []).map((item: any) => item.ms));
    const saveFloor = Math.max(localArchiveMs, reserveMs + uploadMs) + finalizeMs;
    const restoreFloor = lookupMs + connectMs + Math.max(downloadMs, localExtractMs);
    const totalFloor = restoreFloor + workFloor;
    rows.push({
        id,
        ecosystem: baseline.ecosystem,
        platform: baseline.platform,
        runId: floorResult.runId ?? null,
        saveFast,
        saveUpstream,
        restoreFast,
        restoreUpstream,
        totalFast,
        totalUpstream,
        workFloor,
        saveTarget,
        restoreTarget,
        totalTarget,
        localArchiveMs,
        reserveMs,
        uploadMs,
        finalizeMs,
        uploadOnlyMs,
        lookupMs,
        connectMs,
        downloadMs,
        downloadOnlyMs,
        localExtractMs,
        saveFloor,
        restoreFloor,
        totalFloor,
        archiveBytes: floorResult.archiveBytes ?? null,
        method: floorResult.method ?? null,
        framed: floorResult.localExtract?.[0]?.framed ?? null
    });
}

const complete = rows.filter(row => !row.missingFloor);
const bucket = (predicate: (row: any) => boolean, values: any[]) =>
    values.filter(predicate).length;

function medianNeed(keyFast: string, keyTarget: string): string {
    const needs = complete
        .filter(row => row[keyFast] > row[keyTarget])
        .map(row => (1 - row[keyTarget] / row[keyFast]) * 100);
    return needs.length ? `${p50(needs).toFixed(1)}%` : "0%";
}

function medianNeedFromFloor(keyFloor: string, keyTarget: string): string {
    const needs = complete
        .filter(row => row[keyFloor] > row[keyTarget])
        .map(row => (1 - row[keyTarget] / row[keyFloor]) * 100);
    return needs.length ? `${p50(needs).toFixed(1)}%` : "0%";
}

const lines: string[] = [];
lines.push("# v0.3 physical floor measurements");
lines.push("");
const floorRunIds = [...new Set(complete.map(row => row.runId).filter(Boolean))];
lines.push(`Conditions: ${rows.length} (${complete.length} with floor results). ` +
    (floorRunIds.length ? `Floor diagnostic run: ${floorRunIds.map(id => `\`${id}\``).join(", ")}. ` : "") +
    "Floors are measured on the v0.3 branch with one warmed VM per condition, two rounds; " +
    "values are medians. Targets are half of the v0.2.0 upstream `actions/cache` P50 on the same condition."
);
lines.push("");
lines.push("Floor definitions (optimistic lower bounds, not additive):");
lines.push("");
lines.push(
    "- **localArchive**: exact fast save archive pipeline (adaptive sample, walk/encode, framing/compression) to a discard sink, no upload."
);
lines.push(
    "- **uploadOnly**: reserve + 4 MiB × 8 block upload of one prebuilt archive + finalize, no archive production."
);
lines.push(
    "- **downloadOnly**: v2 lookup + connect + ranged/single download of the uploaded archive, drained without decompression/extraction."
);
lines.push(
    "- **localExtract**: local compressed archive read + exact decompression/framing + TarExtractor into an empty cache path, no network."
);
lines.push(
    "- **Save floor** = max(localArchive, reserve + upload) + finalize."
);
lines.push(
    "- **Restore floor** = lookup + connect + max(download, localExtract)."
);
lines.push(
    "- **Total floor** = restore floor + work floor (min of fast/upstream install+build P50 from v0.2.0)."
);
lines.push("");
lines.push("## Summary");
lines.push("");
lines.push("| Metric | Already hit in v0.2 | Observed floor <= target | Observed floor > target | Median additional reduction still needed (v0.2 fast) |");
lines.push("|---|---:|---:|---:|---:|");
lines.push(
    `| Save | ${bucket(r => r.saveFast <= r.saveTarget, complete)}/${complete.length} | ` +
        `${bucket(r => r.saveFloor <= r.saveTarget, complete)}/${complete.length} | ` +
        `${bucket(r => r.saveFloor > r.saveTarget, complete)}/${complete.length} | ${medianNeed("saveFast", "saveTarget")} |`
);
lines.push(
    `| Restore | ${bucket(r => r.restoreFast <= r.restoreTarget, complete)}/${complete.length} | ` +
        `${bucket(r => r.restoreFloor <= r.restoreTarget, complete)}/${complete.length} | ` +
        `${bucket(r => r.restoreFloor > r.restoreTarget, complete)}/${complete.length} | ${medianNeed("restoreFast", "restoreTarget")} |`
);
lines.push(
    `| Restore + install/build | ${bucket(r => r.totalFast <= r.totalTarget, complete)}/${complete.length} | ` +
        `${bucket(r => r.totalFloor <= r.totalTarget, complete)}/${complete.length} | ` +
        `${bucket(r => r.totalFloor > r.totalTarget, complete)}/${complete.length} | ${medianNeed("totalFast", "totalTarget")} |`
);
lines.push("");
lines.push(
    `Work floor alone exceeds the total target in ${bucket(r => r.workFloor > r.totalTarget, complete)}/${complete.length} conditions.`
);
lines.push(
    `Save floor exceeds the save target in ${bucket(r => r.saveFloor > r.saveTarget, complete)}/${complete.length}; ` +
        `upload floor alone exceeds it in ${bucket(r => r.reserveMs + r.uploadMs + r.finalizeMs > r.saveTarget, complete)}, ` +
        `local archive alone in ${bucket(r => r.localArchiveMs > r.saveTarget, complete)}.`
);
lines.push(
    `Restore floor exceeds the restore target in ${bucket(r => r.restoreFloor > r.restoreTarget, complete)}/${complete.length}; ` +
        `download alone exceeds it in ${bucket(r => r.downloadOnlyMs > r.restoreTarget, complete)}, ` +
        `local extract alone in ${bucket(r => r.localExtractMs > r.restoreTarget, complete)}.`
);
lines.push("");
lines.push("Component medians across conditions:");
lines.push("");
lines.push("| Component | Median ms | Min ms | Max ms |");
lines.push("|---|---:|---:|---:|");
for (const [label, key] of [
    ["localArchive", "localArchiveMs"],
    ["reserve", "reserveMs"],
    ["upload (data)", "uploadMs"],
    ["finalize", "finalizeMs"],
    ["uploadOnly total", "uploadOnlyMs"],
    ["lookup", "lookupMs"],
    ["connect", "connectMs"],
    ["download (drain)", "downloadMs"],
    ["downloadOnly total", "downloadOnlyMs"],
    ["localExtract", "localExtractMs"],
    ["work floor", "workFloor"]
] as const) {
    const vals = complete.map(row => row[key]);
    lines.push(
        `| ${label} | ${fmtMs(p50(vals))} | ${fmtMs(Math.min(...vals))} | ${fmtMs(Math.max(...vals))} |`
    );
}
lines.push("");
lines.push("## Per-condition results");
lines.push("");
lines.push(
    "| Condition | Save fast/upstream | Save target | Save floor (arch / upload / meta) | Restore fast/upstream | Restore target | Restore floor (dl / extract) | Total fast/upstream | Total target | Work floor | Total floor | Floor blockers |"
);
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|");
for (const row of rows) {
    if (row.missingFloor) {
        lines.push(`| ${row.id} | ${fmtMs(row.saveFast)} / ${fmtMs(row.saveUpstream)} | – | missing floor result | ${fmtMs(row.restoreFast)} / ${fmtMs(row.restoreUpstream)} | – | – | ${fmtMs(row.totalFast)} / ${fmtMs(row.totalUpstream)} | – | ${fmtMs(row.workFloor)} | – | missing |`);
        continue;
    }
    const blockers: string[] = [];
    if (row.saveFloor > row.saveTarget) blockers.push("save");
    if (row.restoreFloor > row.restoreTarget) blockers.push("restore");
    if (row.totalFloor > row.totalTarget) blockers.push("total");
    if (row.workFloor > row.totalTarget) blockers.push("work");
    lines.push(
        `| ${row.id} | ${fmtMs(row.saveFast)} / ${fmtMs(row.saveUpstream)} | ${fmtMs(row.saveTarget)} | ` +
            `${fmtMs(row.saveFloor)} (${fmtMs(row.localArchiveMs)} / ${fmtMs(row.reserveMs + row.uploadMs)} / ${fmtMs(row.finalizeMs)}) | ` +
            `${fmtMs(row.restoreFast)} / ${fmtMs(row.restoreUpstream)} | ${fmtMs(row.restoreTarget)} | ` +
            `${fmtMs(row.restoreFloor)} (${fmtMs(row.downloadOnlyMs)} / ${fmtMs(row.localExtractMs)}) | ` +
            `${fmtMs(row.totalFast)} / ${fmtMs(row.totalUpstream)} | ${fmtMs(row.totalTarget)} | ` +
            `${fmtMs(row.workFloor)} | ${fmtMs(row.totalFloor)} | ${blockers.length ? blockers.join(", ") : "none"} |`
    );
}
lines.push("");
lines.push("Notes and caveats:");
lines.push(
    "- Floor results are optimistic: they include a real GitHub cache-service upload/download and local archive/extract work, but assume archive production overlaps upload or download overlaps extraction more favorably than the current implementation. They are feasibility signals, not predictions."
);
lines.push(
    "- Each condition ran on one VM with two rounds (median). Service/network variance is visible in some upload/download medians and can make a network component floor larger than the v0.2.0 fast baseline measured on another VM. Treat close floor>target cases as candidates for a recheck rather than an absolute impossibility proof; local archive/extract components are much less network-sensitive."
);
lines.push(
    "- Save/restore/total fast and upstream columns are the v0.2.0 release baseline (2 rounds per condition, pooled/deduplicated across the completed release matrix runs). v0.3 branch fixes are expected to improve some fast values; the floors are measured from v0.3 branch code."
);
lines.push("");

const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
