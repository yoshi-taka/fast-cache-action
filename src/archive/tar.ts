/**
 * POSIX ustar / PAX / GNU long-name codec.
 *
 * The codec is deliberately allocation-light. Paths and link targets are
 * created only when they actually appear in an archive; the hot path for a
 * regular file is one 512-byte header parse.
 */
import { ArchiveError } from "../errors";

export const BLOCK_SIZE = 512;
export const RECORD_SIZE = 20 * BLOCK_SIZE;

export type TarEntryType =
    | "file"
    | "dir"
    | "symlink"
    | "hardlink"
    | "fifo"
    | "char"
    | "block"
    | "pax"
    | "globalPax"
    | "longname"
    | "longlink";

export interface TarEntry {
    name: string;
    mode: number;
    uid: number;
    gid: number;
    size: number;
    mtime: number;
    type: TarEntryType;
    linkname: string;
    uname: string;
    gname: string;
    devmajor: number;
    devminor: number;
    sparse?: boolean;
}

export interface ParsedHeader {
    entry: TarEntry;
    /** 1-based byte offset of the header in the archive, for diagnostics. */
    headerOffset: number;
}

const ZERO_BLOCK = Buffer.alloc(BLOCK_SIZE);

function readString(buf: Buffer, start: number, length: number): string {
    if (buf[start] === 0) return "";
    let end = start;
    const limit = start + length;
    while (end < limit && buf[end] !== 0) {
        end++;
    }
    return buf.toString("utf8", start, end);
}

export function parseNumeric(buf: Buffer, start: number, length: number): number {
    if (buf[start] & 0x80) {
        // base-256, GNU extension. Big-endian two's complement.
        const negative = (buf[start] & 0x40) !== 0;
        let value = negative ? -1 : 0;
        for (let i = start; i < start + length; i++) {
            const byte = i === start ? buf[i] & 0x7f : buf[i];
            value = value * 256 + byte;
        }
        return value;
    }
    let end = start + length;
    while (start < end && (buf[start] === 0 || buf[start] === 0x20)) {
        start++;
    }
    while (end > start && (buf[end - 1] === 0 || buf[end - 1] === 0x20)) {
        end--;
    }
    let value = 0;
    for (let i = start; i < end; i++) {
        const digit = buf[i] - 0x30;
        if (digit < 0 || digit > 7) {
            // Keep parseInt's handling of signs and nonstandard trailing bytes.
            const parsed = parseInt(buf.toString("ascii", start, end), 8);
            return Number.isNaN(parsed) ? 0 : parsed;
        }
        // Size and mtime may exceed 32 bits.
        value = value * 8 + digit;
    }
    return value;
}

export function parseHeader(
    block: Buffer,
    headerOffset = 0,
    verifyChecksum = true
): ParsedHeader {
    if (block.length < BLOCK_SIZE) {
        throw new ArchiveError("Tar header is shorter than 512 bytes");
    }
    if (verifyChecksum) {
        const storedChecksum = parseNumeric(block, 148, 8);
        let unsigned = 0;
        let signed = 0;
        for (let i = 0; i < BLOCK_SIZE; i++) {
            const byte = i >= 148 && i < 156 ? 0x20 : block[i];
            unsigned += byte;
            signed += byte > 127 ? byte - 256 : byte;
        }
        if (storedChecksum !== unsigned && storedChecksum !== signed) {
            throw new ArchiveError(
                `Tar header checksum mismatch at offset ${headerOffset}: expected ${storedChecksum}, got ${unsigned}`
            );
        }
    }

    const rawName = readString(block, 0, 100);
    const prefix = readString(block, 345, 155);
    const name = prefix ? `${prefix}/${rawName}` : rawName;
    const flag = String.fromCharCode(block[156] || 0x30);
    let type: TarEntryType;
    switch (flag) {
        case "0":
        case "\0":
        case "7":
            type = "file";
            break;
        case "1":
            type = "hardlink";
            break;
        case "2":
            type = "symlink";
            break;
        case "3":
            type = "char";
            break;
        case "4":
            type = "block";
            break;
        case "5":
            type = "dir";
            break;
        case "6":
            type = "fifo";
            break;
        case "S":
            type = "file";
            break;
        case "x":
            type = "pax";
            break;
        case "g":
            type = "globalPax";
            break;
        case "L":
            type = "longname";
            break;
        case "K":
            type = "longlink";
            break;
        default:
            throw new ArchiveError(`Unsupported tar type flag '${flag}' for entry ${name}`);
    }

    return {
        entry: {
            name,
            mode: parseNumeric(block, 100, 8) & 0o7777,
            uid: parseNumeric(block, 108, 8),
            gid: parseNumeric(block, 116, 8),
            size: parseNumeric(block, 124, 12),
            mtime: parseNumeric(block, 136, 12),
            type,
            linkname: readString(block, 157, 100),
            uname: readString(block, 265, 32),
            gname: readString(block, 297, 32),
            devmajor: parseNumeric(block, 329, 8),
            devminor: parseNumeric(block, 337, 8),
            sparse: flag === "S"
        },
        headerOffset
    };
}

export function isZeroBlock(block: Buffer): boolean {
    if (block.length < BLOCK_SIZE) {
        return false;
    }
    for (let i = 0; i < BLOCK_SIZE; i++) {
        if (block[i] !== 0) {
            return false;
        }
    }
    return true;
}

/** Parse a PAX extended header payload into key/value pairs. */
export function parsePax(payload: Buffer): Map<string, string> {
    const result = new Map<string, string>();
    let offset = 0;
    while (offset < payload.length) {
        let space = offset;
        while (space < payload.length && payload[space] !== 0x20) {
            space++;
        }
        if (space >= payload.length) {
            break;
        }
        const length = parseInt(payload.toString("ascii", offset, space), 10);
        if (!Number.isFinite(length) || length <= 0 || offset + length > payload.length) {
            throw new ArchiveError("Malformed PAX extended header");
        }
        const record = payload.toString("utf8", space + 1, offset + length - 1);
        const equals = record.indexOf("=");
        if (equals > 0) {
            result.set(record.slice(0, equals), record.slice(equals + 1));
        }
        offset += length;
    }
    return result;
}

export function applyPax(entry: TarEntry, pax: Map<string, string>): TarEntry {
    const path = pax.get("path");
    if (path !== undefined) {
        entry.name = path;
    }
    const linkpath = pax.get("linkpath");
    if (linkpath !== undefined) {
        entry.linkname = linkpath;
    }
    const size = pax.get("size");
    if (size !== undefined) {
        const parsed = Number(size);
        if (!Number.isFinite(parsed) || parsed < 0) {
            throw new ArchiveError(`Invalid PAX size '${size}'`);
        }
        entry.size = parsed;
    }
    const mtime = pax.get("mtime");
    if (mtime !== undefined) {
        const parsed = Number(mtime);
        if (Number.isFinite(parsed)) {
            entry.mtime = parsed;
        }
    }
    const uid = pax.get("uid");
    if (uid !== undefined) {
        entry.uid = Number(uid) || 0;
    }
    const gid = pax.get("gid");
    if (gid !== undefined) {
        entry.gid = Number(gid) || 0;
    }
    const uname = pax.get("uname");
    if (uname !== undefined) {
        entry.uname = uname;
    }
    const gname = pax.get("gname");
    if (gname !== undefined) {
        entry.gname = gname;
    }
    if (pax.has("GNU.sparse.size") || pax.has("GNU.sparse.map") || pax.has("GNU.sparse.major")) {
        entry.sparse = true;
    }
    return entry;
}

function writeString(buf: Buffer, offset: number, length: number, value: string): void {
    if (value.length === 0) {
        return;
    }
    // Write straight into the header. Allocating a Buffer for every field
    // (including empty uname/gname/linkname) was a measurable cost on
    // million-file trees.
    buf.write(value, offset, length, "utf8");
}

function writeOctal(buf: Buffer, offset: number, length: number, value: number): void {
    const max = 8 ** (length - 1) - 1;
    // Clamp without allocating: NaN stays NaN, infinities collapse to the
    // range ends, matching Math.max(0, Math.min(value, max)).
    let safe = value;
    if (safe < 0) {
        safe = 0;
    } else if (safe > max) {
        safe = max;
    }
    if (Number.isSafeInteger(safe)) {
        // Write octal digits directly, least significant first.
        let remaining = safe;
        for (let i = offset + length - 2; i >= offset; i--) {
            buf[i] = 0x30 + (remaining % 8);
            remaining = Math.floor(remaining / 8);
        }
        buf[offset + length - 1] = 0;
        return;
    }
    // Non-integers keep the historical Number#toString(8) representation.
    const text = safe.toString(8).padStart(length - 1, "0");
    buf.write(text, offset, length - 1, "ascii");
    buf[offset + length - 1] = 0;
}

function checksum(block: Buffer): number {
    let sum = 0;
    // The checksum field (148..155) counts as eight spaces. Both ranges are
    // multiples of four, so unroll to cut loop overhead.
    for (let i = 0; i < 148; i += 4) {
        sum += block[i] + block[i + 1] + block[i + 2] + block[i + 3];
    }
    sum += 8 * 0x20;
    for (let i = 156; i < BLOCK_SIZE; i += 4) {
        sum += block[i] + block[i + 1] + block[i + 2] + block[i + 3];
    }
    return sum;
}

function finalizeChecksum(block: Buffer): void {
    let sum = checksum(block);
    // Six octal digits, no intermediate string. The maximum sum (512 * 255)
    // fits comfortably in six digits.
    for (let i = 153; i >= 148; i--) {
        block[i] = 0x30 + (sum % 8);
        sum = Math.floor(sum / 8);
    }
    block[154] = 0;
    block[155] = 0x20;
}

export interface EncodeOptions {
    /** Prefix used for generated PAX header names. */
    paxPrefix?: string;
}

/**
 * Encode a ustar header into an existing block.
 *
 * `block` must be a zeroed 512-byte buffer owned by the caller. Reusing one
 * buffer per archive avoids an allocation per entry on large saves.
 */
export function encodeHeaderInto(entry: TarEntry, block: Buffer): void {
    writeString(block, 0, 100, entry.name);
    writeOctal(block, 100, 8, entry.mode & 0o7777);
    writeOctal(block, 108, 8, entry.uid);
    writeOctal(block, 116, 8, entry.gid);
    writeOctal(block, 124, 12, entry.size);
    writeOctal(block, 136, 12, Math.max(0, Math.floor(entry.mtime)));
    block[156] = typeFlag(entry.type);
    writeString(block, 157, 100, entry.linkname);
    block.write("ustar", 257, 6, "ascii");
    block[263] = 0x30;
    block[264] = 0x30;
    writeString(block, 265, 32, entry.uname);
    writeString(block, 297, 32, entry.gname);
    writeOctal(block, 329, 8, entry.devmajor);
    writeOctal(block, 337, 8, entry.devminor);
    finalizeChecksum(block);
}

/** Encode a single ustar header, without PAX extensions. */
export function encodeHeader(entry: TarEntry): Buffer {
    const block = Buffer.alloc(BLOCK_SIZE);
    encodeHeaderInto(entry, block);
    return block;
}

function typeFlag(type: TarEntryType): number {
    switch (type) {
        case "file":
            return 0x30;
        case "hardlink":
            return 0x31;
        case "symlink":
            return 0x32;
        case "char":
            return 0x33;
        case "block":
            return 0x34;
        case "dir":
            return 0x35;
        case "fifo":
            return 0x36;
        case "pax":
            return 0x78;
        case "globalPax":
            return 0x67;
        case "longname":
            return 0x4c;
        case "longlink":
            return 0x4b;
    }
}

function paxRecord(key: string, value: string): Buffer {
    // The length field counts itself, so iterate until stable.
    let length = Buffer.byteLength(key) + Buffer.byteLength(value) + 3; // space, '=', '\n'
    while (true) {
        const next = Buffer.byteLength(String(length)) + Buffer.byteLength(key) + Buffer.byteLength(value) + 3;
        if (next === length) {
            break;
        }
        length = next;
    }
    return Buffer.from(`${length} ${key}=${value}\n`, "utf8");
}

export interface EncodedEntry {
    /** Bytes to write before the header (PAX or GNU long-name blocks). */
    preamble: Buffer[];
    header: Buffer;
}

export function needsPax(entry: TarEntry): boolean {
    return Buffer.byteLength(entry.name) > 100 || Buffer.byteLength(entry.linkname) > 100 ||
        entry.size > 0o77777777777 || entry.mtime < 0 || entry.mtime > 0o77777777777 ||
        entry.uid > 0o7777777 || entry.gid > 0o7777777;
}

/** Encode an entry, adding a PAX extended header for overflowing fields. */
export function encodeEntry(entry: TarEntry, options: EncodeOptions = {}): EncodedEntry {
    if (!needsPax(entry)) return { preamble: [], header: encodeHeader(entry) };
    const records: Buffer[] = [];
    if (Buffer.byteLength(entry.name) > 100) {
        records.push(paxRecord("path", entry.name));
    }
    if (entry.linkname.length > 0 && Buffer.byteLength(entry.linkname) > 100) {
        records.push(paxRecord("linkpath", entry.linkname));
    }
    if (entry.size > 0o77777777777) {
        records.push(paxRecord("size", String(entry.size)));
    }
    if (entry.mtime < 0 || entry.mtime > 0o77777777777) {
        records.push(paxRecord("mtime", String(entry.mtime)));
    }
    if (entry.uid > 0o7777777) {
        records.push(paxRecord("uid", String(entry.uid)));
    }
    if (entry.gid > 0o7777777) {
        records.push(paxRecord("gid", String(entry.gid)));
    }

    if (records.length === 0) {
        return { preamble: [], header: encodeHeader(entry) };
    }

    const headerEntry: TarEntry = { ...entry };
    const preamble: Buffer[] = [];
    if (records.length > 0) {
        const payload = Buffer.concat(records);
        const paxName = `PaxHeaders/${(options.paxPrefix ?? "entry").slice(0, 80)}`;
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
        preamble.push(encodeHeader(paxEntry), payload);
        const padding = payload.length % BLOCK_SIZE;
        if (padding) {
            preamble.push(Buffer.alloc(BLOCK_SIZE - padding));
        }
        // Keep a short name in the real header. Readers use the PAX value.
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
    }

    return { preamble, header: encodeHeader(headerEntry) };
}

/** Two zero blocks terminate a tar archive. */
export const TAR_END = Buffer.alloc(BLOCK_SIZE * 2);

export { ZERO_BLOCK };
