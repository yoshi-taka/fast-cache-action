/**
 * Experimental parallel frame decompression.
 *
 * Each independent zstd frame is decoded in a persistent worker thread using
 * node:zlib zstdDecompressSync; the main thread parses frame headers and
 * emits decompressed frames strictly in archive order to an existing sink
 * (TarExtractor in restore). The discard mode decodes and drops output inside
 * the worker, measuring the parallel-decompression ceiling without extraction
 * or cross-thread output transfer.
 */
import { Worker } from "node:worker_threads";

import { ByteReader, readSkippable } from "../../../src/archive/framedRestore";

async function readExact(reader: ByteReader, length: number): Promise<Buffer> {
    const output = Buffer.allocUnsafe(length);
    let filled = 0;
    for await (const chunk of reader.take(length)) {
        output.set(chunk, filled);
        filled += chunk.byteLength;
    }
    if (filled !== length) throw new Error(`Framed archive ended ${length - filled} bytes early`);
    return output;
}

const DECODE_WORKER_CODE = `
const { parentPort } = require("node:worker_threads");
const zlib = require("node:zlib");
const { zstdDecompressSync } = zlib;
const decodeOptions = {
    params: { [zlib.constants.ZSTD_d_windowLogMax]: 29 }
};
parentPort.on("message", (message) => {
    try {
        const input = message.input instanceof Uint8Array
            ? message.input
            : new Uint8Array(message.input);
        const decoded = zstdDecompressSync(input, decodeOptions);
        if (message.discard) {
            parentPort.postMessage({ id: message.id, bytes: decoded.byteLength });
            return;
        }
        let output;
        if (
            decoded.byteOffset === 0 &&
            decoded.byteLength === decoded.buffer.byteLength &&
            !(decoded.buffer instanceof SharedArrayBuffer)
        ) {
            output = new Uint8Array(decoded.buffer, 0, decoded.byteLength);
        } else {
            output = new Uint8Array(decoded.byteLength);
            output.set(decoded);
        }
        parentPort.postMessage(
            { id: message.id, output, bytes: decoded.byteLength },
            [output.buffer]
        );
    } catch (error) {
        parentPort.postMessage({
            id: message.id,
            error: String(error && error.message ? error.message : error)
        });
    }
});
`;

export interface FrameDecodeResult {
    /** Null in discard mode or when output is not requested. */
    output: Uint8Array | null;
    bytes: number;
}

interface PoolJob {
    id: number;
    input: Uint8Array;
    discard: boolean;
    resolve: (result: FrameDecodeResult) => void;
    reject: (error: Error) => void;
}

interface WorkerState {
    worker: Worker;
    busy: boolean;
    dead: boolean;
    job?: PoolJob;
}

export class FrameDecoderPool {
    private readonly workers: WorkerState[] = [];
    private readonly queue: PoolJob[] = [];
    private nextId = 1;
    private closed = false;

    constructor(public readonly concurrency: number) {
        const count = Math.max(1, Math.floor(concurrency));
        for (let i = 0; i < count; i++) {
            const worker = new Worker(DECODE_WORKER_CODE, { eval: true });
            const state: WorkerState = { worker, busy: false, dead: false };
            worker.on("message", (message: any) => this.onMessage(state, message));
            worker.on("error", error => this.failWorker(state, error as Error));
            worker.on("exit", code => {
                if (!this.closed) {
                    this.failWorker(state, new Error(`frame decode worker exited ${code}`));
                }
            });
            this.workers.push(state);
        }
    }

    get available(): number {
        return this.workers.filter(state => !state.dead).length;
    }

    decode(input: Uint8Array, discard = false): Promise<FrameDecodeResult> {
        if (this.closed) {
            return Promise.reject(new Error("frame decoder pool is closed"));
        }
        return new Promise<FrameDecodeResult>((resolve, reject) => {
            this.queue.push({
                id: this.nextId++,
                input,
                discard,
                resolve,
                reject
            });
            this.dispatch();
        });
    }

    private dispatch(): void {
        if (this.closed) return;
        for (const state of this.workers) {
            if (state.dead || state.busy) continue;
            const job = this.queue.shift();
            if (!job) return;
            state.busy = true;
            state.job = job;
            try {
                let payload: Uint8Array = job.input;
                const canTransfer =
                    payload.byteOffset === 0 &&
                    payload.byteLength === payload.buffer.byteLength &&
                    !(payload.buffer instanceof SharedArrayBuffer);
                if (!canTransfer) {
                    const copy = new Uint8Array(payload.byteLength);
                    copy.set(payload);
                    payload = copy;
                }
                state.worker.postMessage(
                    { id: job.id, input: payload, discard: job.discard },
                    [payload.buffer as ArrayBuffer]
                );
            } catch (error) {
                state.busy = false;
                state.job = undefined;
                job.reject(error as Error);
            }
        }
    }

    private onMessage(state: WorkerState, message: any): void {
        const job = state.job;
        state.busy = false;
        state.job = undefined;
        if (!job || message.id !== job.id) {
            return;
        }
        if (message.error !== undefined) {
            job.reject(new Error(String(message.error)));
        } else {
            job.resolve({
                output: message.output ?? null,
                bytes: Number(message.bytes) || 0
            });
        }
        this.dispatch();
    }

    private failWorker(state: WorkerState, error: Error): void {
        if (state.dead) return;
        state.dead = true;
        state.busy = false;
        const job = state.job;
        state.job = undefined;
        job?.reject(error);
        if (this.available === 0) {
            while (this.queue.length) {
                this.queue.shift()!.reject(error);
            }
        } else {
            this.dispatch();
        }
    }

    async close(): Promise<void> {
        if (this.closed) return;
        this.closed = true;
        const error = new Error("frame decoder pool closed");
        while (this.queue.length) {
            this.queue.shift()!.reject(error);
        }
        await Promise.all(
            this.workers.map(async state => {
                state.dead = true;
                state.job?.reject(error);
                state.job = undefined;
                await state.worker.terminate();
            })
        );
    }
}

export interface ParallelFrameSink {
    write(chunk: Uint8Array): Promise<void> | void;
}

export interface ParallelFrameResult {
    frames: number;
    decompressedBytes: number;
}

interface QueuedFrame {
    index: number;
    promise: Promise<FrameDecodeResult>;
}

/**
 * Consume a framed archive from first/rest and decode its frames with the
 * worker pool, writing output in frame order to `sink`. With discard=true the
 * worker drops decompressed output and `sink` is never called.
 */
export async function feedFramedStreamParallel(
    first: Uint8Array,
    rest: AsyncIterable<Uint8Array>,
    sink: ParallelFrameSink | undefined,
    pool: FrameDecoderPool,
    options: { discard?: boolean } = {}
): Promise<ParallelFrameResult> {
    const discard = options.discard === true;
    if (!discard && !sink) {
        throw new Error("feedFramedStreamParallel needs a sink unless discard=true");
    }
    const reader = new ByteReader(first, rest);
    const maxQueued = Math.max(1, pool.concurrency + 1);
    const queue: QueuedFrame[] = [];
    let closed = false;
    let producerDone = false;
    let producerError: unknown;
    let wakeConsumer: (() => void) | undefined;
    let wakeProducer: (() => void) | undefined;
    let frameIndex = 0;

    const notifyConsumer = (): void => {
        const wake = wakeConsumer;
        wakeConsumer = undefined;
        wake?.();
    };
    const notifyProducer = (): void => {
        const wake = wakeProducer;
        wakeProducer = undefined;
        wake?.();
    };

    const producer = (async (): Promise<void> => {
        try {
            for (;;) {
                if (closed) return;
                const header = await readSkippable(reader);
                if (header.t === "f") {
                    if (typeof header.n !== "number" || header.n < 0) {
                        throw new Error("Framed archive has an invalid frame length");
                    }
                    const input = await readExact(reader, header.n);
                    while (!closed && queue.length >= maxQueued) {
                        await new Promise<void>(resolve => {
                            wakeProducer = resolve;
                        });
                    }
                    if (closed) return;
                    const index = frameIndex++;
                    const promise = pool.decode(input, discard);
                    promise.catch(() => undefined);
                    queue.push({ index, promise });
                    notifyConsumer();
                    continue;
                }
                if (header.t === "FCA") {
                    continue;
                }
                await reader.drain();
                return;
            }
        } catch (error) {
            producerError = error;
        } finally {
            producerDone = true;
            notifyConsumer();
        }
    })();

    let frames = 0;
    let decompressedBytes = 0;
    try {
        for (;;) {
            if (queue.length > 0) {
                const frame = queue.shift()!;
                if (queue.length < maxQueued) {
                    notifyProducer();
                }
                const result = await frame.promise;
                frames++;
                decompressedBytes += result.bytes;
                if (!discard && result.output) {
                    await sink!.write(result.output);
                }
                continue;
            }
            if (producerDone) {
                if (producerError) throw producerError;
                break;
            }
            await new Promise<void>(resolve => {
                wakeConsumer = resolve;
            });
        }
    } finally {
        closed = true;
        notifyProducer();
        notifyConsumer();
        await producer.catch(() => undefined);
        await Promise.allSettled(queue.map(frame => frame.promise));
    }
    return { frames, decompressedBytes };
}
