/**
 * Report the Save/Restore four-way matrix (upstream + L3/L2 x c8/c16).
 * Usage: bun bench/release-eval/save-restore-report.ts <artifacts-dir> [out.md]
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("usage: save-restore-report.ts <artifacts-dir> [out.md]");
const outFile = process.argv[3];

const ARMS = ["upstream", "L3-c8", "L3-c16", "L2-c8", "L2-c16"];
const med = (values: number[]): number => {
    const sorted = values.filter(value => Number.isFinite(value)).sort((a, b) => a - b);
    if (!sorted.length) return 0;
    return sorted.length % 2
        ? sorted[(sorted.length - 1) / 2]
        : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
};
const round1 = (value: number): number => Math.round(value * 10) / 10;
const pct = (value: number): string => `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;

interface Condition {
    id: string;
    eco: string;
    plat: string;
    byArm: Record<string, { saves: any[]; restores: any[] }>;
}

const conditions: Condition[] = [];
for (const entry of readdirSync(dir)) {
    const file = path.join(dir, entry, "result.json");
    if (!existsSync(file)) continue;
    const result = JSON.parse(readFileSync(file, "utf8"));
    if (result.failure || !result.saves || !result.restores) continue;
    const byArm: Condition["byArm"] = {};
    for (const save of result.saves) {
        const arm = (byArm[save.label] ??= { saves: [], restores: [] });
        arm.saves.push(save);
    }
    for (const restore of result.restores) {
        const arm = (byArm[restore.label] ??= { saves: [], restores: [] });
        arm.restores.push(restore);
    }
    conditions.push({
        id: `${result.ecosystem}-${result.platform}`,
        eco: result.ecosystem,
        plat: result.platform,
        byArm
    });
}

const metricsFor = (condition: Condition, arm: string, N: number): number[] => {
    const target = condition.byArm[arm];
    const upstream = condition.byArm["upstream"];
    if (!target || !upstream) return [];
    const values: number[] = [];
    for (const save of target.saves) {
        const restore = target.restores.find(item => item.round === save.round);
        const upSave = upstream.saves.find(item => item.round === save.round);
        const upRestore = upstream.restores.find(item => item.round === save.round);
        if (!restore || !upSave || !upRestore) continue;
        const total = save.ms + N * restore.ms;
        const upTotal = upSave.ms + N * upRestore.ms;
        values.push(((total - upTotal) / upTotal) * 100);
    }
    return values;
};

const deltaFor = (condition: Condition, arm: string, kind: "save" | "restore"): number[] => {
    const target = condition.byArm[arm];
    const upstream = condition.byArm["upstream"];
    if (!target || !upstream) return [];
    return target.saves
        .map(save => {
            const a = kind === "save" ? save.ms : target.restores.find(item => item.round === save.round)?.ms;
            const u =
                kind === "save"
                    ? upstream.saves.find(item => item.round === save.round)?.ms
                    : upstream.restores.find(item => item.round === save.round)?.ms;
            return a !== undefined && u !== undefined ? ((a - u) / u) * 100 : NaN;
        })
        .filter(Number.isFinite);
};

const summary = (values: number[]) => {
    const sorted = [...values].sort((a, b) => a - b);
    const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] ?? 0;
    return {
        n: values.length,
        wins: values.filter(value => value < 0).length,
        losses: values.filter(value => value >= 0).length,
        loss5: values.filter(value => value > 5).length,
        p50: med(values),
        mean: values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length),
        p95
    };
};

const lines: string[] = [];
lines.push(`# Save/Restore matrix report (${conditions.length} conditions)`, "");
lines.push("## Pooled paired deltas vs actions/cache", "");
lines.push("| Arm | Save p50 (wins, loss>5%) | Restore p50 (wins, loss>5%) | Save+1R | Save+3R | Save+10R | Mean cache MiB |");
lines.push("|---|---:|---:|---:|---:|---:|---:|");
for (const arm of ARMS) {
    if (arm === "upstream") continue;
    const save = summary(conditions.flatMap(c => deltaFor(c, arm, "save")));
    const restore = summary(conditions.flatMap(c => deltaFor(c, arm, "restore")));
    const w = [1, 3, 10].map(N => med(conditions.flatMap(c => metricsFor(c, arm, N))));
    const bytes = conditions.map(c => med((c.byArm[arm]?.saves ?? []).map(s => s.archiveBytes ?? 0)));
    const meanMiB = bytes.reduce((sum, value) => sum + value, 0) / Math.max(1, bytes.length) / 1048576;
    lines.push(
        `| ${arm} | ${pct(save.p50)} (${save.wins}/${save.n}, ${round1((save.loss5 / Math.max(1, save.n)) * 100)}%) | ${pct(restore.p50)} (${restore.wins}/${restore.n}, ${round1((restore.loss5 / Math.max(1, restore.n)) * 100)}%) | ${pct(w[0])} | ${pct(w[1])} | ${pct(w[2])} | ${meanMiB.toFixed(1)} |`
    );
}
lines.push("", "## Per condition (paired median vs upstream)", "");
lines.push("| Condition | " + ARMS.slice(1).map(arm => `${arm} Save / Rest / W1 / W10`).join(" | ") + " |");
lines.push("|---|" + ARMS.slice(1).map(() => "---|").join(""));
for (const condition of conditions.sort((a, b) => a.id.localeCompare(b.id))) {
    const cells = ARMS.slice(1).map(arm => {
        const save = med(deltaFor(condition, arm, "save"));
        const restore = med(deltaFor(condition, arm, "restore"));
        const w1 = med(metricsFor(condition, arm, 1));
        const w10 = med(metricsFor(condition, arm, 10));
        return `${pct(save)} / ${pct(restore)} / ${pct(w1)} / ${pct(w10)}`;
    });
    lines.push(`| ${condition.id} | ${cells.join(" | ")} |`);
}

const report = lines.join("\n") + "\n";
if (outFile) writeFileSync(outFile, report);
console.log(report);
