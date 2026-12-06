import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import { Events, Inputs, RefKey } from "../src/constants";
import { restoreImpl } from "../src/restoreImpl";
import { saveImpl } from "../src/saveImpl";
import { NullStateProvider, StateProvider } from "../src/stateProvider";
import { ReserveCacheError } from "../src/errors";
import * as core from "../src/runtime/core";

let temp: string;
let outputFile: string;
let stateFile: string;

function inputs(values: Record<string, string>): void {
    for (const [key, value] of Object.entries(values)) {
        process.env[`INPUT_${key.replace(/ /g, "_").toUpperCase()}`] = value;
    }
}

async function outputs(): Promise<Record<string, string>> {
    const text = await readFile(outputFile, "utf8").catch(() => "");
    const result: Record<string, string> = {};
    for (const line of text.split("\n")) {
        const index = line.indexOf("=");
        if (index > 0) {
            result[line.slice(0, index)] = line.slice(index + 1);
        }
    }
    return result;
}

async function savedState(): Promise<Record<string, string>> {
    const text = await readFile(stateFile, "utf8").catch(() => "");
    const result: Record<string, string> = {};
    for (const line of text.split("\n")) {
        const index = line.indexOf("=");
        if (index > 0) {
            result[line.slice(0, index)] = line.slice(index + 1);
        }
    }
    return result;
}

beforeEach(async () => {
    temp = await mkdtemp(path.join(os.tmpdir(), "fast-cache-lifecycle-"));
    outputFile = path.join(temp, "output");
    stateFile = path.join(temp, "state");
    process.env["GITHUB_OUTPUT"] = outputFile;
    process.env["GITHUB_STATE"] = stateFile;
    process.env[Events.Key] = Events.Push;
    process.env[RefKey] = "refs/heads/main";
    process.env["GITHUB_SERVER_URL"] = "https://github.com";
    core.resetFailed();
    delete process.env["STATE_CACHE_KEY"];
    delete process.env["STATE_CACHE_RESULT"];
    inputs({ path: "node_modules", key: "node-test", "enableCrossOsArchive": "false" });
});

afterEach(async () => {
    await rm(temp, { recursive: true, force: true });
    for (const key of [
        "GITHUB_OUTPUT",
        "GITHUB_STATE",
        Events.Key,
        RefKey,
        "GITHUB_SERVER_URL",
        "STATE_CACHE_KEY",
        "STATE_CACHE_RESULT",
        "INPUT_PATH",
        "INPUT_KEY",
        "INPUT_RESTORE-KEYS",
        "INPUT_ENABLECROSSOSARCHIVE",
        "INPUT_FAIL-ON-CACHE-MISS",
        "INPUT_LOOKUP-ONLY",
        "INPUT_UPLOAD-CHUNK-SIZE"
    ]) {
        delete process.env[key];
    }
});

const available = async () => true;

describe("restore lifecycle", () => {
    test("cache miss records the primary key and does not set cache-hit", async () => {
        let called: unknown[] = [];
        await restoreImpl(new StateProvider(), false, {
            isCacheFeatureAvailable: available,
            restoreCache: (async (...args: unknown[]) => {
                called = args;
                return undefined;
            }) as never
        });
        expect(called).toEqual([
            ["node_modules"],
            "node-test",
            [],
            { lookupOnly: false },
            false
        ]);
        expect(await savedState()).toEqual({ CACHE_KEY: "node-test" });
        expect(await outputs()).toEqual({});
        expect(core.hasFailed()).toBe(false);
    });

    test("exact hit sets cache-hit and the matched state", async () => {
        await restoreImpl(new StateProvider(), false, {
            isCacheFeatureAvailable: available,
            restoreCache: (async () => "node-test") as never
        });
        expect(await outputs()).toEqual({ "cache-hit": "true" });
        expect(await savedState()).toEqual({
            CACHE_KEY: "node-test",
            CACHE_RESULT: "node-test"
        });
    });

    test("restore-key hit reports cache-hit false", async () => {
        process.env["INPUT_RESTORE-KEYS"] = "node-\nnode-other-";
        await restoreImpl(new StateProvider(), false, {
            isCacheFeatureAvailable: available,
            restoreCache: (async () => "node-previous") as never
        });
        expect(await outputs()).toEqual({ "cache-hit": "false" });
        expect(await savedState()).toEqual({
            CACHE_KEY: "node-test",
            CACHE_RESULT: "node-previous"
        });
    });

    test("lookup-only skips download messaging but sets outputs", async () => {
        let lookup: unknown;
        await restoreImpl(new StateProvider(), false, {
            isCacheFeatureAvailable: available,
            restoreCache: (async (...args: unknown[]) => {
                lookup = (args[3] as { lookupOnly: boolean }).lookupOnly;
                return "node-test";
            }) as never
        });
        process.env["INPUT_LOOKUP-ONLY"] = "true";
        await restoreImpl(new StateProvider(), false, {
            isCacheFeatureAvailable: available,
            restoreCache: (async (...args: unknown[]) => {
                lookup = (args[3] as { lookupOnly: boolean }).lookupOnly;
                return "node-test";
            }) as never
        });
        expect(lookup).toBe(true);
        delete process.env["INPUT_LOOKUP-ONLY"];
    });

    test("fail-on-cache-miss marks the action failed", async () => {
        process.env["INPUT_FAIL-ON-CACHE-MISS"] = "true";
        await restoreImpl(new StateProvider(), false, {
            isCacheFeatureAvailable: available,
            restoreCache: (async () => undefined) as never
        });
        expect(core.hasFailed()).toBe(true);
    });

    test("feature unavailable sets cache-hit false and skips the cache", async () => {
        let called = false;
        await restoreImpl(new StateProvider(), false, {
            isCacheFeatureAvailable: () => false,
            restoreCache: (async () => {
                called = true;
                return undefined;
            }) as never
        });
        expect(called).toBe(false);
        expect(await outputs()).toEqual({ "cache-hit": "false" });
    });

    test("invalid event skips the cache", async () => {
        delete process.env[RefKey];
        process.env[Events.Key] = "commit_comment";
        let called = false;
        await restoreImpl(new StateProvider(), false, {
            isCacheFeatureAvailable: available,
            restoreCache: (async () => {
                called = true;
                return undefined;
            }) as never
        });
        expect(called).toBe(false);
        expect(await savedState()).toEqual({});
    });

    test("restore-only uses outputs instead of state", async () => {
        await restoreImpl(new NullStateProvider(), false, {
            isCacheFeatureAvailable: available,
            restoreCache: (async () => undefined) as never
        });
        expect(await outputs()).toEqual({ "cache-primary-key": "node-test" });
        expect(await savedState()).toEqual({});
    });
});

describe("save lifecycle", () => {
    test("skips save on an exact primary-key hit", async () => {
        process.env["STATE_CACHE_KEY"] = "node-test";
        process.env["STATE_CACHE_RESULT"] = "node-test";
        let called = false;
        await saveImpl(new StateProvider(), {
            isCacheFeatureAvailable: available,
            saveCache: (async () => {
                called = true;
                return 1;
            }) as never
        });
        expect(called).toBe(false);
    });

    test("skips save when no key is available", async () => {
        delete process.env["INPUT_KEY"];
        let called = false;
        await saveImpl(new StateProvider(), {
            isCacheFeatureAvailable: available,
            saveCache: (async () => {
                called = true;
                return 1;
            }) as never
        });
        expect(called).toBe(false);
    });

    test("save uses the restored primary key and forwards options", async () => {
        process.env["STATE_CACHE_KEY"] = "node-test";
        process.env["INPUT_UPLOAD-CHUNK-SIZE"] = "4000000";
        let called: unknown[] = [];
        const id = await saveImpl(new StateProvider(), {
            isCacheFeatureAvailable: available,
            saveCache: (async (...args: unknown[]) => {
                called = args;
                return 4;
            }) as never
        });
        expect(id).toBe(4);
        expect(called).toEqual([
            ["node_modules"],
            "node-test",
            { uploadChunkSize: 4000000 },
            false
        ]);
    });

    test("save-only uses the input key", async () => {
        let called: unknown[] = [];
        await saveImpl(new NullStateProvider(), {
            isCacheFeatureAvailable: available,
            saveCache: (async (...args: unknown[]) => {
                called = args;
                return 4;
            }) as never
        });
        expect(called[1]).toBe("node-test");
    });

    test("reservation failures are not fatal", async () => {
        process.env["STATE_CACHE_KEY"] = "node-test";
        const id = await saveImpl(new StateProvider(), {
            isCacheFeatureAvailable: available,
            saveCache: (async () => {
                throw new ReserveCacheError("already reserved");
            }) as never
        });
        expect(id).toBe(-1);
        expect(core.hasFailed()).toBe(false);
    });

    test("validation and I/O failures are not fatal", async () => {
        process.env["STATE_CACHE_KEY"] = "node-test";
        const id = await saveImpl(new StateProvider(), {
            isCacheFeatureAvailable: available,
            saveCache: (async () => {
                throw new Error("disk full");
            }) as never
        });
        expect(id).toBe(-1);
        expect(core.hasFailed()).toBe(false);
    });

    test("feature unavailable skips the save", async () => {
        let called = false;
        await saveImpl(new StateProvider(), {
            isCacheFeatureAvailable: () => false,
            saveCache: (async () => {
                called = true;
                return 1;
            }) as never
        });
        expect(called).toBe(false);
    });
});
