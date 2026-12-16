import { afterEach, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { spawnSync } from "node:child_process";

import { TarExtractor, type NoatimeSpawn } from "../src/archive/reader";
import { noatimeRootsForPaths, noatimeRootsFromEnv } from "../src/cache/restore";
import { captureEnv, cleanup, rawTar, tempDir } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) await cleanup(dir);
});

async function extract(
    destination: string,
    archive: Buffer,
    noatimeRoots: string[],
    noatimeSpawn?: NoatimeSpawn,
    onWarning?: (message: string) => void
) {
    const extractor = new TarExtractor({
        destination,
        umask: 0,
        noatimeRoots,
        noatimeSpawn,
        onWarning
    });
    await extractor.write(archive);
    return extractor.finish();
}

test("marks only exact newly created opt-in roots (sync and async)", async () => {
    for (const limit of ["1048576", "0"]) {
        const restoreEnv = captureEnv(["FAST_CACHE_SYNC_EXTRACT_LIMIT"]);
        process.env["FAST_CACHE_SYNC_EXTRACT_LIMIT"] = limit;
        try {
            const destination = await tempDir();
            dirs.push(destination);
            const root = path.join(destination, "cache");
            const calls: Array<{ command: string; args: string[] }> = [];
            const spawn: NoatimeSpawn = (command, args) => {
                calls.push({ command, args });
                return { status: 0 };
            };
            const stats = await extract(
                destination,
                rawTar([
                    { name: "cache", type: "dir", mode: 0o755 },
                    { name: "cache/child", type: "dir", mode: 0o755 },
                    { name: "cache/file.txt", data: "x" }
                ]),
                [root],
                spawn
            );
            expect(stats.noatimeRoots).toBe(1);
            expect(calls).toEqual([{ command: "/usr/bin/chattr", args: ["+A", root] }]);
        } finally {
            restoreEnv();
        }
    }
});

test("does not mark a pre-existing root", async () => {
    const destination = await tempDir();
    dirs.push(destination);
    const root = path.join(destination, "cache");
    await mkdir(root);
    const calls: string[] = [];
    const spawn: NoatimeSpawn = (_command, args) => {
        calls.push(args.join(" "));
        return { status: 0 };
    };
    const stats = await extract(
        destination,
        rawTar([{ name: "cache", type: "dir", mode: 0o755 }, { name: "cache/file.txt", data: "x" }]),
        [root],
        spawn
    );
    expect(calls).toEqual([]);
    expect(stats.noatimeRoots).toBe(0);
});

test("caps chattr calls per restore", async () => {
    const destination = await tempDir();
    dirs.push(destination);
    const roots = Array.from({ length: 10 }, (_, i) => path.join(destination, `root-${i}`));
    let calls = 0;
    const spawn: NoatimeSpawn = () => {
        calls++;
        return { status: 0 };
    };
    const archive = rawTar(roots.map((_, i) => ({ name: `root-${i}`, type: "dir" as const, mode: 0o755 })));
    const stats = await extract(destination, archive, roots, spawn);
    expect(calls).toBe(8);
    expect(stats.noatimeRoots).toBe(8);
});

test("warns once when chattr fails", async () => {
    const destination = await tempDir();
    dirs.push(destination);
    const roots = [path.join(destination, "a"), path.join(destination, "b")];
    const warnings: string[] = [];
    const spawn: NoatimeSpawn = () => ({ status: 1 });
    const archive = rawTar([{ name: "a", type: "dir", mode: 0o755 }, { name: "b", type: "dir", mode: 0o755 }]);
    const stats = await extract(destination, archive, roots, spawn, message => warnings.push(message));
    expect(warnings.length).toBe(1);
    expect(stats.noatimeRoots).toBe(0);
});

test("no-atime roots are literal positive cache paths only", () => {
    const workspace = path.resolve("/work/repo");
    const roots = noatimeRootsForPaths(
        [
            "tree",
            "tree/**",
            "!tree/skip",
            "!tree",
            "/",
            ".",
            workspace,
            "~/.cache/tool",
            path.join(workspace, "tree") + path.sep,
            "other/**/*.js",
            "tree",
            "relative/../escape",
            "# comment"
        ],
        workspace
    );
    expect(roots).toEqual([
        path.join(workspace, "tree"),
        path.join(os.homedir(), ".cache", "tool")
    ]);
});

test("no-atime defaults on for hosted Linux and honors explicit settings", () => {
    const hosted = { GITHUB_ACTIONS: "true", RUNNER_ENVIRONMENT: "github-hosted" };
    expect(noatimeRootsFromEnv(["tree"], "/work", hosted, "linux")).toEqual([path.resolve("/work", "tree")]);
    expect(noatimeRootsFromEnv(["tree"], "/work", { ...hosted, FAST_CACHE_NOATIME: "0" }, "linux")).toEqual([]);
    expect(
        noatimeRootsFromEnv(["tree"], "/work", { GITHUB_ACTIONS: "true", RUNNER_ENVIRONMENT: "self-hosted" }, "linux")
    ).toEqual([]);
    expect(noatimeRootsFromEnv(["tree"], "/work", hosted, "darwin")).toEqual([]);
    expect(noatimeRootsFromEnv(["tree"], "/work", { ...hosted, FAST_CACHE_NOATIME: "1" }, "linux")).toEqual([
        path.resolve("/work", "tree")
    ]);
});

const linuxAttrTools =
    process.platform === "linux" &&
    existsSync("/usr/bin/chattr") &&
    existsSync("/usr/bin/lsattr");

function hasFlag(target: string, flag: string): boolean | undefined {
    const result = spawnSync("/usr/bin/lsattr", ["-d", target], { encoding: "utf8" });
    if (result.status !== 0 || typeof result.stdout !== "string") {
        return undefined;
    }
    const flags = result.stdout.trim().split(/\s+/)[0] ?? "";
    return flags.includes(flag);
}

test.skipIf(!linuxAttrTools)(
    "Linux: fresh child inherits +A, existing root and parent stay untouched",
    async () => {
        const destination = await tempDir();
        dirs.push(destination);
        const fresh = path.join(destination, "fresh");
        const existing = path.join(destination, "existing");
        await mkdir(existing);
        const stats = await extract(
            destination,
            rawTar([
                { name: "fresh", type: "dir", mode: 0o755 },
                { name: "fresh/child.txt", data: "fresh\n" },
                { name: "existing", type: "dir", mode: 0o755 },
                { name: "existing/child.txt", data: "existing\n" }
            ]),
            [fresh, existing]
        );
        // Some filesystems (overlay, tmpfs) reject +A: skip rather than fail.
        if (hasFlag(fresh, "A") !== true) {
            return;
        }
        expect(stats.noatimeRoots).toBe(1);
        expect(hasFlag(path.join(fresh, "child.txt"), "A")).toBe(true);
        expect(hasFlag(existing, "A")).toBe(false);
        expect(hasFlag(path.join(existing, "child.txt"), "A")).toBe(false);
        expect(hasFlag(destination, "A")).toBe(false);
    }
);
