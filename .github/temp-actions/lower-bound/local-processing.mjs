const repo = process.env.GITHUB_WORKSPACE;
const modcache = process.env.MODCACHE;
const { createIterativeTarStream } = await import(`file://${repo}/src/archive/writer.ts`);
const { zstdCompressSync, constants } = await import("node:zlib");
const rawSamples = [];
const zstdSamples = [];
let rawBytes = 0;
let compressedBytes = 0;
for (let round = 0; round < 7; round++) {
  const chunks = [];
  const start = performance.now();
  for await (const chunk of createIterativeTarStream({ workspace: repo, roots: [modcache] })) {
    chunks.push(chunk);
  }
  rawSamples.push(+(performance.now() - start).toFixed(2));
  const raw = Buffer.concat(chunks);
  rawBytes = raw.byteLength;
  const zstart = performance.now();
  const compressed = zstdCompressSync(raw, {
    params: { [constants.ZSTD_c_compressionLevel]: 3 },
  });
  zstdSamples.push(+(performance.now() - zstart).toFixed(2));
  compressedBytes = compressed.byteLength;
}
const stat = values => {
  const sorted = [...values].sort((a, b) => a - b);
  return { median: sorted[Math.floor(sorted.length / 2)], min: sorted[0], samples: values };
};
console.log(JSON.stringify({ rawBytes, compressedBytes, tar: stat(rawSamples), zstd: stat(zstdSamples) }, null, 2));
if (process.env.LOCAL_OUT) await Bun.write(process.env.LOCAL_OUT, JSON.stringify({ rawBytes, compressedBytes, tar: stat(rawSamples), zstd: stat(zstdSamples) }, null, 2) + "\n");
