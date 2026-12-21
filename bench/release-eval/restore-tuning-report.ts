import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const targetDir = args.find((_, i) => i !== outIndex && i !== outIndex + 1);
if (!targetDir) {
    console.error("usage: restore-tuning-report.ts <artifacts-dir> [--out file.md]");
    process.exit(2);
}
function findFiles(root: string, name: string): string[] {
    const found: string[] = [];
    const visit = (dir: string): void => {
        let entries: string[];
        try { entries = readdirSync(dir); } catch { return; }
        for (const entry of entries) {
            const full = path.join(dir, entry);
            let info;
            try { info = statSync(full); } catch { continue; }
            if (info.isDirectory()) visit(full);
            else if (entry === name) found.push(full);
        }
    };
    visit(root);
    return found;
}
function median(values: number[]): number {
    if (!values.length) return NaN;
    const s = [...values].sort((a, b) => a - b);
    const r = (s.length - 1) * 0.5;
    return s[Math.floor(r)] + (s[Math.ceil(r)] - s[Math.floor(r)]) * (r % 1);
}
function ms(v: number): string {
    return !Number.isFinite(v) ? "–" : Math.abs(v) >= 10000 ? (v / 1000).toFixed(1) + "s" : Math.round(v) + "ms";
}
function pct(v: number): string {
    return Number.isFinite(v) ? (v >= 0 ? "+" : "") + v.toFixed(1) + "%" : "–";
}
const results: any[] = [];
for (const file of findFiles(targetDir, "result.json")) {
    try {
        const r = JSON.parse(readFileSync(file, "utf8"));
        if (r?.suite === "restore-tuning" && !r.failure) results.push(r);
    } catch {}
}
const byId = new Map<string, any>();
for (const r of results) {
    const id = `${r.ecosystem}-${r.platform}`;
    const prev = byId.get(id);
    if (!prev || String(r.finishedAt) > String(prev.finishedAt)) byId.set(id, r);
}
const rows = [...byId.values()].sort((a, b) => `${a.ecosystem}-${a.platform}`.localeCompare(`${b.ecosystem}-${b.platform}`));
const variants: string[] = [];
for (const r of rows) {
    for (const v of r.variants ?? []) {
        if (!variants.includes(v.label)) variants.push(v.label);
    }
}
const lines: string[] = [];
lines.push("# Restore tuning study (identity skip and small-file paths)");
lines.push("");
lines.push(`Conditions: ${rows.length}; one saved archive per condition, repeated restores with variant env.`);
lines.push("");
lines.push("| Variant | Condition | Samples | Restore ms | Delta vs baseline | Identical skipped | RSS MiB |");
lines.push("|---|---|---:|---:|---:|---:|---:|");
function group(label: string, condition: string) {
    const items: any[] = [];
    for (const r of rows) {
        for (const x of r.restores ?? []) {
            if (x.variant === label && x.condition === condition) items.push(x);
        }
    }
    return items;
}
for (const label of variants) {
    for (const condition of ["fresh", "warm"]) {
        const items: any[] = [];
        const deltas: number[] = [];
        for (const r of rows) {
            for (const x of (r.restores ?? []).filter((y: any) => y.variant === label && y.condition === condition)) {
                items.push(x);
                const base = (r.restores ?? []).find(
                    (y: any) => y.variant === "baseline" && y.condition === condition && y.round === x.round
                );
                if (base && base.ms > 0) deltas.push(((x.ms - base.ms) / base.ms) * 100);
            }
        }
        if (!items.length) continue;
        const value = median(items.map((x: any) => x.ms));
        const skipped = median(items.map((x: any) => Number(x.meta?.identicalSkipped ?? 0)));
        const rss = median(items.map((x: any) => x.treePeakRssBytes ?? x.metrics?.peakRssBytes).filter(Number.isFinite));
        lines.push(
            `| ${label} | ${condition} | ${items.length} | ${ms(value)} | ${pct(median(deltas))} | ${skipped} | ${(rss / 1048576).toFixed(1)} |`
        );
    }
}
lines.push("");
lines.push("## Per condition");
lines.push("");
lines.push("| Condition | Variant | Condition | Restore ms | Identical skipped |");
lines.push("|---|---|---|---:|---:|");
for (const r of rows) {
    for (const label of variants) {
        for (const condition of ["fresh", "warm"]) {
            const items = (r.restores ?? []).filter((x: any) => x.variant === label && x.condition === condition);
            if (!items.length) continue;
            const skipped = median(items.map((x: any) => Number(x.meta?.identicalSkipped ?? 0)));
            lines.push(
                `| ${r.ecosystem}-${r.platform} | ${label} | ${condition} | ${ms(median(items.map((x: any) => x.ms)))} | ${skipped} |`
            );
        }
    }
}
lines.push("");
const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
