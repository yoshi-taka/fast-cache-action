/**
 * Rebuild the bundles and fail when the committed dist/ differs.
 *
 * dist/ is the runtime GitHub Actions executes at a tag, so it has to be
 * committed on release refs. This turns the "remember to rebuild and commit
 * dist" convention into a mechanical check usable locally and in CI:
 *
 *   bun run verify:dist
 */
import * as path from "node:path";

const root = path.resolve(import.meta.dir, "..");

function run(args: string[]): number {
  const result = Bun.spawnSync(args, {
    cwd: root,
    stdout: "inherit",
    stderr: "inherit",
  });
  return result.exitCode ?? 1;
}

if (run([process.execPath, path.join(root, "scripts", "build.ts")]) !== 0) {
  console.error("build failed");
  process.exit(1);
}

const status = Bun.spawnSync(["git", "status", "--porcelain", "--", "dist"], {
  cwd: root,
  stdout: "pipe",
  stderr: "inherit",
});
const dirty = status.stdout.toString().trim();
if (dirty) {
  console.error(
    `dist/ does not match the source build:\n${dirty}\n` +
      "Commit the rebuilt dist/ together with the source change.",
  );
  process.exit(1);
}

console.log("dist/ matches the source build");
