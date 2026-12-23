/**
 * Optional tmpdskfs workspace for the cached paths on Linux runners.
 *
 * The mount itself is delegated to the tmpdskfs action logic vendored under
 * `.github/tmpdskfs-action`: it acquires and verifies the kernel module and
 * mounts one workspace. This module only picks an eligible directory, records
 * the mount for the post step and releases it afterwards.
 */
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

import * as core from "./core";

/** Input that enables the mount. */
export const InputTmpdskfs = "tmpdskfs";
/** State that tells the post step a workspace is mounted. */
const StateMountPoint = "TMPDSKFS_MOUNT_POINT";
/** Vendored tmpdskfs action, relative to the action root. */
const VendorDir = path.join(".github", "tmpdskfs-action");

export interface MountPlan {
  mountPoint?: string;
  skipped: Array<{ path: string; reason: string }>;
}

export function tmpdskfsRequested(): boolean {
  return core.getInput(InputTmpdskfs).trim().toLowerCase() === "true";
}

function defaultStat(target: string): fs.Stats | undefined {
  try {
    return fs.statSync(target);
  } catch {
    return undefined;
  }
}

/**
 * Pick the first literal directory that can be mounted. It must be missing or
 * empty, so mounting never hides existing content.
 */
export function planMount(
  cachePaths: string[],
  stat: (
    target: string,
  ) => { isDirectory(): boolean } | undefined = defaultStat,
  readdir: (target: string) => string[] = (target) => fs.readdirSync(target),
): MountPlan {
  const skipped: MountPlan["skipped"] = [];
  for (const raw of cachePaths) {
    if (/[*?[\]!]/.test(raw)) {
      skipped.push({ path: raw, reason: "wildcard path" });
      continue;
    }
    const directory = path.resolve(raw);
    const info = stat(directory);
    if (info && !info.isDirectory()) {
      skipped.push({ path: raw, reason: "not a directory" });
      continue;
    }
    if (info && readdir(directory).length > 0) {
      skipped.push({ path: raw, reason: "not empty" });
      continue;
    }
    return { mountPoint: directory, skipped };
  }
  return { skipped };
}

function actionRoot(): string {
  return process.env["GITHUB_ACTION_PATH"] ?? process.cwd();
}

/** True when any tmpdskfs mount is already active on this runner. */
function alreadyMounted(): boolean {
  try {
    return fs
      .readFileSync("/proc/self/mountinfo", "utf8")
      .split("\n")
      .some((line) => {
        const separator = line.indexOf(" - ");
        return (
          separator >= 0 && line.slice(separator + 3).startsWith("tmpdskfs ")
        );
      });
  } catch {
    return false;
  }
}

/**
 * Mount tmpdskfs on the first eligible cache path and remember it for the post
 * step. Failures only warn: the cache keeps working on the runner filesystem.
 */
export function mountTmpdskfs(cachePaths: string[]): string | undefined {
  if (!tmpdskfsRequested()) return;
  if (process.platform !== "linux") {
    core.warning("tmpdskfs is only supported on Linux runners; skipping.");
    return;
  }
  if (alreadyMounted()) {
    core.info("tmpdskfs is already mounted; skipping.");
    return;
  }
  const plan = planMount(cachePaths);
  for (const entry of plan.skipped) {
    core.info(`tmpdskfs: not mounting ${entry.path}: ${entry.reason}`);
  }
  const mountPoint = plan.mountPoint;
  if (!mountPoint) {
    core.warning(
      "tmpdskfs: no cache path is a missing or empty directory; skipping.",
    );
    return;
  }
  const main = path.join(actionRoot(), VendorDir, "main.js");
  if (!fs.existsSync(main)) {
    core.warning(`tmpdskfs: ${main} is missing; skipping.`);
    return;
  }
  fs.mkdirSync(mountPoint, { recursive: true });
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "tmpdskfs-"));
  const output = path.join(scratch, "output");
  fs.writeFileSync(output, "");
  const result = spawnSync(process.execPath, [main], {
    stdio: "inherit",
    env: {
      ...process.env,
      "INPUT_MOUNT-POINT": mountPoint,
      INPUT_FALLBACK: "true",
      GITHUB_OUTPUT: output,
    },
  });
  const mounted = fs
    .readFileSync(output, "utf8")
    .split("\n")
    .includes("mounted=true");
  fs.rmSync(scratch, { recursive: true, force: true });
  if (result.status !== 0 || !mounted) {
    core.warning("tmpdskfs: the workspace was not mounted; continuing.");
    return;
  }
  core.saveState(StateMountPoint, mountPoint);
  core.info(`tmpdskfs workspace mounted at ${mountPoint}`);
  return mountPoint;
}

/** Unmount the workspace mounted by mountTmpdskfs, if any. */
export function releaseTmpdskfs(): void {
  if (!core.getState(StateMountPoint)) return;
  const post = path.join(actionRoot(), VendorDir, "post.js");
  if (!fs.existsSync(post)) {
    core.warning(`tmpdskfs: ${post} is missing; leaving the mount in place.`);
    return;
  }
  spawnSync(process.execPath, [post], { stdio: "inherit" });
}
