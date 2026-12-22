/**
 * Research-only tar entry placement/ordering transforms.
 *
 * Parses an existing raw tar into logical records (including any leading PAX
 * metadata records), computes a placement key per record, enforces archive
 * dependencies (parent directory before descendants, duplicate-name order,
 * hardlink target before link) via stable topological sort, and writes a
 * reordered tar. The decompressed byte stream differs only in entry order;
 * every original header/data byte is copied unchanged.
 */
import {
    closeSync,
    openSync,
    readSync,
    rmSync,
    statSync,
    writeSync
} from "node:fs";
import * as path from "node:path";

import { applyPax, isZeroBlock, parseHeader, parsePax, type TarEntry } from "../../../src/archive/tar";

export type PlacementMethod = "A" | "B" | "C" | "D" | "E" | "F" | "G";
export const PLACEMENT_METHODS: PlacementMethod[] = ["A", "B", "C", "D", "E", "F", "G"];
export const PLACEMENT_DESCRIPTIONS: Record<PlacementMethod, string> = {
    A: "baseline: original archive order",
    B: "path order: group directory tree/path names",
    C: "extension order: group by file extension then path",
    D: "size-bucket + extension: group similarly sized same-extension files",
    E: "basename order: group same filenames across versions/directories",
    F: "cheap content sample MinHash-LSH clustering (fixed 4 KiB samples)",
    G: "full-content CDC MinHash-LSH clustering with nearest-neighbor ordering (theoretical/expensive oracle)"
};

export interface TarRecord {
    index: number;
    start: number;
    end: number;
    headerStart: number;
    dataStart: number;
    dataSize: number;
    name: string;
    type: TarEntry["type"];
    linkname: string;
    mode: number;
    size: number;
}

export interface TarIndex {
    records: TarRecord[];
    trailerStart: number;
    rawBytes: number;
    scanMs: number;
}

export interface PlacementPlan {
    method: PlacementMethod;
    rawBytes: number;
    recordCount: number;
    scanMs: number;
    fingerprintMs: number;
    sortMs: number;
    writeMs: number;
    totalMs: number;
    components?: number;
    groupedFiles?: number;
    fingerprintBytesRead?: number;
}

function readAt(fd: number, position: number, length: number): Buffer {
    const buffer = Buffer.allocUnsafe(length);
    let filled = 0;
    while (filled < length) {
        const count = readSync(fd, buffer, filled, length - filled, position + filled);
        if (count <= 0) {
            throw new Error(`unexpected EOF at ${position + filled} (needed ${length})`);
        }
        filled += count;
    }
    return buffer;
}

export function scanTarFile(file: string): TarIndex {
    const started = performance.now();
    const fd = openSync(file, "r");
    const rawBytes = statSync(file).size;
    const records: TarRecord[] = [];
    let pos = 0;
    let trailerStart: number | null = null;
    let metaStart: number | null = null;
    const pendingPax = new Map<string, string>();
    const globalPax = new Map<string, string>();
    let pendingName: string | undefined;
    let pendingLink: string | undefined;
    try {
        while (pos + 512 <= rawBytes) {
            const header = readAt(fd, pos, 512);
            if (isZeroBlock(header)) {
                trailerStart = pos;
                break;
            }
            let entry = parseHeader(header, pos, true).entry;
            const rawSize = entry.size;
            let end = pos + 512 + Math.ceil(rawSize / 512) * 512;
            if (
                entry.type === "pax" ||
                entry.type === "globalPax" ||
                entry.type === "longname" ||
                entry.type === "longlink"
            ) {
                if (metaStart === null) metaStart = pos;
                if (rawSize > 0) {
                    const payload = readAt(fd, pos + 512, rawSize);
                    if (entry.type === "pax") {
                        for (const [key, value] of parsePax(payload)) pendingPax.set(key, value);
                    } else if (entry.type === "globalPax") {
                        for (const [key, value] of parsePax(payload)) globalPax.set(key, value);
                    } else if (entry.type === "longname") {
                        pendingName = payload.toString("utf8").replace(/\0+$/, "");
                    } else if (entry.type === "longlink") {
                        pendingLink = payload.toString("utf8").replace(/\0+$/, "");
                    }
                }
                pos = end;
                continue;
            }
            if (globalPax.size > 0) entry = applyPax(entry, globalPax);
            if (pendingPax.size > 0) entry = applyPax(entry, pendingPax);
            if (pendingName !== undefined) entry.name = pendingName;
            if (pendingLink !== undefined) entry.linkname = pendingLink;
            const dataSize = entry.size;
            end = pos + 512 + Math.ceil(dataSize / 512) * 512;
            records.push({
                index: records.length,
                start: metaStart ?? pos,
                end,
                headerStart: pos,
                dataStart: pos + 512,
                dataSize,
                name: entry.name,
                type: entry.type,
                linkname: entry.linkname,
                mode: entry.mode,
                size: dataSize
            });
            pos = end;
            metaStart = null;
            pendingPax.clear();
            pendingName = undefined;
            pendingLink = undefined;
        }
    } finally {
        closeSync(fd);
    }
    if (trailerStart === null) trailerStart = rawBytes;
    return {
        records,
        trailerStart,
        rawBytes,
        scanMs: Math.round((performance.now() - started) * 10) / 10
    };
}

function stripDirSlash(name: string): string {
    return name.endsWith("/") ? name.replace(/\/+$/, "") : name;
}

function extensionOf(name: string): string {
    const base = path.posix.basename(stripDirSlash(name)).toLowerCase();
    if (!base || base.startsWith(".") && base.indexOf(".", 1) < 0) return "";
    if (base.endsWith(".d.ts")) return "d.ts";
    if (base.endsWith(".d.mts") || base.endsWith(".d.cts")) return base.slice(base.lastIndexOf(".", base.length - 5) + 1);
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

function buildDependencies(records: TarRecord[]): number[][] {
    const deps: number[][] = records.map(() => []);
    const seenDep = new Set<string>();
    const addDep = (recordIndex: number, dependencyIndex: number): void => {
        if (dependencyIndex < 0 || dependencyIndex === recordIndex) return;
        const key = `${recordIndex}:${dependencyIndex}`;
        if (seenDep.has(key)) return;
        seenDep.add(key);
        deps[recordIndex].push(dependencyIndex);
    };
    const dirByName = new Map<string, number>();
    const previousByName = new Map<string, number>();
    const fileIndicesByName = new Map<string, number[]>();
    for (const record of records) {
        if (record.type === "dir") {
            const key = stripDirSlash(record.name);
            if (!dirByName.has(key)) dirByName.set(key, record.index);
        }
        const previous = previousByName.get(record.name);
        if (previous !== undefined) addDep(record.index, previous);
        previousByName.set(record.name, record.index);
        if (record.type === "file") {
            const list = fileIndicesByName.get(record.name);
            if (list) list.push(record.index);
            else fileIndicesByName.set(record.name, [record.index]);
        }
    }
    for (const record of records) {
        // Parent/ancestor directory entries before descendants.
        let current = stripDirSlash(record.name);
        let parent = path.posix.dirname(current);
        const guard = new Set<string>();
        while (parent && parent !== "." && parent !== "/" && !guard.has(parent)) {
            guard.add(parent);
            const dirIndex = dirByName.get(parent);
            if (dirIndex !== undefined) addDep(record.index, dirIndex);
            const next = path.posix.dirname(parent);
            if (next === parent) break;
            parent = next;
        }
        if (record.type === "hardlink") {
            const candidates = fileIndicesByName.get(record.linkname);
            if (candidates && candidates.length > 0) {
                let target = candidates[candidates.length - 1];
                const earlier = candidates.filter(index => index < record.index);
                if (earlier.length > 0) target = earlier[earlier.length - 1];
                addDep(record.index, target);
            }
        }
    }
    return deps;
}

function topoOrder(records: TarRecord[], deps: number[][], keys: string[]): number[] {
    const count = records.length;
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
        // Should not happen with valid archives; fall back to baseline order
        // for any remaining cyclic entries to keep the output complete.
        const seen = new Set(order);
        for (let i = 0; i < count; i++) if (!seen.has(i)) order.push(i);
    }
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

interface Signature {
    hashes: number[];
}

function sampleFingerprint(fd: number, record: TarRecord): { hashes: number[]; bytesRead: number } {
    if (record.dataSize <= 0) return { hashes: [], bytesRead: 0 };
    const chunk = 4096;
    const size = record.dataSize;
    const maxOffset = Math.max(0, size - chunk);
    const offsets = [
        0,
        Math.floor(maxOffset / 3),
        Math.floor((maxOffset * 2) / 3),
        maxOffset
    ];
    const uniqueOffsets = [...new Set(offsets)];
    const hashes: number[] = [];
    let bytesRead = 0;
    for (const offset of uniqueOffsets) {
        const length = Math.min(chunk, size - offset);
        if (length <= 0) continue;
        const data = readAt(fd, record.dataStart + offset, length);
        bytesRead += length;
        hashes.push(hash32(data));
    }
    return { hashes: hashes.sort((a, b) => a - b), bytesRead };
}

// Deterministic Gear table for content-defined chunking.
const GEAR = new Uint32Array(256);
{
    let state = 0x12345678;
    for (let i = 0; i < 256; i++) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        GEAR[i] = state;
    }
}

function fullFingerprint(fd: number, record: TarRecord): { hashes: number[]; bytesRead: number } {
    if (record.dataSize <= 0) return { hashes: [], bytesRead: 0 };
    const size = record.dataSize;
    const data = readAt(fd, record.dataStart, size);
    const minChunk = 512;
    const maxChunk = 65536;
    const mask = 0x7ff; // average target ~2 KiB
    const K = 64;
    const kept: number[] = [];
    const offer = (hash: number): void => {
        if (kept.length === K && hash >= kept[K - 1]) return;
        if (kept.includes(hash)) return;
        if (kept.length < K) {
            kept.push(hash);
            kept.sort((a, b) => a - b);
        } else {
            kept[K - 1] = hash;
            let i = K - 1;
            while (i > 0 && kept[i] < kept[i - 1]) {
                [kept[i], kept[i - 1]] = [kept[i - 1], kept[i]];
                i--;
            }
        }
    };
    let start = 0;
    let h = 0;
    for (let i = 0; i < size; i++) {
        h = ((h << 1) + GEAR[data[i]]) >>> 0;
        const length = i - start + 1;
        if ((length >= minChunk && (h & mask) === 0) || length >= maxChunk) {
            offer(hash32(data.subarray(start, i + 1)));
            start = i + 1;
            h = 0;
        }
    }
    if (start < size) offer(hash32(data.subarray(start)));
    return { hashes: kept, bytesRead: size };
}

function sharedHashCount(a: number[], b: number[]): number {
    let i = 0;
    let j = 0;
    let count = 0;
    while (i < a.length && j < b.length) {
        if (a[i] === b[j]) {
            count++;
            i++;
            j++;
        } else if (a[i] < b[j]) {
            i++;
        } else {
            j++;
        }
    }
    return count;
}

function clusterComponents(
    records: TarRecord[],
    signatures: Array<Signature | undefined>,
    bands: number,
    rows: number,
    nearestNeighbor: boolean
): { componentCount: number; groupedFiles: number; componentKeys: string[] } {
    const parent = Array.from({ length: records.length }, (_, i) => i);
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
    for (let band = 0; band < bands; band++) {
        const buckets = new Map<string, number>();
        const start = band * rows;
        for (let i = 0; i < records.length; i++) {
            const signature = signatures[i];
            if (!signature || signature.hashes.length < start + rows) continue;
            const key = signature.hashes.slice(start, start + rows).join(",");
            const existing = buckets.get(key);
            if (existing === undefined) {
                buckets.set(key, i);
            } else {
                union(existing, i);
            }
        }
    }
    const groups = new Map<number, number[]>();
    for (let i = 0; i < records.length; i++) {
        const root = find(i);
        const list = groups.get(root);
        if (list) list.push(i);
        else groups.set(root, [i]);
    }
    let groupedFiles = 0;
    for (const list of groups.values()) {
        if (list.length > 1) {
            for (const index of list) {
                if (records[index].type === "file") groupedFiles++;
            }
        }
    }
    const ranked = [...groups.entries()]
        .map(([root, members]) => ({ root, members, rank: Math.min(...members) }))
        .sort((a, b) => a.rank - b.rank);
    const componentKeys = new Array<string>(records.length);
    for (let rank = 0; rank < ranked.length; rank++) {
        const members = ranked[rank].members;
        let ordered: number[];
        if (nearestNeighbor && members.length > 1 && members.length <= 256) {
            // Expensive greedy similarity chain (theoretical upper-bound mode):
            // start from the largest member, then repeatedly append the
            // remaining member sharing the most MinHash values with the last.
            const remaining = new Set(members);
            let seed = members[0];
            for (const member of members) {
                if (records[member].size > records[seed].size) seed = member;
            }
            ordered = [seed];
            remaining.delete(seed);
            let current = seed;
            while (remaining.size > 0) {
                let best = -1;
                let bestShared = -1;
                let bestSize = -1;
                const currentSig = signatures[current]?.hashes ?? [];
                for (const candidate of remaining) {
                    const candidateSig = signatures[candidate]?.hashes ?? [];
                    const shared = sharedHashCount(currentSig, candidateSig);
                    if (
                        shared > bestShared ||
                        (shared === bestShared && records[candidate].size > bestSize) ||
                        (shared === bestShared && records[candidate].size === bestSize &&
                            (best < 0 || candidate < best))
                    ) {
                        best = candidate;
                        bestShared = shared;
                        bestSize = records[candidate].size;
                    }
                }
                ordered.push(best);
                remaining.delete(best);
                current = best;
            }
        } else {
            ordered = [...members].sort((a, b) => {
                const ra = records[a];
                const rb = records[b];
                if (ra.size !== rb.size) return rb.size - ra.size;
                const ba = basenameOf(ra.name);
                const bb = basenameOf(rb.name);
                if (ba !== bb) return ba < bb ? -1 : 1;
                return a - b;
            });
        }
        for (let i = 0; i < ordered.length; i++) {
            componentKeys[ordered[i]] =
                `${String(rank).padStart(8, "0")}:${String(i).padStart(4, "0")}`;
        }
    }
    return {
        componentCount: ranked.length,
        groupedFiles,
        componentKeys
    };
}

export function applyPlacement(
    rawFile: string,
    outFile: string,
    method: PlacementMethod
): PlacementPlan {
    if (method === "A") {
        const rawBytes = statSync(rawFile).size;
        return {
            method,
            rawBytes,
            recordCount: 0,
            scanMs: 0,
            fingerprintMs: 0,
            sortMs: 0,
            writeMs: 0,
            totalMs: 0
        };
    }
    const totalStart = performance.now();
    const index = scanTarFile(rawFile);
    const records = index.records;
    const deps = buildDependencies(records);
    const keys = new Array<string>(records.length);
    const fingerprintStart = performance.now();
    let fingerprintMs = 0;
    let fingerprintBytesRead = 0;
    let components: number | undefined;
    let groupedFiles: number | undefined;
    if (method === "F" || method === "G") {
        const fd = openSync(rawFile, "r");
        const signatures: Array<Signature | undefined> = new Array(records.length);
        const targetIndexByName = new Map<string, number>();
        const fileIndicesByName = new Map<string, number>();
        for (const record of records) {
            if (record.type === "file") {
                fileIndicesByName.set(record.name, record.index);
                const result = method === "F"
                    ? sampleFingerprint(fd, record)
                    : fullFingerprint(fd, record);
                signatures[record.index] = { hashes: result.hashes };
                fingerprintBytesRead += result.bytesRead;
            }
        }
        for (const record of records) {
            if (record.type === "hardlink") {
                const target = fileIndicesByName.get(record.linkname);
                if (target !== undefined && signatures[target]) {
                    signatures[record.index] = signatures[target];
                }
            }
        }
        closeSync(fd);
        fingerprintMs = Math.round((performance.now() - fingerprintStart) * 10) / 10;
        const clustered = method === "F"
            ? clusterComponents(records, signatures, 4, 2, false)
            : clusterComponents(records, signatures, 32, 2, true);
        components = clustered.componentCount;
        groupedFiles = clustered.groupedFiles;
        for (const record of records) {
            if (record.type === "dir") {
                keys[record.index] = `0\u0000${record.name}`;
            } else {
                keys[record.index] =
                    `1\u0000${clustered.componentKeys[record.index]}\u0000` +
                    `${extensionOf(record.name)}\u0000${sizeBucket(record.size)}\u0000` +
                    `${basenameOf(record.name)}\u0000${record.name}`;
            }
        }
    } else {
        for (const record of records) {
            if (record.type === "dir") {
                keys[record.index] = `0\u0000${record.name}`;
                continue;
            }
            const name = record.name;
            if (method === "B") {
                keys[record.index] = `1\u0000${name}`;
            } else if (method === "C") {
                keys[record.index] = `1\u0000${extensionOf(name)}\u0000${name}`;
            } else if (method === "D") {
                keys[record.index] =
                    `1\u0000${sizeBucket(record.size)}\u0000${extensionOf(name)}\u0000${name}`;
            } else {
                keys[record.index] =
                    `1\u0000${basenameOf(name)}\u0000${extensionOf(name)}\u0000` +
                    `${sizeBucket(record.size)}\u0000${name}`;
            }
        }
    }
    const sortStart = performance.now();
    const order = topoOrder(records, deps, keys);
    const sortMs = Math.round((performance.now() - sortStart) * 10) / 10;

    const writeStart = performance.now();
    rmSync(outFile, { force: true });
    const input = openSync(rawFile, "r");
    const output = openSync(outFile, "w");
    const copyBuffer = Buffer.allocUnsafe(1024 * 1024);
    const copyRange = (start: number, end: number): void => {
        let position = start;
        while (position < end) {
            const length = Math.min(copyBuffer.length, end - position);
            let got = 0;
            while (got < length) {
                const count = readSync(input, copyBuffer, got, length - got, position + got);
                if (count <= 0) throw new Error(`unexpected EOF copying ${rawFile}`);
                got += count;
            }
            let wrote = 0;
            while (wrote < length) {
                const count = writeSync(output, copyBuffer, wrote, length - wrote);
                if (count <= 0) throw new Error(`short write creating ${outFile}`);
                wrote += count;
            }
            position += length;
        }
    };
    try {
        for (const recordIndex of order) {
            const record = records[recordIndex];
            copyRange(record.start, record.end);
        }
        copyRange(index.trailerStart, index.rawBytes);
    } finally {
        closeSync(input);
        closeSync(output);
    }
    const writeMs = Math.round((performance.now() - writeStart) * 10) / 10;
    const totalMs = Math.round((performance.now() - totalStart) * 10) / 10;
    return {
        method,
        rawBytes: index.rawBytes,
        recordCount: records.length,
        scanMs: index.scanMs,
        fingerprintMs,
        sortMs,
        writeMs,
        totalMs,
        components,
        groupedFiles,
        fingerprintBytesRead
    };
}
