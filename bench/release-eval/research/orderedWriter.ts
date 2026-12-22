/**
 * Research-only single-pass ordered tar writer.
 *
 * When FAST_CACHE_PLACEMENT is set, the save path builds a metadata index
 * (using the native walker when available) and then reads files directly in
 * the chosen order. It never materialises an intermediate raw tar.
 *
 * Supported modes:
 *   pass      metadata-index baseline (original walk order)
 *   dir       local sort within each directory
 *   window    sort within fixed-size entry windows (FAST_CACHE_PLACEMENT_WINDOW)
 *   large     sample-content similarity clustering for large files only
 *   path/ext/sizeext/basename  global metadata-only orders (research controls)
 */
import {
    closeSync,
    constants,
    createReadStream,
    lstatSync,
    openSync,
    readdirSync,
    readSync,
    readlinkSync
} from "node:fs";
import * as path from "node:path";

import * as metrics from "../../../src/metrics";
import { createNativeWalker, decodeWalkBatch } from "../../../src/archive/nativeWalk";
import { BLOCK_SIZE, encodeEntry, encodeHeaderInto, needsPax, TAR_END, type TarEntry } from "../../../src/archive/tar";
import type { TarCreateOptions, TarCreateStats } from "../../../src/archive/writer";

export type PlacementMode =
    | "pass"
    | "dir"
    | "window"
    | "large"
    | "path"
    | "ext"
    | "sizeext"
    | "basename";

const VALID_MODES = new Set<PlacementMode>([
    "pass",
    "dir",
    "window",
    "large",
    "path",
    "ext",
    "sizeext",
    "basename"
]);

export function placementMode(): PlacementMode | null {
    const raw = process.env["FAST_CACHE_PLACEMENT"]?.trim().toLowerCase();
    if (!raw || raw === "0" || raw === "off" || raw === "none") return null;
    if (VALID_MODES.has(raw as PlacementMode)) return raw as PlacementMode;
    throw new Error(
        `Unknown FAST_CACHE_PLACEMENT=${raw} (supported: ${[...VALID_MODES].join(", ")})`
    );
}

export function orderedWriterSupported(options: TarCreateOptions): boolean {
    return (
        options.roots.length === 1 &&
        !options.linkedFilesOnly &&
        !options.deferLinkedPath &&
        !options.reemitParentDirs &&
        options.emitEnd !== false
    );
}

interface OrderedEntry {
    index: number;
    absolute: string;
    name: string;
    kind: "dir" | "file" | "symlink" | "other";
    mode: number;
    uid: number;
    gid: number;
    nlink: number;
    size: number;
    ino: number;
    dev: number;
    mtime: number;
    linkname: string;
}

const S_IFMT = 0o170000;
const S_IFDIR = 0o040000;
const S_IFREG = 0o100000;
const S_IFLNK = 0o120000;
const READ_NOFOLLOW = constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0);

function archiveName(absolute: string, workspace: string): string {
    if (path.sep === "/" && absolute.startsWith(workspace) && absolute[workspace.length] === "/") {
        return absolute.slice(workspace.length + 1);
    }
    const relative = path.relative(workspace, absolute);
    let name = relative === "" ? "." : relative;
    if (name.startsWith(`..${path.sep}`) || name === "..") {
        name = absolute;
    }
    return name.split(path.sep).join("/");
}

function stripDirSlash(name: string): string {
    return name.endsWith("/") ? name.replace(/\/+$/, "") : name;
}

function extensionOf(name: string): string {
    const base = path.posix.basename(stripDirSlash(name)).toLowerCase();
    if (!base || (base.startsWith(".") && base.indexOf(".", 1) < 0)) return "";
    if (base.endsWith(".d.ts")) return "d.ts";
    if (base.endsWith(".d.mts") || base.endsWith(".d.cts")) {
        return base.slice(base.lastIndexOf(".", base.length - 5) + 1);
    }
    const dot = base.lastIndexOf(".");
    if (dot <= 0 || dot === base.length - 1) return "";
    return base.slice(dot + 1);
}

function basenameOf(name: string): string {
    return path.posix.basename(stripDirSlash(name)).toLowerCase();
}

function sizeBucket(size: number): string {
    if (size <= 0) return "000";
    return String(Math.floor(Math.log2(size))).padStart(3, "0");
}

function pad(value: number, width = 8): string {
    return String(value).padStart(width, "0");
}

function collectMetadata(options: TarCreateOptions): {
    entries: OrderedEntry[];
    metadataMs: number;
    usedNative: boolean;
} {
    const started = performance.now();
    const entries: OrderedEntry[] = [];
    const roots = options.roots;
    const workspace = options.workspace;
    const push = (raw: {
        path: string;
        kind: "dir" | "file" | "symlink" | "other";
        mode: number;
        uid: number;
        gid: number;
        nlink: number;
        size: number;
        ino: number;
        dev: number;
        mtime: number;
        linkname: string;
    }): void => {
        entries.push({
            index: entries.length,
            absolute: raw.path,
            name: archiveName(raw.path, workspace),
            kind: raw.kind,
            mode: raw.mode,
            uid: raw.uid,
            gid: raw.gid,
            nlink: raw.nlink,
            size: raw.size,
            ino: raw.ino,
            dev: raw.dev,
            mtime: raw.mtime,
            linkname: raw.linkname
        });
    };
    const native = createNativeWalker(roots);
    let usedNative = false;
    if (native) {
        usedNative = true;
        const buffer = Buffer.allocUnsafe(256 * 1024);
        try {
            for (const root of [...roots].sort()) {
                const handle = native.symbols.walkOpen(root, false, false, false);
                if (handle < 0) {
                    if (handle === -2 || handle === -20) continue;
                    throw new Error(`Cannot walk ${root} (native error ${handle})`);
                }
                try {
                    native.symbols.walkWorkspace(handle, workspace);
                    for (;;) {
                        const bytes = native.symbols.walkNext(handle, buffer, buffer.length);
                        if (bytes === 0) break;
                        if (bytes < 0) throw new Error(`Cannot walk ${root} (native error ${bytes})`);
                        for (const entry of decodeWalkBatch(buffer, bytes)) {
                            if (entry.kind === "error") {
                                throw new Error(
                                    `Cannot access ${entry.path}: errno ${-entry.errno}`
                                );
                            }
                            push({
                                path: entry.path,
                                kind: entry.kind,
                                mode: entry.mode,
                                uid: entry.uid,
                                gid: entry.gid,
                                nlink: entry.nlink,
                                size: entry.size,
                                ino: entry.ino,
                                dev: entry.dev,
                                mtime: entry.mtime,
                                linkname: entry.linkname
                            });
                        }
                    }
                } finally {
                    native.symbols.walkClose(handle);
                }
            }
        } finally {
            // handle closed above
        }
    } else {
        const stack = [...roots].sort().reverse();
        while (stack.length > 0) {
            const absolute = stack.pop()!;
            let stat;
            try {
                stat = lstatSync(absolute);
            } catch (error) {
                const code = (error as NodeJS.ErrnoException).code;
                if (code === "ENOENT" || code === "ENOTDIR") continue;
                throw error;
            }
            const typeBits = stat.mode & S_IFMT;
            const kind =
                typeBits === S_IFDIR
                    ? "dir"
                    : typeBits === S_IFREG
                      ? "file"
                      : typeBits === S_IFLNK
                        ? "symlink"
                        : "other";
            let linkname = "";
            if (kind === "symlink") {
                try {
                    linkname = readlinkSync(absolute);
                } catch (error) {
                    const code = (error as NodeJS.ErrnoException).code;
                    if (code === "ENOENT" || code === "ENOTDIR") continue;
                    throw error;
                }
            }
            push({
                path: absolute,
                kind,
                mode: stat.mode,
                uid: stat.uid,
                gid: stat.gid,
                nlink: stat.nlink,
                size: stat.size,
                ino: stat.ino,
                dev: stat.dev,
                mtime: Math.floor(stat.mtimeMs / 1000),
                linkname
            });
            if (kind === "dir") {
                let children: string[];
                try {
                    children = readdirSync(absolute);
                } catch (error) {
                    const code = (error as NodeJS.ErrnoException).code;
                    if (code === "ENOENT" || code === "ENOTDIR" || code === "EACCES") continue;
                    throw error;
                }
                children.sort();
                for (let i = children.length - 1; i >= 0; i--) {
                    stack.push(path.join(absolute, children[i]));
                }
            }
        }
    }
    return { entries, metadataMs: performance.now() - started, usedNative };
}

function buildDependencies(entries: OrderedEntry[]): number[][] {
    const deps: number[][] = entries.map(() => []);
    const dirByName = new Map<string, number>();
    for (const entry of entries) {
        if (entry.kind === "dir") {
            const key = path.resolve(entry.absolute);
            if (!dirByName.has(key)) dirByName.set(key, entry.index);
        }
    }
    for (const entry of entries) {
        let parent = path.dirname(path.resolve(entry.absolute));
        const guard = new Set<string>();
        while (parent && parent !== "." && parent !== "/" && !guard.has(parent)) {
            guard.add(parent);
            const dirIndex = dirByName.get(parent);
            if (dirIndex !== undefined && dirIndex !== entry.index) {
                deps[entry.index].push(dirIndex);
            }
            const next = path.dirname(parent);
            if (next === parent) break;
            parent = next;
        }
    }
    return deps;
}

function topoOrder(entries: OrderedEntry[], deps: number[][], keys: string[]): number[] {
    const count = entries.length;
    const indegree = new Int32Array(count);
    const dependents: number[][] = Array.from({ length: count }, () => []);
    for (let i = 0; i < count; i++) {
        indegree[i] = deps[i].length;
        for (const dep of deps[i]) dependents[dep].push(i);
    }
    const heap: number[] = [];
    const less = (a: number, b: number): boolean => {
        if (keys[a] !== keys[b]) return keys[a] < keys[b];
        return a < b;
    };
    const push = (value: number): void => {
        heap.push(value);
        let index = heap.length - 1;
        while (index > 0) {
            const parent = (index - 1) >> 1;
            if (!less(heap[index], heap[parent])) break;
            [heap[index], heap[parent]] = [heap[parent], heap[index]];
            index = parent;
        }
    };
    const pop = (): number => {
        const top = heap[0];
        const last = heap.pop()!;
        if (heap.length > 0) {
            heap[0] = last;
            let index = 0;
            for (;;) {
                const left = index * 2 + 1;
                const right = left + 1;
                let smallest = index;
                if (left < heap.length && less(heap[left], heap[smallest])) smallest = left;
                if (right < heap.length && less(heap[right], heap[smallest])) smallest = right;
                if (smallest === index) break;
                [heap[index], heap[smallest]] = [heap[smallest], heap[index]];
                index = smallest;
            }
        }
        return top;
    };
    for (let i = 0; i < count; i++) if (indegree[i] === 0) push(i);
    const order: number[] = [];
    while (heap.length > 0) {
        const index = pop();
        order.push(index);
        for (const dependent of dependents[index]) {
            if (--indegree[dependent] === 0) push(dependent);
        }
    }
    if (order.length !== count) {
        const seen = new Set(order);
        for (let i = 0; i < count; i++) if (!seen.has(i)) order.push(i);
    }
    return order;
}

function dirOrder(entries: OrderedEntry[]): number[] {
    const childMap = new Map<string, number[]>();
    const byPath = new Map<string, number>();
    for (const entry of entries) byPath.set(path.resolve(entry.absolute), entry.index);
    for (const entry of entries) {
        const parent = path.dirname(path.resolve(entry.absolute));
        if (!byPath.has(parent)) continue;
        const list = childMap.get(parent);
        if (list) list.push(entry.index);
        else childMap.set(parent, [entry.index]);
    }
    const roots = entries
        .filter(entry => !byPath.has(path.dirname(path.resolve(entry.absolute))))
        .map(entry => entry.index);
    const order: number[] = [];
    const childKey = (entry: OrderedEntry): string => {
        if (entry.kind === "dir") return `1\u0000${basenameOf(entry.name)}`;
        return (
            `0\u0000${extensionOf(entry.name)}\u0000${basenameOf(entry.name)}\u0000` +
            `${sizeBucket(entry.size)}\u0000${entry.name}`
        );
    };
    const visit = (index: number): void => {
        const entry = entries[index];
        order.push(index);
        if (entry.kind !== "dir") return;
        const children = childMap.get(path.resolve(entry.absolute));
        if (!children) return;
        children.sort((a, b) => {
            const ka = childKey(entries[a]);
            const kb = childKey(entries[b]);
            if (ka !== kb) return ka < kb ? -1 : 1;
            return a - b;
        });
        for (const child of children) visit(child);
    };
    for (const root of roots) visit(root);
    return order;
}

function hash32(data: Uint8Array): number {
    const bun = (globalThis as { Bun?: { hash?: { xxHash32?: (input: Uint8Array) => number } } }).Bun;
    if (bun?.hash?.xxHash32) return bun.hash.xxHash32(data) >>> 0;
    let hash = 2166136261;
    for (let i = 0; i < data.length; i++) {
        hash ^= data[i];
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

function sampleHash(absolute: string, size: number): number[] {
    if (size <= 0) return [];
    const chunk = 4096;
    const offsets = [
        0,
        Math.floor(size / 3),
        Math.floor((size * 2) / 3),
        Math.max(0, size - chunk)
    ];
    const unique = [...new Set(offsets)];
    const hashes: number[] = [];
    const fd = openSync(absolute, READ_NOFOLLOW);
    try {
        for (const offset of unique) {
            const length = Math.min(chunk, size - offset);
            if (length <= 0) continue;
            const buffer = Buffer.allocUnsafe(length);
            const read = readSync(fd, buffer, 0, length, offset);
            if (read > 0) hashes.push(hash32(buffer.subarray(0, read)));
        }
    } finally {
        closeSync(fd);
    }
    return hashes.sort((a, b) => a - b);
}

function largeOrder(
    entries: OrderedEntry[],
    thresholdBytes: number
): { order: number[]; sampledBytes: number; similarFiles: number; similarityGroups: number } {
    const deps = buildDependencies(entries);
    const keys = new Array<string>(entries.length);
    const large: number[] = [];
    let sampledBytes = 0;
    const signatures = new Map<number, number[]>();
    const seenInodes = new Map<string, number[]>();
    for (const entry of entries) {
        if (entry.kind !== "file" || entry.size < thresholdBytes) continue;
        const inodeKey = `${entry.dev}:${entry.ino}`;
        const existing = seenInodes.get(inodeKey);
        if (existing) {
            signatures.set(entry.index, existing);
            continue;
        }
        const signature = sampleHash(entry.absolute, entry.size);
        sampledBytes += Math.min(entry.size, 4096 * 4);
        seenInodes.set(inodeKey, signature);
        signatures.set(entry.index, signature);
        large.push(entry.index);
    }
    const parent = Array.from({ length: entries.length }, (_, i) => i);
    const find = (x: number): number => {
        let current = x;
        while (parent[current] !== current) {
            parent[current] = parent[parent[current]];
            current = parent[current];
        }
        return current;
    };
    const union = (a: number, b: number): void => {
        const ra = find(a);
        const rb = find(b);
        if (ra !== rb) parent[rb] = ra;
    };
    for (let band = 0; band < 4; band++) {
        const start = band * 2;
        const buckets = new Map<string, number>();
        for (const index of large) {
            const signature = signatures.get(index)!;
            if (signature.length < start + 2) continue;
            const key = `${signature[start]},${signature[start + 1]}`;
            const existing = buckets.get(key);
            if (existing === undefined) buckets.set(key, index);
            else union(existing, index);
        }
    }
    const groups = new Map<number, number[]>();
    for (const index of large) {
        const root = find(index);
        const members = groups.get(root);
        if (members) members.push(index);
        else groups.set(root, [index]);
    }
    const ranked = [...groups.values()].sort((a, b) => Math.min(...a) - Math.min(...b));
    let similarFiles = 0;
    let similarityGroups = 0;
    for (let rank = 0; rank < ranked.length; rank++) {
        const members = ranked[rank];
        if (members.length > 1) {
            similarFiles += members.length;
            similarityGroups++;
        }
        members.sort((a, b) => {
            const ea = entries[a];
            const eb = entries[b];
            if (ea.size !== eb.size) return eb.size - ea.size;
            const ba = basenameOf(ea.name);
            const bb = basenameOf(eb.name);
            if (ba !== bb) return ba < bb ? -1 : 1;
            return a - b;
        });
        for (let position = 0; position < members.length; position++) {
            keys[members[position]] = `1\u0000l\u0000${pad(rank)}\u0000${pad(position, 4)}\u0000${entries[members[position]].name}`;
        }
    }
    for (const entry of entries) {
        if (keys[entry.index] !== undefined) continue;
        if (entry.kind === "dir") {
            keys[entry.index] = `0\u0000${entry.name}`;
        } else {
            keys[entry.index] = `1\u0000s\u0000${pad(entry.index)}\u0000${entry.name}`;
        }
    }
    return {
        order: topoOrder(entries, deps, keys),
        sampledBytes,
        similarFiles,
        similarityGroups
    };
}

function orderedIndices(
    entries: OrderedEntry[],
    mode: PlacementMode
): {
    order: number[];
    sampledBytes?: number;
    largeFiles?: number;
    similarFiles?: number;
    similarityGroups?: number;
} {
    if (mode === "pass") return { order: entries.map(entry => entry.index) };
    if (mode === "dir") return { order: dirOrder(entries) };
    if (mode === "window") {
        const size = Math.max(2, parseInt(process.env["FAST_CACHE_PLACEMENT_WINDOW"] ?? "128", 10) || 128);
        const deps = buildDependencies(entries);
        const keys = entries.map(entry => {
            const windowIndex = Math.floor(entry.index / size);
            if (entry.kind === "dir") return `${pad(windowIndex)}\u00000\u0000${entry.name}`;
            return (
                `${pad(windowIndex)}\u00001\u0000${extensionOf(entry.name)}\u0000` +
                `${sizeBucket(entry.size)}\u0000${basenameOf(entry.name)}\u0000${entry.name}`
            );
        });
        return { order: topoOrder(entries, deps, keys) };
    }
    if (mode === "large") {
        const thresholdMiB = Math.max(
            0.25,
            parseFloat(process.env["FAST_CACHE_PLACEMENT_LARGE_MIB"] ?? "1") || 1
        );
        const result = largeOrder(entries, Math.floor(thresholdMiB * 1024 * 1024));
        return {
            order: result.order,
            sampledBytes: result.sampledBytes,
            largeFiles: entries.filter(
                entry => entry.kind === "file" && entry.size >= thresholdMiB * 1024 * 1024
            ).length,
            similarFiles: result.similarFiles,
            similarityGroups: result.similarityGroups
        };
    }
    const deps = buildDependencies(entries);
    const keys: string[] = new Array(entries.length);
    for (const entry of entries) {
        if (entry.kind === "dir") {
            keys[entry.index] = `0\u0000${entry.name}`;
            continue;
        }
        const name = entry.name;
        if (mode === "path") {
            keys[entry.index] = `1\u0000${name}`;
        } else if (mode === "ext") {
            keys[entry.index] = `1\u0000${extensionOf(name)}\u0000${name}`;
        } else if (mode === "sizeext") {
            keys[entry.index] = `1\u0000${sizeBucket(entry.size)}\u0000${extensionOf(name)}\u0000${name}`;
        } else {
            keys[entry.index] =
                `1\u0000${basenameOf(name)}\u0000${extensionOf(name)}\u0000` +
                `${sizeBucket(entry.size)}\u0000${name}`;
        }
    }
    return { order: topoOrder(entries, deps, keys) };
}

export async function* createOrderedTarStream(options: TarCreateOptions): AsyncGenerator<Uint8Array> {
    const mode = placementMode();
    if (!mode) {
        throw new Error("createOrderedTarStream called without FAST_CACHE_PLACEMENT");
    }
    const { entries, metadataMs, usedNative } = collectMetadata(options);
    const orderStart = performance.now();
    const plan = orderedIndices(entries, mode);
    const orderMs = performance.now() - orderStart;
    metrics.setMeta("orderedPlacement", mode);
    metrics.setMeta("orderedMetadataMs", Math.round(metadataMs));
    metrics.setMeta("orderedSortMs", Math.round(orderMs));
    metrics.setMeta("orderedNativeMetadata", usedNative);
    metrics.setMeta("orderedEntries", entries.length);
    if (plan.sampledBytes !== undefined) metrics.setMeta("orderedSampledBytes", plan.sampledBytes);
    if (plan.largeFiles !== undefined) metrics.setMeta("orderedLargeFiles", plan.largeFiles);
    if (plan.similarFiles !== undefined) metrics.setMeta("orderedSimilarFiles", plan.similarFiles);
    if (plan.similarityGroups !== undefined) metrics.setMeta("orderedSimilarityGroups", plan.similarityGroups);

    const stats: TarCreateStats = {
        entries: 0,
        files: 0,
        directories: 0,
        symlinks: 0,
        hardlinks: 0,
        uncompressedBytes: 0
    };
    const slabSize = 256 * 1024;
    let slab = Buffer.alloc(slabSize);
    let used = 0;
    const flush = function* (): Generator<Uint8Array> {
        if (used === 0) return;
        const result = slab.subarray(0, used);
        slab = Buffer.alloc(slabSize);
        used = 0;
        yield result;
    };
    const appendBlock = function* (block: Uint8Array): Generator<Uint8Array> {
        if (block.byteLength >= slabSize) {
            yield* flush();
            yield block;
            return;
        }
        if (used + block.byteLength > slabSize) yield* flush();
        slab.set(block, used);
        used += block.byteLength;
    };
    const emitHeader = function* (entry: TarEntry): Generator<Uint8Array> {
        if (!needsPax(entry)) {
            if (used + BLOCK_SIZE > slabSize) yield* flush();
            slab.fill(0, used, used + BLOCK_SIZE);
            encodeHeaderInto(entry, slab.subarray(used, used + BLOCK_SIZE));
            used += BLOCK_SIZE;
            return;
        }
        const encoded = encodeEntry(entry, { paxPrefix: path.posix.basename(entry.name) || "entry" });
        for (const block of encoded.preamble) yield* appendBlock(block);
        yield* appendBlock(encoded.header);
    };

    const inodeToName = new Map<string, string>();
    for (const index of plan.order) {
        options.signal?.throwIfAborted();
        const meta = entries[index];
        const baseEntry: TarEntry = {
            name: meta.name,
            mode: meta.mode & 0o7777,
            uid: meta.uid,
            gid: meta.gid,
            size: 0,
            mtime: meta.mtime,
            type: "file",
            linkname: "",
            uname: "",
            gname: "",
            devmajor: 0,
            devminor: 0
        };
        if (meta.kind === "dir") {
            const entry: TarEntry = {
                ...baseEntry,
                name: meta.name.endsWith("/") ? meta.name : `${meta.name}/`,
                type: "dir"
            };
            stats.entries++;
            stats.directories++;
            options.onEntry?.(entry);
            yield* emitHeader(entry);
            continue;
        }
        if (meta.kind === "symlink") {
            const entry: TarEntry = {
                ...baseEntry,
                mode: 0o777,
                type: "symlink",
                linkname: meta.linkname
            };
            stats.entries++;
            stats.symlinks++;
            options.onEntry?.(entry);
            yield* emitHeader(entry);
            continue;
        }
        if (meta.kind !== "file") continue;

        if (meta.nlink > 1) {
            const inodeKey = `${meta.dev}:${meta.ino}`;
            const existing = inodeToName.get(inodeKey);
            if (existing !== undefined && existing !== meta.name) {
                const linkEntry: TarEntry = {
                    ...baseEntry,
                    type: "hardlink",
                    linkname: existing
                };
                stats.entries++;
                stats.hardlinks++;
                options.onEntry?.(linkEntry);
                yield* emitHeader(linkEntry);
                continue;
            }
            if (existing === undefined) inodeToName.set(inodeKey, meta.name);
        }

        const entry: TarEntry = {
            ...baseEntry,
            size: meta.size,
            type: "file"
        };
        stats.entries++;
        stats.files++;
        options.onEntry?.(entry);
        options.onFileBytes?.(meta.size);
        stats.uncompressedBytes += meta.size;
        yield* emitHeader(entry);
        const padded = Math.ceil(meta.size / BLOCK_SIZE) * BLOCK_SIZE;
        if (padded <= slabSize) {
            if (used + padded > slabSize) yield* flush();
            if (meta.size > 0) {
                const fd = openSync(meta.absolute, READ_NOFOLLOW);
                try {
                    let offset = 0;
                    while (offset < meta.size) {
                        const bytes = readSync(fd, slab, used + offset, meta.size - offset, null);
                        if (bytes <= 0) break;
                        offset += bytes;
                    }
                } finally {
                    closeSync(fd);
                }
            }
            used += padded;
        } else {
            yield* flush();
            const fd = openSync(meta.absolute, READ_NOFOLLOW);
            const stream = createReadStream(meta.absolute, {
                fd,
                autoClose: true,
                highWaterMark: 256 * 1024
            });
            let remaining = meta.size;
            for await (const chunk of stream) {
                options.signal?.throwIfAborted();
                const buffer = chunk as Buffer;
                const take = Math.min(buffer.length, remaining);
                if (take > 0) {
                    remaining -= take;
                    yield take === buffer.length ? buffer : buffer.subarray(0, take);
                }
                if (remaining <= 0) break;
            }
            stream.destroy();
            await (stream as { cancel?: () => Promise<void> }).cancel?.().catch(() => undefined);
            if (remaining > 0) {
                const zero = Buffer.alloc(Math.min(remaining, 1024 * 1024));
                while (remaining > 0) {
                    const take = Math.min(remaining, zero.length);
                    remaining -= take;
                    yield zero.subarray(0, take);
                }
            }
            const padding = meta.size % BLOCK_SIZE;
            if (padding !== 0) yield Buffer.alloc(BLOCK_SIZE - padding);
        }
    }
    if (used > 0) yield* flush();
    if (options.emitEnd !== false) yield TAR_END;
    options.onStats?.(stats);
}
