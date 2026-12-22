# Release process

`fast-cache-action` releases are git tags `v<package.json version>` (for
example `v0.3.0`). The tag must match `package.json`; `release.yml` rejects a
mismatch before building or publishing.

## Pre-release gates

All of these must pass on the release commit before a tag is pushed:

1. `bun run typecheck`
2. `bun test` (unit, lifecycle, protocol mock, tar/zstd compatibility,
   randomized round trips, security regressions)
3. `bun run formal` (Z3, Alloy, TLA+ bounded models; see
   [formal/README.md](../formal/README.md) for scope)
4. `bun run build` followed by `git diff --exit-code -- dist` and a clean
   `git status --porcelain -- dist`: `dist/` is a tracked release artifact.
5. Smoke the actual committed entry points before rebuilding:
   `node dist/restore/index.js`, `node dist/restore-only/index.js`,
   `node dist/node/restore.js restore`, `bun dist/bun/restore.js restore`, and
   `bun run verify:release` (save + restore round-trip through a local mock v2
   service for the bootstraps, Node/Bun bundles and host standalone binary).
6. Real-service compatibility: `.github/workflows/e2e-cache.yml` runs
   upstream `actions/cache` v6.1.0 -> this action and this action -> upstream
   on Ubuntu, macOS and Windows, saving and restoring in separate jobs, plus
   the packaged-Linux round trip and large multi-block upload. Run it on the
   release branch with `gh workflow run e2e-cache.yml --ref <branch>` or wait
   for the push-to-`main` run. The release workflow calls this workflow as a
   required job (`compatibility`).
7. Build the actual release artifacts with
   `bun run scripts/build.ts --native --all` and smoke the host standalone
   binary; the release workflow does this on Linux x64 and checks the expected
   all-platform assets and SHA-256 checksums.
8. Confirm the security scope and trusted-runner limitation in
   [docs/architecture.md](architecture.md#security) are still accurate, and
   that experimental prototypes remain off the `main` release path. Historical
   experiments (native stream, native readers, E1 compression, native HTTP and
   E1C scheduling) live on `experiment/unadopted-pre-beta` and
   `e1c-spool-scheduling`.

## Tag and publish

```sh
git tag -a v0.3.0 -m "fast-cache-action v0.3.0"
git push origin v0.3.0
```

Pushing the tag triggers `.github/workflows/release.yml`:

- `verify` checks tag/version match, typecheck, tests, reproducible `dist/`
  and committed action entry points.
- `formal` runs the bounded formal checks.
- `compatibility` calls the real-service bidirectional compatibility workflow.
- `binaries` cross-compiles `linux-x64`, `linux-arm64`, `darwin-x64`,
  `darwin-arm64` and `win32-x64`, smokes the host binary, and emits
  `fast-cache-<platform>` assets plus `SHA256SUMS.txt`.
- `publish` creates the GitHub Release with those assets.

`workflow_dispatch` runs the same verification and builds artifacts but only
publishes when explicitly requested on a tag ref.

## Compatibility contract

The cached entries remain usable by upstream `actions/cache` and vice versa:
same version-hash component order, v2 Twirp/v1 artifact endpoints, v1/v2
cache-mode gating, POSIX ustar+PAX archives readable by GNU/BSD tar, and
zstd/gzip detection on restore. Cross-OS restoration requires
`enableCrossOsArchive=true`. The e2e workflow checks tree manifests, modes,
mtimes and links after both directions and asserts `cache-hit=true`.

## Distribution policy

- `/dist/` contains the tracked Node/Bun bundles and CommonJS bootstraps used
  by a repository checkout (including `uses: owner/repo@v...`).
- `/bin/` is gitignored; standalone binaries are attached to the GitHub
  Release instead of being committed.
- The bootstrap prefers a local `bin/<platform>-<arch>/fast-cache`, then the
  Bun bundle (`dist/bun/<mode>.js`), then the Node 24 bundle
  (`dist/node/<mode>.js`).

## Rollback

Republish the previous release's binaries/checksums or move the tag only after
notifying consumers; action users pinning the previous version continue to use
that tag. Do not rewrite `main` history for a failed release; fix forward with
a new patch version.
