import { expect, test } from "bun:test";

import {
    BLOCK_SIZE,
    encodeEntry,
    encodeHeader,
    encodeHeaderInto,
    parseHeader,
    type TarEntry,
    type TarEntryType
} from "../src/archive/tar";

/*
 * Reference implementation: the encoder as it was before the low-overhead
 * rewrite. Kept verbatim so the differential tests compare bytes, not intent.
 */

function refWriteString(buf: Buffer, offset: number, length: number, value: string): void {
    if (value.length === 0) {
        return;
    }
    buf.write(value, offset, length, "utf8");
}

function refWriteOctal(buf: Buffer, offset: number, length: number, value: number): void {
    const safe = Math.max(0, Math.min(value, 8 ** (length - 1) - 1));
    const text = safe.toString(8).padStart(length - 1, "0");
    buf.write(text, offset, length - 1, "ascii");
    buf[offset + length - 1] = 0;
}

function refChecksum(block: Buffer): number {
    let sum = 0;
    for (let i = 0; i < BLOCK_SIZE; i++) {
        sum += i >= 148 && i < 156 ? 0x20 : block[i];
    }
    return sum;
}

function refFinalizeChecksum(block: Buffer): void {
    const sum = refChecksum(block);
    const text = sum.toString(8).padStart(6, "0");
    block.write(text, 148, 6, "ascii");
    block[154] = 0;
    block[155] = 0x20;
}

function refTypeFlag(type: TarEntryType): string {
    switch (type) {
        case "file":
            return "0";
        case "hardlink":
            return "1";
        case "symlink":
            return "2";
        case "char":
            return "3";
        case "block":
            return "4";
        case "dir":
            return "5";
        case "fifo":
            return "6";
        case "pax":
            return "x";
        case "globalPax":
            return "g";
        case "longname":
            return "L";
        case "longlink":
            return "K";
    }
}

function refEncodeHeader(entry: TarEntry): Buffer {
    const block = Buffer.alloc(BLOCK_SIZE);
    refWriteString(block, 0, 100, entry.name);
    refWriteOctal(block, 100, 8, entry.mode & 0o7777);
    refWriteOctal(block, 108, 8, entry.uid);
    refWriteOctal(block, 116, 8, entry.gid);
    refWriteOctal(block, 124, 12, entry.size);
    refWriteOctal(block, 136, 12, Math.max(0, Math.floor(entry.mtime)));
    block[156] = refTypeFlag(entry.type).charCodeAt(0);
    refWriteString(block, 157, 100, entry.linkname);
    refWriteString(block, 257, 6, "ustar");
    refWriteString(block, 263, 2, "00");
    refWriteString(block, 265, 32, entry.uname);
    refWriteString(block, 297, 32, entry.gname);
    refWriteOctal(block, 329, 8, entry.devmajor);
    refWriteOctal(block, 337, 8, entry.devminor);
    refFinalizeChecksum(block);
    return block;
}

function refPaxRecord(key: string, value: string): Buffer {
    let length = Buffer.byteLength(key) + Buffer.byteLength(value) + 3;
    while (true) {
        const next = Buffer.byteLength(String(length)) + Buffer.byteLength(key) + Buffer.byteLength(value) + 3;
        if (next === length) {
            break;
        }
        length = next;
    }
    return Buffer.from(`${length} ${key}=${value}\n`, "utf8");
}

function refEncodeEntry(entry: TarEntry, paxPrefix = "entry"): { preamble: Buffer[]; header: Buffer } {
    const records: Buffer[] = [];
    if (Buffer.byteLength(entry.name) > 100) {
        records.push(refPaxRecord("path", entry.name));
    }
    if (entry.linkname.length > 0 && Buffer.byteLength(entry.linkname) > 100) {
        records.push(refPaxRecord("linkpath", entry.linkname));
    }
    if (entry.size > 0o77777777777) {
        records.push(refPaxRecord("size", String(entry.size)));
    }
    if (entry.mtime < 0 || entry.mtime > 0o77777777777) {
        records.push(refPaxRecord("mtime", String(entry.mtime)));
    }
    if (entry.uid > 0o7777777) {
        records.push(refPaxRecord("uid", String(entry.uid)));
    }
    if (entry.gid > 0o7777777) {
        records.push(refPaxRecord("gid", String(entry.gid)));
    }
    if (records.length === 0) {
        return { preamble: [], header: refEncodeHeader(entry) };
    }
    const headerEntry: TarEntry = { ...entry };
    const preamble: Buffer[] = [];
    const payload = Buffer.concat(records);
    const paxName = `PaxHeaders/${paxPrefix.slice(0, 80)}`;
    const paxEntry: TarEntry = {
        name: paxName,
        mode: 0o644,
        uid: entry.uid,
        gid: entry.gid,
        size: payload.length,
        mtime: entry.mtime,
        type: "pax",
        linkname: "",
        uname: entry.uname,
        gname: entry.gname,
        devmajor: 0,
        devminor: 0
    };
    preamble.push(refEncodeHeader(paxEntry), payload);
    const padding = payload.length % BLOCK_SIZE;
    if (padding) {
        preamble.push(Buffer.alloc(BLOCK_SIZE - padding));
    }
    headerEntry.name = entry.name.slice(0, 100);
    headerEntry.linkname = entry.linkname.slice(0, 100);
    if (headerEntry.size > 0o77777777777) {
        headerEntry.size = 0;
    }
    if (headerEntry.mtime < 0) {
        headerEntry.mtime = 0;
    }
    if (headerEntry.uid > 0o7777777) {
        headerEntry.uid = 0;
    }
    if (headerEntry.gid > 0o7777777) {
        headerEntry.gid = 0;
    }
    return { preamble, header: refEncodeHeader(headerEntry) };
}

// Deterministic PRNG so failures are reproducible.
function rng(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const TYPES: TarEntryType[] = [
    "file",
    "dir",
    "symlink",
    "hardlink",
    "fifo",
    "char",
    "block",
    "pax",
    "globalPax",
    "longname",
    "longlink"
];

const NUMERIC_EDGES = [
    0,
    1,
    7,
    8,
    0o7777777,
    0o7777777 + 1,
    0o77777777777,
    0o77777777777 + 1,
    -1,
    -0.5,
    0.5,
    1.5,
    NaN,
    Infinity,
    -Infinity,
    2 ** 33,
    2 ** 53,
    1e21
];

const STRING_POOL = [
    "",
    "a",
    "file.txt",
    "x".repeat(99),
    "x".repeat(100),
    "x".repeat(101),
    "x".repeat(155),
    "日本語/ファイル.txt",
    "emoji-😀-name",
    "nul\0inside",
    "line\nbreak"
];

function pick<T>(random: () => number, values: T[]): T {
    return values[Math.floor(random() * values.length)];
}

function randomString(random: () => number): string {
    if (random() < 0.6) {
        return pick(random, STRING_POOL);
    }
    const length = Math.floor(random() * 160);
    let value = "";
    for (let i = 0; i < length; i++) {
        const roll = random();
        if (roll < 0.7) {
            value += String.fromCharCode(0x20 + Math.floor(random() * 0x5f));
        } else if (roll < 0.9) {
            value += String.fromCharCode(0x100 + Math.floor(random() * 0xd00));
        } else {
            value += "😀";
        }
    }
    return value;
}

function randomNumber(random: () => number): number {
    if (random() < 0.4) {
        return pick(random, NUMERIC_EDGES);
    }
    const scale = 8 ** Math.floor(random() * 13);
    return Math.floor(random() * scale);
}

function randomEntry(random: () => number): TarEntry {
    return {
        name: randomString(random),
        mode: randomNumber(random),
        uid: randomNumber(random),
        gid: randomNumber(random),
        size: randomNumber(random),
        mtime: randomNumber(random),
        type: pick(random, TYPES),
        linkname: randomString(random),
        uname: randomString(random),
        gname: randomString(random),
        devmajor: randomNumber(random),
        devminor: randomNumber(random)
    };
}

test("encodeHeader matches the reference encoder byte for byte", () => {
    const random = rng(0xc0ffee);
    for (let i = 0; i < 3000; i++) {
        const entry = randomEntry(random);
        expect(encodeHeader(entry).equals(refEncodeHeader(entry))).toBe(true);
    }
});

test("encodeEntry (including PAX preambles) matches the reference encoder", () => {
    const random = rng(0xbadc0de);
    for (let i = 0; i < 1500; i++) {
        const entry = randomEntry(random);
        const prefix = randomString(random);
        const actual = encodeEntry(entry, { paxPrefix: prefix });
        const expected = refEncodeEntry(entry, prefix);
        expect(actual.header.equals(expected.header)).toBe(true);
        expect(actual.preamble.length).toBe(expected.preamble.length);
        for (let j = 0; j < actual.preamble.length; j++) {
            expect(actual.preamble[j].equals(expected.preamble[j])).toBe(true);
        }
        expect(expected.header.length).toBe(BLOCK_SIZE);
    }
});

test("encodeHeaderInto reuses a zeroed block and matches encodeHeader", () => {
    const random = rng(0x5eed);
    const block = Buffer.alloc(BLOCK_SIZE);
    for (let i = 0; i < 1000; i++) {
        const entry = randomEntry(random);
        block.fill(0);
        encodeHeaderInto(entry, block);
        expect(block.equals(encodeHeader(entry))).toBe(true);
        // The produced header must also pass the reader's checksum check.
        const { entry: parsed } = parseHeader(block);
        expect(parsed.type).toBe(entry.type);
    }
});

test("numeric field edge cases match the reference encoder", () => {
    const edges = NUMERIC_EDGES;
    for (const value of edges) {
        const entry: TarEntry = {
            name: "edge",
            mode: value,
            uid: value,
            gid: value,
            size: value,
            mtime: value,
            type: "file",
            linkname: "",
            uname: "",
            gname: "",
            devmajor: value,
            devminor: value
        };
        expect(encodeHeader(entry).equals(refEncodeHeader(entry))).toBe(true);
    }
});
