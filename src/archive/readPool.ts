/**
 * Small worker-thread read pool used on Linux.
 *
 * Bun's `readFileSync` wrapper is faster than the promise wrapper for syscalls
 * but still runs one file at a time. Spreading batches of small files over a
 * few threads removes that serialization. Workers are created from an inline
 * script so `bun build --compile` does not need a separate worker asset.
 *
 * If worker threads are unavailable, callers fall back to `readFileSync`.
 */
import { Worker } from "node:worker_threads";

const WORKER_CODE = `
const { parentPort } = require("node:worker_threads");
const fs = require("node:fs");
parentPort.on("message", ({ id, paths }) => {
    const results = [];
    const transfer = [];
    for (const path of paths) {
        try {
            const buffer = fs.readFileSync(path);
            const data = buffer.buffer.slice(
                buffer.byteOffset,
                buffer.byteOffset + buffer.byteLength
            );
            results.push({ ok: true, data });
            transfer.push(data);
        } catch (error) {
            results.push({ ok: false, error: String(error && error.message ? error.message : error) });
        }
    }
    parentPort.postMessage({ id, results }, transfer);
});
`;

interface ReadRequest {
    path: string;
    resolve: (data: Uint8Array) => void;
    reject: (error: Error) => void;
}

interface WorkerState {
    worker: Worker;
    busy: boolean;
    dead: boolean;
    id: number;
    requests: ReadRequest[];
}

export class ReadPool {
    private readonly workers: WorkerState[] = [];
    private readonly queue: ReadRequest[] = [];
    private readonly batchSize: number;
    private closed = false;
    private nextId = 1;

    constructor(size: number, batchSize = 32) {
        this.batchSize = Math.max(1, batchSize);
        const count = Math.max(1, size);
        for (let i = 0; i < count; i++) {
            try {
                const worker = new Worker(WORKER_CODE, { eval: true });
                const state: WorkerState = { worker, busy: false, dead: false, id: 0, requests: [] };
                worker.on("message", (message: { id: number; results: Array<{ ok: boolean; data?: ArrayBuffer; error?: string }> }) => {
                    const requests = state.requests;
                    state.busy = false;
                    state.requests = [];
                    for (let j = 0; j < requests.length; j++) {
                        const result = message.results[j];
                        if (result?.ok && result.data) {
                            requests[j].resolve(new Uint8Array(result.data));
                        } else {
                            requests[j].reject(new Error(result?.error ?? "read worker failed"));
                        }
                    }
                    this.dispatch();
                });
                worker.on("error", (error: Error) => {
                    state.dead = true;
                    for (const request of state.requests) {
                        request.reject(error);
                    }
                    state.requests = [];
                    state.busy = false;
                    this.dispatch();
                });
                worker.on("exit", () => {
                    state.dead = true;
                    const error = new Error("read worker exited");
                    for (const request of state.requests) {
                        request.reject(error);
                    }
                    state.requests = [];
                    state.busy = false;
                    this.dispatch();
                });
                this.workers.push(state);
            } catch {
                break;
            }
        }
    }

    get available(): boolean {
        return !this.closed && this.workers.some(state => !state.dead);
    }

    read(path: string): Promise<Uint8Array> {
        if (this.closed || this.workers.length === 0) {
            return Promise.reject(new Error("read pool closed"));
        }
        return new Promise<Uint8Array>((resolve, reject) => {
            this.queue.push({ path, resolve, reject });
            this.dispatch();
        });
    }

    private dispatch(): void {
        if (this.closed) {
            return;
        }
        for (const state of this.workers) {
            if (this.queue.length === 0) {
                return;
            }
            if (state.busy || state.dead) {
                continue;
            }
            const batch = this.queue.splice(0, Math.min(this.batchSize, this.queue.length));
            state.busy = true;
            state.requests = batch;
            state.id = this.nextId++;
            try {
                state.worker.postMessage({ id: state.id, paths: batch.map(request => request.path) });
            } catch (error) {
                state.busy = false;
                state.requests = [];
                for (const request of batch) {
                    request.reject(error as Error);
                }
            }
        }
    }

    async close(): Promise<void> {
        this.closed = true;
        const error = new Error("read pool closed");
        for (const request of this.queue.splice(0)) {
            request.reject(error);
        }
        await Promise.allSettled(this.workers.map(state => state.worker.terminate()));
        this.workers.length = 0;
    }
}
