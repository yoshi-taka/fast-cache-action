import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

interface Event {
    kind: "save" | "restore" | "build" | "test";
    variant: "fast" | "upstream";
    round: number;
    ms: number;
    key?: string;
}
interface Result {
    id: string;
    ecosystem: string;
    platform: string;
    os: string;
    repoSlug: string | null;
    pinnedSha: string | null;
    headSha: string | null;
    rounds: number;
    expected: { files: number; dirs: number; symlinks: number; bytes: number } | null;
    events: Event[];
    cacheApi: { entries?: Record<string, any>; error?: string };
    metrics?: Record<string, any>;
    failure?: string | null;
    finishedAt?: string;
    release?: Record<string, any>;
}

function findResults(root: string): Result[] {
    const found: Result[] = [];
    const visit = (dir: string) => {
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
            else if (name === "result.json") {
                try {
                    found.push(JSON.parse(readFileSync(full, "utf8")) as Result);
                } catch (error) {
                    console.error(`ignoring unreadable ${full}: ${(error as Error).message}`);
                }
            }
        }
    };
    visit(root);
    const byId = new Map<string, Result>();
    for (const result of found) {
        const previous = byId.get(result.id);
        if (!previous) {
            byId.set(result.id, result);
            continue;
        }
        const previousOk = !previous.failure;
        const currentOk = !result.failure;
        if (currentOk && !previousOk) {
            byId.set(result.id, result);
        } else if (previousOk === currentOk && String(result.finishedAt || "") > String(previous.finishedAt || "")) {
            byId.set(result.id, result);
        }
    }
    return [...byId.values()].sort((a, b) => `${a.platform}/${a.ecosystem}`.localeCompare(`${b.platform}/${b.ecosystem}`));
}

function percentile(values: number[], p: number): number | null {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    if (sorted.length === 1) return sorted[0];
    const rank = ((sorted.length - 1) * p) / 100;
    const lo = Math.floor(rank);
    const hi = Math.ceil(rank);
    if (lo === hi) return sorted[lo];
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (rank - lo);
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
function fmtSignedPct(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return "–";
    return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}
function fmtMiB(bytes: number | null | undefined): string {
    if (bytes === null || bytes === undefined || !Number.isFinite(bytes)) return "–";
    return (bytes / 1048576).toFixed(bytes >= 100 * 1048576 ? 0 : 1);
}

const OP_KEYS = ["save", "restore", "install_build", "restore_total", "full_cycle"] as const;
type OpKey = (typeof OP_KEYS)[number];
const OP_LABELS: Record<OpKey, string> = {
    save: "Save",
    restore: "Restore",
    install_build: "Install + build",
    restore_total: "Restore + install/build",
    full_cycle: "Save + restore + install/build"
};

interface Sample {
    result: Result;
    round: number;
    variant: "fast" | "upstream";
    save: number | null;
    restore: number | null;
    build: number | null;
    test: number | null;
    cacheBytes: number | null;
}
interface Pair {
    result: Result;
    round: number;
    fast: Sample;
    upstream: Sample;
    values: Record<OpKey, { fast: number; upstream: number } | null>;
}

function buildSamples(results: Result[]): { samples: Sample[]; pairs: Pair[] } {
    const samples: Sample[] = [];
    const pairs: Pair[] = [];
    for (const result of results) {
        if (result.failure) continue;
        const events = result.events || [];
        const get = (kind: Event["kind"], variant: string, round: number) =>
            events.find((event) => event.kind === kind && event.variant === variant && event.round === round);
        const cacheBytes = (event: Event | undefined): number | null => {
            if (!event?.key) return null;
            const size = result.cacheApi?.entries?.[event.key]?.sizeInBytes;
            return typeof size === "number" ? size : null;
        };
        const rounds = result.rounds || Math.max(0, ...events.map((event) => event.round || 0));
        for (let round = 1; round <= rounds; round++) {
            const byVariant: Partial<Record<"fast" | "upstream", Sample>> = {};
            for (const variant of ["fast", "upstream"] as const) {
                const saveEvent = get("save", variant, round);
                const restoreEvent = get("restore", variant, round);
                const buildEvent = get("build", variant, round);
                const testEvent = get("test", variant, round);
                if (!saveEvent || !restoreEvent || !buildEvent) continue;
                const sample: Sample = {
                    result,
                    round,
                    variant,
                    save: saveEvent.ms,
                    restore: restoreEvent.ms,
                    build: buildEvent.ms,
                    test: testEvent ? testEvent.ms : null,
                    cacheBytes: cacheBytes(saveEvent)
                };
                samples.push(sample);
                byVariant[variant] = sample;
            }
            if (byVariant.fast && byVariant.upstream) {
                const f = byVariant.fast;
                const u = byVariant.upstream;
                const values: Pair["values"] = {
                    save: { fast: f.save!, upstream: u.save! },
                    restore: { fast: f.restore!, upstream: u.restore! },
                    install_build: { fast: f.build!, upstream: u.build! },
                    restore_total: { fast: f.restore! + f.build!, upstream: u.restore! + u.build! },
                    full_cycle: { fast: f.save! + f.restore! + f.build!, upstream: u.save! + u.restore! + u.build! }
                };
                pairs.push({ result, round, fast: f, upstream: u, values });
            }
        }
    }
    return { samples, pairs };
}

function opStats(pairs: Pair[], op: OpKey) {
    const fast: number[] = [];
    const upstream: number[] = [];
    const deltas: number[] = [];
    let wins = 0;
    let losses = 0;
    let ties = 0;
    for (const pair of pairs) {
        const value = pair.values[op];
        if (!value) continue;
        fast.push(value.fast);
        upstream.push(value.upstream);
        const delta = (value.fast - value.upstream) / value.upstream * 100;
        deltas.push(delta);
        if (delta < 0) wins++;
        else if (delta > 0) losses++;
        else ties++;
    }
    const n = deltas.length;
    return {
        n,
        wins,
        losses,
        ties,
        winRate: n ? (wins / n) * 100 : null,
        fastP50: percentile(fast, 50),
        fastP95: percentile(fast, 95),
        upstreamP50: percentile(upstream, 50),
        upstreamP95: percentile(upstream, 95),
        deltaP50: percentile(deltas, 50),
        deltaP95: percentile(deltas, 95),
        deltaMean: n ? deltas.reduce((a, b) => a + b, 0) / n : null
    };
}

function groupedStats(pairs: Pair[], key: (pair: Pair) => string, op: OpKey) {
    const groups = new Map<string, Pair[]>();
    for (const pair of pairs) {
        const k = key(pair);
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k)!.push(pair);
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([name, group]) => ({ name, ...opStats(group, op) }));
}

function mean(values: number[]): number | null {
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
}

const inputDir = process.argv[2];
if (!inputDir) {
    console.error("usage: report.ts <artifact-dir> [--out report.md] [--json summary.json]");
    process.exit(2);
}
const option = (name: string) => {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 ? process.argv[index + 1] : undefined;
};
const outMd = option("out");
const outJson = option("json");
const results = findResults(inputDir);
const failed = results.filter((result) => result.failure);
const okResults = results.filter((result) => !result.failure);
const { samples, pairs } = buildSamples(okResults);
const lines: string[] = [];

lines.push("# v0.2.0 release performance evaluation");
lines.push("");
lines.push(
    `Conditions: ${okResults.length} completed${failed.length ? `, ${failed.length} failed` : ""}; ` +
        `paired samples: ${pairs.length}; rounds per condition: ${[...new Set(okResults.map((r) => r.rounds))].join(", ") || "–"}`
);
const fastRefs = [...new Set(okResults.map((r) => r.release?.fastCommit).filter(Boolean))];
const upstreamRefs = [...new Set(okResults.map((r) => r.release?.upstreamCommit).filter(Boolean))];
if (fastRefs.length || upstreamRefs.length) {
    lines.push("");
    lines.push(`- fast-cache-action: ${fastRefs.map((s) => `\`${s}\``).join(", ") || "–"}`);
    lines.push(`- actions/cache: ${upstreamRefs.map((s) => `\`${s}\``).join(", ") || "–"}`);
}
const failuresByCondition = new Map<string, string>();
for (const result of failed) failuresByCondition.set(`${result.platform}/${result.ecosystem}`, result.failure || "failed");

lines.push("");
lines.push("## Overall");
lines.push("");
lines.push("Paired delta = (fast − actions/cache) / actions/cache; negative is faster. P50/P95 are raw latencies (ms) per variant and percentiles of paired deltas using linear interpolation on the pooled samples.");
lines.push("");
lines.push("| Operation | n | Wins | Losses | Ties | Win rate | Fast P50 | Upstream P50 | Fast P95 | Upstream P95 | Median delta | P95 delta | Mean delta |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
for (const op of OP_KEYS) {
    const stats = opStats(pairs, op);
    lines.push(
        `| ${OP_LABELS[op]} | ${stats.n} | ${stats.wins} | ${stats.losses} | ${stats.ties} | ` +
            `${stats.winRate === null ? "–" : stats.winRate.toFixed(1) + "%"} | ` +
            `${fmtMs(stats.fastP50)} | ${fmtMs(stats.upstreamP50)} | ${fmtMs(stats.fastP95)} | ${fmtMs(stats.upstreamP95)} | ` +
            `${fmtPct(stats.deltaP50)} | ${fmtPct(stats.deltaP95)} | ${fmtPct(stats.deltaMean)} |`
    );
}

lines.push("");
lines.push("## By platform");
lines.push("");
for (const op of ["save", "restore_total"] as OpKey[]) {
    lines.push(`### ${OP_LABELS[op]}`);
    lines.push("");
    lines.push("| Platform | n | Win rate | Fast P50 | Upstream P50 | P95 delta | Median delta |");
    lines.push("|---|---:|---:|---:|---:|---:|---:|");
    for (const row of groupedStats(pairs, (pair) => pair.result.platform, op)) {
        lines.push(
            `| ${row.name} | ${row.n} | ${row.winRate === null ? "–" : row.winRate.toFixed(1) + "%"} | ` +
                `${fmtMs(row.fastP50)} | ${fmtMs(row.upstreamP50)} | ${fmtPct(row.deltaP95)} | ${fmtPct(row.deltaP50)} |`
        );
    }
    lines.push("");
}

lines.push("## By ecosystem");
lines.push("");
for (const op of ["save", "restore_total"] as OpKey[]) {
    lines.push(`### ${OP_LABELS[op]}`);
    lines.push("");
    lines.push("| Ecosystem | n | Win rate | Fast P50 | Upstream P50 | P95 delta | Median delta |");
    lines.push("|---|---:|---:|---:|---:|---:|---:|");
    for (const row of groupedStats(pairs, (pair) => pair.result.ecosystem, op)) {
        lines.push(
            `| ${row.name} | ${row.n} | ${row.winRate === null ? "–" : row.winRate.toFixed(0) + "%"} | ` +
                `${fmtMs(row.fastP50)} | ${fmtMs(row.upstreamP50)} | ${fmtPct(row.deltaP95)} | ${fmtPct(row.deltaP50)} |`
        );
    }
    lines.push("");
}

lines.push("## Compression and cache capacity");
lines.push("");
lines.push("| Ecosystem | Platform | Source MiB | Files | Fast cache MiB | Upstream cache MiB | Fast archive/source | Upstream archive/source | Size vs upstream |");
lines.push("|---|---|---:|---:|---:|---:|---:|---:|---:|");
const ratioRows: { eco: string; plat: string; fastRatio: number; upRatio: number; fastBytes: number; upBytes: number; source: number; files: number }[] = [];
for (const result of okResults) {
    const source = result.expected?.bytes ?? null;
    const fastSizes = samples.filter((s) => s.result === result && s.variant === "fast" && s.round === 1 && s.cacheBytes).map((s) => s.cacheBytes!);
    const upSizes = samples.filter((s) => s.result === result && s.variant === "upstream" && s.round === 1 && s.cacheBytes).map((s) => s.cacheBytes!);
    const fastBytes = fastSizes.length ? fastSizes[0] : null;
    const upBytes = upSizes.length ? upSizes[0] : null;
    const fastRatio = source && fastBytes ? (fastBytes / source) * 100 : null;
    const upRatio = source && upBytes ? (upBytes / source) * 100 : null;
    const sizeDiff = fastBytes && upBytes ? ((fastBytes - upBytes) / upBytes) * 100 : null;
    if (fastRatio !== null && upRatio !== null && fastBytes !== null && upBytes !== null && source) {
        ratioRows.push({ eco: result.ecosystem, plat: result.platform, fastRatio, upRatio, fastBytes, upBytes, source, files: result.expected?.files ?? 0 });
    }
    lines.push(
        `| ${result.ecosystem} | ${result.platform} | ${fmtMiB(source)} | ${result.expected?.files ?? "–"} | ` +
            `${fmtMiB(fastBytes)} | ${fmtMiB(upBytes)} | ${fastRatio === null ? "–" : fastRatio.toFixed(1) + "%"} | ` +
            `${upRatio === null ? "–" : upRatio.toFixed(1) + "%"} | ${fmtPct(sizeDiff)} |`
    );
}
if (ratioRows.length) {
    lines.push("");
    lines.push(
        `Mean archive/source ratio: fast ${mean(ratioRows.map((r) => r.fastRatio))!.toFixed(1)}%, ` +
            `upstream ${mean(ratioRows.map((r) => r.upRatio))!.toFixed(1)}%. ` +
            `Total cached capacity across one entry per condition: fast ${fmtMiB(ratioRows.reduce((a, r) => a + r.fastBytes, 0))} MiB, ` +
            `upstream ${fmtMiB(ratioRows.reduce((a, r) => a + r.upBytes, 0))} MiB.`
    );
}

lines.push("");
lines.push("## Conditions");
lines.push("");
lines.push("| Ecosystem | Platform | Repo | Source MiB / files | Save fast / upstream (ms) | Save win | Restore+install/build fast / upstream (ms) | Win | Test |");
lines.push("|---|---|---|---:|---:|---:|---:|---:|---|");
for (const result of okResults) {
    const conditionPairs = pairs.filter((pair) => pair.result === result);
    const fastSave = conditionPairs.map((p) => p.values.save!.fast);
    const upSave = conditionPairs.map((p) => p.values.save!.upstream);
    const fastTotal = conditionPairs.map((p) => p.values.restore_total!.fast);
    const upTotal = conditionPairs.map((p) => p.values.restore_total!.upstream);
    const saveWins = conditionPairs.filter((p) => p.values.save!.fast < p.values.save!.upstream).length;
    const totalWins = conditionPairs.filter((p) => p.values.restore_total!.fast < p.values.restore_total!.upstream).length;
    const tests = (result.events || []).filter((event) => event.kind === "test");
    const expectedTests = conditionPairs.length * 2;
    lines.push(
        `| ${result.ecosystem} | ${result.platform} | ${result.repoSlug || "–"} | ${fmtMiB(result.expected?.bytes)} / ${result.expected?.files ?? "–"} | ` +
            `${fmtMs(mean(fastSave))} / ${fmtMs(mean(upSave))} | ${saveWins}/${conditionPairs.length} | ` +
            `${fmtMs(mean(fastTotal))} / ${fmtMs(mean(upTotal))} | ${totalWins}/${conditionPairs.length} | ` +
            `${tests.length}/${expectedTests} passed |`
    );
}
if (failed.length) {
    lines.push("");
    lines.push("## Failed conditions");
    lines.push("");
    for (const [name, message] of failuresByCondition) {
        lines.push(`- **${name}**: ${message.split("\n")[0]}`);
    }
}

const summary = {
    schema: 1,
    generatedAt: new Date().toISOString(),
    conditions: okResults.length,
    failedConditions: failed.map((result) => ({ id: result.id, ecosystem: result.ecosystem, platform: result.platform, failure: result.failure })),
    pairs: pairs.length,
    overall: Object.fromEntries(OP_KEYS.map((op) => [op, opStats(pairs, op)])),
    byPlatform: Object.fromEntries(OP_KEYS.map((op) => [op, groupedStats(pairs, (pair) => pair.result.platform, op)])),
    byEcosystem: Object.fromEntries(OP_KEYS.map((op) => [op, groupedStats(pairs, (pair) => pair.result.ecosystem, op)])),
    compression: ratioRows.length
        ? {
              meanFastArchiveSourcePct: mean(ratioRows.map((r) => r.fastRatio)),
              meanUpstreamArchiveSourcePct: mean(ratioRows.map((r) => r.upRatio)),
              fastBytes: ratioRows.reduce((a, r) => a + r.fastBytes, 0),
              upstreamBytes: ratioRows.reduce((a, r) => a + r.upBytes, 0),
              conditions: ratioRows.length
          }
        : null,
    results: okResults.map((result) => ({
        id: result.id,
        ecosystem: result.ecosystem,
        platform: result.platform,
        repo: result.repoSlug,
        headSha: result.headSha,
        expected: result.expected,
        samples: samples
            .filter((sample) => sample.result === result)
            .map((sample) => ({
                round: sample.round,
                variant: sample.variant,
                saveMs: sample.save,
                restoreMs: sample.restore,
                installBuildMs: sample.build,
                testMs: sample.test,
                cacheBytes: sample.cacheBytes
            }))
    }))
};
const md = lines.join("\n") + "\n";
if (outMd) writeFileSync(outMd, md);
else console.log(md);
if (outJson) writeFileSync(outJson, JSON.stringify(summary, null, 2) + "\n");
