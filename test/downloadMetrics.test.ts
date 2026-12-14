import { afterAll, expect, test } from "bun:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";

import { consumeDownload, openDownload } from "../src/cache/http";

const payload = new Uint8Array(64 * 1024);
for (let i = 0; i < payload.byteLength; i++) {
    payload[i] = i % 251;
}

let releaseTail: () => void;
const server = Bun.serve({
    port: 0,
    fetch(request) {
        const url = new URL(request.url);
        if (url.pathname === "/fixed") {
            return new Response(payload, {
                headers: { "content-length": String(payload.byteLength) }
            });
        }
        if (url.pathname === "/gated") {
            // TCP can coalesce consecutive writes. Hold the tail until the
            // client actually receives the first chunk.
            return new Response(new ReadableStream<Uint8Array>({
                start(controller) {
                    releaseTail = () => {
                        controller.enqueue(payload.subarray(4096));
                        controller.close();
                    };
                    controller.enqueue(payload.subarray(0, 4096));
                }
            }));
        }
        if (url.pathname === "/stream") {
            const chunkSize = 4096;
            let offset = 0;
            const body = new ReadableStream<Uint8Array>({
                pull(controller) {
                    if (offset >= payload.byteLength) {
                        controller.close();
                        return;
                    }
                    controller.enqueue(payload.subarray(offset, offset + chunkSize));
                    offset += chunkSize;
                }
            });
            return new Response(body);
        }
        return new Response("not found", { status: 404 });
    }
});

const base = `http://127.0.0.1:${server.port}`;

afterAll(() => {
    server.stop(true);
});

test("bytesRead follows every chunk consumed from rest", async () => {
    const stream = await openDownload(`${base}/gated`);
    releaseTail();
    expect(stream.first.byteLength).toBeGreaterThan(0);
    let expected = stream.first.byteLength;
    expect(stream.bytesRead()).toBe(expected);
    let chunks = 0;
    for await (const chunk of stream.rest) {
        chunks++;
        expected += chunk.byteLength;
        expect(stream.bytesRead()).toBe(expected);
    }
    expect(chunks).toBeGreaterThan(0);
    expect(expected).toBe(payload.byteLength);
    expect(stream.bytesRead()).toBe(payload.byteLength);
});

test("consumeDownload returns the whole body without double counting", async () => {
    const stream = await openDownload(`${base}/fixed`);
    let seen = 0;
    const total = await consumeDownload(stream, chunk => {
        seen += chunk.byteLength;
    });
    expect(total).toBe(payload.byteLength);
    expect(seen).toBe(payload.byteLength);
    expect(stream.bytesRead()).toBe(payload.byteLength);
});

test(
    "download metric is added exactly once per byte for rest and consumeDownload",
    async () => {
        const dir = await mkdtemp(path.join(tmpdir(), "fast-cache-download-metrics-"));
        const metricsFile = path.join(dir, "metrics.jsonl");
        const root = path.resolve(import.meta.dir, "..");
        const script = `
import { openDownload, consumeDownload } from "./src/cache/http.ts";
import * as metrics from "./src/metrics.ts";

const base = process.env.DOWNLOAD_BASE;
metrics.begin();

const direct = await openDownload(base + "/stream");
let directBytes = direct.first.byteLength;
for await (const chunk of direct.rest) directBytes += chunk.byteLength;

const consumed = await openDownload(base + "/fixed");
const consumedBytes = await consumeDownload(consumed, () => {});

metrics.finish();
console.log(JSON.stringify({
    directBytes,
    consumedBytes,
    directRead: direct.bytesRead(),
    consumedRead: consumed.bytesRead()
}));
`;
        const env: Record<string, string> = {
            ...(process.env as Record<string, string>),
            DOWNLOAD_BASE: base,
            FAST_CACHE_METRICS: "1",
            FAST_CACHE_METRICS_FILE: metricsFile
        };
        delete env.RUNNER_DEBUG;
        try {
            const proc = Bun.spawn(["bun", "-e", script], {
                cwd: root,
                env,
                stdout: "pipe",
                stderr: "pipe"
            });
            const [stdout, stderr, exitCode] = await Promise.all([
                new Response(proc.stdout).text(),
                new Response(proc.stderr).text(),
                proc.exited
            ]);
            expect(stderr).toBe("");
            expect(exitCode).toBe(0);
            const result = JSON.parse(stdout.trim()) as {
                directBytes: number;
                consumedBytes: number;
                directRead: number;
                consumedRead: number;
            };
            expect(result.directBytes).toBe(payload.byteLength);
            expect(result.consumedBytes).toBe(payload.byteLength);
            expect(result.directRead).toBe(payload.byteLength);
            expect(result.consumedRead).toBe(payload.byteLength);

            const timing = JSON.parse((await readFile(metricsFile, "utf8")).trim()) as {
                bytes: Record<string, number>;
            };
            // One full body through rest, one through consumeDownload.
            expect(timing.bytes.download).toBe(payload.byteLength * 2);
        } finally {
            await rm(dir, { recursive: true, force: true });
        }
    },
    15000
);
