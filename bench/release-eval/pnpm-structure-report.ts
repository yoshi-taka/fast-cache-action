/**
 * Summarize `pnpm-structure` artifacts across the four platforms.
 * Usage: bun bench/release-eval/pnpm-structure-report.ts <artifacts-dir> [--out file.md]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : undefined;
const targetDir = args.find((_, index) => index !== outIndex && index !== outIndex + 1);
if (!targetDir) {
    console.error("usage: pnpm-structure-report.ts <artifacts-dir> [--out file.md]");
    process.exit(2);
}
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
const rows: any[] = [];
for (const file of findFiles(targetDir, "result.json")) {
    try {
        const result = JSON.parse(readFileSync(file, "utf8"));
        if (result?.suite === "pnpm-structure" && !result.failure) rows.push(result);
    } catch {
        // ignore
    }
}
rows.sort((a, b) => String(a.platform).localeCompare(String(b.platform)));
const lines: string[] = [];
lines.push("# pnpm store structure by platform");
lines.push("");
lines.push(`Conditions: ${rows.length}. Generated from pnpm-structure artifacts.`);
lines.push("");
lines.push(
    "| Platform | pnpm | Entries | Files | Unique inodes | Hardlink extra | Logical MiB | Exact-dup extra MiB (%) | Distinct-inode dup MiB (%) | Similar files (%) | Similar bytes (%) | Max similarity group |"
);
lines.push("|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
for (const r of rows) {
    lines.push(
        `| ${r.platform} | ${r.pnpmVersion ?? "–"} | ${r.totals.entries} | ${r.totals.regularFiles} | ` +
            `${r.uniqueInodes} | ${r.hardlinkExtraEntries} | ${(r.totals.logicalBytes / 1048576).toFixed(1)} | ` +
            `${r.content.duplicateExtraMiB} (${r.content.duplicateExtraRatioPct}%) | ` +
            `${r.content.distinctInodeDuplicateMiB} (${r.content.distinctInodeDuplicateRatioPct}%) | ` +
            `${r.similar.similarityComponentFileRatioPct}% | ${r.similar.similarityComponentByteRatioPct}% | ` +
            `${r.similar.maxComponentFiles} |`
    );
}
lines.push("");
lines.push("## Store layout prefixes (d3)");
lines.push("");
for (const r of rows) {
    lines.push(`### ${r.platform}`);
    lines.push("");
    for (const item of (r.prefixesByDepth?.d3 ?? []).slice(0, 12)) {
        lines.push(`- ${item.key}: ${item.files} files, ${item.mib} MiB`);
    }
    lines.push("");
}
lines.push("## Top exact-duplicate groups (distinct inodes)");
lines.push("");
for (const r of rows) {
    lines.push(`### ${r.platform}`);
    lines.push("");
    for (const group of (r.content?.topDuplicateGroups ?? []).slice(0, 8)) {
        lines.push(
            `- ${group.inodes} copies × ${(group.size / 1024).toFixed(1)} KiB (wasted ${(group.wastedBytes / 1048576).toFixed(2)} MiB): ${group.paths[0]}`
        );
    }
    lines.push("");
}
lines.push("## Top similar-file components (sample MinHash-LSH)");
lines.push("");
for (const r of rows) {
    lines.push(`### ${r.platform}`);
    lines.push("");
    for (const group of (r.similar?.topSimilar ?? []).slice(0, 8)) {
        lines.push(
            `- ${group.files} files, ${(group.bytes / 1048576).toFixed(2)} MiB, max ${(group.maxSize / 1024).toFixed(1)} KiB: ${group.samplePaths.join(", ")}`
        );
    }
    lines.push("");
}
const report = lines.join("\n");
if (outFile) writeFileSync(outFile, report + "\n");
else console.log(report);
