/**
 * Offline extraction trial for the macOS restore investigation.
 * Reads one local archive file and runs the production TarExtractor pipeline.
 */
import { createReadStream, statSync } from "node:fs";
import * as path from "node:path";

import {
    createDecompressor,
    detectArchiveFormat,
    waitForDrain
} from "../src/archive/compression";
import {
    isFramedArchiveMagic,
    isOwnArchiveMagic,
    SINGLE_STREAM_MARKER
} from "../src/archive/framed";
import { TarExtractor } from "../src/archive/reader";

function arg(name: string): string {
    const index = process.argv.indexOf(`--${name}`);
    if (index < 0 || index + 1 >= process.argv.length) {
        throw new Error(`missing --${name}`);
    }
    return process.argv[index + 1];
}

const archive = path.resolve(arg("archive"));
const destination = path.resolve(arg("dest"));
const workers = process.env["FAST_CACHE_WRITE_WORKERS"];
const archiveBytes = statSync(archive).size;

const cpuStart = process.cpuUsage();
const started = performance.now();
const extractor = new TarExtractor({
    destination,
    allowedRoots: [destination],
    concurrency: parseInt(process.env["FAST_CACHE_EXTRACT_CONCURRENCY"] ?? "64", 10),
    maxBufferedBytes: parseInt(
        process.env["FAST_CACHE_MAX_BUFFERED_BYTES"] ?? String(128 * 1024 * 1024),
        10
    ),
    onWarning: message => console.error(`warning: ${message}`)
});
extractor.setArchiveBytes(archiveBytes);

const file = createReadStream(archive, { highWaterMark: 1024 * 1024 });
const iterator = file[Symbol.asyncIterator]();
const firstResult = await iterator.next();
if (firstResult.done) {
    throw new Error("empty archive");
}
let first = Buffer.from(firstResult.value as Uint8Array);
if (first.byteLength < SINGLE_STREAM_MARKER.byteLength) {
    while (first.byteLength < SINGLE_STREAM_MARKER.byteLength) {
        const next = await iterator.next();
        if (next.done) break;
        first = Buffer.concat([first, Buffer.from(next.value as Uint8Array)]);
    }
}
const format = detectArchiveFormat(first);
const framed = isFramedArchiveMagic(first);
const ownArchive = isOwnArchiveMagic(first);
if (ownArchive && process.env["FAST_CACHE_FAST_TAR"] !== "0") {
    extractor.setFastTar(true);
}
let payloadFirst = first;
if (ownArchive && !framed) {
    payloadFirst = first.subarray(SINGLE_STREAM_MARKER.byteLength);
}
const decompressor = createDecompressor(format, false);
if (!decompressor) {
    throw new Error(`no decompressor for ${format}`);
}
let extractWriteMs = 0;
let decompressWaitMs = 0;
let readWaitMs = 0;
const consumer = (async () => {
    const source = decompressor[Symbol.asyncIterator]();
    while (true) {
        const waitStart = performance.now();
        const next = await source.next();
        decompressWaitMs += performance.now() - waitStart;
        if (next.done) break;
        const extractStart = performance.now();
        await extractor.write(next.value as Uint8Array);
        extractWriteMs += performance.now() - extractStart;
    }
})();
consumer.catch(error => decompressor.destroy(error as Error));
try {
    if (payloadFirst.byteLength > 0 && !decompressor.write(payloadFirst)) {
        await waitForDrain(decompressor);
    }
    while (true) {
        const waitStart = performance.now();
        const next = await iterator.next();
        readWaitMs += performance.now() - waitStart;
        if (next.done) break;
        if (!decompressor.write(next.value as Uint8Array)) {
            await waitForDrain(decompressor);
        }
    }
    decompressor.end();
    await consumer;
} catch (error) {
    decompressor.destroy(error as Error);
    await consumer.catch(() => undefined);
    throw error;
}
const finishStart = performance.now();
const stats = await extractor.finish();
const finishMs = performance.now() - finishStart;
const wallMs = performance.now() - started;
const cpu = process.cpuUsage(cpuStart);
const resourceUsage = process.resourceUsage();
const writePool = extractor.writePoolDiagnostics();
console.log(
    `TRIAL ${JSON.stringify({
        archive,
        destination,
        archiveBytes,
        format,
        framed,
        ownArchive,
        workers: workers === undefined ? "auto" : Number(workers),
        wallMs,
        cpuUserMs: cpu.user / 1000,
        cpuSystemMs: cpu.system / 1000,
        finishMs,
        extractWriteMs,
        decompressWaitMs,
        readWaitMs,
        stats,
        writePool,
        fsRead: resourceUsage.fsRead,
        fsWrite: resourceUsage.fsWrite,
        maxRssBytes: resourceUsage.maxRSS * 1024,
        openFileHandles: extractor.openFileHandles
    })}`
);
