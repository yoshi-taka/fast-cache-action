import { expect, test } from "bun:test";
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import { WritePool, packBatch, type WriteJob } from "../src/archive/writePool";

function submit(pool: WritePool, job: WriteJob): Promise<void> {
    return new Promise((resolve, reject) => {
        const pending = pool.enqueue(job, error => (error ? reject(error) : resolve()));
        pending?.catch(reject);
    });
}

test("packs paths, metadata and payload into one buffer", () => {
    const jobs: WriteJob[] = [
        { path: "/tmp/first", chunks: [Buffer.from("hello "), Buffer.from("world")], size: 11, mode: 0o644, mtime: 1700000000 },
        { path: "/tmp/日本語", chunks: [Buffer.from([1, 2, 3])], size: 3, mode: 0o600, mtime: 1.5 },
        { path: "/tmp/zero", chunks: [], size: 0, mode: 0o755, mtime: 2 }
    ];
    const packed = packBatch(jobs);
    const view = new DataView(packed);
    const buffer = Buffer.from(packed);
    expect(view.getUint32(0, true)).toBe(3);
    const dataOffset = view.getUint32(4, true);
    const resultOffset = view.getUint32(8, true);
    expect(dataOffset % 8).toBe(0);
    expect(resultOffset % 4).toBe(0);
    expect(packed.byteLength).toBeGreaterThanOrEqual(resultOffset + 12);

    const expected = jobs.map(job => ({
        path: job.path,
        size: job.size,
        mode: job.mode,
        mtime: job.mtime,
        native: job.size > 0 && Number.isSafeInteger(job.mtime)
    }));
    const payload = Buffer.concat([Buffer.from("hello world"), Buffer.from([1, 2, 3])]);
    for (let i = 0; i < expected.length; i++) {
        const record = 16 + i * 24;
        const pathOffset = view.getUint32(record, true);
        const end = buffer.indexOf(0, pathOffset);
        expect(buffer.toString("utf8", pathOffset, end)).toBe(expected[i].path);
        expect(view.getUint32(record + 4, true)).toBe(expected[i].size);
        expect(view.getUint32(record + 8, true)).toBe(expected[i].mode);
        expect(view.getUint32(record + 12, true)).toBe(expected[i].native ? 1 : 0);
        expect(view.getFloat64(record + 16, true)).toBe(expected[i].mtime);
    }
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
