import { afterAll, beforeEach, expect, test } from "bun:test";
import { link, mkdir, readFile, readdir, utimes, writeFile } from "node:fs/promises";
import { cpus } from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { saveCache } from "../src/cache/save";
import { restoreCache } from "../src/cache/restore";
import { isSkippableMagic, SINGLE_STREAM_MARKER } from "../src/archive/framed";
import { captureEnv, cleanup, makeSampleTree, tempDir, treeManifest } from "./helpers";

interface Entry {
    key: string;
    version: string;
    data: Buffer;
}

const entries = new Map<string, Entry>();
const pendingUploads = new Map<string, string>();
const uploads = new Map<string, Buffer>();
const blocks = new Map<string, Map<string, Buffer>>();
const reservations = new Map<number, { key: string; parts: Map<number, Buffer> }>();
let nextId = 1;
let nextCacheId = 1;
let downloads = 0;
let failReservations = false;
let beforeReservationFails: (() => Promise<void>) | undefined;

const server = Bun.serve({
    port: 0,
    async fetch(request) {
        const url = new URL(request.url);
        const base = `http://127.0.0.1:${server.port}`;

        if (url.pathname === `/twirp/github.actions.results.api.v1.CacheService/CreateCacheEntry`) {
            if (failReservations) {
                await beforeReservationFails?.();
                return Response.json({ ok: false, message: "cache already exists" });
            }
            const body = (await request.json()) as { key: string; version: string };
            const id = String(nextId++);
            pendingUploads.set(body.key, id);
            return Response.json({ ok: true, signed_upload_url: `${base}/blob/${id}` });
        }
        if (url.pathname === `/twirp/github.actions.results.api.v1.CacheService/FinalizeCacheEntryUpload`) {
            const body = (await request.json()) as { key: string; version: string; size_bytes: string };
            const id = pendingUploads.get(body.key);
            const data = id ? uploads.get(id) : undefined;
            if (!id || !data) {
                return Response.json({ ok: false, message: "missing upload" });
            }
            expect(Number(body.size_bytes)).toBe(data.byteLength);
            entries.set(body.key, { key: body.key, version: body.version, data });
            return Response.json({ ok: true, entry_id: "42" });
        }
        if (url.pathname === `/twirp/github.actions.results.api.v1.CacheService/GetCacheEntryDownloadURL`) {
            const body = (await request.json()) as { key: string; restore_keys?: string[]; version: string };
            const keys = [body.key, ...(body.restore_keys ?? [])];
            for (const key of keys) {
                const exact = entries.get(key);
                if (exact && exact.version === body.version) {
                    const id = String(nextId++);
                    uploads.set(id, exact.data);
                    return Response.json({
                        ok: true,
                        signed_download_url: `${base}/download/${id}`,
                        matched_key: key
                    });
                }
                if (key !== body.key) {
                    for (const [candidate, entry] of entries) {
                        if (candidate.startsWith(key) && entry.version === body.version) {
                            const id = String(nextId++);
                            uploads.set(id, entry.data);
                            return Response.json({
                                ok: true,
                                signed_download_url: `${base}/download/${id}`,
                                matched_key: candidate
                            });
                        }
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
                    map = new Map<string, Buffer>();
                    blocks.set(id, map);
                }
                map.set(blockid, Buffer.from(await request.arrayBuffer()));
                return new Response(null, { status: 201 });
            }
            if (comp === "blocklist") {
                const xml = await request.text();
                const ids = [...xml.matchAll(/<Latest>([^<]+)<\/Latest>/g)].map(m => m[1]);
                const map = blocks.get(id)!;
                uploads.set(id, Buffer.concat(ids.map(blockId => map.get(blockId)!)));
                return new Response(null, { status: 201 });
            }
            uploads.set(id, Buffer.from(await request.arrayBuffer()));
            return new Response(null, { status: 201 });
        }
        if (url.pathname.startsWith("/download/")) {
            downloads++;
            const id = url.pathname.split("/").pop()!;
            const data = uploads.get(id);
            if (!data) {
                return new Response("not found", { status: 404 });
            }
            return new Response(data, {
                headers: { "content-length": String(data.byteLength) }
            });
        }

        // ---- v1 ----
        if (url.pathname === "/_apis/artifactcache/cache") {
            const keys = decodeURIComponent(url.searchParams.get("keys") ?? "").split(",");
            for (const key of keys) {
                const entry = entries.get(key);
                if (entry) {
                    const id = String(nextId++);
                    uploads.set(id, entry.data);
                    return Response.json({
                        cacheKey: entry.key,
                        archiveLocation: `${base}/download/${id}`
                    });
                }
                for (const [candidate, candidateEntry] of entries) {
                    if (candidate.startsWith(key)) {
                        const id = String(nextId++);
                        uploads.set(id, candidateEntry.data);
                        return Response.json({
                            cacheKey: candidate,
                            archiveLocation: `${base}/download/${id}`
                        });
                    }
                }
            }
            return new Response(null, { status: 204 });
        }
        if (url.pathname === "/_apis/artifactcache/caches" && request.method === "POST") {
            const body = (await request.json()) as { key: string };
            const cacheId = nextCacheId++;
            reservations.set(cacheId, { key: body.key, parts: new Map() });
            return Response.json({ cacheId });
        }
        const cacheMatch = /^\/_apis\/artifactcache\/caches\/(\d+)$/.exec(url.pathname);
        if (cacheMatch) {
            const cacheId = Number(cacheMatch[1]);
            const reservation = reservations.get(cacheId)!;
            if (request.method === "PATCH") {
                const range = request.headers.get("content-range")!;
                const start = Number(/bytes (\d+)-/.exec(range)![1]);
                reservation.parts.set(start, Buffer.from(await request.arrayBuffer()));
                return new Response(null, { status: 204 });
            }
            if (request.method === "POST") {
                const body = (await request.json()) as { size: number };
                const starts = [...reservation.parts.keys()].sort((a, b) => a - b);
                const data = Buffer.concat(starts.map(start => reservation.parts.get(start)!));
                expect(body.size).toBe(data.byteLength);
                entries.set(reservation.key, {
                    key: reservation.key,
                    version: "",
                    data
                });
                return new Response(null, { status: 204 });
            }
        }
        return new Response("unexpected route", { status: 500 });
    }
});

afterAll(() => {
    server.stop(true);
});

beforeEach(() => {
    entries.clear();
    pendingUploads.clear();
    uploads.clear();
    blocks.clear();
    reservations.clear();
    downloads = 0;
    failReservations = false;
    beforeReservationFails = undefined;
    process.env["GITHUB_REF"] = "refs/heads/main";
    process.env["GITHUB_SERVER_URL"] = "https://github.com";
    process.env["ACTIONS_RUNTIME_TOKEN"] = "test-token";
    process.env["ACTIONS_RESULTS_URL"] = `http://127.0.0.1:${server.port}`;
    process.env["ACTIONS_CACHE_URL"] = `http://127.0.0.1:${server.port}/`;
    delete process.env["ACTIONS_CACHE_MODE"];
});

async function workspaceWithTree(): Promise<string> {
    const root = await tempDir();
    await makeSampleTree(root);
    return root;
}

test("v2 save and restore round-trip", async () => {
    process.env["ACTIONS_CACHE_SERVICE_V2"] = "1";
    const saveRoot = await workspaceWithTree();
    process.env["GITHUB_WORKSPACE"] = saveRoot;
    const cacheId = await saveCache(["tree"], "v2-key");
    expect(cacheId).toBe(42);
    expect(entries.size).toBe(1);
    const archive = entries.get("v2-key")!.data;
    expect(Array.from(archive.subarray(0, 4))).toEqual(Array.from(SINGLE_STREAM_MARKER.subarray(0, 4)));
    if (Bun.which("zstd")) {
        // The leading marker is a standard skippable frame: normal zstd
        // decoders must still read the archive.
        const temp = await tempDir();
        const file = path.join(temp, "cache.tzst");
        await writeFile(file, archive);
        const decoded = Bun.spawnSync(["zstd", "-d", "-c", file]);
        expect(decoded.exitCode).toBe(0);
        expect(decoded.stdout.byteLength).toBeGreaterThan(0);
        await cleanup(temp);
    }

    const restoreRoot = await tempDir();
    process.env["GITHUB_WORKSPACE"] = restoreRoot;
    const key = await restoreCache(["tree"], "v2-key");
    expect(key).toBe("v2-key");
    expect(await treeManifest(path.join(restoreRoot, "tree"))).toEqual(
        await treeManifest(path.join(saveRoot, "tree"))
    );
    expect(downloads).toBe(1);
    await cleanup(saveRoot);
    await cleanup(restoreRoot);
});

test("v2 save works when fetch.preconnect is unavailable", async () => {
    process.env["ACTIONS_CACHE_SERVICE_V2"] = "1";
    const originalFetch = globalThis.fetch;
    // The real fetch.preconnect is not writable, so forward through a wrapper
    // whose optional warm-up throws, as an invalid upload URL would.
    const brokenFetch = ((input: string | URL | Request, init?: RequestInit) =>
        originalFetch(input, init)) as typeof fetch;
    Object.defineProperty(brokenFetch, "preconnect", {
        value: () => {
            throw new Error("preconnect unavailable");
        }
    });
    globalThis.fetch = brokenFetch;
    const root = await workspaceWithTree();
    process.env["GITHUB_WORKSPACE"] = root;
    try {
        expect(await saveCache(["tree"], "preconnect-key")).toBe(42);
        expect(entries.has("preconnect-key")).toBe(true);
    } finally {
        globalThis.fetch = originalFetch;
        await cleanup(root);
    }
});

test("v2 restore-key match and lookup-only", async () => {
    process.env["ACTIONS_CACHE_SERVICE_V2"] = "1";
    const saveRoot = await workspaceWithTree();
    process.env["GITHUB_WORKSPACE"] = saveRoot;
    await saveCache(["tree"], "v2-key-123");

    const restoreRoot = await tempDir();
    process.env["GITHUB_WORKSPACE"] = restoreRoot;
    const key = await restoreCache(["tree"], "v2-key-999", ["v2-key-"]);
    expect(key).toBe("v2-key-123");
    expect(downloads).toBe(1);

    const lookupRoot = await tempDir();
    process.env["GITHUB_WORKSPACE"] = lookupRoot;
    const looked = await restoreCache(["tree"], "v2-key-999", ["v2-key-"], { lookupOnly: true });
    expect(looked).toBe("v2-key-123");
    expect(downloads).toBe(1);
    await expect(Bun.file(path.join(lookupRoot, "tree")).exists()).resolves.toBe(false);
    await cleanup(saveRoot);
    await cleanup(restoreRoot);
    await cleanup(lookupRoot);
});

test("v2 gzip archives work", async () => {
    process.env["ACTIONS_CACHE_SERVICE_V2"] = "1";
    const previous = process.env["FAST_CACHE_COMPRESSION"];
    process.env["FAST_CACHE_COMPRESSION"] = "gzip";
    try {
        const saveRoot = await workspaceWithTree();
        process.env["GITHUB_WORKSPACE"] = saveRoot;
        await saveCache(["tree"], "gzip-key");
        const archive = entries.get("gzip-key")!.data;
        expect(archive[0]).toBe(0x1f);
        expect(archive[1]).toBe(0x8b);

        const restoreRoot = await tempDir();
        process.env["GITHUB_WORKSPACE"] = restoreRoot;
        expect(await restoreCache(["tree"], "gzip-key")).toBe("gzip-key");
        expect(await treeManifest(path.join(restoreRoot, "tree"))).toEqual(
            await treeManifest(path.join(saveRoot, "tree"))
        );
        await cleanup(saveRoot);
        await cleanup(restoreRoot);
    } finally {
        if (previous === undefined) {
            delete process.env["FAST_CACHE_COMPRESSION"];
        } else {
            process.env["FAST_CACHE_COMPRESSION"] = previous;
        }
    }
});

test("v2 save switches to streaming compression above the small archive threshold", async () => {
    process.env["ACTIONS_CACHE_SERVICE_V2"] = "1";
    const saveRoot = await tempDir();
    await makeSampleTree(saveRoot);
    const data = Buffer.alloc(4 * 1024 * 1024 + 17);
    for (let i = 0; i < data.length; i++) data[i] = (i * 37 + (i >> 9)) & 0xff;
    await writeFile(path.join(saveRoot, "tree", "large.bin"), data);
    process.env["GITHUB_WORKSPACE"] = saveRoot;
    expect(await saveCache(["tree"], "large-stream-key")).toBe(42);
    const archive = entries.get("large-stream-key")!.data;
    expect(Array.from(archive.subarray(0, 4))).toEqual(Array.from(SINGLE_STREAM_MARKER.subarray(0, 4)));

    const restoreRoot = await tempDir();
    process.env["GITHUB_WORKSPACE"] = restoreRoot;
    expect(await restoreCache(["tree"], "large-stream-key")).toBe("large-stream-key");
    const restored = await readFile(path.join(restoreRoot, "tree", "large.bin"));
    expect(restored.equals(data)).toBe(true);
    expect(await treeManifest(path.join(restoreRoot, "tree"))).toEqual(
        await treeManifest(path.join(saveRoot, "tree"))
    );
    await cleanup(saveRoot);
    await cleanup(restoreRoot);
});

test("v1 save and restore round-trip", async () => {
    delete process.env["ACTIONS_CACHE_SERVICE_V2"];
    const saveRoot = await workspaceWithTree();
    process.env["GITHUB_WORKSPACE"] = saveRoot;
    const cacheId = await saveCache(["tree"], "v1-key");
    expect(cacheId).toBeGreaterThan(0);

    const restoreRoot = await tempDir();
    process.env["GITHUB_WORKSPACE"] = restoreRoot;
    expect(await restoreCache(["tree"], "v1-key")).toBe("v1-key");
    expect(await treeManifest(path.join(restoreRoot, "tree"))).toEqual(
        await treeManifest(path.join(saveRoot, "tree"))
    );
    await cleanup(saveRoot);
    await cleanup(restoreRoot);
});

test("cache-mode none disables both directions", async () => {
    process.env["ACTIONS_CACHE_SERVICE_V2"] = "1";
    process.env["ACTIONS_CACHE_MODE"] = "none";
    const root = await workspaceWithTree();
    process.env["GITHUB_WORKSPACE"] = root;
    expect(await saveCache(["tree"], "mode-key")).toBe(-1);
    expect(await restoreCache(["tree"], "mode-key")).toBeUndefined();
    await cleanup(root);
});

test("v2 framed archive round-trips through frame-aware restore", async () => {
    process.env["ACTIONS_CACHE_SERVICE_V2"] = "1";
    const saved = {
        ready: process.env["FAST_CACHE_FRAGMENT_READY"],
        script: process.env["FAST_CACHE_FRAGMENT_SCRIPT"],
        workers: process.env["FAST_CACHE_PARALLEL_WORKERS"],
        compression: process.env["FAST_CACHE_COMPRESSION"]
    };
    process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
    process.env["FAST_CACHE_FRAGMENT_SCRIPT"] = fileURLToPath(
        new URL("../src/cli.ts", import.meta.url)
    );
    process.env["FAST_CACHE_PARALLEL_WORKERS"] = "2";
    process.env["FAST_CACHE_COMPRESSION"] = "zstd";
    const saveRoot = await tempDir();
    const restoreRoot = await tempDir();
    try {
        const tree = path.join(saveRoot, "tree");
        await mkdir(tree);
        const count = 70;
        const directories: string[] = [tree];
        for (let i = 0; i < count; i++) {
            const dir = path.join(tree, `pkg-${String(i).padStart(2, "0")}`);
            await mkdir(dir);
            directories.push(dir);
            await writeFile(path.join(dir, "file.txt"), `payload ${i}\n`);
        }
        for (let i = 0; i < count; i++) {
            const dir = path.join(tree, `pkg-${String(i).padStart(2, "0")}`);
            await link(
                path.join(tree, `pkg-${String((i + 35) % count).padStart(2, "0")}`, "file.txt"),
                path.join(dir, "link.txt")
            );
        }
        const mtime = new Date("2024-01-02T03:04:05Z");
        for (const dir of directories) {
            await utimes(dir, mtime, mtime);
        }
        for (let i = 0; i < count; i++) {
            await utimes(
                path.join(tree, `pkg-${String(i).padStart(2, "0")}`, "file.txt"),
                mtime,
                mtime
            );
        }
        process.env["GITHUB_WORKSPACE"] = saveRoot;
        await saveCache(["tree"], "framed-key");
        const archive = entries.get("framed-key")!.data;
        expect(isSkippableMagic(archive)).toBe(true);

        process.env["GITHUB_WORKSPACE"] = restoreRoot;
        expect(await restoreCache(["tree"], "framed-key")).toBe("framed-key");
        expect(await treeManifest(path.join(restoreRoot, "tree"))).toEqual(
            await treeManifest(tree)
        );
    } finally {
        for (const [key, value] of Object.entries({
            FAST_CACHE_FRAGMENT_READY: saved.ready,
            FAST_CACHE_FRAGMENT_SCRIPT: saved.script,
            FAST_CACHE_PARALLEL_WORKERS: saved.workers,
            FAST_CACHE_COMPRESSION: saved.compression
        })) {
            if (value === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = value;
            }
        }
        await cleanup(saveRoot);
        await cleanup(restoreRoot);
    }
});

test("v2 stream-framed archive round-trips through save and restore", async () => {
    process.env["ACTIONS_CACHE_SERVICE_V2"] = "1";
    process.env["FAST_CACHE_STREAM_FRAME_BYTES"] = "4096";
    const saveRoot = await tempDir();
    const restoreRoot = await tempDir();
    try {
        await makeSampleTree(saveRoot);
        process.env["GITHUB_WORKSPACE"] = saveRoot;
        await saveCache(["tree"], "stream-framed-key");
        const archive = entries.get("stream-framed-key")!.data;
        expect(isSkippableMagic(archive)).toBe(true);
        expect(archive.toString("latin1").match(/"k":"chunk"/g)?.length ?? 0).toBeGreaterThan(1);
        process.env["GITHUB_WORKSPACE"] = restoreRoot;
        expect(await restoreCache(["tree"], "stream-framed-key")).toBe("stream-framed-key");
        expect(await treeManifest(path.join(restoreRoot, "tree"))).toEqual(
            await treeManifest(path.join(saveRoot, "tree"))
        );
        const parallelRoot = await tempDir();
        try {
            process.env.FAST_CACHE_PARALLEL_DECOMPRESS = "2";
            process.env.GITHUB_WORKSPACE = parallelRoot;
            expect(await restoreCache(["tree"], "stream-framed-key")).toBe("stream-framed-key");
            expect(await treeManifest(path.join(parallelRoot, "tree"))).toEqual(
                await treeManifest(path.join(saveRoot, "tree"))
            );
        } finally {
            delete process.env.FAST_CACHE_PARALLEL_DECOMPRESS;
            await cleanup(parallelRoot);
        }
    } finally {
        delete process.env["FAST_CACHE_STREAM_FRAME_BYTES"];
        await cleanup(saveRoot);
        await cleanup(restoreRoot);
    }
});

function processAlive(pid: number): boolean {
    try {
        process.kill(pid, 0);
        return true;
    } catch {
        return false;
    }
}

async function workerPids(pidFile: string): Promise<number[]> {
    try {
        const text = await readFile(pidFile, "utf8");
        return [...new Set(text.split("\n").filter(Boolean).map(Number))];
    } catch {
        return [];
    }
}

// Mirrors planParallelFragments: the framed save (and its workers) only exists
// when the platform, CPU count, parallel-save switch and child threshold allow.
const fragmentPlannerUnavailable =
    (process.platform !== "linux" && process.platform !== "darwin") ||
    cpus().length < 3 ||
    process.env["FAST_CACHE_PARALLEL_SAVE"] === "0" ||
    Math.max(2, parseInt(process.env["FAST_CACHE_PARALLEL_MIN_CHILDREN"] ?? "64", 10)) > 70;

test.skipIf(fragmentPlannerUnavailable)(
    "v2 reservation failure stops fragment workers and cleans up",
    async () => {
        process.env["ACTIONS_CACHE_SERVICE_V2"] = "1";
        const restoreEnv = captureEnv([
            "FAST_CACHE_FRAGMENT_READY",
            "FAST_CACHE_FRAGMENT_SCRIPT",
            "FAST_CACHE_PARALLEL_WORKERS",
            "FAST_CACHE_COMPRESSION",
            "TMPDIR"
        ]);

        const root = await tempDir();
        // Isolate the frame scratch directory so leftovers are unambiguous even
        // when other test files run fragments concurrently.
        const frameTmp = await tempDir("fast-cache-frame-check-");
        const pidFile = path.join(root, "worker-pids");
        const unhandled: unknown[] = [];
        const onUnhandled = (reason: unknown) => unhandled.push(reason);
        let pids: number[] = [];
        try {
            const tree = path.join(root, "tree");
            await mkdir(tree);
            for (let i = 0; i < 70; i++) {
                const dir = path.join(tree, `pkg-${String(i).padStart(2, "0")}`);
                await mkdir(dir);
                await writeFile(path.join(dir, "file.txt"), `payload ${i}\n`);
            }

            // Stand-in fragment worker: record the pid and stay alive, so the
            // test can prove the workers existed before the reservation failed.
            const workerScript = path.join(root, "worker.ts");
            await writeFile(
                workerScript,
                `import { appendFileSync } from "node:fs";\n` +
                    `appendFileSync(${JSON.stringify(pidFile)}, process.pid + "\\n");\n` +
                    `setInterval(() => {}, 1 << 30);\n`
            );
            process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
            process.env["FAST_CACHE_FRAGMENT_SCRIPT"] = workerScript;
            process.env["FAST_CACHE_PARALLEL_WORKERS"] = "2";
            process.env["FAST_CACHE_COMPRESSION"] = "zstd";
            process.env["GITHUB_WORKSPACE"] = root;
            process.env["TMPDIR"] = frameTmp;
            failReservations = true;
            beforeReservationFails = async () => {
                const deadline = Date.now() + 5000;
                while (Date.now() < deadline) {
                    if ((await workerPids(pidFile)).length >= 2) {
                        return;
                    }
                    await new Promise(resolve => setTimeout(resolve, 10));
                }
                throw new Error("fragment workers did not start");
            };

            process.on("unhandledRejection", onUnhandled);
            try {
                await expect(saveCache(["tree"], "reserve-fail")).rejects.toThrow(
                    /Unable to reserve/
                );
                // Give late rejections a chance to surface while still observed.
                await new Promise(resolve => setTimeout(resolve, 50));
                expect(unhandled).toEqual([]);
            } finally {
                process.off("unhandledRejection", onUnhandled);
            }

            pids = await workerPids(pidFile);
            expect(pids.length).toBeGreaterThanOrEqual(2);
            const deadline = Date.now() + 2000;
            while (pids.some(processAlive) && Date.now() < deadline) {
                await new Promise(resolve => setTimeout(resolve, 10));
            }

            // A failed reservation must close the generator, which kills the
            // workers and removes the scratch directory.
            expect(pids.filter(processAlive)).toEqual([]);
            expect(await readdir(frameTmp)).toEqual([]);
            expect(uploads.size).toBe(0);
            expect(entries.size).toBe(0);
        } finally {
            failReservations = false;
            beforeReservationFails = undefined;
            for (const pid of (await workerPids(pidFile)).filter(processAlive)) {
                try {
                    process.kill(pid, "SIGKILL");
                } catch {
                    // already gone
                }
            }
            restoreEnv();
            await cleanup(root);
            await cleanup(frameTmp);
        }
    },
    15000
);
