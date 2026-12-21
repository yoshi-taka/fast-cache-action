import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";
const args = process.argv.slice(2);
const oi = args.indexOf("--out");
const out = oi >= 0 ? args[oi + 1] : undefined;
const root = args.find((_, i) => i !== oi && i !== oi + 1);
if (!root) process.exit(2);
function files(d: string, want: string): string[] {
    const o: string[] = [];
    for (const n of readdirSync(d)) {
        const f = path.join(d, n);
        let s;
        try { s = statSync(f); } catch { continue; }
        if (s.isDirectory()) o.push(...files(f, want));
        else if (n === want) o.push(f);
    }
    return o;
}
function med(v: number[]): number {
    if (!v.length) return NaN;
    const s = [...v].sort((a, b) => a - b);
    const r = (s.length - 1) / 2;
    return s[Math.floor(r)] + (s[Math.ceil(r)] - s[Math.floor(r)]) * (r % 1);
}
function ms(v: number): string { return !Number.isFinite(v) ? "-" : Math.abs(v) >= 10000 ? (v / 1000).toFixed(1) + "s" : Math.round(v) + "ms"; }
function pct(v: number): string { return Number.isFinite(v) ? (v >= 0 ? "+" : "") + v.toFixed(1) + "%" : "-"; }
const rows: any[] = [];
for (const f of files(root, "result.json")) {
    try {
        const r = JSON.parse(readFileSync(f, "utf8"));
        if (r?.suite === "pnpm-targets" && !r.failure) rows.push(r);
    } catch {}
}
rows.sort((a, b) => String(a.platform).localeCompare(String(b.platform)));
const lines = ["# pnpm cache-target comparison (real service, restore + install)", ""];
lines.push("Medians across rounds; restore+install = Restore action + offline pnpm install/build.");
lines.push("");
lines.push("| Variant | Store files/MiB | Archive MiB | Size saving | Save | Restore | Install+build | Restore+install | Delta vs A | Tests |");
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
const all: Array<{ v: string; save: any; restore: any; install: any; test: any; store: any }> = [];
for (const r of rows) {
    for (const v of r.variants ?? []) {
        const saves = (r.saves ?? []).filter((x: any) => x.label === v.label);
        const restores = (r.restores ?? []).filter((x: any) => x.label === v.label);
        const installs = (r.installs ?? []).filter((x: any) => x.label === v.label);
        const tests = (r.tests ?? []).filter((x: any) => x.label === v.label);
        if (!saves.length) continue;
        all.push({
            v: v.label,
            save: med(saves.map((x: any) => x.ms)),
            restore: med(restores.map((x: any) => x.ms)),
            install: med(installs.map((x: any) => x.ms)),
            test: tests.length,
            store: med(saves.map((x: any) => x.storeTree?.bytes ?? 0))
        });
        lines.push(
            `| ${v.label} | ${med(saves.map((x: any) => x.storeTree?.files ?? 0))} / ${(med(saves.map((x: any) => x.storeTree?.bytes ?? 0)) / 1048576).toFixed(1)} | ` +
            `${((med(saves.map((x: any) => x.archiveBytes ?? 0)) / 1048576)).toFixed(1)} | | ` +
            `${ms(med(saves.map((x: any) => x.ms)))} | ${ms(med(restores.map((x: any) => x.ms)))} | ` +
            `${ms(med(installs.map((x: any) => x.ms)))} | ${ms(med(restores.map((x: any) => x.restorePlusInstallMs ?? 0)))} | | ${tests.length}/${saves.length} |`
        );
    }
}
const base = all.find(x => x.v === "A-full-store");
if (base) {
    for (const x of all) {
        lines.push(
            `| ${x.v} | | | | | | | | ${pct(((x.restore + x.install - base.restore - base.install) / (base.restore + base.install)) * 100)} | |`
        );
    }
}
const report = lines.join("\n");
if (out) writeFileSync(out, report + "\n"); else console.log(report);
