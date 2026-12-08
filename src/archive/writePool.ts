/**
 * Worker-thread writer used by the default small-file extraction path.
 *
 * The main thread still parses the tar stream, validates every path and
 * creates parent directories. Workers open a batch, write the whole batch,
 * apply fchmod/futimes, then close it, so directory and inode work is grouped.
 * Jobs are batched so 300k files do not mean 300k messages.
 */
import { Worker } from "node:worker_threads";

const WORKER_CODE = `
const { parentPort } = require("node:worker_threads");
const fs = require("node:fs");
const OPEN_FLAGS = fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL |
    (fs.constants.O_NOFOLLOW || 0);

function openOne(job) {
    const target = job.path;
    try {
        return fs.openSync(target, OPEN_FLAGS, job.mode);
    } catch (error) {
        if (error.code !== "EEXIST" && error.code !== "ELOOP") {
            throw error;
        }
        const existing = fs.lstatSync(target);
        if (existing.isDirectory() && !existing.isSymbolicLink()) {
            throw error;
        }
        fs.unlinkSync(target);
        return fs.openSync(target, OPEN_FLAGS, job.mode);
    }
}

parentPort.on("message", ({ id, jobs }) => {
    const results = new Array(jobs.length);
    const opened = [];
    // Open the whole batch first so directory/inode work is grouped.
    for (let i = 0; i < jobs.length; i++) {
        try {
            const fd = openOne(jobs[i]);
            opened.push({ i, fd, job: jobs[i], written: false });
        } catch (error) {
            results[i] = { ok: false, error: String(error && error.message ? error.message : error) };
        }
    }
    for (const item of opened) {
        try {
            const data = Buffer.from(item.job.data);
            let offset = 0;
            while (offset < data.length) {
                const written = fs.writeSync(item.fd, data, offset, data.length - offset);
                if (written <= 0) {
                    throw new Error("write returned 0");
                }
                offset += written;
            }
            item.written = true;
        } catch (error) {
            results[item.i] = { ok: false, error: String(error && error.message ? error.message : error) };
        }
    }
    for (const item of opened) {
        if (!item.written) {
            continue;
        }
        try {
            if ((item.job.mode & 0o7000) !== 0) {
                fs.fchmodSync(item.fd, item.job.mode);
            }
            fs.futimesSync(item.fd, item.job.mtime, item.job.mtime);
            results[item.i] = { ok: true };
        } catch (error) {
            results[item.i] = { ok: false, error: String(error && error.message ? error.message : error) };
        }
    }
    for (const item of opened) {
        try {
            fs.closeSync(item.fd);
        } catch (error) {
            if (!results[item.i]) {
                results[item.i] = { ok: false, error: String(error && error.message ? error.message : error) };
            }
        }
    }
    parentPort.postMessage({ id, results });
});
`;

export interface WriteJob {
    path: string;
    data: ArrayBuffer;
    mode: number;
    mtime: number;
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
}

export class WritePool {
    private readonly workers: WorkerState[] = [];
    private readonly queue: QueuedJob[] = [];
    private readonly batchSize: number;
    private readonly maxPending: number;
    private readonly capacityWaiters: Array<() => void> = [];
    private pending = 0;
    private closed = false;

    constructor(size: number, options: { batchSize?: number; maxPending?: number } = {}) {
        this.batchSize = Math.max(1, options.batchSize ?? 128);
        this.maxPending = Math.max(1, options.maxPending ?? 256);
        for (let i = 0; i < Math.max(1, size); i++) {
            try {
                const worker = new Worker(WORKER_CODE, { eval: true });
                const state: WorkerState = { worker, busy: false, dead: false, jobs: [] };
                worker.on(
                    "message",
                    (message: { id: number; results: Array<{ ok: boolean; error?: string }> }) => {
                        const jobs = state.jobs;
                        state.jobs = [];
                        state.busy = false;
                        for (let j = 0; j < jobs.length; j++) {
                            const result = message.results[j];
                            jobs[j].onDone(result?.ok ? undefined : new Error(result?.error ?? "write failed"));
                            this.pending--;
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
                    }
                    state.jobs = [];
                    state.busy = false;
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
     * Resolves once the job is accepted into the queue (not when it is written),
     * so the parser can apply bounded backpressure without serialising writes.
     */
    async enqueue(job: WriteJob, onDone: (error?: Error) => void): Promise<void> {
        if (this.closed || !this.available) {
            onDone(new Error("write pool unavailable"));
            return;
        }
        while (this.pending >= this.maxPending) {
            await new Promise<void>(resolve => this.capacityWaiters.push(resolve));
        }
        this.pending++;
        this.queue.push({ job, onDone });
        this.dispatch();
    }

    private wakeCapacity(): void {
        if (this.pending < this.maxPending) {
            for (const waiter of this.capacityWaiters.splice(0)) {
                waiter();
            }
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
            const batch = this.queue.splice(0, Math.min(this.batchSize, this.queue.length));
            state.busy = true;
            state.jobs = batch;
            const transfer: ArrayBuffer[] = [];
            const jobs = batch.map(queued => {
                transfer.push(queued.job.data);
                return {
                    path: queued.job.path,
                    data: queued.job.data,
                    mode: queued.job.mode,
                    mtime: queued.job.mtime
                };
            });
            try {
                state.worker.postMessage({ id: 0, jobs }, transfer);
            } catch (error) {
                state.busy = false;
                state.jobs = [];
                for (const queued of batch) {
                    queued.onDone(error as Error);
                    this.pending--;
                }
                this.wakeCapacity();
            }
        }
    }

    async close(): Promise<void> {
        this.closed = true;
        const error = new Error("write pool closed");
        for (const queued of this.queue.splice(0)) {
            queued.onDone(error);
            this.pending--;
        }
        this.wakeCapacity();
        await Promise.allSettled(this.workers.map(state => state.worker.terminate()));
        this.workers.length = 0;
    }
}
