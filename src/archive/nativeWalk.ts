/**
 * Native directory walker for the save path.
 *
 * Linux x64 and arm64 on Bun compile walk-native.c in memory and use it by
 * default; other hosts keep the JS walk unless explicitly opted in. Records
 * are decoded here and the C layout lives next to the source.
 */
import { mkdtempSync, opendirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import walkSource from "./walk-native.c" with { type: "text" };

const requireModule = createRequire(import.meta.url);

export const WALK_RECORD_HEADER = 64;

/** walkCounter indices, mirrored from walk-native.c. */
export const WALK_COUNTERS = {
    getdentsNs: 0,
    statNs: 1,
    sortNs: 2,
    pathNs: 3,
    openNs: 4,
    readlinkNs: 5,
    getdentsCalls: 6,
    statCalls: 7,
    openCalls: 8,
    closeCalls: 9,
    readlinkCalls: 10,
    records: 11,
    readNs: 12,
    readWaitNs: 13,
    readCalls: 14,
    readBytes: 15,
    encodeNs: 16,
    summaryEntries: 17,
    summaryFiles: 18,
    summaryDirs: 19,
    summarySymlinks: 20,
    summaryHardlinks: 21,
    summaryBytes: 22,
    fstatNs: 23,
    fstatCalls: 24,
    pax: 25,
    paxBytes: 26,
    compressIn: 27,
    compressOut: 28,
    zstdMemory: 29
} as const;

export type WalkKind = "dir" | "file" | "symlink" | "other" | "error";

export interface NativeWalkEntry {
    path: string;
    kind: WalkKind;
    /** Full st_mode, or the errno for an error record. */
    mode: number;
    uid: number;
    gid: number;
    nlink: number;
    size: number;
    ino: number;
    dev: number;
    /** Whole seconds, floor of mtimeMs / 1000. */
    mtime: number;
    linkname: string;
    /** File contents when a native reader supplied them. */
    data?: Buffer;
    /** Why a fallback record was emitted (0 when handled natively). */
    reason: number;
    /** Set only for error records. */
    errno: number;
}

export interface NativeWalker {
    symbols: {
        walkOpen(
            root: string,
            timing?: boolean,
            readers?: number,
            encode?: boolean,
            compress?: boolean,
            tarEnd?: boolean,
            workers?: number
        ): number;
        walkWorkspace(handle: number, workspace: string): void;
        walkNext(handle: number, buffer: Buffer, capacity: number): number;
        /** E1: compress JS-encoded fallback tar bytes; out is reused per call. */
        walkCompressInput(
            handle: number,
            input: Uint8Array,
            out: Buffer
        ): { produced: number; consumed: number };
        walkZstdAvailable(): boolean;
        walkClose(handle: number): void;
        walkCounter(handle: number, index: number): number;
    };
}

interface RawWalker {
    symbols: {
        walkOpen(root: Buffer, flags: number): number;
        walkWorkspace(handle: number, workspace: Buffer): void;
        walkNext(handle: number, buffer: Buffer, capacity: number): number;
        walkCompressInput(
            handle: number,
            input: Uint8Array,
            length: number,
            out: Buffer,
            capacity: number,
            consumed: Buffer
        ): number;
        walkZstdAvailable(): number;
        walkSetZstdJobSize(handle: number, jobSize: number): void;
        walkClose(handle: number): void;
        walkCounter(handle: number, index: number): bigint;
    };
}

/**
 * Production uses the walker on Linux x64 and arm64 Bun. FAST_CACHE_NATIVE_WALK=1
 * forces the portable branch for tests and local benchmarks; 0 disables it.
 */
export function nativeWalkHost(): boolean {
    if (typeof Bun === "undefined") {
        return false;
    }
    if (process.env["FAST_CACHE_NATIVE_WALK"] === "0") {
        return false;
    }
    if (process.platform === "linux" && (process.arch === "x64" || process.arch === "arm64")) {
        return true;
    }
    return process.env["FAST_CACHE_NATIVE_WALK"] === "1";
}

let cached: NativeWalker | null | undefined;
const SMALL_NATIVE_WALK_ENTRIES = 2048;

/**
 * Compiling the native walker costs more than walking a tiny tree in JS.
 * When the host is not explicitly forced, stop counting after the threshold
 * and only compile for larger roots. The bounded scan never follows symlinks
 * and mirrors the walker's directory traversal.
 */
function nativeWalkWorthwhile(roots: string[]): boolean {
    if (process.env["FAST_CACHE_NATIVE_WALK"] === "1") {
        return true;
    }
    if (process.env["FAST_CACHE_NATIVE_COMPRESS"] === "1") {
        return true;
    }
    let entries = 0;
    const stack = [...roots];
    while (stack.length > 0) {
        const dir = stack.pop()!;
        let handle;
        try {
            handle = opendirSync(dir);
        } catch {
            continue;
        }
        try {
            for (;;) {
                const item = handle.readSync();
                if (!item) {
                    break;
                }
                entries++;
                if (entries > SMALL_NATIVE_WALK_ENTRIES) {
                    return true;
                }
                if (item.isDirectory()) {
                    stack.push(join(dir, item.name));
                }
            }
        } catch {
            // Treat unreadable subtrees like the JS walk does.
        } finally {
            try {
                handle.closeSync();
            } catch {
                // already closed
            }
        }
    }
    return entries > SMALL_NATIVE_WALK_ENTRIES;
}

/** Compile the walker once per process. Returns undefined when unsupported. */
export function createNativeWalker(roots?: string[]): NativeWalker | undefined {
    if (!nativeWalkHost()) {
        return undefined;
    }
    if (roots && roots.length > 0 && !nativeWalkWorthwhile(roots)) {
        return undefined;
    }
    if (cached !== undefined) {
        return cached ?? undefined;
    }
    let dir: string | undefined;
    try {
        const { cc } = requireModule("bun:ffi") as {
            cc: (options: {
                source: string;
                symbols: Record<string, { args: string[]; returns: string }>;
            }) => RawWalker;
        };
        dir = mkdtempSync(join(tmpdir(), "fast-cache-"));
        const source = join(dir, "walk.c");
        writeFileSync(source, walkSource, { flag: "wx" });
        const raw = cc({
            source,
            symbols: WALK_SYMBOLS
        });
        cached = wrap(raw);
        return cached;
    } catch {
        cached = null;
        return undefined;
    } finally {
        if (dir) {
            rmSync(dir, { recursive: true, force: true });
        }
    }
}

/**
 * Load a walker compiled ahead of time (for the TCC versus optimising
 * compiler comparison). Only the exported walk symbols are used.
 */
export function createNativeWalkerFrom(library: string): NativeWalker | undefined {
    try {
        const { dlopen } = requireModule("bun:ffi") as {
            dlopen: (
                path: string,
                symbols: Record<string, { args: string[]; returns: string }>
            ) => RawWalker;
        };
        return wrap(dlopen(library, WALK_SYMBOLS));
    } catch {
        return undefined;
    }
}

const WALK_SYMBOLS = {
    walkOpen: { args: ["ptr", "i32"], returns: "i32" },
    walkWorkspace: { args: ["i32", "ptr"], returns: "void" },
    walkNext: { args: ["i32", "ptr", "i32"], returns: "i32" },
    walkCompressInput: {
        args: ["i32", "ptr", "i32", "ptr", "i32", "ptr"],
        returns: "i32"
    },
    walkZstdAvailable: { args: [], returns: "i32" },
    walkSetZstdJobSize: { args: ["i32", "i32"], returns: "void" },
    walkClose: { args: ["i32"], returns: "void" },
    walkCounter: { args: ["i32", "i32"], returns: "u64" }
};

function wrap(raw: RawWalker): NativeWalker {
    // One 4-byte out-parameter for walkCompressInput's consumed count.
    const consumed = Buffer.alloc(4);
    return {
        symbols: {
            walkOpen: (root, timing, readers, encode, compress, tarEnd, workers) => {
                const handle = raw.symbols.walkOpen(
                    Buffer.from(`${root}\0`),
                    (timing ? 1 : 0) |
                        ((readers ?? 0) << 8) |
                        (encode ? 2 : 0) |
                        (compress ? 4 : 0) |
                        (tarEnd ? 8 : 0) |
                        ((workers ?? 0) << 16)
                );
                if (handle >= 0 && compress && (workers ?? 0) > 0) {
                    const jobSize = Math.max(
                        0,
                        parseInt(process.env["FAST_CACHE_ZSTD_JOB_SIZE"] ?? "0", 10) || 0
                    );
                    if (jobSize > 0) {
                        raw.symbols.walkSetZstdJobSize(handle, jobSize);
                    }
                }
                return handle;
            },
            walkWorkspace: (handle, workspace) =>
                raw.symbols.walkWorkspace(handle, Buffer.from(`${workspace}\0`)),
            walkNext: raw.symbols.walkNext,
            walkCompressInput: (handle, input, out) => {
                consumed.writeUInt32LE(0, 0);
                const produced = raw.symbols.walkCompressInput(
                    handle,
                    input,
                    input.byteLength,
                    out,
                    out.byteLength,
                    consumed
                );
                return { produced, consumed: consumed.readUInt32LE(0) };
            },
            walkZstdAvailable: () => raw.symbols.walkZstdAvailable() !== 0,
            walkClose: raw.symbols.walkClose,
            walkCounter: (handle, index) => Number(raw.symbols.walkCounter(handle, index))
        }
    };
}

export function decodeWalkBatch(buffer: Buffer, length: number): NativeWalkEntry[] {
    const entries: NativeWalkEntry[] = [];
    const view = new DataView(buffer.buffer, buffer.byteOffset, length);
    let offset = 0;
    while (offset + WALK_RECORD_HEADER <= length) {
        const kindCode = view.getUint8(offset);
        const flags = view.getUint8(offset + 1);
        const reason = view.getUint8(offset + 2);
        const nameLen = view.getUint32(offset + 4, true);
        const mode = view.getUint32(offset + 8, true);
        const uid = view.getUint32(offset + 12, true);
        const gid = view.getUint32(offset + 16, true);
        const nlink = view.getUint32(offset + 20, true);
        const linkLen = view.getUint32(offset + 24, true);
        const size = view.getUint32(offset + 32, true) * 0x100000000 +
            view.getUint32(offset + 28, true);
        const ino = view.getUint32(offset + 40, true) * 0x100000000 +
            view.getUint32(offset + 36, true);
        const dev = view.getUint32(offset + 48, true) * 0x100000000 +
            view.getUint32(offset + 44, true);
        const mtime = view.getInt32(offset + 56, true) * 0x100000000 +
            view.getUint32(offset + 52, true);
        const nameStart = offset + WALK_RECORD_HEADER;
        const linkStart = nameStart + nameLen + 1;
        const payloadStart = linkStart + linkLen + 1;
        const payloadLen = flags & 1 ? size : 0;
        const end = payloadStart + payloadLen;
        if (end > length) {
            throw new Error("Truncated native walk record");
        }
        const path = buffer.toString("utf8", nameStart, nameStart + nameLen);
        const linkname = linkLen
            ? buffer.toString("utf8", linkStart, linkStart + linkLen)
            : "";
        entries.push({
            path,
            kind: decodeKind(kindCode),
            mode,
            uid,
            gid,
            nlink,
            size,
            ino,
            dev,
            mtime,
            linkname,
            data: payloadLen ? buffer.subarray(payloadStart, end) : undefined,
            reason,
            errno: kindCode === 255 ? mode : 0
        });
        offset = end;
    }
    return entries;
}

function decodeKind(code: number): WalkKind {
    switch (code) {
        case 0:
            return "dir";
        case 1:
            return "file";
        case 2:
            return "symlink";
        case 3:
            return "other";
        case 255:
            return "error";
        default:
            throw new Error(`Unknown native walk record kind ${code}`);
    }
}
