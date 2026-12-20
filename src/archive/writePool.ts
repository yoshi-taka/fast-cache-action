/**
 * Worker-thread writer used by the default small-file extraction path.
 *
 * The main thread still parses the tar stream, validates every path and
 * creates parent directories. Workers only perform the final
 * write and metadata sequence for small files. Jobs are batched so
 * 300k files do not mean 300k messages.
 *
 * Each batch crosses the thread boundary as one packed buffer:
 *   u32 count, u32 dataOffset, u32 resultOffset, u32 reserved
 *   record[count]: u32 pathOffset, u32 size, u16 mode, u16 flags, u32 mtime
 *   NUL-terminated paths, payload bytes, i32 results, f64 extended mtimes
 * A record whose mtime is not an unsigned second carries EXTENDED and stores
 * the byte offset to an f64 instead, so the native loop skips it. On Linux x64
 * a single native call walks the records, so per-file FFI and string
 * marshalling disappear. Everything else falls back to JS per job.
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Worker } from "node:worker_threads";
import linuxWriter from "./write-linux.c" with { type: "text" };
import macWriter from "./write-macos.c" with { type: "text" };

const requireModule = createRequire(import.meta.url);

const WORKER_CODE = `
const { parentPort, workerData } = require("node:worker_threads");
const fs = require("node:fs");
const diagOn = process.env.FAST_CACHE_WRITE_DIAG === "1";
let batchDiag = null;
const now = () => performance.now();

function loadNative() {
    if (!workerData) return;
    let dir;
    try {
        const { cc } = require("bun:ffi");
        dir = fs.mkdtempSync(require("node:path").join(require("node:os").tmpdir(), "fast-cache-"));
        const source = dir + "/write.c";
        fs.writeFileSync(source, workerData, {flag: "wx"});
        return cc({ source, symbols: {
            writeBatch: {args: ["ptr", "i32"], returns: "i32"}
        }});
    } catch {
        // Bun versions without cc and restricted temporary directories.
        return undefined;
    } finally {
        if (dir) fs.rmSync(dir, {recursive: true, force: true});
    }
}
const native = loadNative();

// Avoid a second path lookup on macOS.
const useFd = process.platform === "darwin";
function create(target, data, mode) {
    if (useFd) return fs.openSync(target, "wx", mode);
    fs.writeFileSync(target, data, { mode, flag: "wx" });
}

function writeJs(job, data) {
    const target = job.path;
    // A negative numeric timestamp means "now" to fs.utimes.
    const stamp = job.mtime < 0 ? new Date(job.mtime * 1000) : job.mtime;
    let fd;
    const tCreate = diagOn ? now() : 0;
    try {
        fd = create(target, data, job.mode);
    } catch (error) {
        if (error.code !== "EEXIST" && error.code !== "ELOOP") {
            throw error;
        }
        const existing = fs.lstatSync(target);
        if (existing.isDirectory() && !existing.isSymbolicLink()) {
            throw error;
        }
        // Do not follow an existing symlink or keep an unrelated hardlink.
        fs.unlinkSync(target);
        fd = create(target, data, job.mode);
        if (diagOn) { batchDiag.overwrites++; batchDiag.unlinks++; }
    }
    if (diagOn) batchDiag.createMs += now() - tCreate;
    if (useFd) {
        try {
            const tWrite = diagOn ? now() : 0;
            fs.writeFileSync(fd, data);
            if (diagOn) batchDiag.writeMs += now() - tWrite;
            const tMeta = diagOn ? now() : 0;
            if ((job.mode & 0o7000) !== 0) {
                fs.fchmodSync(fd, job.mode);
                if (diagOn) batchDiag.chmods++;
            }
            fs.futimesSync(fd, stamp, stamp);
            if (diagOn) { batchDiag.futimens++; batchDiag.metaMs += now() - tMeta; }
        } finally {
            const tClose = diagOn ? now() : 0;
            fs.closeSync(fd);
            if (diagOn) batchDiag.closeMs += now() - tClose;
        }
        if (diagOn) batchDiag.jsFiles++;
        return;
    }
    const tMeta = diagOn ? now() : 0;
    if ((job.mode & 0o7000) !== 0) {
        fs.chmodSync(target, job.mode);
        if (diagOn) batchDiag.chmods++;
    }
    fs.utimesSync(target, stamp, stamp);
    if (diagOn) { batchDiag.futimens++; batchDiag.metaMs += now() - tMeta; batchDiag.jsFiles++; }
}

parentPort.on("message", packed => {
    const batchStart = diagOn ? now() : 0;
    if (diagOn) {
        batchDiag = { files: 0, jsFiles: 0, nativeFiles: 0, overwrites: 0, unlinks: 0, chmods: 0, futimens: 0, createMs: 0, writeMs: 0, metaMs: 0, closeMs: 0, batchMs: 0 };
    }
    const errors = {};
    const buffer = Buffer.from(packed);
    const view = new DataView(packed);
    const count = view.getUint32(0, true);
    const dataOffset = view.getUint32(4, true);
    const resultOffset = view.getUint32(8, true);
    let nativeFailed = !native;
    let fatal = 0;
    if (native) {
        try {
            const status = native.symbols.writeBatch(buffer, packed.byteLength);
            // The native side validates the whole layout before touching a
            // file, so a negative status must not be replayed in JS.
            if (status < 0) fatal = status;
        } catch {
            nativeFailed = true;
        }
    }
    if (fatal < 0) {
        for (let i = 0; i < count; i++) {
            errors[i] = "Invalid write batch layout (" + fatal + ")";
        }
        parentPort.postMessage(errors);
        return;
    }
    const results = new Int32Array(packed, resultOffset, count);
    function pathAt(offset) {
        const end = buffer.indexOf(0, offset);
        return buffer.toString("utf8", offset, end < 0 || end > dataOffset ? dataOffset : end);
    }
    let offset = 0;
    for (let i = 0; i < count; i++) {
        const record = 16 + i * 16;
        const size = view.getUint32(record + 4, true);
        const flags = view.getUint16(record + 10, true);
        const start = dataOffset + offset;
        offset += size;
        if (diagOn) batchDiag.files++;
        const result = results[i];
        if (!nativeFailed && (flags & 1)) {
            if (result === 0) {
                if (diagOn) batchDiag.nativeFiles++;
                continue;
            }
            if (result < 0) {
                errors[i] = "Cannot write " + pathAt(view.getUint32(record, true)) +
                    " (errno " + -result + ")";
                continue;
            }
        }
        const stamp = view.getUint32(record + 12, true);
        try {
            writeJs(
                {
                    path: pathAt(view.getUint32(record, true)),
                    mode: view.getUint16(record + 8, true),
                    mtime: (flags & 2) ? view.getFloat64(stamp, true) : stamp
                },
                buffer.subarray(start, start + size)
            );
        } catch (error) {
            errors[i] = String(error && error.message ? error.message : error);
        }
    }
    if (diagOn) {
        batchDiag.batchMs = now() - batchStart;
        errors.__diag = batchDiag;
    }
    parentPort.postMessage(errors);
});
`;

const HEADER_BYTES = 16;
const RECORD_BYTES = 16;
const NATIVE_JOB = 1;
const EXTENDED = 2;
const MAX_BATCH_BYTES = 0x7fffffff;

function align(value: number, to: number): number {
    if (!Number.isSafeInteger(value) || value < 0 || value > MAX_BATCH_BYTES - (to - 1)) {
        throw new Error("write batch too large");
    }
    return (value + to - 1) & ~(to - 1);
}

/** Native records carry whole unsigned seconds; everything else uses side data. */
function mtimeFitsU32(mtime: number): boolean {
    return Number.isInteger(mtime) && mtime >= 0 && mtime <= 0xffffffff;
}

export interface WriteJob {
    path: string;
    chunks: Uint8Array[];
    size: number;
    mode: number;
    mtime: number;
}

export interface LinuxWriterNative {
    symbols: {
        writeBatch(buffer: Buffer, length: number): number;
    };
}

/**
 * Compile the shared write-linux.c in the current thread. The inline framed
 * restore path submits batches from the parser instead of a worker.
 */
export function createLinuxWriterNative(): LinuxWriterNative | undefined {
    if (process.platform !== "linux" || process.arch !== "x64" || typeof Bun === "undefined") {
        return undefined;
    }
    let dir: string | undefined;
    try {
        const { cc } = requireModule("bun:ffi") as {
            cc: (options: {
                source: string;
                symbols: Record<string, { args: string[]; returns: string }>;
            }) => LinuxWriterNative;
        };
        dir = mkdtempSync(join(tmpdir(), "fast-cache-"));
        const source = join(dir, "write.c");
        writeFileSync(source, linuxWriter, { flag: "wx" });
        return cc({
            source,
            symbols: { writeBatch: { args: ["ptr", "i32"], returns: "i32" } }
        });
    } catch {
        return undefined;
    } finally {
        if (dir) {
            rmSync(dir, { recursive: true, force: true });
        }
    }
}

export interface NativeBatchOutcome {
    /** Packed batch, also holding the payload bytes for JS fallback. */
    buffer: Buffer;
    dataOffset: number;
    results: Int32Array;
    /** Undefined when the native call threw and every job needs JS fallback. */
    status: number | undefined;
}

/**
 * Pack and run one native batch. Per-record results follow write-linux.c:
 * 0 written, positive FALLBACK to the JS path, negative errno.
 */
export function runNativeBatch(
    native: LinuxWriterNative,
    jobs: readonly WriteJob[]
): NativeBatchOutcome {
    const packed = packBatch(jobs);
    const buffer = Buffer.from(packed);
    const view = new DataView(packed);
    let status: number | undefined;
    try {
        status = native.symbols.writeBatch(buffer, packed.byteLength);
    } catch {
        status = undefined;
    }
    return {
        buffer,
        dataOffset: view.getUint32(4, true),
        results: new Int32Array(packed, view.getUint32(8, true), jobs.length),
        status
    };
}

/**
 * Pack a batch for the worker. Paths are NUL-terminated, metadata is fixed
 * width and the payload is concatenated in job order. Exported for the
 * layout test; the worker parses the same format in WORKER_CODE.
 */
export function packBatch(jobs: readonly WriteJob[]): ArrayBuffer {
    const count = jobs.length;
    let pathBytes = 0;
    let payloadBytes = 0;
    let extendedCount = 0;
    for (const job of jobs) {
        if (job.path.includes("\0")) {
            // Fail closed: a NUL would truncate the path in the worker.
            throw new Error("write path contains NUL");
        }
        if (!Number.isSafeInteger(job.size) || job.size < 0 || job.size > MAX_BATCH_BYTES) {
            throw new Error("invalid write job size");
        }
        if (!Number.isInteger(job.mode) || job.mode < 0 || job.mode > 0xffff) {
            throw new Error("invalid write job mode");
        }
        let chunkBytes = 0;
        for (const chunk of job.chunks) {
            chunkBytes += chunk.length;
            if (!Number.isSafeInteger(chunkBytes) || chunkBytes > job.size) {
                throw new Error("write job chunk size mismatch");
            }
        }
        if (chunkBytes !== job.size) {
            throw new Error("write job chunk size mismatch");
        }
        pathBytes += Buffer.byteLength(job.path) + 1;
        payloadBytes += job.size;
        if (payloadBytes > MAX_BATCH_BYTES) {
            throw new Error("write batch too large");
        }
        if (!mtimeFitsU32(job.mtime)) {
            extendedCount++;
        }
    }
    const pathsOffset = HEADER_BYTES + count * RECORD_BYTES;
    const dataOffset = align(pathsOffset + pathBytes, 8);
    const resultOffset = align(dataOffset + payloadBytes, 4);
    // Exact fractional, negative or wide stamps live after the results.
    const extendedOffset = align(resultOffset + count * 4, 8);
    const packed = new ArrayBuffer(align(extendedOffset + extendedCount * 8, 8));
    const view = new DataView(packed);
    const bytes = new Uint8Array(packed);
    const buffer = Buffer.from(packed);
    view.setUint32(0, count, true);
    view.setUint32(4, dataOffset, true);
    view.setUint32(8, resultOffset, true);
    let pathAt = pathsOffset;
    let dataAt = dataOffset;
    let extendedAt = extendedOffset;
    for (let i = 0; i < count; i++) {
        const job = jobs[i];
        const record = HEADER_BYTES + i * RECORD_BYTES;
        const length = Buffer.byteLength(job.path);
        const exact = mtimeFitsU32(job.mtime);
        buffer.write(job.path, pathAt, length, "utf8");
        bytes[pathAt + length] = 0;
        view.setUint32(record, pathAt, true);
        view.setUint32(record + 4, job.size, true);
        view.setUint16(record + 8, job.mode, true);
        if (exact) {
            view.setUint16(record + 10, job.size > 0 ? NATIVE_JOB : 0, true);
            view.setUint32(record + 12, job.mtime, true);
        } else {
            view.setUint16(record + 10, EXTENDED, true);
            view.setUint32(record + 12, extendedAt, true);
            view.setFloat64(extendedAt, job.mtime, true);
            extendedAt += 8;
        }
        pathAt += length + 1;
        for (const chunk of job.chunks) {
            bytes.set(chunk, dataAt);
            dataAt += chunk.length;
        }
        job.chunks.length = 0;
    }
    return packed;
}

interface QueuedJob {
    job: WriteJob;
    onDone: (error?: Error) => void;
}

interface WorkerState {
    worker: Worker;
    busy: boolean;
    dead: boolean;
    jobs: QueuedJob[];
    dispatchStartedAt?: number;
}

export interface WritePoolDiagnostics {
    workers: number;
    batchSize: number;
    enqueuedJobs: number;
    queueDepthMax: number;
    pendingMax: number;
    capacityWaits: number;
    capacityWaitMs: number;
    dispatchBatches: number;
    workerBatchCount: number;
    workerBatchMs: number;
    workerBatchMaxMs: number;
    workerFiles: number;
    workerJsFiles: number;
    workerNativeFiles: number;
    workerOverwrites: number;
    workerUnlinks: number;
    workerChmods: number;
    workerFutimens: number;
    workerCreateMs: number;
    workerWriteMs: number;
    workerMetaMs: number;
    workerCloseMs: number;
    postMessageMs: number;
    closeWaitMs: number;
}

/** Payload cap for one packed batch (paths and headers are extra). */
const BATCH_PAYLOAD_BYTES = 1024 * 1024;
/** Payload cap for everything queued or in flight in wide mode. */
const WIDE_PENDING_BYTES = 64 * 1024 * 1024;
/** Jobs per packed batch in wide mode (adaptive 4-worker Linux x64 Bun). */
const WIDE_BATCH_SIZE = 256;

export class WritePool {
    private readonly workers: WorkerState[] = [];
    private readonly queue: QueuedJob[] = [];
    private readonly batchSize: number;
    private readonly maxPending: number;
    private readonly maxPendingBytes: number;
    private readonly capacityWaiters: Array<{ size: number; resolve: () => void }> = [];
    private pending = 0;
    private pendingBytes = 0;
    private closed = false;
    private readonly diag: WritePoolDiagnostics | undefined;

    constructor(size: number, options: { batchSize?: number; maxPending?: number; wide?: boolean } = {}) {
        const wide = options.wide === true;
        const workerCount = Math.max(1, size);
        this.diag = process.env["FAST_CACHE_WRITE_DIAG"] === "1"
            ? {
                  workers: workerCount,
                  batchSize: 0,
                  enqueuedJobs: 0,
                  queueDepthMax: 0,
                  pendingMax: 0,
                  capacityWaits: 0,
                  capacityWaitMs: 0,
                  dispatchBatches: 0,
                  workerBatchCount: 0,
                  workerBatchMs: 0,
                  workerBatchMaxMs: 0,
                  workerFiles: 0,
                  workerJsFiles: 0,
                  workerNativeFiles: 0,
                  workerOverwrites: 0,
                  workerUnlinks: 0,
                  workerChmods: 0,
                  workerFutimens: 0,
                  workerCreateMs: 0,
                  workerWriteMs: 0,
                  workerMetaMs: 0,
                  workerCloseMs: 0,
                  postMessageMs: 0,
                  closeWaitMs: 0
              }
            : undefined;
        this.batchSize = Math.max(
            1,
            options.batchSize ?? (wide ? WIDE_BATCH_SIZE : process.platform === "linux" ? 64 : 32)
        );
        // Wide mode needs enough slots to keep every worker fed, but stays
        // bounded by both a job count and a payload budget.
        this.maxPending = Math.max(
            1,
            options.maxPending ?? (wide ? 1024 : 256)
        );
        this.maxPendingBytes = wide ? WIDE_PENDING_BYTES : Number.POSITIVE_INFINITY;
        if (this.diag) this.diag.batchSize = this.batchSize;
        for (let i = 0; i < workerCount; i++) {
            try {
                const nativeWrite = process.env["FAST_CACHE_NATIVE_WRITE"];
                const worker = new Worker(WORKER_CODE, {
                    eval: true,
                    workerData: typeof Bun === "undefined"
                        ? undefined
                        : process.platform === "linux" && process.arch === "x64"
                            ? nativeWrite === "0" ? undefined : linuxWriter
                            : process.platform === "darwin" && nativeWrite === "1"
                                ? macWriter
                                : undefined
                });
                const state: WorkerState = { worker, busy: false, dead: false, jobs: [] };
                worker.on(
                    "message",
                    (errors: Record<number, string> & { __diag?: Record<string, number> }) => {
                        if (this.diag) {
                            if (state.dispatchStartedAt !== undefined) {
                                const roundTrip = performance.now() - state.dispatchStartedAt;
                                this.diag.workerBatchCount++;
                                this.diag.workerBatchMs += roundTrip;
                                this.diag.workerBatchMaxMs = Math.max(this.diag.workerBatchMaxMs, roundTrip);
                                state.dispatchStartedAt = undefined;
                            }
                            const d = errors.__diag;
                            if (d) {
                                this.diag.workerFiles += d.files ?? 0;
                                this.diag.workerJsFiles += d.jsFiles ?? 0;
                                this.diag.workerNativeFiles += d.nativeFiles ?? 0;
                                this.diag.workerOverwrites += d.overwrites ?? 0;
                                this.diag.workerUnlinks += d.unlinks ?? 0;
                                this.diag.workerChmods += d.chmods ?? 0;
                                this.diag.workerFutimens += d.futimens ?? 0;
                                this.diag.workerCreateMs += d.createMs ?? 0;
                                this.diag.workerWriteMs += d.writeMs ?? 0;
                                this.diag.workerMetaMs += d.metaMs ?? 0;
                                this.diag.workerCloseMs += d.closeMs ?? 0;
                            }
                        }
                        const jobs = state.jobs;
                        state.jobs = [];
                        state.busy = false;
                        for (let j = 0; j < jobs.length; j++) {
                            const error = errors[j];
                            jobs[j].onDone(error === undefined ? undefined : new Error(error));
                            this.pending--;
                            this.pendingBytes -= jobs[j].job.size;
                        }
                        this.wakeCapacity();
                        this.dispatch();
                    }
                );
                const failWorker = (error: Error) => {
                    state.dead = true;
                    for (const queued of state.jobs) {
                        queued.onDone(error);
                        this.pending--;
                        this.pendingBytes -= queued.job.size;
                    }
                    state.jobs = [];
                    state.busy = false;
                    // With no surviving worker, queued files cannot complete.
                    // Release their slots before waking a blocked parser.
                    if (!this.available) this.failQueued(error);
                    this.wakeCapacity();
                    this.dispatch();
                };
                worker.on("error", failWorker);
                worker.on("exit", () => failWorker(new Error("write worker exited")));
                this.workers.push(state);
            } catch {
                break;
            }
        }
    }

    get available(): boolean {
        return !this.closed && this.workers.some(state => !state.dead);
    }

    /**
     * Only a full queue suspends the parser. Completion is reported via onDone.
     */
    enqueue(job: WriteJob, onDone: (error?: Error) => void): Promise<void> | undefined {
        if (!this.available) {
            onDone(new Error("write pool unavailable"));
            return;
        }
        if (!this.hasCapacity(job.size)) {
            return this.waitForCapacity(job, onDone);
        }
        this.pending++;
        this.pendingBytes += job.size;
        this.queue.push({ job, onDone });
        if (this.diag) {
            this.diag.enqueuedJobs++;
            this.diag.queueDepthMax = Math.max(this.diag.queueDepthMax, this.queue.length);
            this.diag.pendingMax = Math.max(this.diag.pendingMax, this.pending);
        }
        this.dispatch();
    }

    private hasCapacity(size: number): boolean {
        if (this.pending >= this.maxPending) {
            return false;
        }
        // An oversized single job may still run alone; otherwise respect the
        // payload budget so wide queues cannot retain unbounded buffers.
        return this.pending === 0 || this.pendingBytes + size <= this.maxPendingBytes;
    }

    private async waitForCapacity(job: WriteJob, onDone: (error?: Error) => void): Promise<void> {
        while (this.available && !this.hasCapacity(job.size)) {
            if (this.diag) {
                const start = performance.now();
                this.diag.capacityWaits++;
                await new Promise<void>(resolve => this.capacityWaiters.push({ size: job.size, resolve }));
                this.diag.capacityWaitMs += performance.now() - start;
            } else {
                await new Promise<void>(resolve => this.capacityWaiters.push({ size: job.size, resolve }));
            }
        }
        return this.enqueue(job, onDone);
    }

    private wakeCapacity(): void {
        while (
            this.capacityWaiters.length > 0 &&
            this.hasCapacity(this.capacityWaiters[0].size)
        ) {
            this.capacityWaiters.shift()!.resolve();
        }
    }

    private dispatch(): void {
        if (this.closed) {
            return;
        }
        for (const state of this.workers) {
            if (state.busy || state.dead) {
                continue;
            }
            if (this.queue.length === 0) {
                return;
            }
            let count = Math.min(this.batchSize, this.queue.length);
            let bytes = 0;
            for (let i = 0; i < count; i++) {
                const size = this.queue[i].job.size;
                if (i && bytes + size > BATCH_PAYLOAD_BYTES) {
                    count = i;
                    break;
                }
                bytes += size;
            }
            // Avoid concurrent creates in the same directory on ext4.
            if (process.platform === "linux" && count < this.queue.length) {
                const next = this.queue[count].job.path;
                const prefix = next.slice(0, next.lastIndexOf("/") + 1);
                let cut = count;
                while (cut > count / 2 && this.queue[cut - 1].job.path.startsWith(prefix)) cut--;
                if (cut > count / 2) count = cut;
            }
            const batch = this.queue.splice(0, count);
            state.busy = true;
            state.jobs = batch;
            if (this.diag) {
                this.diag.dispatchBatches++;
                state.dispatchStartedAt = performance.now();
            }
            try {
                // One transferable for the whole batch. Never detach a
                // decompressor buffer: it can contain several other entries.
                const packed = packBatch(batch.map(queued => queued.job));
                if (this.diag) {
                    const postStart = performance.now();
                    state.worker.postMessage(packed, [packed]);
                    this.diag.postMessageMs += performance.now() - postStart;
                } else {
                    state.worker.postMessage(packed, [packed]);
                }
            } catch (error) {
                if (this.diag) state.dispatchStartedAt = undefined;
                state.busy = false;
                state.jobs = [];
                for (const queued of batch) {
                    queued.onDone(error as Error);
                    this.pending--;
                    this.pendingBytes -= queued.job.size;
                }
                this.wakeCapacity();
            }
        }
    }

    private failQueued(error: Error): void {
        for (const queued of this.queue.splice(0)) {
            queued.onDone(error);
            this.pending--;
            this.pendingBytes -= queued.job.size;
        }
    }

    diagnostics(): WritePoolDiagnostics | undefined {
        return this.diag ? { ...this.diag } : undefined;
    }

    async close(): Promise<void> {
        const started = this.diag ? performance.now() : 0;
        this.closed = true;
        this.failQueued(new Error("write pool closed"));
        this.wakeCapacity();
        await Promise.allSettled(this.workers.map(state => state.worker.terminate()));
        if (this.diag) this.diag.closeWaitMs = performance.now() - started;
        this.workers.length = 0;
    }
}
