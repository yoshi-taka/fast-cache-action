/**
 * Smoke-test the actual release entry points against a local mock cache v2
 * service: save a fixture, restore it into a fresh workspace, and verify the
 * tree manifest and cache-hit output. Runs the committed dist bundles,
 * bootstraps, and the host standalone binary when present.
 *
 * Usage: bun scripts/verify-release.ts
 */
import { link, lstat, mkdir, mkdtemp, readFile, readdir, readlink, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";

const root = path.resolve(import.meta.dir, "..");
const entries = new Map<string, { version: string; data: Buffer }>();
const pending = new Map<string, string>();
const uploads = new Map<string, Buffer>();
const blocks = new Map<string, Map<string, Buffer>>();
let nextId = 1;

const server = Bun.serve({
    port: 0,
    async fetch(request) {
        const url = new URL(request.url);
        const base = `http://127.0.0.1:${server.port}`;
        if (url.pathname.endsWith("/CreateCacheEntry")) {
            const body = (await request.json()) as { key: string; version: string };
            if (entries.has(body.key)) return Response.json({ ok: false, message: "cache already exists" });
            const id = String(nextId++);
            pending.set(body.key, id);
            return Response.json({ ok: true, signed_upload_url: `${base}/blob/${id}` });
        }
        if (url.pathname.endsWith("/FinalizeCacheEntryUpload")) {
            const body = (await request.json()) as { key: string; version: string; size_bytes: string | number };
            const id = pending.get(body.key);
            const data = id ? uploads.get(id) : undefined;
            if (!id || !data || Number(body.size_bytes) !== data.byteLength) {
                return Response.json({ ok: false, message: "missing upload" });
            }
            entries.set(body.key, { version: body.version, data });
            return Response.json({ ok: true, entry_id: "1" });
        }
        if (url.pathname.endsWith("/GetCacheEntryDownloadURL")) {
            const body = (await request.json()) as { key: string; version: string };
            const entry = entries.get(body.key);
            if (!entry || entry.version !== body.version) return Response.json({ ok: false });
            const id = String(nextId++);
            uploads.set(id, entry.data);
            return Response.json({
                ok: true,
                signed_download_url: `${base}/download/${id}`,
                matched_key: body.key
            });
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
            const id = url.pathname.split("/").pop()!;
            const data = uploads.get(id);
            if (!data) return new Response("not found", { status: 404 });
            return new Response(data, { headers: { "content-length": String(data.byteLength) } });
        }
        return new Response("unexpected route", { status: 500 });
    }
});

async function makeTree(tree: string): Promise<void> {
    await mkdir(path.join(tree, "sub", "empty"), { recursive: true });
    await writeFile(path.join(tree, "a.txt"), "alpha\n");
    await writeFile(path.join(tree, "sub", "b.txt"), "beta\n");
    await symlink("../a.txt", path.join(tree, "sub", "link"));
    await link(path.join(tree, "a.txt"), path.join(tree, "hard"));
}

async function manifest(dir: string): Promise<string[]> {
    const rows: string[] = [];
    const walk = async (current: string): Promise<void> => {
        for (const name of (await readdir(current)).sort()) {
            const item = path.join(current, name);
            const rel = path.relative(dir, item);
            const info = await lstat(item);
            if (info.isDirectory()) {
                await walk(item);
                rows.push(`d ${rel}`);
            } else if (info.isSymbolicLink()) {
                rows.push(`l ${rel} ${await readlink(item)}`);
            } else {
                rows.push(`f ${rel} ${info.mode & 0o7777} ${await readFile(item, "utf8")}`);
            }
        }
    };
    await walk(dir);
    return rows;
}

type Artifact = { name: string; save: string[]; restore: string[] };

const nodeBin = Bun.which("node") ?? "node";
const bunBin = Bun.which("bun") ?? process.execPath;
const artifacts: Artifact[] = [
    {
        name: "committed action bootstrap",
        save: [nodeBin, "dist/save/index.js"],
        restore: [nodeBin, "dist/restore/index.js"]
    },
    {
        name: "committed sub-action bootstrap",
        save: [nodeBin, "dist/save-only/index.js"],
        restore: [nodeBin, "dist/restore-only/index.js"]
    },
    {
        name: "dist node save/restore",
        save: [nodeBin, "dist/node/save.js", "save"],
        restore: [nodeBin, "dist/node/restore.js", "restore"]
    },
    {
        name: "dist bun save/restore",
        save: [bunBin, "dist/bun/save.js", "save"],
        restore: [bunBin, "dist/bun/restore.js", "restore"]
    }
];
const hostName = `${process.platform}-${process.arch}`;
const hostBinary = path.join(
    root,
    "bin",
    hostName,
    process.platform === "win32" ? "fast-cache.exe" : "fast-cache"
);
if (await Bun.file(hostBinary).exists()) {
    artifacts.push({
        name: `standalone binary (${hostName})`,
        save: [hostBinary, "save"],
        restore: [hostBinary, "restore"]
    });
}

const work = await mkdtemp(path.join(tmpdir(), "fast-cache-release-smoke-"));
let failed = false;
try {
    const base = `http://127.0.0.1:${server.port}`;
    for (const artifact of artifacts) {
        const key = `release-smoke-${artifact.name.replace(/[^a-z0-9]+/gi, "-")}`;
        const saveWorkspace = path.join(work, `${key}-save`);
        const restoreWorkspace = path.join(work, `${key}-restore`);
        await mkdir(path.join(saveWorkspace, "tree"), { recursive: true });
        await mkdir(restoreWorkspace, { recursive: true });
        await makeTree(path.join(saveWorkspace, "tree"));
        const output = path.join(work, `${key}.out`);
        const state = path.join(work, `${key}.state`);
        const env = {
            ...process.env,
            ACTIONS_CACHE_SERVICE_V2: "1",
            ACTIONS_RUNTIME_TOKEN: "release-smoke-token",
            ACTIONS_RESULTS_URL: base,
            ACTIONS_CACHE_URL: `${base}/`,
            // Keep the mock service single-GET on hosted-runner CI.
            FAST_CACHE_DOWNLOAD_CONCURRENCY: "1",
            FAST_CACHE_NOATIME: "0",
            FAST_CACHE_INODE_PREFETCH: "0",
            GITHUB_ACTIONS: "false",
            RUNNER_ENVIRONMENT: "self-hosted",
            GITHUB_WORKSPACE: saveWorkspace,
            GITHUB_REF: "refs/heads/main",
            GITHUB_SERVER_URL: "https://github.com",
            GITHUB_OUTPUT: output,
            GITHUB_STATE: state,
            INPUT_PATH: "tree",
            INPUT_KEY: key
        };
        const run = async (command: string[], commandEnv: Record<string, string>) => {
            const child = Bun.spawn(command, { cwd: root, env: commandEnv, stdout: "pipe", stderr: "pipe" });
            const [exitCode, stderr] = await Promise.all([
                child.exited,
                new Response(child.stderr).text()
            ]);
            return { exitCode, stderr };
        };
        const save = await run(artifact.save, env);
        if (save.exitCode !== 0 || !entries.has(key)) {
            console.error(`FAIL ${artifact.name}: save exit=${save.exitCode}\n${save.stderr}`);
            failed = true;
            continue;
        }
        await writeFile(output, "");
        await writeFile(state, "");
        const restore = await run(artifact.restore, { ...env, GITHUB_WORKSPACE: restoreWorkspace });
        const outText = await readFile(output, "utf8");
        const expected = await manifest(path.join(saveWorkspace, "tree"));
        const actual = await manifest(path.join(restoreWorkspace, "tree"));
        const hit = /^cache-hit=true$/m.test(outText);
        if (restore.exitCode !== 0 || !hit || JSON.stringify(actual) !== JSON.stringify(expected)) {
            console.error(
                `FAIL ${artifact.name}: restore exit=${restore.exitCode} hit=${hit}\n` +
                    `expected=${JSON.stringify(expected)}\nactual=${JSON.stringify(actual)}\n` +
                    restore.stderr
            );
            failed = true;
        } else {
            console.log(`ok ${artifact.name}`);
        }
    }
} finally {
    server.stop(true);
    await rm(work, { recursive: true, force: true });
}
if (failed) process.exit(1);
