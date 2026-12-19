/**
 * Sample the peak RSS of a command and all of its descendants.
 *
 * Usage:
 *   bun bench/rss-tree.ts --out result.json -- bun bench/worker.ts ...
 *
 * The sampler walks the process tree from the spawned pid, so worker threads
 * (same process) and child processes such as zstd are both included. Windows
 * has no ps(1) in this form; the workflow skips it there.
 */
import { spawn, spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const separator = args.indexOf("--");
if (separator < 0 || separator === args.length - 1) {
    throw new Error("usage: rss-tree.ts [--out file] -- <command>");
}
const outIndex = args.indexOf("--out");
const out = outIndex >= 0 ? args[outIndex + 1] : "rss-tree.json";
const command = args.slice(separator + 1);

interface Row {
    pid: number;
    ppid: number;
    rss: number;
    cpu: number;
    command: string;
}

/** Parse ps(1) CPU time: [[dd-]hh:]mm:ss[.cc]. */
function parseCpuTime(text: string): number {
    let rest = text;
    let days = 0;
    const dash = rest.indexOf("-");
    if (dash >= 0) {
        days = Number(rest.slice(0, dash)) || 0;
        rest = rest.slice(dash + 1);
    }
    const parts = rest.split(":").map(Number);
    let seconds = 0;
    for (const part of parts) {
        seconds = seconds * 60 + (Number.isFinite(part) ? part : 0);
    }
    return days * 86400 + seconds;
}

function snapshot(): Map<number, Row> {
    const result = spawnSync("ps", ["-axo", "pid=,ppid=,rss=,time=,comm="], { encoding: "utf8" });
    const rows = new Map<number, Row>();
    for (const line of (result.stdout ?? "").split("\n")) {
        const match = /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\S+)\s+(.*)$/.exec(line);
        if (!match) continue;
        rows.set(Number(match[1]), {
            pid: Number(match[1]),
            ppid: Number(match[2]),
            rss: Number(match[3]),
            cpu: parseCpuTime(match[4]),
            command: match[5]
        });
    }
    return rows;
}

const child = spawn(command[0], command.slice(1), { stdio: "inherit", env: process.env });
const rootPid = child.pid;
if (rootPid === undefined) {
    throw new Error("failed to spawn");
}

const peaks = new Map<number, { rss: number; cpu: number; command: string }>();
let totalPeak = 0;
let samples = 0;

const timer = setInterval(() => {
    const rows = snapshot();
    const children = new Map<number, number[]>();
    for (const row of rows.values()) {
        const list = children.get(row.ppid) ?? [];
        list.push(row.pid);
        children.set(row.ppid, list);
    }
    const seen = new Set<number>();
    const stack = [rootPid];
    let total = 0;
    while (stack.length) {
        const pid = stack.pop()!;
        if (seen.has(pid)) continue;
        seen.add(pid);
        const row = rows.get(pid);
        if (!row) continue;
        total += row.rss;
        const previous = peaks.get(pid);
        if (!previous) {
            peaks.set(pid, { rss: row.rss, cpu: row.cpu, command: row.command });
        } else {
            if (row.rss > previous.rss) previous.rss = row.rss;
            if (row.cpu > previous.cpu) previous.cpu = row.cpu;
        }
        for (const next of children.get(pid) ?? []) stack.push(next);
    }
    if (total > totalPeak) totalPeak = total;
    samples++;
}, 50);

child.on("exit", (code, signal) => {
    clearInterval(timer);
    const processes = [...peaks.entries()]
        .map(([pid, value]) => ({ pid, command: value.command, peakRssMiB: value.rss / 1024 }))
        .sort((a, b) => b.peakRssMiB - a.peakRssMiB);
    const totalCpuSeconds = [...peaks.values()].reduce((sum, value) => sum + value.cpu, 0);
    const report = { samples, totalPeakMiB: totalPeak / 1024, totalCpuSeconds, processes };
    writeFileSync(out, JSON.stringify(report, null, 2) + "\n");
    console.log(
        `rss-tree ${out}: total ${report.totalPeakMiB.toFixed(1)} MiB, cpu ${totalCpuSeconds.toFixed(2)} s over ${samples} samples`
    );
    for (const item of processes.slice(0, 5)) {
        console.log(`  ${item.peakRssMiB.toFixed(1).padStart(8)} MiB  ${item.command}`);
    }
    process.exit(code ?? (signal ? 1 : 0));
});
