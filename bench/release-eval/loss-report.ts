/**
 * Summarize detailed post-restore loss investigation artifacts produced by
 * .github/workflows/release-perf-losses.yml.
 * Usage: bun bench/release-eval/loss-report.ts <artifacts-dir> [out.md]
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("usage: loss-report.ts <artifacts-dir> [out.md]");
const outFile = process.argv[3];
const conditions = ["c-linux-arm64", "go-macos", "npm-windows", "npm-linux-x64", "java-linux-arm64"];
const rows: any[] = [];
let metaMatched = 0;
let metaTotal = 0;
let hardlinkGroups = new Set<number>();

for (const entry of readdirSync(dir).sort()) {
    const file = path.join(dir, entry, "result.json");
    if (!existsSync(file)) continue;
    const r = JSON.parse(readFileSync(file, "utf8"));
    if (!r.id?.startsWith("loss-")) continue;
    const rest = r.id.slice("loss-".length);
    let condition = "";
    let mode = "";
    let replica = 0;
    for (const c of conditions) {
        if (!rest.startsWith(c + "-")) continue;
        condition = c;
        const match = /^(ab-settled|ab|aa)-r(\d+)$/.exec(rest.slice(c.length + 1));
        if (match) {
            mode = match[1];
            replica = Number(match[2]);
        }
        break;
    }
    if (!condition) continue;
    const getEvent = (kind: string, variant: string, round: number, repeat?: number) =>
        (r.events || []).find(
            (event: any) =>
                event.kind === kind &&
                event.variant === variant &&
                event.round === round &&
                (repeat === undefined ? event.repeat === undefined : event.repeat === repeat)
        );
    for (let round = 1; round <= (r.rounds || 2); round++) {
        for (const variant of ["fast", "upstream"]) {
            const label = `${variant}-r${round}`;
            const internal = r.internal?.[label];
            const restored = r.restoredStats?.[label];
            const snapshotFile = path.join(dir, entry, `snapshot-${label}.json`);
            const snapshot = existsSync(snapshotFile)
                ? JSON.parse(readFileSync(snapshotFile, "utf8"))
                : null;
            if (restored) {
                metaTotal++;
                if (
                    snapshot &&
                    restored.metadataDigest === snapshot.metadataDigest &&
                    restored.hardlinkDigest === snapshot.hardlinkDigest
                ) {
                    metaMatched++;
                }
                hardlinkGroups.add(restored.hardlinkGroups ?? 0);
            }
            rows.push({
                condition,
                mode,
                replica,
                round,
                variant,
                restore: getEvent("restore", variant, round)?.ms,
                build1: getEvent("build", variant, round)?.ms,
                build2: getEvent("build", variant, round, 2)?.ms,
                install: internal?.installMs,
                buildStep: internal?.buildMs,
                goCache: internal?.goCache,
                goPackages: internal?.goPackages,
                nodeModules: internal?.nodeModules,
                lockPackages: internal?.lockPackages,
                npmAdded: internal?.npmAddedPackages,
                gradleTasks: internal?.gradleTasks,
                repoBuild: internal?.repoBuild
            });
        }
    }
}

const median = (values: number[]) => {
    const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
    if (!sorted.length) return NaN;
    return sorted.length % 2
        ? sorted[(sorted.length - 1) / 2]
        : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
};
const fmt = (value: number, digits = 1) =>
    Number.isFinite(value) ? value.toFixed(digits) : "-";
const deltas = (mode: string, condition: string, field: string): number[] => {
    const map = new Map<string, any>();
    for (const row of rows.filter(item => item.mode === mode && item.condition === condition)) {
        const key = `${row.replica}-${row.round}`;
        const pair = map.get(key) ?? {};
        pair[row.variant] = row;
        map.set(key, pair);
    }
    return [...map.values()]
        .filter(pair => pair.fast && pair.upstream)
        .map(pair => ((pair.fast[field] - pair.upstream[field]) / pair.upstream[field]) * 100);
};

const lines: string[] = [];
lines.push("# Post-restore install/build loss investigation", "");
lines.push(
    `Metadata/hardlink digests matched pre-save snapshots: ${metaMatched}/${metaTotal}; hardlink groups observed: ${[...hardlinkGroups].join(",")}.`
);
lines.push("");
for (const mode of ["ab", "aa", "ab-settled"]) {
    lines.push(`## Mode ${mode}`, "");
    lines.push(
        "| Condition | n | Restore delta median | Build1 delta median (range) | Build2 delta median (range) | Candidate install/buildStep/build1/build2 | Upstream install/buildStep/build1/build2 |"
    );
    lines.push("|---|---:|---:|---:|---:|---|---|");
    for (const condition of conditions) {
        const list = rows.filter(row => row.mode === mode && row.condition === condition);
        if (!list.length) continue;
        const n = list.filter(row => row.variant === "fast").length;
        const restore = deltas(mode, condition, "restore");
        const build1 = deltas(mode, condition, "build1");
        const build2 = deltas(mode, condition, "build2");
        const med = (variant: string, field: string) =>
            fmt(median(list.filter(row => row.variant === variant).map(row => row[field])));
        lines.push(
            `| ${condition} | ${n} | ${fmt(median(restore))}% | ` +
                `${fmt(median(build1))}% (${fmt(Math.min(...build1))}..${fmt(Math.max(...build1))}) | ` +
                `${fmt(median(build2))}% (${fmt(Math.min(...build2))}..${fmt(Math.max(...build2))}) | ` +
                `${med("fast", "install")}/${med("fast", "buildStep")}/${med("fast", "build1")}/${med("fast", "build2")} | ` +
                `${med("upstream", "install")}/${med("upstream", "buildStep")}/${med("upstream", "build1")}/${med("upstream", "build2")} |`
        );
    }
    lines.push("");
}
const report = lines.join("\n") + "\n";
if (outFile) writeFileSync(outFile, report);
console.log(report);
