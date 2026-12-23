// Local mock server for the Blood port spikes (v1 artifactcache + v2 Twirp).
// Run: bun bench/mock-server.ts
interface V1Entry {
  key: string;
  version?: string;
  data: Uint8Array;
}
const entries = new Map<string, V1Entry>();
const reservations = new Map<number, { key: string; parts: Map<number, Uint8Array> }>();
const blobs = new Map<string, Uint8Array>();
const blocks = new Map<string, Map<string, Uint8Array>>();
const pendingUploads = new Map<string, string>();
const uploadStats = new Map<number, { parts: number; maxPart: number }>();
let nextCacheId = 1;

const TWIRP = "/twirp/github.actions.results.api.v1.CacheService";

const handler = async (request: Request): Promise<Response> => {
    const url = new URL(request.url);
    const base = url.origin;
    if (process.env["MOCK_LOG"]) console.log(request.method, url.pathname);

    if (url.pathname === "/hello") {
      return new Response("world");
    }

    // v2 Twirp
    if (url.pathname === `${TWIRP}/CreateCacheEntry`) {
      const body = (await request.json()) as { key: string };
      const id = String(nextCacheId++);
      pendingUploads.set(body.key, id);
      return Response.json({ ok: true, signed_upload_url: `${base}/blob/${id}` });
    }
    if (url.pathname === `${TWIRP}/FinalizeCacheEntryUpload`) {
      const body = (await request.json()) as { key: string; version: string; size_bytes: string };
      const id = pendingUploads.get(body.key);
      const data = id ? blobs.get(id) : undefined;
      if (!data) return Response.json({ ok: false, message: "missing upload" });
      if (Number(body.size_bytes) !== data.byteLength) {
        return Response.json({ ok: false, message: "size mismatch" });
      }
      entries.set(body.key, { key: body.key, version: body.version, data });
      return Response.json({ ok: true, entry_id: "42" });
    }
    if (url.pathname === `${TWIRP}/GetCacheEntryDownloadURL`) {
      const body = (await request.json()) as { key: string; restore_keys?: string[]; version: string };
      const keys = [body.key, ...(body.restore_keys ?? [])];
      for (const key of keys) {
        for (const [candidate, entry] of entries) {
          if ((candidate === key || (key !== body.key && candidate.startsWith(key))) && (entry.version === undefined || entry.version === body.version)) {
            return Response.json({
              ok: true,
              signed_download_url: `${base}/download/${encodeURIComponent(candidate)}`,
              matched_key: candidate,
            });
          }
        }
      }
      return Response.json({ ok: false });
    }
    if (url.pathname.startsWith("/blob/")) {
      const id = url.pathname.split("/").pop()!;
      const comp = url.searchParams.get("comp");
      if (comp === "block") {
        const blockid = url.searchParams.get("blockid")!;
        let map = blocks.get(id);
        if (!map) {
          map = new Map();
          blocks.set(id, map);
        }
        map.set(blockid, new Uint8Array(await request.arrayBuffer()));
        return new Response(null, { status: 201 });
      }
      if (comp === "blocklist") {
        const xml = await request.text();
        const ids = [...xml.matchAll(/<Latest>([^<]+)<\/Latest>/g)].map((m) => m[1]);
        const map = blocks.get(id) ?? new Map<string, Uint8Array>();
        const parts = ids.map((blockId) => map.get(blockId)!);
        const total = parts.reduce((n, p) => n + p.byteLength, 0);
        const data = new Uint8Array(total);
        let offset = 0;
        for (const part of parts) {
          data.set(part, offset);
          offset += part.byteLength;
        }
        blobs.set(id, data);
        return new Response(null, { status: 201 });
      }
      blobs.set(id, new Uint8Array(await request.arrayBuffer()));
      return new Response(null, { status: 201 });
    }

    // v1 lookup
    if (url.pathname === "/_apis/artifactcache/cache") {
      const keys = decodeURIComponent(url.searchParams.get("keys") ?? "").split(",");
      for (const key of keys) {
        for (const [candidate] of entries) {
          if (candidate.startsWith(key)) {
            return Response.json({
              cacheKey: candidate,
              archiveLocation: `${base}/download/${encodeURIComponent(candidate)}`,
            });
          }
        }
      }
      return new Response(null, { status: 204 });
    }

    // v1 reserve
    if (url.pathname === "/_apis/artifactcache/caches" && request.method === "POST") {
      const body = (await request.json()) as { key: string };
      const cacheId = nextCacheId++;
      reservations.set(cacheId, { key: body.key, parts: new Map() });
      return Response.json({ cacheId });
    }

    const cacheMatch = /^\/_apis\/artifactcache\/caches\/(\d+)$/.exec(url.pathname);
    if (cacheMatch) {
      const id = Number(cacheMatch[1]);
      const reservation = reservations.get(id);
      if (!reservation) return new Response("no reservation", { status: 404 });
      if (request.method === "PATCH") {
        // Latency simulation for the overlap benchmark.
        if (reservation.key.startsWith("delay-")) await Bun.sleep(10);
        const range = request.headers.get("content-range") ?? "";
        const start = Number(/bytes (\d+)-/.exec(range)?.[1] ?? 0);
        const part = new Uint8Array(await request.arrayBuffer());
        reservation.parts.set(start, part);
        const s = uploadStats.get(id) ?? { parts: 0, maxPart: 0 };
        uploadStats.set(id, { parts: s.parts + 1, maxPart: Math.max(s.maxPart, part.byteLength) });
        return new Response(null, { status: 204 });
      }
      if (request.method === "POST") {
        const body = (await request.json()) as { size: number };
        const starts = [...reservation.parts.keys()].sort((a, b) => a - b);
        const total = starts.reduce((n, s) => n + reservation.parts.get(s)!.byteLength, 0);
        const data = new Uint8Array(total);
        let offset = 0;
        for (const start of starts) {
          data.set(reservation.parts.get(start)!, offset);
          offset += reservation.parts.get(start)!.byteLength;
        }
        if (body.size !== data.byteLength) {
          return new Response(`size mismatch: ${body.size} != ${data.byteLength}`, { status: 400 });
        }
        entries.set(reservation.key, { key: reservation.key, data });
        return new Response(null, { status: 204 });
      }
    }

    if (url.pathname.startsWith("/stats/")) {
      const id = Number(url.pathname.split("/").pop());
      const s = uploadStats.get(id) ?? { parts: 0, maxPart: 0 };
      return Response.json(s);
    }

    if (url.pathname.startsWith("/download/")) {
      const key = decodeURIComponent(url.pathname.slice("/download/".length));
      const entry = entries.get(key);
      if (!entry) return new Response("missing", { status: 404 });
      return new Response(entry.data);
    }

    return new Response("not found", { status: 404 });
};

Bun.serve({ port: 18731, fetch: handler });
console.log("mock server on http://127.0.0.1:18731");

const cert = Bun.file("/tmp/fca-tls/cert.pem");
const key = Bun.file("/tmp/fca-tls/key.pem");
if (await cert.exists()) {
  Bun.serve({
    port: 18732,
    tls: { cert: await cert.text(), key: await key.text() },
    fetch: handler,
  });
  console.log("tls mock server on https://127.0.0.1:18732");
}
