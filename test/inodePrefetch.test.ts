import { afterEach, expect, test } from "bun:test";
import { EventEmitter } from "node:events";
import { lstatSync } from "node:fs";
import { mkdir, symlink, writeFile } from "node:fs/promises";
import * as path from "node:path";

import {
    startInodePrefetch,
    type InodeChild,
    type InodePrefetchHooks,
    type InodeSpawn
} from "../src/cache/inodePrefetch";
import advisor from "../src/cache/inodeAdvice.py" with { type: "text" };
import { cleanup, tempDir } from "./helpers";

const dirs: string[] = [];
afterEach(async () => {
    for (const dir of dirs.splice(0)) await cleanup(dir);
});

const BASE_ENV = {
    GITHUB_ACTIONS: "true",
    RUNNER_ENVIRONMENT: "github-hosted"
};

function hooks(overrides: Partial<InodePrefetchHooks> = {}): InodePrefetchHooks {
    return {
        env: BASE_ENV,
        platform: "linux",
        arch: "x64",
        bun: true,
        ...overrides
    };
}

class FakeStdin extends EventEmitter {
    data = "";
    ended = false;
    canWrite = true;
    onEnd?: () => void;

    write(chunk: string): boolean {
        this.data += chunk;
        return this.canWrite;
    }

    end(): void {
        if (this.ended) return;
        this.ended = true;
        this.onEnd?.();
    }

    destroy(): void {}
}

class FakeChild extends EventEmitter {
    readonly stdin = new FakeStdin();
    readonly stdout = Object.assign(new EventEmitter(), { destroy() {} });
    readonly stderr = null;
    readonly killed: string[] = [];

    constructor(
        private readonly output = "",
        private readonly code = 0,
        private readonly closeOnEnd = true
    ) {
        super();
        this.stdin.onEnd = () => {
            if (!this.closeOnEnd) return;
            if (this.output) this.stdout.emit("data", Buffer.from(this.output));
            this.emit("close", this.code, null);
        };
    }

    kill(signal: NodeJS.Signals = "SIGTERM"): boolean {
        this.killed.push(signal);
        return true;
    }

    unref(): void {}
}

interface SpawnCall {
    command: string;
    args: string[];
    options: Parameters<InodeSpawn>[2];
    child: FakeChild;
}

function fakeSpawn(child: FakeChild): { spawn: InodeSpawn; calls: SpawnCall[] } {
    const calls: SpawnCall[] = [];
    const spawn: InodeSpawn = (command, args, options) => {
        calls.push({ command, args, options, child });
        return child as unknown as InodeChild;
    };
    return { spawn, calls };
}

async function cacheRoot(): Promise<string> {
    const dir = await tempDir();
    dirs.push(dir);
    const root = path.join(dir, "cache");
    await mkdir(root);
    return root;
}

test("is on by default for a GitHub-hosted Linux x64 Bun runner", async () => {
    const enabled = startInodePrefetch(["/cache"], hooks());
    expect(enabled).toBeDefined();
    expect(await enabled!.stop()).toBe(0);

    const cases: Array<[string, Partial<InodePrefetchHooks>]> = [
        ["explicit off", { env: { ...BASE_ENV, FAST_CACHE_INODE_PREFETCH: "0" } }],
        ["github actions", { env: { ...BASE_ENV, GITHUB_ACTIONS: "false" } }],
        ["hosted runner", { env: { ...BASE_ENV, RUNNER_ENVIRONMENT: "self-hosted" } }],
        ["linux", { platform: "darwin" }],
        ["x64", { arch: "arm64" }],
        ["bun", { bun: false }]
    ];
    for (const [name, override] of cases) {
        expect(startInodePrefetch(["/cache"], hooks(override)), name).toBeUndefined();
    }
});

test("an explicit opt-in does not bypass the hosted-runner gate", () => {
    const env = { ...BASE_ENV, RUNNER_ENVIRONMENT: "self-hosted", FAST_CACHE_INODE_PREFETCH: "1" };
    expect(startInodePrefetch(["/cache"], hooks({ env }))).toBeUndefined();
});

test("spawns lazily for an exact root or immediate child and returns advised bytes", async () => {
    const root = await cacheRoot();
    const child = new FakeChild("4321\n");
    const { spawn, calls } = fakeSpawn(child);
    const prefetch = startInodePrefetch(
        [root],
        hooks({ spawn, rootDev: lstatSync(root).dev })
    )!;

    prefetch.created(path.join(path.dirname(root), "elsewhere"));
    expect(calls.length).toBe(0);

    prefetch.created(root);
    expect(calls.length).toBe(1);
    expect(calls[0].command).toBe("/usr/bin/sudo");
    expect(calls[0].args.slice(0, 6)).toEqual([
        "-n",
        "--",
        "/usr/bin/python3",
        "-I",
        "-S",
        "-c"
    ]);
    expect(calls[0].args[6]).toBe(advisor);
    expect(calls[0].options).toEqual({
        cwd: "/",
        env: { PATH: "/usr/sbin:/usr/bin:/sbin:/bin", LC_ALL: "C" },
        shell: false,
        stdio: ["pipe", "pipe", "ignore"]
    });
    expect(child.stdin.data).toBe(`${lstatSync(root).ino}\n`);

    expect(await prefetch.stop()).toBe(4321);
    expect(child.stdin.ended).toBe(true);
});

test("accepts an immediate child but rejects non-directories, symlinks and other devices", async () => {
    const root = await cacheRoot();
    const sub = path.join(root, "child");
    await mkdir(sub);

    const child = new FakeChild("1\n");
    const first = fakeSpawn(child);
    startInodePrefetch([root], hooks({ spawn: first.spawn, rootDev: lstatSync(root).dev }))!
        .created(sub);
    expect(first.calls.length).toBe(1);

    const file = path.join(root, "file");
    await writeFile(file, "x");
    const second = fakeSpawn(new FakeChild("1\n"));
    startInodePrefetch([root], hooks({ spawn: second.spawn, rootDev: lstatSync(root).dev }))!
        .created(file);
    expect(second.calls.length).toBe(0);

    const link = path.join(root, "link");
    await symlink(root, link);
    const third = fakeSpawn(new FakeChild("1\n"));
    startInodePrefetch([root], hooks({ spawn: third.spawn, rootDev: lstatSync(root).dev }))!
        .created(link);
    expect(third.calls.length).toBe(0);

    const fourth = fakeSpawn(new FakeChild("1\n"));
    startInodePrefetch([root], hooks({ spawn: fourth.spawn, rootDev: lstatSync(root).dev + 1 }))!
        .created(root);
    expect(fourth.calls.length).toBe(0);
});

test("matches only the first eight roots", async () => {
    const dir = await tempDir();
    dirs.push(dir);
    const roots = Array.from({ length: 9 }, (_, index) => path.join(dir, `root-${index}`));
    await mkdir(roots[7]);
    await mkdir(roots[8]);

    const { spawn, calls } = fakeSpawn(new FakeChild("1\n"));
    const prefetch = startInodePrefetch(
        roots,
        hooks({ spawn, rootDev: lstatSync(roots[8]).dev })
    )!;

    prefetch.created(roots[8]);
    expect(calls.length).toBe(0);

    prefetch.created(roots[7]);
    expect(calls.length).toBe(1);
});

test("streams every eligible inode through one child", async () => {
    const root = await cacheRoot();
    const first = path.join(root, "first");
    const second = path.join(root, "second");
    await mkdir(first);
    await mkdir(second);

    const child = new FakeChild("123\n");
    const { spawn, calls } = fakeSpawn(child);
    const prefetch = startInodePrefetch([root], hooks({ spawn, rootDev: lstatSync(root).dev }))!;

    prefetch.created(root);
    prefetch.created(first);
    prefetch.created(second);

    expect(calls.length).toBe(1);
    expect(child.stdin.data.trimEnd().split("\n")).toEqual([
        String(lstatSync(root).ino),
        String(lstatSync(first).ino),
        String(lstatSync(second).ino)
    ]);
    expect(await prefetch.stop()).toBe(123);
});

test("drops hints while backpressured and stop ends stdin", async () => {
    const root = await cacheRoot();
    const first = path.join(root, "first");
    const second = path.join(root, "second");
    const third = path.join(root, "third");
    await mkdir(first);
    await mkdir(second);
    await mkdir(third);

    const child = new FakeChild("9\n");
    child.stdin.canWrite = false;
    const { spawn, calls } = fakeSpawn(child);
    const prefetch = startInodePrefetch([root], hooks({ spawn, rootDev: lstatSync(root).dev }))!;

    prefetch.created(root);
    prefetch.created(first);
    expect(child.stdin.data.trimEnd().split("\n")).toEqual([String(lstatSync(root).ino)]);

    child.stdin.emit("drain");
    prefetch.created(second);
    prefetch.created(third);

    const stopping = prefetch.stop();
    expect(child.stdin.ended).toBe(true);
    expect(await stopping).toBe(9);
    expect(calls.length).toBe(1);
    expect(child.stdin.data.trimEnd().split("\n")).toEqual([
        String(lstatSync(root).ino),
        String(lstatSync(second).ino)
    ]);
});

test("caps stdin at 4096 lines", async () => {
    const root = await cacheRoot();
    const child = new FakeChild("1\n");
    const { spawn } = fakeSpawn(child);
    const prefetch = startInodePrefetch([root], hooks({ spawn, rootDev: lstatSync(root).dev }))!;

    for (let index = 0; index < 4100; index++) prefetch.created(root);
    expect(child.stdin.data.trimEnd().split("\n").length).toBe(4096);
    expect(await prefetch.stop()).toBe(1);
});

test("invalid, oversized or failed advice resolves 0", async () => {
    const run = async (output: string, code = 0): Promise<number> => {
        const root = await cacheRoot();
        const { spawn } = fakeSpawn(new FakeChild(output, code));
        const prefetch = startInodePrefetch(
            [root],
            hooks({ spawn, rootDev: lstatSync(root).dev })
        )!;
        prefetch.created(root);
        return prefetch.stop();
    };

    expect(await run("not-a-number\n")).toBe(0);
    expect(await run(`${112 * 1024 * 1024}\n`)).toBe(112 * 1024 * 1024);
    expect(await run(`${112 * 1024 * 1024 + 1}\n`)).toBe(0);
    expect(await run("10\n", 1)).toBe(0);
});

test("spawn failures and a stuck child fall back within the timeout", async () => {
    const root = await cacheRoot();

    const failed = startInodePrefetch(
        [root],
        hooks({
            spawn: () => {
                throw new Error("no sudo");
            },
            rootDev: lstatSync(root).dev
        })
    )!;
    failed.created(root);
    expect(await failed.stop()).toBe(0);

    const child = new FakeChild("1\n", 0, false);
    const { spawn } = fakeSpawn(child);
    const stuck = startInodePrefetch(
        [root],
        hooks({ spawn, rootDev: lstatSync(root).dev, timeoutMs: 20 })
    )!;
    stuck.created(root);
    expect(await stuck.stop()).toBe(0);
    expect(child.killed).toContain("SIGTERM");
});

test("stop before a matching mkdir never spawns", async () => {
    const root = await cacheRoot();
    const { spawn, calls } = fakeSpawn(new FakeChild("1\n"));
    const prefetch = startInodePrefetch(
        [root],
        hooks({ spawn, rootDev: lstatSync(root).dev })
    )!;

    const stopping = prefetch.stop();
    prefetch.created(root);
    expect(await stopping).toBe(0);
    expect(calls.length).toBe(0);
});
