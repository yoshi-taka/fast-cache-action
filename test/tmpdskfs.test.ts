import { describe, expect, test } from "bun:test";
import * as path from "node:path";

import { planMount } from "../src/runtime/tmpdskfs";

const directory = { isDirectory: () => true };
const file = { isDirectory: () => false };

describe("planMount", () => {
  test("mounts a missing directory", () => {
    const plan = planMount(["missing"], () => undefined);
    expect(plan.mountPoint).toBe(path.resolve("missing"));
    expect(plan.skipped).toEqual([]);
  });

  test("mounts an empty directory", () => {
    const plan = planMount(
      ["empty"],
      () => directory,
      () => [],
    );
    expect(plan.mountPoint).toBe(path.resolve("empty"));
  });

  test("skips wildcards, files and non-empty directories", () => {
    const plan = planMount(
      ["**/node_modules", "file.txt", "full", "ok"],
      (target) =>
        target.endsWith("file.txt")
          ? file
          : target.endsWith("full")
            ? directory
            : undefined,
      () => ["entry"],
    );
    expect(plan.mountPoint).toBe(path.resolve("ok"));
    expect(plan.skipped).toEqual([
      { path: "**/node_modules", reason: "wildcard path" },
      { path: "file.txt", reason: "not a directory" },
      { path: "full", reason: "not empty" },
    ]);
  });

  test("returns no mount point when nothing is eligible", () => {
    const plan = planMount(
      ["full"],
      () => directory,
      () => ["entry"],
    );
    expect(plan.mountPoint).toBeUndefined();
  });
});
