import { expect, test } from "bun:test";
import { existsSync, writeFileSync } from "node:fs";
import { mkdir, mkdtemp, readFile, readlink, rm, stat, writeFile } from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import { TarExtractor } from "../src/archive/reader";
import { WritePool, createLinuxWriterNative, packBatch, type LinuxWriterNative, type WriteJob } from "../src/archive/writePool";
import { captureEnv, rawTar } from "./helpers";

function submit(pool: WritePool, job: WriteJob): Promise<void> {
    return new Promise((resolve, reject) => {
        const pending = pool.enqueue(job, error => (error ? reject(error) : resolve()));
        pending?.catch(reject);
    });
}

/**
 * Stand-in for write-linux.c. It records batch sizes and writes payloads like
 * the real native loop, or throws to exercise the JS fallback. Zero-size and
 * fractional-mtime records have NATIVE_JOB clear, exactly like packBatch.
 */
function fakeNative(
    batches: number[],
    options: { throwOnCall?: boolean } = {}
): LinuxWriterNative {
    return {
        symbols: {
            writeBatch(buffer: Buffer, length: number): number {
                const view = new DataView(buffer.buffer, buffer.byteOffset, length);
                const count = view.getUint32(0, true);
                const dataOffset = view.getUint32(4, true);
                const resultOffset = view.getUint32(8, true);
                const results = new Int32Array(
                    buffer.buffer,
                    buffer.byteOffset + resultOffset,
                    count
                );
                batches.push(count);
                if (options.throwOnCall) {
                    throw new Error("native write failed");
                }
                let at = dataOffset;
                for (let i = 0; i < count; i++) {
                    const record = 16 + i * 16;
                    const size = view.getUint32(record + 4, true);
                    const pathOffset = view.getUint32(record, true);
                    const target = buffer.toString("utf8", pathOffset, buffer.indexOf(0, pathOffset));
                    const payload = buffer.subarray(at, at + size);
                    at += size;
                    if ((view.getUint16(record + 10, true) & 1) === 0 || existsSync(target)) {
                        results[i] = 1;
                    } else {
                        writeFileSync(target, payload, { mode: view.getUint16(record + 8, true) });
                        results[i] = 0;
                    }
                }
                return 0;
            }
        }
    };
}

/**
 * Inline needs syncLimit > 0; Windows has no default write workers, so set it
 * explicitly instead of relying on the platform default.
 */
async function withInlineEnv<T>(fn: () => Promise<T> | T): Promise<T> {
    const restore = captureEnv(["FAST_CACHE_WRITE_WORKERS", "FAST_CACHE_SYNC_EXTRACT_LIMIT"]);
    delete process.env["FAST_CACHE_WRITE_WORKERS"];
    process.env["FAST_CACHE_SYNC_EXTRACT_LIMIT"] = "1048576";
    try {
        return await fn();
    } finally {
        restore();
    }
}

test("packs paths, metadata and payload into one buffer", () => {
    const jobs: WriteJob[] = [
        { path: "/tmp/first", chunks: [Buffer.from("hello "), Buffer.from("world")], size: 11, mode: 0o644, mtime: 1700000000 },
        { path: "/tmp/日本語", chunks: [Buffer.from([1, 2, 3])], size: 3, mode: 0o600, mtime: 1.5 },
        { path: "/tmp/zero", chunks: [], size: 0, mode: 0o755, mtime: 2 },
        { path: "/tmp/past", chunks: [Buffer.from("p")], size: 1, mode: 0o640, mtime: -1.25 },
        { path: "/tmp/future", chunks: [Buffer.from("f")], size: 1, mode: 0o600, mtime: 4294967296 }
    ];
    const packed = packBatch(jobs);
    const view = new DataView(packed);
    const buffer = Buffer.from(packed);
    expect(view.getUint32(0, true)).toBe(jobs.length);
    const dataOffset = view.getUint32(4, true);
    const resultOffset = view.getUint32(8, true);
    expect(dataOffset % 8).toBe(0);
    expect(resultOffset % 4).toBe(0);

    const fits = (mtime: number) =>
        Number.isInteger(mtime) && mtime >= 0 && mtime <= 0xffffffff;
    const expected = jobs.map(job => ({
        path: job.path,
        size: job.size,
        mode: job.mode,
        mtime: job.mtime,
        native: job.size > 0 && fits(job.mtime),
        extended: !fits(job.mtime)
    }));
    const extendedStart = (resultOffset + jobs.length * 4 + 7) & ~7;
    expect(packed.byteLength).toBeGreaterThanOrEqual(extendedStart);
    const payload = Buffer.concat([
        Buffer.from("hello world"),
        Buffer.from([1, 2, 3]),
        Buffer.from("p"),
        Buffer.from("f")
    ]);
    let nextExtended = extendedStart;
    for (let i = 0; i < expected.length; i++) {
        const record = 16 + i * 16;
        const pathOffset = view.getUint32(record, true);
        const end = buffer.indexOf(0, pathOffset);
        expect(buffer.toString("utf8", pathOffset, end)).toBe(expected[i].path);
        expect(view.getUint32(record + 4, true)).toBe(expected[i].size);
        expect(view.getUint16(record + 8, true)).toBe(expected[i].mode);
        const flags = view.getUint16(record + 10, true);
        expect(flags & 1).toBe(expected[i].native ? 1 : 0);
        expect(flags & 2).toBe(expected[i].extended ? 2 : 0);
        const stamp = view.getUint32(record + 12, true);
        if (expected[i].extended) {
            expect(stamp).toBe(nextExtended);
            expect(stamp % 8).toBe(0);
            expect(view.getFloat64(stamp, true)).toBe(expected[i].mtime);
            nextExtended += 8;
        } else {
            expect(stamp).toBe(expected[i].mtime);
        }
    }
    expect(nextExtended).toBeLessThanOrEqual(packed.byteLength);
    expect(buffer.subarray(dataOffset, dataOffset + payload.length).equals(payload)).toBe(true);
    expect(jobs.every(job => job.chunks.length === 0)).toBe(true);
});

test("refuses to pack a path containing NUL", () => {
    expect(() => packBatch([
        { path: "/tmp/a\0b", chunks: [], size: 0, mode: 0o644, mtime: 1 }
    ])).toThrow(/NUL/);
});

test("rejects invalid sizes, chunk sums and oversized batches", () => {
    expect(() => packBatch([
        { path: "/a", chunks: [], size: -1, mode: 0o644, mtime: 1 }
    ])).toThrow(/size/);
    expect(() => packBatch([
        { path: "/a", chunks: [], size: 1.5, mode: 0o644, mtime: 1 }
    ])).toThrow(/size/);
    expect(() => packBatch([
        { path: "/a", chunks: [Buffer.from("ab")], size: 1, mode: 0o644, mtime: 1 }
    ])).toThrow(/mismatch/);
    expect(() => packBatch([
        { path: "/a", chunks: [Buffer.from("a")], size: 2, mode: 0o644, mtime: 1 }
    ])).toThrow(/mismatch/);
    // A fake chunk keeps the sum consistent without allocating 2 GiB; the
    // signed align guard must reject the batch before any allocation.
    expect(() => packBatch([
        { path: "/a", chunks: [{ length: 0x7fffffff } as Uint8Array], size: 0x7fffffff, mode: 0o644, mtime: 1 }
    ])).toThrow(/too large/);
});

test("writes content, mode and mtime and replaces an existing file", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "fast-cache-pool-"));
    const pool = new WritePool(2, { batchSize: 4 });
    try {
        const existing = path.join(dir, "existing");
        await writeFile(existing, "old");
        const fresh = path.join(dir, "fresh");
        const zero = path.join(dir, "zero");
        await submit(pool, { path: existing, chunks: [Buffer.from("new")], size: 3, mode: 0o600, mtime: 1700000000.5 });
        await submit(pool, { path: fresh, chunks: [Buffer.from("abc"), Buffer.from("def")], size: 6, mode: 0o640, mtime: 1700000001 });
        await submit(pool, { path: zero, chunks: [], size: 0, mode: 0o644, mtime: 1700000002 });
        expect(await readFile(existing, "utf8")).toBe("new");
        expect(await readFile(fresh, "utf8")).toBe("abcdef");
        expect((await stat(zero)).size).toBe(0);
        expect((await stat(existing)).mode & 0o777).toBe(0o600);
        expect((await stat(fresh)).mode & 0o777).toBe(0o640);
        expect((await stat(existing)).mtimeMs / 1000).toBeCloseTo(1700000000.5, 1);
        expect((await stat(fresh)).mtimeMs / 1000).toBeCloseTo(1700000001, 0);
    } finally {
        await pool.close();
        await rm(dir, { recursive: true, force: true });
    }
});

test.skipIf(process.platform !== "linux" || process.arch !== "x64")(
    "native validation rejects a corrupt extended timestamp before creating earlier files",
    async () => {
        const native = createLinuxWriterNative();
        if (!native) return;
        const dir = await mkdtemp(path.join(os.tmpdir(), "fast-cache-layout-"));
        try {
            const target = path.join(dir, "first");
            const packed = packBatch([10, 1.5].map((mtime, i) => ({
                path: i ? path.join(dir, "second") : target,
                chunks: [Buffer.from("x")], size: 1, mode: 0o644, mtime
            })));
            const view = new DataView(packed);
            view.setUint32(16 + 16 + 12, packed.byteLength, true);
            expect(native.symbols.writeBatch(Buffer.from(packed), packed.byteLength)).toBeLessThan(0);
            expect(existsSync(target)).toBe(false);
        } finally {
            await rm(dir, { recursive: true, force: true });
        }
    }
);

test("worker roundtrips pre-epoch, zero, fractional and future mtimes", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "fast-cache-pool-"));
    const pool = new WritePool(1, { batchSize: 4 });
    try {
        const cases = [
            { name: "pre-epoch", mtime: -20 },
            { name: "zero", mtime: 0 },
            { name: "fractional", mtime: 1.5 },
            { name: "future", mtime: 4294967296 }
        ];
        for (const item of cases) {
            await submit(pool, {
                path: path.join(dir, item.name),
                chunks: [Buffer.from(item.name)],
                size: item.name.length,
                mode: 0o644,
                mtime: item.mtime
            });
        }
        for (const item of cases) {
            expect((await stat(path.join(dir, item.name))).mtimeMs / 1000).toBeCloseTo(item.mtime, 3);
        }
    } finally {
        await pool.close();
        await rm(dir, { recursive: true, force: true });
    }
});

test("reports a directory at the target path and keeps writing other jobs", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "fast-cache-pool-"));
    const pool = new WritePool(1, { batchSize: 4 });
    try {
        const blocked = path.join(dir, "blocked");
        const after = path.join(dir, "after");
        await mkdir(blocked);
        const failed = submit(pool, { path: blocked, chunks: [Buffer.from("x")], size: 1, mode: 0o644, mtime: 1 })
            .then(() => undefined, error => error as Error);
        await submit(pool, { path: after, chunks: [Buffer.from("ok")], size: 2, mode: 0o644, mtime: 1 });
        const error = await failed;
        expect(error).toBeInstanceOf(Error);
        expect(error!.message).toContain(blocked);
        expect(await readFile(after, "utf8")).toBe("ok");
    } finally {
        await pool.close();
        await rm(dir, { recursive: true, force: true });
    }
});

test("wide mode suspends the parser at the 64 MiB queued payload budget", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "fast-cache-pool-"));
    const pool = new WritePool(1, { wide: true, batchSize: 4 });
    const MiB = 1024 * 1024;
    try {
        const pending: Promise<void>[] = [];
        // Enqueued synchronously, so none of these can complete before the
        // budget is checked: 64 jobs of 1 MiB fill the payload budget exactly.
        for (let i = 0; i < 64; i++) {
            const data = Buffer.alloc(MiB, i);
            pending.push(submit(pool, { path: path.join(dir, `file-${i}`), chunks: [data], size: data.length, mode: 0o644, mtime: 1 }));
        }
        let overPending: Promise<void> | undefined;
        const overDone = new Promise<void>((resolve, reject) => {
            overPending = pool.enqueue(
                { path: path.join(dir, "over"), chunks: [Buffer.alloc(MiB)], size: MiB, mode: 0o644, mtime: 1 },
                error => (error ? reject(error) : resolve())
            );
            overPending?.catch(reject);
        });
        // The 65th MiB must wait for capacity instead of being queued.
        expect(overPending).toBeInstanceOf(Promise);
        await Promise.all(pending);
        await overDone;
        for (let i = 0; i < 64; i++) {
            expect((await stat(path.join(dir, `file-${i}`))).size).toBe(MiB);
        }
        expect((await stat(path.join(dir, "over"))).size).toBe(MiB);
    } finally {
        await pool.close();
        await rm(dir, { recursive: true, force: true });
    }
});

test("inline gate needs a known small framed archive and stops at 40k", () =>
    withInlineEnv(() => {
        const extractor = new TarExtractor({ destination: os.tmpdir() });
        extractor["inlineHostCache"] = true;
        extractor.setFastTar(true);
        expect(extractor["inlineEligible"]()).toBe(false); // size not known yet
        extractor.setArchiveBytes(0);
        expect(extractor["inlineEligible"]()).toBe(false);
        extractor.setArchiveBytes(1024 * 1024 + 1);
        expect(extractor["inlineEligible"]()).toBe(false);
        extractor.setArchiveBytes(795 * 1024);
        expect(extractor["inlineEligible"]()).toBe(true);
        extractor["inlineFiles"] = 40000;
        expect(extractor["inlineEligible"]()).toBe(false);
    }));

test("inline batches at 128 and finishes links and existing files", async () => {
    const restoreEnv = captureEnv(["FAST_CACHE_WRITE_WORKERS", "FAST_CACHE_SYNC_EXTRACT_LIMIT"]);
    delete process.env["FAST_CACHE_WRITE_WORKERS"];
    process.env["FAST_CACHE_SYNC_EXTRACT_LIMIT"] = "1048576";
    const dir = await mkdtemp(path.join(os.tmpdir(), "fast-cache-inline-"));
    try {
        await mkdir(path.join(dir, "tree"), { recursive: true });
        await writeFile(path.join(dir, "tree", "file-7.txt"), "old");

        const entries = Array.from({ length: 300 }, (_, i) => ({
            name: `tree/file-${i}.txt`,
            data: `payload-${i}\n`,
            mode: 0o644
        }));
        entries.push(
            { name: "tree/hard", type: "hardlink" as const, linkname: "tree/file-7.txt" },
            { name: "tree/link", type: "symlink" as const, linkname: "file-7.txt" },
            { name: "tree/zero", data: "" }
        );
        const tar = rawTar(entries);

        const extractor = new TarExtractor({ destination: dir });
        extractor.setFastTar(true);
        extractor.setArchiveBytes(800 * 1024);
        extractor["inlineHostCache"] = true; // pretend Intel without spoofing the process
        const batches: number[] = [];
        extractor["inlineNativeChecked"] = true;
        extractor["inlineNative"] = fakeNative(batches);

        await extractor.write(tar);
        const stats = await extractor.finish();
        expect(batches.slice(0, 3)).toEqual([128, 128, 44]);
        expect(batches.reduce((a, b) => a + b, 0)).toBe(301);
        expect(stats.files).toBe(301);
        // file-7 already existed and the zero-size record is not a native job.
        expect(stats.inlineNativeFiles).toBe(299);
        expect(extractor["pendingFiles"]).toBe(0);
        expect(await readFile(path.join(dir, "tree", "file-7.txt"), "utf8")).toBe("payload-7\n");
        expect(await readFile(path.join(dir, "tree", "file-299.txt"), "utf8")).toBe("payload-299\n");
        expect((await stat(path.join(dir, "tree", "hard"))).ino).toBe(
            (await stat(path.join(dir, "tree", "file-7.txt"))).ino
        );
        expect(await readlink(path.join(dir, "tree", "link"))).toBe("file-7.txt");
        expect((await stat(path.join(dir, "tree", "zero"))).size).toBe(0);
    } finally {
        restoreEnv();
        await rm(dir, { recursive: true, force: true });
    }
});

test("inline falls back to the worker path when native is unavailable", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "fast-cache-inline-"));
    try {
        const extractor = new TarExtractor({ destination: dir });
        extractor.setFastTar(true);
        extractor.setArchiveBytes(800 * 1024);
        extractor["inlineHostCache"] = true;
        extractor["inlineNativeChecked"] = true;
        extractor["inlineNative"] = undefined;
        const tar = rawTar([
            { name: "a.txt", data: "a" },
            { name: "b.txt", data: "b" }
        ]);
        await extractor.write(tar);
        const stats = await extractor.finish();
        expect(stats.files).toBe(2);
        expect(await readFile(path.join(dir, "a.txt"), "utf8")).toBe("a");
        expect(await readFile(path.join(dir, "b.txt"), "utf8")).toBe("b");
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});

test("a split header does not start a worker while inline is active", () =>
    withInlineEnv(async () => {
        const dir = await mkdtemp(path.join(os.tmpdir(), "fast-cache-inline-"));
        try {
            const tar = rawTar([
                { name: "one.txt", data: "one" },
                { name: "two.txt", data: "two" }
            ]);
            const extractor = new TarExtractor({ destination: dir });
            extractor.setFastTar(true);
            extractor.setArchiveBytes(800 * 1024);
            extractor["inlineHostCache"] = true;
            const batches: number[] = [];
            extractor["inlineNativeChecked"] = true;
            extractor["inlineNative"] = fakeNative(batches);

            // The first header spans two writes, so it bypasses the fast path.
            await extractor.write(tar.subarray(0, 256));
            await extractor.write(tar.subarray(256));
            const stats = await extractor.finish();

            expect(extractor["writePool"]).toBeUndefined();
            expect(batches).toEqual([1]); // only the fully contained second file
            expect(stats.files).toBe(2);
            expect(await readFile(path.join(dir, "one.txt"), "utf8")).toBe("one");
            expect(await readFile(path.join(dir, "two.txt"), "utf8")).toBe("two");
        } finally {
            await rm(dir, { recursive: true, force: true });
        }
    }));

test("inline flushes and stops at the 40k transition", () =>
    withInlineEnv(async () => {
        const dir = await mkdtemp(path.join(os.tmpdir(), "fast-cache-inline-"));
        try {
            const extractor = new TarExtractor({ destination: dir });
            extractor.setFastTar(true);
            extractor.setArchiveBytes(800 * 1024);
            extractor["inlineHostCache"] = true;
            // Keep the post-transition file on the parser path so the test
            // does not spawn a worker on platforms that have one.
            extractor["writeWorkers"] = 0;
            const batches: number[] = [];
            extractor["inlineNativeChecked"] = true;
            extractor["inlineNative"] = fakeNative(batches);
            extractor["inlineFiles"] = 39999;

            await extractor.write(rawTar([
                { name: "last-inline.txt", data: "inline" },
                { name: "after.txt", data: "pool" }
            ]));
            const stats = await extractor.finish();

            expect(batches).toEqual([1]);
            expect(extractor["inlineFiles"]).toBe(40000);
            expect(extractor["inlineEligible"]()).toBe(false);
            expect(stats.inlineNativeFiles).toBe(1);
            expect(await readFile(path.join(dir, "last-inline.txt"), "utf8")).toBe("inline");
            expect(await readFile(path.join(dir, "after.txt"), "utf8")).toBe("pool");
        } finally {
            await rm(dir, { recursive: true, force: true });
        }
    }));

test("inline falls back to JS when the native call throws", () =>
    withInlineEnv(async () => {
        const dir = await mkdtemp(path.join(os.tmpdir(), "fast-cache-inline-"));
        try {
            const extractor = new TarExtractor({ destination: dir });
            extractor.setFastTar(true);
            extractor.setArchiveBytes(800 * 1024);
            extractor["inlineHostCache"] = true;
            const batches: number[] = [];
            extractor["inlineNativeChecked"] = true;
            extractor["inlineNative"] = fakeNative(batches, { throwOnCall: true });

            await extractor.write(rawTar([
                { name: "a.txt", data: "a" },
                { name: "b.txt", data: "b" }
            ]));
            const stats = await extractor.finish();

            expect(batches).toEqual([2]);
            expect(stats.inlineNativeFiles).toBe(0);
            expect(await readFile(path.join(dir, "a.txt"), "utf8")).toBe("a");
            expect(await readFile(path.join(dir, "b.txt"), "utf8")).toBe("b");
        } finally {
            await rm(dir, { recursive: true, force: true });
        }
    }));
