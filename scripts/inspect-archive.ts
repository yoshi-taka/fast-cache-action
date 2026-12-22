/**
 * Inspect a cache archive using Bun-native APIs.
 *
 * Usage: bun scripts/inspect-archive.ts <cache.tzst|cache.tgz|cache.tar>
 *
 * This is diagnostic tooling; it buffers the archive for Bun.Archive.
 */
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: bun scripts/inspect-archive.ts <archive>");
  process.exit(2);
}
const bytes = readFileSync(file);
let tar: Uint8Array;
if (
  bytes.length >= 4 &&
  bytes[0] === 0x28 &&
  bytes[1] === 0xb5 &&
  bytes[2] === 0x2f &&
  bytes[3] === 0xfd
) {
  tar = Bun.zstdDecompressSync(bytes);
} else if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
  tar = Bun.gunzipSync(bytes);
} else {
  tar = bytes;
}
const archive = new Bun.Archive(tar);
const files = await archive.files();
console.log(`entries: ${files.size}`);
for (const [name, blob] of [...files].sort((a, b) =>
  a[0].localeCompare(b[0]),
)) {
  console.log(`${String(blob.size).padStart(12)}  ${name}`);
}
