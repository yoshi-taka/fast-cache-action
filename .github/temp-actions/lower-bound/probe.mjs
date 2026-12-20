const out = {
  bun: Bun.version,
  uptimeStartMs: process.uptime() * 1000,
  startedAt: Date.now(),
};
const now = () => performance.now();
const base = process.env.ACTIONS_RESULTS_URL || "";
const token = process.env.ACTIONS_RUNTIME_TOKEN || "";
const key = process.env.INPUT_KEY || `probe-${Date.now()}`;
const version = new Bun.CryptoHasher("sha256").update("lower-bound-probe-v1").digest("hex");
out.version = version;

async function twirp(method, body) {
  const url = new URL(`/twirp/github.actions.results.api.v1.CacheService/${method}`, base).href;
  const start = now();
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  const ms = now() - start;
  let parsed = {};
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {}
  return { ms, status: response.status, ok: response.ok, body: parsed };
}

async function put(url, bytes) {
  const start = now();
  const response = await fetch(url, {
    method: "PUT",
    headers: {
      "x-ms-blob-type": "BlockBlob",
      "x-ms-version": "2023-11-03",
      "Content-Type": "application/octet-stream",
      "Content-Length": String(bytes.byteLength),
    },
    body: bytes,
  });
  const text = await response.text().catch(() => "");
  return { ms: now() - start, status: response.status, text: text.slice(0, 120) };
}

try {
  const reserve = await twirp("CreateCacheEntry", { key, version });
  out.reserve = { ms: reserve.ms, status: reserve.status, ok: reserve.body.ok, message: reserve.body.message };
  const uploadUrl = reserve.body.signed_upload_url;
  out.hasUploadUrl = !!uploadUrl;

  const warmReserve = await twirp("CreateCacheEntry", { key: `${key}-warm`, version });
  out.reserveWarm = { ms: warmReserve.ms, status: warmReserve.status, ok: warmReserve.body.ok, message: warmReserve.body.message };

  if (uploadUrl) {
    const coldBytes = Buffer.alloc(664 * 1024, 0x41);
    out.putCold664K = await put(uploadUrl, coldBytes);
    out.putWarm1B = await put(uploadUrl, Buffer.alloc(1, 0x41));
    out.putWarm64K = await put(uploadUrl, Buffer.alloc(64 * 1024, 0x41));
    out.putWarm256K = await put(uploadUrl, Buffer.alloc(256 * 1024, 0x41));
    out.putWarm664Ka = await put(uploadUrl, coldBytes);
    out.putWarm664Kb = await put(uploadUrl, coldBytes);

    const finalize = await twirp("FinalizeCacheEntryUpload", {
      key,
      version,
      size_bytes: String(coldBytes.byteLength),
    });
    out.finalize = { ms: finalize.ms, status: finalize.status, ok: finalize.body.ok, message: finalize.body.message };
  }
} catch (error) {
  out.error = String(error && error.stack ? error.stack : error);
}
out.uptimeEndMs = process.uptime() * 1000;
out.endedAt = Date.now();
const text = JSON.stringify(out, null, 2);
if (process.env.PROBE_OUT) await Bun.write(process.env.PROBE_OUT, text + "\n");
console.log("PROBE_RESULT " + JSON.stringify(out));
