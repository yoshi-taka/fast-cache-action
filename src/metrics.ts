/**
 * Lightweight performance instrumentation.
 *
 * Production runs do nothing unless FAST_CACHE_METRICS_FILE or RUNNER_DEBUG is
 * set, so the hot path only pays for a couple of timestamp reads.
 */
import { appendFileSync } from "node:fs";
import * as core from "./runtime/core";

export interface MetricSpan {
    name: string;
    startMs: number;
    endMs?: number;
    bytes?: number;
    meta?: Record<string, unknown>;
}

export interface PhaseTiming {
    wallMs: number;
    cpuUserMs: number;
    cpuSystemMs: number;
    peakRssBytes: number;
    spans: Record<string, number>;
    bytes: Record<string, number>;
    meta: Record<string, unknown>;
}

const enabled =
    !!process.env["FAST_CACHE_METRICS_FILE"] ||
    process.env["FAST_CACHE_METRICS"] === "1" ||
    process.env["RUNNER_DEBUG"] === "1";

const spans: MetricSpan[] = [];
const bytes: Record<string, number> = {};
const meta: Record<string, unknown> = {};
const open = new Map<string, number>();
let startWall = performance.now();
let startCpu = process.cpuUsage();
let peakRss = rss();
let sampler: ReturnType<typeof setInterval> | undefined;

function rss(): number {
    try {
        return process.memoryUsage.rss();
    } catch {
        return 0;
    }
}

export function metricsEnabled(): boolean {
    return enabled;
}

export function begin(): void {
    if (!enabled) {
        return;
    }
    startWall = performance.now();
    startCpu = process.cpuUsage();
    peakRss = rss();
    open.clear();
    spans.length = 0;
    for (const key of Object.keys(bytes)) {
        delete bytes[key];
    }
    sampler ??= setInterval(() => {
        const current = rss();
        if (current > peakRss) {
            peakRss = current;
        }
    }, 50);
    sampler.unref?.();
}

export function start(name: string): void {
    if (!enabled) {
        return;
    }
    open.set(name, performance.now());
}

export function end(name: string, extra?: { bytes?: number; meta?: Record<string, unknown> }): void {
    if (!enabled) {
        return;
    }
    const started = open.get(name);
    if (started === undefined) {
        return;
    }
    open.delete(name);
    const current = performance.now();
    spans.push({ name, startMs: started, endMs: current, bytes: extra?.bytes, meta: extra?.meta });
    if (extra?.bytes !== undefined) {
        bytes[name] = (bytes[name] ?? 0) + extra.bytes;
    }
    if (extra?.meta) {
        Object.assign(meta, extra.meta);
    }
}

export function addBytes(name: string, count: number): void {
    if (enabled) {
        bytes[name] = (bytes[name] ?? 0) + count;
    }
}

export function setMeta(key: string, value: unknown): void {
    if (enabled) {
        meta[key] = value;
    }
}

/** Record a timestamp relative to metrics.begin(), for cold-start breakdowns. */
export function mark(name: string): void {
    if (enabled) {
        meta[`mark.${name}Ms`] = Math.round((performance.now() - startWall) * 10) / 10;
    }
}

/** Record the first timestamp for a mark, keeping later duplicate calls out. */
export function markOnce(name: string): void {
    if (enabled && meta[`mark.${name}Ms`] === undefined) {
        mark(name);
    }
}

export async function measure<T>(
    name: string,
    fn: () => Promise<T> | T,
    extra?: { bytes?: number; meta?: Record<string, unknown> }
): Promise<T> {
    start(name);
    try {
        return await fn();
    } finally {
        end(name, extra);
    }
}

export function finish(): PhaseTiming | undefined {
    if (!enabled) {
        return undefined;
    }
    const current = rss();
    if (current > peakRss) {
        peakRss = current;
    }
    const usage = process.cpuUsage(startCpu);
    const wallMs = performance.now() - startWall;
    try {
        const memory = process.memoryUsage();
        meta["memoryEnd"] = {
            heapUsed: memory.heapUsed,
            heapTotal: memory.heapTotal,
            external: memory.external,
            arrayBuffers: memory.arrayBuffers,
            rss: memory.rss
        };
    } catch {
        // ignore
    }
    const byName: Record<string, number> = {};
    for (const span of spans) {
        const duration = (span.endMs ?? performance.now()) - span.startMs;
        byName[span.name] = (byName[span.name] ?? 0) + duration;
    }
    const timing: PhaseTiming = {
        wallMs,
        cpuUserMs: usage.user / 1000,
        cpuSystemMs: usage.system / 1000,
        peakRssBytes: peakRss,
        spans: byName,
        bytes: { ...bytes },
        meta: { ...meta }
    };
    if (sampler) {
        clearInterval(sampler);
        sampler = undefined;
    }
    const file = process.env["FAST_CACHE_METRICS_FILE"];
    if (file) {
        appendFileSync(file, `${JSON.stringify(timing)}\n`, "utf8");
    }
    core.debug(
        `[metrics] wall=${wallMs.toFixed(1)}ms cpu=${(
            timing.cpuUserMs + timing.cpuSystemMs
        ).toFixed(1)}ms rss=${Math.round(peakRss / (1024 * 1024))}MiB`
    );
    for (const [name, ms] of Object.entries(byName).sort((a, b) => b[1] - a[1])) {
        core.debug(`[metrics] ${name}=${ms.toFixed(1)}ms`);
    }
    return timing;
}

/** True peak RSS on Linux, where process.memoryUsage() can lag. */
export function linuxHighWaterRss(): number | undefined {
    try {
        const status = require("node:fs").readFileSync("/proc/self/status", "utf8") as string;
        const match = /^VmHWM:\s+(\d+)\s+kB$/m.exec(status);
        return match ? parseInt(match[1], 10) * 1024 : undefined;
    } catch {
        return undefined;
    }
}
