import { spawn, type ChildProcess } from "node:child_process";
import { lstatSync, statSync } from "node:fs";
import * as path from "node:path";
import advisor from "./inodeAdvice.py" with { type: "text" };

const MAX_ROOTS = 8;
const MAX_LINES = 4096;
const MAX_ADVISED = 112 * 1024 * 1024;
const DEFAULT_TIMEOUT_MS = 750;
const CHILD_ENV = { PATH: "/usr/sbin:/usr/bin:/sbin:/bin", LC_ALL: "C" };

/** Minimal child surface used by the prefetch, so tests can inject a fake. */
export type InodeChild = Pick<ChildProcess, "stdin" | "stdout" | "on" | "kill" | "unref">;

export interface InodeSpawnOptions {
    cwd: string;
    env: Record<string, string>;
    shell: false;
    stdio: ["pipe", "pipe", "ignore"];
}
export type InodeSpawn = (command: string, args: string[], options: InodeSpawnOptions) => InodeChild;
export interface InodePrefetchHooks {
    env?: Record<string, string | undefined>;
    platform?: NodeJS.Platform;
    arch?: string;
    bun?: boolean;
    /** Filesystem device the created cache directory must live on. */
    rootDev?: number;
    spawn?: InodeSpawn;
    timeoutMs?: number;
}
export interface InodePrefetch {
    created(absolutePath: string): void;
    stop(): Promise<number>;
}

const defaultSpawn: InodeSpawn = (command, args, options) => spawn(command, args, options);

function advisedBytes(text: string): number {
    const value = text.trim();
    if (!/^\d+$/.test(value)) return 0;
    const bytes = Number(value);
    return Number.isSafeInteger(bytes) && bytes <= MAX_ADVISED ? bytes : 0;
}

/**
 * Prefetch cache inodes for created directories under literal cache roots.
 * On by default for GitHub-hosted Linux x64 Bun runners; FAST_CACHE_INODE_PREFETCH=0
 * disables it and any other value or platform keeps it off.
 */
export function startInodePrefetch(roots: string[], hooks: InodePrefetchHooks = {}): InodePrefetch | undefined {
    const env = hooks.env ?? process.env;
    if (
        env["FAST_CACHE_INODE_PREFETCH"] === "0" ||
        env["GITHUB_ACTIONS"] !== "true" ||
        env["RUNNER_ENVIRONMENT"] !== "github-hosted" ||
        (hooks.platform ?? process.platform) !== "linux" ||
        (hooks.arch ?? process.arch) !== "x64" ||
        !(hooks.bun ?? typeof Bun !== "undefined")
    ) {
        return undefined;
    }

    const allowed = new Set<string>();
    for (const root of roots) {
        if (allowed.size >= MAX_ROOTS) break;
        allowed.add(path.resolve(root));
    }
    if (allowed.size === 0) return undefined;

    let child: InodeChild | undefined;
    let done: Promise<number> | undefined;
    let resolveDone: ((value: number) => void) | undefined;
    let stopPromise: Promise<number> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let output = "";
    let lines = 0;
    let blocked = false;
    let finished = false;
    let rootDev = hooks.rootDev;

    const finish = (value: number, terminate = false): void => {
        if (finished) return;
        finished = true;
        if (timer !== undefined) clearTimeout(timer);
        if (terminate) {
            try { child?.kill("SIGTERM"); } catch { /* already failed */ }
            try { child?.unref?.(); } catch { /* already failed */ }
            child?.stdin?.destroy();
            child?.stdout?.destroy();
        }
        resolveDone?.(value);
    };

    const start = (): void => {
        if (child) return;
        let current: InodeChild;
        try {
            current = (hooks.spawn ?? defaultSpawn)(
                "/usr/bin/sudo",
                ["-n", "--", "/usr/bin/python3", "-I", "-S", "-c", advisor],
                { cwd: "/", env: CHILD_ENV, shell: false, stdio: ["pipe", "pipe", "ignore"] }
            );
        } catch {
            finished = true;
            done = Promise.resolve(0);
            return;
        }
        child = current;
        done = new Promise(resolve => { resolveDone = resolve; });
        current.on("error", () => finish(0));
        current.on("close", code => finish(code === 0 ? advisedBytes(output) : 0));
        current.stdin?.on("error", () => finish(0, true));
        current.stdin?.on("drain", () => { blocked = false; });
        current.stdout?.on("error", () => finish(0, true));
        current.stdout?.on("data", chunk => {
            if (output.length < 32) output += String(chunk);
        });
    };

    const created = (absolutePath: string): void => {
        if (stopPromise || finished || blocked || lines >= MAX_LINES) return;
        const target = absolutePath;
        if (!allowed.has(target) && !allowed.has(path.dirname(target))) return;

        let info;
        try {
            info = lstatSync(target);
            rootDev ??= statSync("/").dev;
        } catch {
            return;
        }
        if (info.isSymbolicLink() || !info.isDirectory()) return;

        if (info.dev !== rootDev || !Number.isSafeInteger(info.ino) || info.ino <= 0) return;

        start();
        if (!child?.stdin) return;
        try {
            blocked = !child.stdin.write(`${info.ino}\n`);
            lines++;
        } catch {
            // EPIPE and other write failures fall back to no advice.
            finish(0, true);
        }
    };

    const stop = (): Promise<number> => {
        if (stopPromise) return stopPromise;
        if (!child || !done) return (stopPromise = Promise.resolve(0));
        try { child.stdin?.end(); } catch { finish(0, true); }
        if (!finished) timer = setTimeout(() => finish(0, true), hooks.timeoutMs ?? DEFAULT_TIMEOUT_MS);
        return (stopPromise = done);
    };

    return { created, stop };
}
