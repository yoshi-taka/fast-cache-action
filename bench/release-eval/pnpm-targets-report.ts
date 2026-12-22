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
    try {
      s = statSync(f);
    } catch {
      continue;
    }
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
function ms(v: number): string {
  return !Number.isFinite(v)
    ? "–"
    : Math.abs(v) >= 10000
      ? (v / 1000).toFixed(1) + "s"
      : Math.round(v) + "ms";
}
function pct(v: number): string {
  return Number.isFinite(v) ? (v >= 0 ? "+" : "") + v.toFixed(1) + "%" : "–";
}
const rows: any[] = [];
for (const f of files(root, "result.json")) {
  try {
    const r = JSON.parse(readFileSync(f, "utf8"));
    if (r?.suite === "pnpm-targets" && !r.failure) rows.push(r);
  } catch {}
}
rows.sort((a, b) => String(a.platform).localeCompare(String(b.platform)));
const labels: string[] = (rows[0]?.variants ?? []).map((v: any) => v.label);
const data = labels.map((label) => {
  const saves = rows.flatMap((r) =>
    (r.saves ?? []).filter((x: any) => x.label === label),
  );
  const restores = rows.flatMap((r) =>
    (r.restores ?? []).filter((x: any) => x.label === label),
  );
  const installs = rows.flatMap((r) =>
    (r.installs ?? []).filter((x: any) => x.label === label),
  );
  const tests = rows.flatMap((r) =>
    (r.tests ?? []).filter((x: any) => x.label === label),
  );
  const saveMs = med(saves.map((x) => x.ms));
  const restoreMs = med(restores.map((x) => x.ms));
  const installMs = med(installs.map((x) => x.ms));
  return {
    label,
    saves,
    restores,
    installs,
    tests,
    storeFiles: med(saves.map((x) => x.storeTree?.files ?? 0)),
    storeMiB: med(saves.map((x) => x.storeTree?.bytes ?? 0)) / 1048576,
    archiveMiB: med(saves.map((x) => x.archiveBytes ?? 0)) / 1048576,
    saveMs,
    restoreMs,
    installMs,
    totalMs: restoreMs + installMs,
  };
});
const base = data.find((x) => x.label.startsWith("A")) ?? data[0];
const lines = [
  "# pnpm cache-target comparison (real service, restore + install)",
  "",
];
lines.push(
  `Conditions: ${rows.length}. Medians across rounds; restore+install = action Restore + offline pnpm install/build.`,
);
lines.push("");
lines.push(
  "| Variant | Store files / MiB | Archive MiB | Archive saving vs A | Save | Restore | Install+build | Restore+install | Delta vs A | Tests |",
);
lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
for (const x of data) {
  const saving = base
    ? ((base.archiveMiB - x.archiveMiB) / base.archiveMiB) * 100
    : NaN;
  const delta = base ? ((x.totalMs - base.totalMs) / base.totalMs) * 100 : NaN;
  lines.push(
    `| ${x.label} | ${x.storeFiles} / ${x.storeMiB.toFixed(1)} | ${x.archiveMiB.toFixed(1)} | ${pct(saving)} | ` +
      `${ms(x.saveMs)} | ${ms(x.restoreMs)} | ${ms(x.installMs)} | ${ms(x.totalMs)} | ${pct(delta)} | ${x.tests.length}/${x.saves.length} |`,
  );
}
lines.push("");
lines.push("## Preparation details");
lines.push("");
for (const x of data) {
  const prepared = x.saves
    .map((s: any) => s.prepared)
    .filter((p: any) => p && Object.keys(p).length);
  if (!prepared.length) continue;
  const removed = prepared.find(
    (p: any) => p.cloneCacheRemoved,
  )?.cloneCacheRemoved;
  const dedup = prepared.find((p: any) => p.dedup)?.dedup;
  lines.push(
    `- **${x.label}:** ${removed ? `removed clone cache ${removed.files} files / ${(removed.bytes / 1048576).toFixed(1)} MiB; ` : ""}${dedup ? `dedup ${dedup.duplicateFiles} files / ${(dedup.duplicateBytes / 1048576).toFixed(1)} MiB (${dedup.groups} groups, hash ${dedup.hashMs}ms, link ${dedup.linkMs}ms)` : ""}`,
  );
}
lines.push("");
const report = lines.join("\n");
if (out) writeFileSync(out, report + "\n");
else console.log(report);
