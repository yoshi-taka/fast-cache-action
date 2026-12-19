import { appendFileSync, existsSync, readFileSync } from "node:fs";

interface Row {
    repo: string;
    round: number;
    variant: string;
    saveMs: number;
    restoreMs: number;
    saveRssMiB: number;
    restoreRssMiB: number;
    archiveMiB?: number;
    hit: boolean;
    verified: boolean;
}

const file = process.argv[2];
if (!file) {
    throw new Error("usage: bun bench/final-ab/summarize.ts <final-ab.jsonl>");
}
if (!existsSync(file)) {
    console.log("no benchmark rows");
    process.exit(0);
}
const rows = readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .map(line => JSON.parse(line) as Row | null)
    .filter((row): row is Row => row !== null && typeof row === "object");

const mean = (values: number[]): number =>
    values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;

const variantOrder = ["upstream", "pax-d1", "e1-fast", "e1-balanced", "e1-memory"];

function table(title: string, subset: Row[]): string[] {
    const lines = [
        `### ${title}`,
        "",
        "| variant | rounds | save ms | restore ms | save RSS MiB | restore RSS MiB | archive MiB | hit / verified |",
        "|---|---:|---:|---:|---:|---:|---:|---|"
    ];
    const variants = variantOrder.filter(name => subset.some(row => row.variant === name))
        .concat([...new Set(subset.map(row => row.variant))].filter(name => !variantOrder.includes(name)));
    for (const variant of variants) {
        const group = subset.filter(row => row.variant === variant);
        if (group.length === 0) continue;
        const archives = group.map(row => row.archiveMiB).filter((value): value is number => typeof value === "number");
        lines.push(
            `| ${variant} | ${group.length} | ${mean(group.map(row => row.saveMs)).toFixed(0)} | ${mean(
                group.map(row => row.restoreMs)
            ).toFixed(0)} | ${mean(group.map(row => row.saveRssMiB)).toFixed(1)} | ${mean(
                group.map(row => row.restoreRssMiB)
            ).toFixed(1)} | ${archives.length ? mean(archives).toFixed(1) : "-"} | ${
                group.every(row => row.hit && row.verified) ? "ok" : "FAIL"
            } |`
        );
    }
    lines.push("");
    return lines;
}

const output: string[] = ["## E1 final comparison", ""];
const repos = [...new Set(rows.map(row => row.repo))];
for (const repo of repos) {
    output.push(...table(repo, rows.filter(row => row.repo === repo)));
}
output.push(...table("all repositories", rows));
output.push("All timings are wall milliseconds around the save-only/restore-only entry points (upstream around its action steps), rounded to the mean of the listed rounds.");
const text = `${output.join("\n")}\n`;
console.log(text);
if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
}
