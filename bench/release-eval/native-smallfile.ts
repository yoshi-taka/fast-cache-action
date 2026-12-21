/**
 * Minimal independent small-file writer benchmark (macOS / Windows).
 *
 * Compares the current JS writer path (WritePool), the full TarExtractor
 * parse + validation + write path, a minimal synchronous JS writer, and an
 * independent C writer covering direct path writes, directory-handle reuse,
 * creation/metadata separation, no metadata, and 4-process parallelism.
 * On macOS it also benchmarks the production write-macos.c worker path,
 * including a fresh pool (per-worker bun:ffi cc compile) and a warm reused
 * pool so compile/startup cost is separated from steady-state writes.
 */
import { spawn, spawnSync } from "node:child_process";
import {
    closeSync,
    constants as fsConstants,
    existsSync,
    futimesSync,
    mkdirSync,
    openSync,
    readdirSync,
    readSync,
    rmSync,
    statSync,
    writeFileSync,
    writeSync
} from "node:fs";
import * as path from "node:path";

import { TarExtractor } from "../../src/archive/reader";
import { createArchiveStream } from "../../src/archive/writer";
import { WritePool, type WriteJob } from "../../src/archive/writePool";

const work = process.env.RUNNER_TEMP || process.env.TMPDIR || "/tmp";
const root = path.join(work, "native-smallfile");
const diagDir = path.join(work, "diag-results");
const platform =
    process.platform === "darwin"
        ? "macos"
        : process.platform === "win32"
          ? "windows"
          : process.platform;
mkdirSync(diagDir, { recursive: true });
rmSync(root, { recursive: true, force: true });
mkdirSync(root, { recursive: true });

const COUNT = 12000;
const DIRS = 100;
const PER_DIR = COUNT / DIRS;
const MTIME = 1700000000;
const MODE = 0o644;
const SHARDS = 4;

interface JobSpec {
    rel: string;
    size: number;
    mtime: number;
    mode: number;
}

const specs: JobSpec[] = [];
for (let d = 0; d < DIRS; d++) {
    for (let i = 0; i < PER_DIR; i++) {
        const size = (d * 997 + i * 131) % 3072;
        specs.push({
            rel: `d${String(d).padStart(3, "0")}/f${String(i).padStart(3, "0")}.bin`,
            size,
            mtime: MTIME,
            mode: MODE
        });
    }
}

function prepareTree(destination: string): void {
    rmSync(destination, { recursive: true, force: true });
    for (let d = 0; d < DIRS; d++) {
        mkdirSync(path.join(destination, `d${String(d).padStart(3, "0")}`), { recursive: true });
    }
}

function payloadFor(spec: JobSpec): Buffer {
    return Buffer.alloc(spec.size, (spec.size + spec.rel.length) % 251);
}

function runJsSync(destination: string): number {
    const flags =
        fsConstants.O_WRONLY |
        fsConstants.O_CREAT |
        fsConstants.O_EXCL |
        (fsConstants.O_NOFOLLOW ?? 0);
    const started = performance.now();
    for (const spec of specs) {
        const target = path.join(destination, spec.rel);
        const payload = payloadFor(spec);
        const fd = openSync(target, flags, spec.mode);
        try {
            if (payload.length > 0) writeSync(fd, payload);
            futimesSync(fd, spec.mtime, spec.mtime);
        } finally {
            closeSync(fd);
        }
    }
    return Math.round(performance.now() - started);
}

function withNativeWriteEnv<T>(enabled: boolean, fn: () => T): T {
    const previous = process.env["FAST_CACHE_NATIVE_WRITE"];
    if (enabled) process.env["FAST_CACHE_NATIVE_WRITE"] = "1";
    else delete process.env["FAST_CACHE_NATIVE_WRITE"];
    try {
        return fn();
    } finally {
        if (previous === undefined) delete process.env["FAST_CACHE_NATIVE_WRITE"];
        else process.env["FAST_CACHE_NATIVE_WRITE"] = previous;
    }
}

function makePool(native: boolean): WritePool {
    return withNativeWriteEnv(native, () => new WritePool(4));
}

function jobsFor(destination: string, slice: readonly JobSpec[]): WriteJob[] {
    return slice.map(spec => ({
        path: path.join(destination, spec.rel),
        chunks: [payloadFor(spec)],
        size: spec.size,
        mode: spec.mode,
        mtime: spec.mtime
    }));
}

async function runPoolJobs(pool: WritePool, jobs: WriteJob[]): Promise<void> {
    let remaining = jobs.length;
    await new Promise<void>((resolve, reject) => {
        for (const job of jobs) {
            const pending = pool.enqueue(job, error => {
                if (error) reject(error);
                else if (--remaining === 0) resolve();
            });
            if (pending) pending.catch(reject);
        }
    });
}

async function runWritePoolFresh(destination: string, native: boolean): Promise<number> {
    const pool = makePool(native);
    try {
        const jobs = jobsFor(destination, specs);
        const started = performance.now();
        await runPoolJobs(pool, jobs);
        return Math.round(performance.now() - started);
    } finally {
        await pool.close();
    }
}

const warmPools = new Map<string, WritePool>();

async function getWarmPool(label: string, native: boolean): Promise<WritePool> {
    let pool = warmPools.get(label);
    if (pool) return pool;
    pool = makePool(native);
    warmPools.set(label, pool);
    // Wait for all four workers to load/compile with one tiny job.
    const primeDir = path.join(root, `prime-${label}`);
    mkdirSync(primeDir, { recursive: true });
    await runPoolJobs(pool, [
        {
            path: path.join(primeDir, "prime.bin"),
            chunks: [Buffer.from("x")],
            size: 1,
            mode: MODE,
            mtime: MTIME
        }
    ]);
    return pool;
}

async function runWritePoolWarm(destination: string, label: string, native: boolean): Promise<number> {
    const pool = await getWarmPool(label, native);
    const jobs = jobsFor(destination, specs);
    const started = performance.now();
    await runPoolJobs(pool, jobs);
    return Math.round(performance.now() - started);
}

async function timePoolInit(native: boolean): Promise<number> {
    const started = performance.now();
    const pool = makePool(native);
    try {
        const primeDir = path.join(root, `init-${native ? "native" : "js"}-${Math.random().toString(36).slice(2)}`);
        mkdirSync(primeDir, { recursive: true });
        await runPoolJobs(pool, [
            {
                path: path.join(primeDir, "prime.bin"),
                chunks: [Buffer.from("x")],
                size: 1,
                mode: MODE,
                mtime: MTIME
            }
        ]);
        return Math.round(performance.now() - started);
    } finally {
        await pool.close();
    }
}

async function runTarExtractor(destination: string, tarFile: string): Promise<number> {
    const extractor = new TarExtractor({
        destination,
        allowedRoots: [destination],
        concurrency: 64,
        maxBufferedBytes: 128 * 1024 * 1024,
        fastTar: true
    });
    extractor.setArchiveBytes(statSync(tarFile).size);
    const started = performance.now();
    const fd = openSync(tarFile, "r");
    const buffer = Buffer.allocUnsafe(512 * 1024);
    try {
        for (;;) {
            const count = readSync(fd, buffer, 0, buffer.length, null);
            if (count <= 0) break;
            await extractor.write(buffer.subarray(0, count));
        }
    } finally {
        closeSync(fd);
    }
    await extractor.finish();
    return Math.round(performance.now() - started);
}

const C_SOURCE = String.raw`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifdef _WIN32
#include <windows.h>
#include <direct.h>
#ifdef _MSC_VER
#include <sys/stat.h>
#endif
#else
#include <errno.h>
#include <fcntl.h>
#include <sys/stat.h>
#include <sys/types.h>
#include <time.h>
#include <unistd.h>
#endif

static double now_ms(void) {
#ifdef _WIN32
    LARGE_INTEGER f, t;
    QueryPerformanceFrequency(&f);
    QueryPerformanceCounter(&t);
    return (double)t.QuadPart * 1000.0 / (double)f.QuadPart;
#else
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return ts.tv_sec * 1000.0 + ts.tv_nsec / 1000000.0;
#endif
}

typedef struct { char path[1024]; int size; long long mtime; int mode; } Job;

static int read_jobs(const char *manifest, Job **out) {
    FILE *f = fopen(manifest, "r");
    if (!f) return -1;
    int cap = 1024, n = 0;
    Job *jobs = malloc((size_t)cap * sizeof(Job));
    while (fscanf(f, "%1023s %d %lld %d", jobs[n].path, &jobs[n].size, &jobs[n].mtime, &jobs[n].mode) == 4) {
        n++;
        if (n == cap) { cap *= 2; jobs = realloc(jobs, (size_t)cap * sizeof(Job)); }
    }
    fclose(f);
    *out = jobs;
    return n;
}

static void fill_payload(unsigned char *buf, int size, const char *path) {
    int v = (size + (int)strlen(path)) % 251;
    for (int i = 0; i < size; i++) buf[i] = (unsigned char)v;
}

static int write_one_direct(const char *path, int size, long long mtime, int mode, int set_time) {
    unsigned char *buf = malloc((size_t)(size > 0 ? size : 1));
    fill_payload(buf, size, path);
#ifdef _WIN32
    HANDLE h = CreateFileA(path, GENERIC_WRITE, 0, NULL, CREATE_NEW, FILE_ATTRIBUTE_NORMAL, NULL);
    if (h == INVALID_HANDLE_VALUE) { free(buf); return -1; }
    DWORD written = 0;
    if (size > 0) WriteFile(h, buf, (DWORD)size, &written, NULL);
    if (set_time) {
        ULONGLONG ticks = ((ULONGLONG)mtime + 11644473600ULL) * 10000000ULL;
        FILETIME ft; ft.dwLowDateTime = (DWORD)ticks; ft.dwHighDateTime = (DWORD)(ticks >> 32);
        SetFileTime(h, NULL, NULL, &ft);
    }
    CloseHandle(h);
#else
    int fd = open(path, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW, (mode_t)mode);
    if (fd < 0) { free(buf); return -1; }
    int off = 0;
    while (off < size) {
        ssize_t w = write(fd, buf + off, (size_t)(size - off));
        if (w <= 0) { close(fd); free(buf); return -1; }
        off += (int)w;
    }
    if (set_time) {
        struct timespec ts[2];
        ts[0].tv_sec = (time_t)mtime; ts[0].tv_nsec = 0;
        ts[1] = ts[0];
        futimens(fd, ts);
    }
    close(fd);
#endif
    free(buf);
    return 0;
}

static int set_time_path(const char *path, long long mtime) {
#ifdef _WIN32
    HANDLE h = CreateFileA(path, FILE_WRITE_ATTRIBUTES, 0, NULL, OPEN_EXISTING, FILE_ATTRIBUTE_NORMAL, NULL);
    if (h == INVALID_HANDLE_VALUE) return -1;
    ULONGLONG ticks = ((ULONGLONG)mtime + 11644473600ULL) * 10000000ULL;
    FILETIME ft; ft.dwLowDateTime = (DWORD)ticks; ft.dwHighDateTime = (DWORD)(ticks >> 32);
    int ok = SetFileTime(h, NULL, NULL, &ft) ? 0 : -1;
    CloseHandle(h);
    return ok;
#else
    struct timespec ts[2];
    ts[0].tv_sec = (time_t)mtime; ts[0].tv_nsec = 0;
    ts[1] = ts[0];
    return utimensat(AT_FDCWD, path, ts, AT_SYMLINK_NOFOLLOW) == 0 ? 0 : -1;
#endif
}

int main(int argc, char **argv) {
    if (argc < 5) return 2;
    const char *manifest = argv[1];
    const char *dest = argv[2];
    const char *mode = argv[3];
    long long mtime = atoll(argv[4]);
    Job *jobs = NULL;
    int n = read_jobs(manifest, &jobs);
    if (n <= 0) return 3;
    char full[2048];
    double start = now_ms();
    int errors = 0;
    if (!strcmp(mode, "direct") || !strcmp(mode, "no-meta")) {
        int set_time = !strcmp(mode, "direct");
        for (int i = 0; i < n; i++) {
            snprintf(full, sizeof(full), "%s/%s", dest, jobs[i].path);
            if (write_one_direct(full, jobs[i].size, mtime, jobs[i].mode, set_time)) errors++;
        }
    } else if (!strcmp(mode, "split-meta")) {
        for (int i = 0; i < n; i++) {
            snprintf(full, sizeof(full), "%s/%s", dest, jobs[i].path);
            if (write_one_direct(full, jobs[i].size, mtime, jobs[i].mode, 0)) errors++;
        }
        for (int i = 0; i < n; i++) {
            snprintf(full, sizeof(full), "%s/%s", dest, jobs[i].path);
            if (set_time_path(full, mtime)) errors++;
        }
    } else if (!strcmp(mode, "dirfd")) {
#ifndef _WIN32
        char last[1024] = "";
        int lastFd = -1;
        for (int i = 0; i < n; i++) {
            char dir[1024];
            strncpy(dir, jobs[i].path, sizeof(dir) - 1); dir[sizeof(dir)-1] = 0;
            char *slash = strrchr(dir, '/');
            const char *base = jobs[i].path;
            if (slash) { *slash = 0; base = slash + 1; }
            if (strcmp(dir, last)) {
                if (lastFd >= 0) close(lastFd);
                strncpy(last, dir, sizeof(last) - 1); last[sizeof(last)-1] = 0;
                snprintf(full, sizeof(full), "%s/%s", dest, dir);
                lastFd = open(full, O_RDONLY | O_DIRECTORY);
            }
            if (lastFd < 0) { errors++; continue; }
            int fd = openat(lastFd, base, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW, (mode_t)jobs[i].mode);
            if (fd < 0) { errors++; continue; }
            unsigned char *buf = malloc((size_t)(jobs[i].size > 0 ? jobs[i].size : 1));
            fill_payload(buf, jobs[i].size, jobs[i].path);
            int off = 0;
            while (off < jobs[i].size) {
                ssize_t w = write(fd, buf + off, (size_t)(jobs[i].size - off));
                if (w <= 0) break;
                off += (int)w;
            }
            free(buf);
            struct timespec ts[2];
            ts[0].tv_sec = (time_t)mtime; ts[0].tv_nsec = 0; ts[1] = ts[0];
            futimens(fd, ts);
            close(fd);
        }
        if (lastFd >= 0) close(lastFd);
#else
        // Windows has no portable openat; this is direct-path creation.
        for (int i = 0; i < n; i++) {
            snprintf(full, sizeof(full), "%s/%s", dest, jobs[i].path);
            if (write_one_direct(full, jobs[i].size, mtime, jobs[i].mode, 1)) errors++;
        }
#endif
    } else {
        free(jobs);
        return 4;
    }
    double ms = now_ms() - start;
    printf("%.1f %d\n", ms, errors);
    free(jobs);
    return 0;
}
`;

function compileC(): { binary?: string; compiler?: string; error?: string } {
    const source = path.join(root, "writer.c");
    writeFileSync(source, C_SOURCE);
    const candidates =
        process.platform === "win32"
            ? [
                  "clang",
                  "gcc",
                  "C:\\Program Files\\LLVM\\bin\\clang.exe",
                  "C:\\msys64\\ucrt64\\bin\\gcc.exe",
                  "C:\\msys64\\mingw64\\bin\\gcc.exe"
              ]
            : ["clang", "cc", "gcc"];
    for (const compiler of candidates) {
        const binary = path.join(root, `writer${process.platform === "win32" ? ".exe" : ""}`);
        rmSync(binary, { force: true });
        const result = spawnSync(compiler, ["-O2", "-o", binary, source], {
            encoding: "utf8",
            timeout: 120000
        });
        if (result.status === 0 && existsSync(binary)) {
            return { binary, compiler };
        }
    }
    return { error: "no C compiler available" };
}

function runCProcess(binary: string, manifest: string, dest: string, mode: string): Promise<number> {
    return new Promise((resolve, reject) => {
        const child = spawn(binary, [manifest, dest, mode, String(MTIME)], {
            stdio: ["ignore", "pipe", "pipe"]
        });
        let stdout = "";
        let stderr = "";
        child.stdout.on("data", chunk => (stdout += String(chunk)));
        child.stderr.on("data", chunk => (stderr += String(chunk)));
        child.on("error", reject);
        child.on("close", code => {
            if (code !== 0) {
                reject(new Error(`C writer mode ${mode} failed (${code}): ${stderr.slice(-500)}`));
                return;
            }
            const [, errors] = stdout.trim().split(/\s+/).map(Number);
            if (errors !== 0) {
                reject(new Error(`C writer mode ${mode} errors=${errors}`));
                return;
            }
            resolve(0);
        });
    });
}

async function runC(
    binary: string,
    manifests: string[],
    destination: string,
    mode: string
): Promise<number> {
    const started = performance.now();
    await Promise.all(manifests.map(manifest => runCProcess(binary, manifest, destination, mode)));
    return Math.round(performance.now() - started);
}

async function main(): Promise<void> {
    const sourceRoot = path.join(root, "source");
    prepareTree(sourceRoot);
    for (const spec of specs) {
        writeFileSync(path.join(sourceRoot, spec.rel), payloadFor(spec));
    }
    // Build a raw tar with relative names for full TarExtractor comparison.
    const tarFile = path.join(root, "small.tar");
    const tarFd = openSync(tarFile, "w");
    try {
        for await (const chunk of createArchiveStream(
            { workspace: root, roots: [sourceRoot] },
            null
        )) {
            writeSync(tarFd, chunk);
        }
    } finally {
        closeSync(tarFd);
    }
    const c = compileC();
    const manifest = path.join(root, "manifest.txt");
    const lineFor = (spec: JobSpec) => `${spec.rel} ${spec.size} ${spec.mtime} ${spec.mode}`;
    writeFileSync(manifest, specs.map(lineFor).join("\n") + "\n");
    const shardManifests: string[] = [];
    const shardSize = Math.ceil(specs.length / SHARDS);
    for (let shard = 0; shard < SHARDS; shard++) {
        const shardFile = path.join(root, `manifest-${shard}.txt`);
        writeFileSync(
            shardFile,
            specs
                .slice(shard * shardSize, (shard + 1) * shardSize)
                .map(lineFor)
                .join("\n") + "\n"
        );
        shardManifests.push(shardFile);
    }

    const results: any[] = [];
    const variants: Array<{
        label: string;
        group: string;
        run: (round: number) => Promise<number> | number;
    }> = [
        {
            label: "js-sync",
            group: "js",
            run: () => {
                const dest = path.join(root, "dst-js-sync");
                prepareTree(dest);
                return runJsSync(dest);
            }
        },
        {
            label: "js-write-pool-fresh",
            group: "js",
            run: async () => {
                const dest = path.join(root, "dst-write-pool");
                prepareTree(dest);
                return runWritePoolFresh(dest, false);
            }
        },
        {
            label: "js-write-pool-warm",
            group: "js",
            run: async () => {
                const dest = path.join(root, "dst-write-pool-warm");
                prepareTree(dest);
                return runWritePoolWarm(dest, "js", false);
            }
        },
        {
            label: "tar-extractor",
            group: "js",
            run: async () => {
                const dest = path.join(root, "dst-tar");
                prepareTree(path.join(dest, "source"));
                return runTarExtractor(dest, tarFile);
            }
        }
    ];
    if (c.binary) {
        for (const mode of ["direct", "dirfd", "split-meta", "no-meta"]) {
            variants.push({
                label: `c-${mode}`,
                group: "c",
                run: async () => {
                    const dest = path.join(root, `dst-c-${mode}`);
                    prepareTree(dest);
                    return runC(c.binary!, [manifest], dest, mode);
                }
            });
            variants.push({
                label: `c-${mode}-par4`,
                group: "c",
                run: async () => {
                    const dest = path.join(root, `dst-c-${mode}-par4`);
                    prepareTree(dest);
                    return runC(c.binary!, shardManifests, dest, mode);
                }
            });
        }
    }
    if (process.platform === "darwin") {
        variants.push({
            label: "write-pool-mac-native-fresh",
            group: "native",
            run: async () => {
                const dest = path.join(root, "dst-write-pool-native");
                prepareTree(dest);
                return runWritePoolFresh(dest, true);
            }
        });
        variants.push({
            label: "write-pool-mac-native-warm",
            group: "native",
            run: async () => {
                const dest = path.join(root, "dst-write-pool-native-warm");
                prepareTree(dest);
                return runWritePoolWarm(dest, "native", true);
            }
        });
        variants.push({
            label: "pool-init-js",
            group: "init",
            run: async () => timePoolInit(false)
        });
        variants.push({
            label: "pool-init-mac-native",
            group: "init",
            run: async () => timePoolInit(true)
        });
    }
    try {
        for (let round = 1; round <= 2; round++) {
            const ordered = round === 1 ? variants : [...variants].reverse();
            for (const variant of ordered) {
                const ms = await variant.run(round);
                results.push({ variant: variant.label, group: variant.group, round, ms });
                console.log(`native-smallfile ${variant.label} r${round}: ${ms}ms`);
                // Keep disk bounded: remove destinations after each run.
                for (const dir of readdirSync(root)) {
                    if (dir.startsWith("dst-") || dir.startsWith("init-")) {
                        rmSync(path.join(root, dir), { recursive: true, force: true });
                    }
                }
            }
        }
    } finally {
        for (const pool of warmPools.values()) await pool.close().catch(() => undefined);
    }
    const out = {
        schema: 1,
        suite: "native-smallfile",
        ecosystem: "synthetic",
        platform,
        runId: process.env.GITHUB_RUN_ID || "local",
        runAttempt: process.env.GITHUB_RUN_ATTEMPT || "1",
        tools: {
            platform: process.platform,
            arch: process.arch,
            cCompiler: c.compiler ?? null,
            cError: c.error ?? null,
            bun: typeof Bun !== "undefined" ? Bun.version : null
        },
        dataset: { files: COUNT, dirs: DIRS, mtime: MTIME, mode: MODE },
        results
    };
    writeFileSync(path.join(diagDir, "result.json"), JSON.stringify(out, null, 2) + "\n");
    rmSync(root, { recursive: true, force: true });
}
await main().catch(error => {
    writeFileSync(
        path.join(diagDir, "result.json"),
        JSON.stringify(
            {
                schema: 1,
                suite: "native-smallfile",
                ecosystem: "synthetic",
                platform,
                failure: String(error?.stack || error)
            },
            null,
            2
        ) + "\n"
    );
    console.error(error);
    process.exitCode = 1;
});
