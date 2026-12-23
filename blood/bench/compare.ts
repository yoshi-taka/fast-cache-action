/**
 * The same micro-benchmarks as blood/src/bench.blood, measured in Bun.
 *
 * Exported functions are imported from the real sources. The private helpers
 * (parseContentRange, escapeData, input line parsing) are copied verbatim in
 * behavior from src/cache/ranges.ts, src/runtime/core.ts and
 * src/runtime/lifecycle.ts.
 *
 * Run: bun bench/compare.ts
 */
import { getCacheVersion } from "../../src/cache/version";
import {
  adaptWindow,
  downloadConcurrency,
  parseDownloadConcurrency,
  rangeBlockBytes,
} from "../../src/cache/ranges";
import { joinBase } from "../../src/cache/http";
import { isCacheReadable } from "../../src/cache/config";
import { CompressionMethod } from "../../src/constants";

// ---- copies of private helpers, behavior-identical ----
function parseContentRange(value: string | null): { start: number; end: number; total: number } {
  const match = value ? /^bytes\s+(\d+)-(\d+)\/(\d+)$/.exec(value.trim()) : null;
  if (!match) throw new Error("malformed");
  const start = Number(match[1]);
  const end = Number(match[2]);
  const total = Number(match[3]);
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || !Number.isSafeInteger(total)) {
    throw new Error("non-numeric");
  }
  if (end < start || total <= end) throw new Error("invalid");
  return { start, end, total };
}
function escapeData(value: string): string {
  return value.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
}
function inputLines(raw: string): string[] {
  const entries: string[] = [];
  for (const rawLine of raw.split("\n")) {
    const item = rawLine.startsWith("!")
      ? "!" + rawLine.slice(1).trim()
      : rawLine.trim();
    if (item) entries.push(item);
  }
  return entries;
}
// -------------------------------------------------------

const env: Record<string, string> = {
  GITHUB_ACTIONS: "true",
  RUNNER_ENVIRONMENT: "github-hosted",
};
const paths = ["node_modules", "dist"];
const rangeHeaders = [
  "bytes 0-131071/134217728",
  "bytes 128-255/1024",
  "bytes 1024-2047/8192",
];
const escapeTexts = ["path/to/file: 50%\r\nline two, more text", "plain text", "x:y,z"];
const lineTexts = [
  "path/to/tree\nother/dir\n\n! keep/this \nthird",
  "one",
  "  spaced  \n  lines  ",
];

let state = 0;
function next(): number {
  state = (state + 1) & 0xffff;
  return state;
}

const benches: [string, () => number][] = [
  [
    "cache_version",
    () => getCacheVersion(paths, CompressionMethod.ZstdWithoutLong, false, "linux").charCodeAt(next() % 32),
  ],
  [
    "content_range",
    () => {
      const r = parseContentRange(rangeHeaders[next() % 3]);
      return r.end - r.start;
    },
  ],
  ["download_concurrency", () => downloadConcurrency(env, next() % 2 === 0 ? "linux" : "darwin")],
  ["adapt_window", () => {
    const x = next();
    return adaptWindow((x % 15) + 2, 16, x % 7, (x % 3) * 60);
  }],
  ["escape_data", () => escapeData(escapeTexts[next() % 3]).length],
  ["input_lines", () => inputLines(lineTexts[next() % 3]).length],
  // extra exported helpers
  ["range_block_bytes", () => rangeBlockBytes(8)],
  ["parse_download_concurrency", () => parseDownloadConcurrency("16")],
  ["join_base", () => joinBase("https://example.test/base/", "suffix").length],
  ["is_cache_readable", () => {
    const modes = ["none", "read", "write", "write-only", ""];
    return isCacheReadable(modes[next() % 5]) ? 1 : 0;
  }],
];

let sink = 0;

function median(xs: number[]): number {
  const sorted = [...xs].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function measure(run: () => number): number {
  // Warm up for 200 ms.
  let deadline = performance.now() + 200;
  while (performance.now() < deadline) {
    for (let i = 0; i < 1000; i++) sink += run();
  }
  // Calibrate a batch that takes at least 100 ms.
  let n = 1000;
  for (;;) {
    const t0 = performance.now();
    for (let i = 0; i < n; i++) sink += run();
    if (performance.now() - t0 >= 100) break;
    n *= 2;
  }
  // Seven samples, median ns/op.
  const samples: number[] = [];
  for (let s = 0; s < 7; s++) {
    const t0 = performance.now();
    for (let i = 0; i < n; i++) sink += run();
    samples.push(((performance.now() - t0) * 1e6) / n);
  }
  return median(samples);
}

console.log("bench\tns/op");
for (const [name, run] of benches) {
  console.log(`${name}\t${measure(run).toFixed(1)}`);
}
if (sink === 42) console.log("unreachable");
