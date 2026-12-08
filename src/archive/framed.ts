/**
 * Self-indexed archive frames.
 *
 * Large trees are written as one compressed frame per tar fragment, followed
 * by a skippable zstd frame carrying the frame offsets, hardlinks and root
 * metadata. Concatenated zstd frames decode as one stream, so GNU tar and
 * upstream actions/cache can still read the archive unchanged. This
 * implementation can later restore each frame in its own process without
 * decompressing the archive to a temporary tar first.
 */
import { createReadStream, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import * as path from "node:path";
import { tmpdir } from "node:os";

import { CompressionMethod } from "../constants";
import * as metrics from "../metrics";
import { compressIterable } from "./compression";
import { encodeEntry, TAR_END, type TarEntry } from "./tar";
import {
    addStats,
    mtimeOf,
    planParallelFragments,
    readFragmentSidecar,
    toArchiveName,
    type DirMetadata,
    type TarCreateOptions,
    type TarCreateStats
} from "./writer";

const FOOTER_MAGIC = Buffer.from("FCA-FRAME-INDEX\0", "latin1");
const FOOTER_SIZE = FOOTER_MAGIC.length + 8 + 4 + 4;
export const INDEX_FOOTER_MAGIC = FOOTER_MAGIC;
export const INDEX_FOOTER_SIZE = FOOTER_SIZE;

export interface FrameRecord {
    offset: number;
    length: number;
    kind: "root" | "fragment" | "tail";
}

export interface RootMetadata {
    name: string;
    mode: number;
    uid: number;
    gid: number;
    mtime: number;
}

export interface FrameIndex {
    version: 1;
    compression: "zstd";
    frames: FrameRecord[];
    root: RootMetadata;
    hardlinks: TarEntry[];
    dirs: DirMetadata[];
    stats: TarCreateStats;
}

function emptyStats(): TarCreateStats {
    return {
        entries: 0,
        files: 0,
        directories: 0,
        symlinks: 0,
        hardlinks: 0,
        uncompressedBytes: 0
    };
}

function encodeSkippableFrame(payload: Uint8Array): Buffer {
    const frame = Buffer.allocUnsafe(8 + payload.byteLength);
    frame.writeUInt32LE(0x184d2a50, 0);
    frame.writeUInt32LE(payload.byteLength, 4);
    Buffer.from(payload).copy(frame, 8);
    return frame;
}

function encodeSkippableJson(value: object): Buffer {
    return encodeSkippableFrame(Buffer.from(JSON.stringify(value), "utf8"));
}

/** True when the first bytes start a zstd skippable frame (our framed format). */
export function isSkippableMagic(prefix: Uint8Array): boolean {
    return (
        prefix.byteLength >= 4 &&
        prefix[0] >= 0x50 &&
        prefix[0] <= 0x5f &&
        prefix[1] === 0x2a &&
        prefix[2] === 0x4d &&
        prefix[3] === 0x18
    );
}

function buildIndexFrame(index: FrameIndex, offset: number): Buffer {
    const json = Buffer.from(JSON.stringify(index), "utf8");
    const payload = Buffer.allocUnsafe(json.byteLength + FOOTER_SIZE);
    json.copy(payload, 0);
    FOOTER_MAGIC.copy(payload, json.byteLength);
    let cursor = json.byteLength + FOOTER_MAGIC.length;
    payload.writeBigUInt64LE(BigInt(offset), cursor);
    cursor += 8;
    payload.writeUInt32LE(8 + payload.byteLength, cursor);
    cursor += 4;
    payload.writeUInt32LE(1, cursor);
    return encodeSkippableFrame(payload);
}

/**
 * Locate the index from the end of an archive. Returns undefined for archives
 * written by older versions or upstream actions/cache.
 */
export function parseFrameIndex(archive: Uint8Array): FrameIndex | undefined {
    if (archive.byteLength < FOOTER_SIZE) {
        return undefined;
    }
    const buffer = Buffer.from(archive.buffer, archive.byteOffset, archive.byteLength);
    const footerStart = buffer.byteLength - FOOTER_SIZE;
    if (!buffer.subarray(footerStart, footerStart + FOOTER_MAGIC.length).equals(FOOTER_MAGIC)) {
        return undefined;
    }
    let cursor = footerStart + FOOTER_MAGIC.length;
    const offset = Number(buffer.readBigUInt64LE(cursor));
    cursor += 8;
    const length = buffer.readUInt32LE(cursor);
    cursor += 4;
    const version = buffer.readUInt32LE(cursor);
    if (
        version !== 1 ||
        offset < 0 ||
        length < 8 + FOOTER_SIZE ||
        offset + length > buffer.byteLength
    ) {
        return undefined;
    }
    if (buffer.readUInt32LE(offset) !== 0x184d2a50) {
        return undefined;
    }
    if (buffer.readUInt32LE(offset + 4) !== length - 8) {
        return undefined;
    }
    const jsonEnd = offset + length - FOOTER_SIZE;
    let parsed: FrameIndex;
    try {
        parsed = JSON.parse(buffer.toString("utf8", offset + 8, jsonEnd)) as FrameIndex;
    } catch {
        return undefined;
    }
    if (
        parsed.version !== 1 ||
        parsed.compression !== "zstd" ||
        !Array.isArray(parsed.frames) ||
        !parsed.root
    ) {
        return undefined;
    }
    parsed.hardlinks = Array.isArray(parsed.hardlinks) ? parsed.hardlinks : [];
    parsed.dirs = Array.isArray(parsed.dirs) ? parsed.dirs : [];
    parsed.stats = parsed.stats ?? emptyStats();
    for (const frame of parsed.frames) {
        if (
            !Number.isFinite(frame.offset) ||
            !Number.isFinite(frame.length) ||
            frame.offset < 0 ||
            frame.length < 0 ||
            frame.offset + frame.length > buffer.byteLength
        ) {
            return undefined;
        }
    }
    return parsed;
}

async function compressChunks(
    chunks: Uint8Array[],
    method: CompressionMethod
): Promise<Buffer> {
    async function* source(): AsyncGenerator<Uint8Array> {
        yield* chunks;
    }
    const out: Buffer[] = [];
    for await (const chunk of compressIterable(source(), method)) {
        out.push(Buffer.from(chunk));
    }
    return Buffer.concat(out);
}

function rootEntryFor(
    options: TarCreateOptions,
    plan: NonNullable<ReturnType<typeof planParallelFragments>>
): TarEntry {
    const name = toArchiveName(plan.root, options.workspace);
    return {
        name: name.endsWith("/") ? name : `${name}/`,
        mode: plan.rootStat.mode & 0o7777,
        uid: plan.rootStat.uid,
        gid: plan.rootStat.gid,
        size: 0,
        mtime: mtimeOf(plan.rootStat),
        type: "dir",
        linkname: "",
        uname: "",
        gname: "",
        devmajor: 0,
        devminor: 0
    };
}

function encodedEntry(entry: TarEntry): Uint8Array[] {
    const encoded = encodeEntry(entry, {
        paxPrefix: path.basename(entry.name) || "entry"
    });
    return [...encoded.preamble, encoded.header];
}

export function createFramedArchiveStream(
    options: TarCreateOptions,
    method: CompressionMethod
): AsyncGenerator<Uint8Array> | undefined {
    if (method === CompressionMethod.Gzip) {
        return undefined;
    }
    const plan = planParallelFragments(options);
    if (!plan) {
        return undefined;
    }
    return generateFramedArchive(options, plan);
}

async function* generateFramedArchive(
    options: TarCreateOptions,
    plan: NonNullable<ReturnType<typeof planParallelFragments>>
): AsyncGenerator<Uint8Array> {
    const rootEntry = rootEntryFor(options, plan);
    const tmp = mkdtempSync(path.join(tmpdir(), "fast-cache-frame-"));
    let hardlinkFile = "";
    if (plan.hardlinks.size > 0) {
        hardlinkFile = path.join(tmp, "hardlinks.tsv");
        const lines: string[] = [];
        for (const [inode, name] of plan.hardlinks) {
            lines.push(inode, name);
        }
        writeFileSync(hardlinkFile, `${lines.join("\0")}\0`);
    }

    const script = process.env["FAST_CACHE_FRAGMENT_SCRIPT"] || "";
    const prefix = script ? [script, "--write-fragment"] : ["--write-fragment"];
    const children = plan.groups.map((group, index) => {
        const output = path.join(tmp, `${index}.zst`);
        const sidecar = path.join(tmp, `${index}.json`);
        const child = spawn(
            process.execPath,
            [...prefix, output, options.workspace, ...group],
            {
                env: {
                    ...process.env,
                    FAST_CACHE_FRAGMENT_COMPRESSION: "zstd",
                    FAST_CACHE_ZSTD_WORKERS: "0",
                    FAST_CACHE_DEFERRED_HARDLINKS: sidecar,
                    ...(hardlinkFile ? { FAST_CACHE_HARDLINK_MAP: hardlinkFile } : {})
                },
                stdio: ["ignore", "ignore", "pipe"]
            }
        );
        const stderr: Buffer[] = [];
        child.stderr?.on("data", chunk => stderr.push(chunk));
        const exited = new Promise<number>((resolve, reject) => {
            child.on("error", reject);
            child.on("exit", code => resolve(code ?? 1));
        });
        return { child, output, sidecar, exited, stderr };
    });

    const frames: FrameRecord[] = [];
    let written = 0;
    const totalStats = emptyStats();
    const hardlinks: TarEntry[] = [];
    const dirs = new Map<string, DirMetadata>();

    try {
        const marker = encodeSkippableJson({ t: "FCA", v: 1 });
        yield marker;
        written += marker.byteLength;

        const head = await compressChunks(encodedEntry(rootEntry), CompressionMethod.ZstdWithoutLong);
        const headHeader = encodeSkippableJson({ t: "f", k: "root", n: head.byteLength });
        frames.push({ offset: written + headHeader.byteLength, length: head.byteLength, kind: "root" });
        yield headHeader;
        written += headHeader.byteLength;
        yield head;
        written += head.byteLength;

        for (const item of children) {
            const code = await item.exited;
            if (code !== 0) {
                throw new Error(
                    `Save fragment failed (${code}): ${Buffer.concat(item.stderr).toString("utf8").slice(-2000)}`
                );
            }
            const sidecar = readFragmentSidecar(item.sidecar);
            addStats(totalStats, sidecar.stats);
            hardlinks.push(...sidecar.deferred);
            for (const dir of sidecar.dirs) {
                dirs.set(dir.name, dir);
            }

            const length = statSync(item.output).size;
            const header = encodeSkippableJson({ t: "f", k: "fragment", n: length });
            frames.push({ offset: written + header.byteLength, length, kind: "fragment" });
            yield header;
            written += header.byteLength;
            const stream = createReadStream(item.output);
            for await (const chunk of stream) {
                const buffer = chunk as Buffer;
                written += buffer.byteLength;
                yield buffer;
            }
            rmSync(item.output, { force: true });
        }

        // The tail is a normal frame so upstream tar sees the deferred links
        // and the end-of-archive blocks after decompression.
        const tailChunks: Uint8Array[] = [];
        for (const entry of hardlinks) {
            tailChunks.push(...encodedEntry(entry));
        }
        tailChunks.push(TAR_END);
        const tail = await compressChunks(tailChunks, CompressionMethod.ZstdWithoutLong);
        const tailHeader = encodeSkippableJson({ t: "f", k: "tail", n: tail.byteLength });
        frames.push({ offset: written + tailHeader.byteLength, length: tail.byteLength, kind: "tail" });
        yield tailHeader;
        written += tailHeader.byteLength;
        yield tail;
        written += tail.byteLength;

        totalStats.entries += hardlinks.length + 1;
        totalStats.directories += 1;
        totalStats.hardlinks += hardlinks.length;
        metrics.addBytes("archive.uncompressed", totalStats.uncompressedBytes);
        options.onFileBytes?.(totalStats.uncompressedBytes);

        const index: FrameIndex = {
            version: 1,
            compression: "zstd",
            frames,
            root: {
                name: rootEntry.name,
                mode: rootEntry.mode,
                uid: rootEntry.uid,
                gid: rootEntry.gid,
                mtime: rootEntry.mtime
            },
            hardlinks,
            dirs: [...dirs.values()],
            stats: totalStats
        };
        const indexFrame = buildIndexFrame(index, written);
        yield indexFrame;

        for (const entry of hardlinks) {
            options.onEntry?.(entry);
        }
        metrics.setMeta("parallelFragments", plan.groups.length);
        metrics.setMeta("deferredHardlinks", hardlinks.length);
        metrics.setMeta("framedArchive", true);
        options.onStats?.(totalStats);
    } finally {
        for (const item of children) {
            if (item.child.exitCode === null) {
                item.child.kill("SIGKILL");
            }
        }
        rmSync(tmp, { recursive: true, force: true });
    }
}
