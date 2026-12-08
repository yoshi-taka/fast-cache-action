import { afterAll, beforeEach, expect, test } from "bun:test";
import { link, mkdir, utimes, writeFile } from "node:fs/promises";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { saveCache } from "../src/cache/save";
import { restoreCache } from "../src/cache/restore";
import { parseFrameIndex } from "../src/archive/framed";
import { cleanup, makeSampleTree, tempDir, treeManifest } from "./helpers";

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

const server = Bun.serve({
    port: 0,
    async fetch(request) {
        const url = new URL(request.url);
        const base = `http://127.0.0.1:${server.port}`;

        if (url.pathname === `/twirp/github.actions.results.api.v1.CacheService/CreateCacheEntry`) {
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

test("v2 framed archive round-trips through parallel restore", async () => {
    process.env["ACTIONS_CACHE_SERVICE_V2"] = "1";
    const saved = {
        ready: process.env["FAST_CACHE_FRAGMENT_READY"],
        script: process.env["FAST_CACHE_FRAGMENT_SCRIPT"],
        workers: process.env["FAST_CACHE_PARALLEL_WORKERS"],
        restoreWorkers: process.env["FAST_CACHE_PARALLEL_RESTORE_WORKERS"]
    };
    process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
    process.env["FAST_CACHE_FRAGMENT_SCRIPT"] = fileURLToPath(
        new URL("../src/cli.ts", import.meta.url)
    );
    process.env["FAST_CACHE_PARALLEL_WORKERS"] = "2";
    process.env["FAST_CACHE_PARALLEL_RESTORE_WORKERS"] = "2";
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
        expect(parseFrameIndex(archive)).toBeDefined();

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
            FAST_CACHE_PARALLEL_RESTORE_WORKERS: saved.restoreWorkers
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
