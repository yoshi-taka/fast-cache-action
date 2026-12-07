# fast-cache-action architecture

A from-scratch, Bun-native replacement for `actions/cache`. It keeps the
GitHub Actions Cache Service (v1 and v2), cache keys, versions, state and
outputs, but replaces the archive pipeline with a streaming implementation.

## Data paths

### Restore

Small archives and non-Linux platforms stream end-to-end:

```
Cache Service metadata (v1 HTTP / v2 Twirp)
        │
        ▼
  signed download URL
        │  fetch() body
        ▼
  magic sniff (zstd / gzip / tar)
        │
        ▼
  libzstd or gzip transform
        │  128 KiB chunks
        ▼
  streaming tar parser ──► small-file write pool
        │
        ▼
  workspace, with modes/times/symlinks/hardlinks
```

On Linux, archives of 4–512 MiB decompress to a temporary tar. The parent scans
headers once to find logical entry boundaries (including preceding PAX blocks),
directory metadata and symlink paths. Four child processes then parse and
extract disjoint byte ranges:

```
fetch ─► zstd/gzip ─► temp tar
                         │ scan headers (one pass)
                         ├─ child 0: bytes [0, cut1)
                         ├─ child 1: bytes [cut1, cut2)
                         ├─ child 2: bytes [cut2, cut3)
                         └─ child 3: bytes [cut3, end)
                         │
              cross-range hardlink sidecars
              directory metadata applied last
                         ▼
                     workspace
```

A symlink scan blocks writes through symlinks created in another range. If a
child fails, the parent kills the children and rewrites the temp tar
sequentially, so a range bug cannot leave a partially restored tree.
`FAST_CACHE_RANGE_RESTORE=0` disables the range path.

### Save

```
glob resolution (Bun.Glob)
        │
        ▼
  filesystem producer ──► bounded read-ahead queue
        │                 (sync metadata, async/Bun.file or sync reads)
        ▼
  tar encoder (PAX for long paths, hardlink tracking)
        │  256 KiB batches
        ▼
  streaming zstd/gzip
        │
        ▼
  v2 Azure block upload (block list) or v1 PATCH chunks
        │
        ▼
  FinalizeCacheEntryUpload (v2) / commit (v1)
```

Compression and upload overlap. v2 uploads blocks while the tar is still being
generated; v1 uses ranged PATCH requests. The archive size is not needed until
finalize/commit.

## Compatibility

| Contract | Behaviour |
|---|---|
| Inputs | `path`, `key`, `restore-keys`, `upload-chunk-size`, `enableCrossOsArchive`, `fail-on-cache-miss`, `lookup-only`, `save-always` (accepted) |
| Outputs | `cache-hit`, `cache-primary-key`, `cache-matched-key` |
| State | `CACHE_KEY`, `CACHE_RESULT` |
| Service | v2 Twirp (`GetCacheEntryDownloadURL`, `CreateCacheEntry`, `FinalizeCacheEntryUpload`) and v1 `_apis/artifactcache` on GHES |
| Version hash | identical component order: paths, compression method, `windows-only`, salt `1.0` |
| Compression | zstd (default when upstream would choose it) and gzip; archive format is sniffed on restore |
| Archive format | POSIX ustar + PAX, GNU longname/longlink; reads upstream GNU tar `--posix` archives and writes archives GNU/BSD tar can read |
| Restore lifecycle | primary key, ordered restore keys, exact-match output, lookup-only, fail-on-cache-miss |
| Save lifecycle | post step skips an exact primary hit; reservation/finalize failures are non-fatal |
| Cache mode | `ACTIONS_CACHE_MODE` read/write gating |
| User agent | `@actions/cache-6.2.0` |

### Archive details

- Regular files, directories, symlinks, hardlinks.
- Permission bits, including executable and setuid/sticky bits.
- mtimes (seconds), including symlink mtimes via `lutimes`.
- Paths longer than 100 bytes use PAX `path`; long link targets use
  `linkpath`; large sizes/ids/times use PAX overrides.
- Hardlinks are tracked per `dev:ino`; the extractor defers unresolved links
  until the target appears.
- Files outside `GITHUB_WORKSPACE` are stored as absolute names (upstream
  stores relative `../..` names; both are accepted on restore).
- Sparse tar entries are rejected explicitly rather than silently corrupted.

### Security

- Entry targets are resolved with `path.resolve` and must be inside
  `GITHUB_WORKSPACE` or a literal prefix of the action's `path` inputs.
  This still allows caches such as `~/.cargo` or `/opt/toolcache`.
- Archive-created symlinks are recorded; any later entry whose parent is one
  of those symlinks is rejected, blocking the classic
  `symlink -> /etc; symlink/passwd` escape.
- Existing directory symlinks below a trust boundary are resolved and checked
  against the canonical allowed roots.
- `O_NOFOLLOW` / `O_EXCL` are used for file creation; existing symlinks are
  unlinked rather than followed.
- Absolute paths, `..` paths and Windows drive/UNC paths are accepted only when
  the resolved target is inside an allowed root.
- Device nodes, FIFOs and sockets are skipped.

## Concurrency and memory

- Save uses a thresholded strategy. If the root has fewer than
  `FAST_CACHE_PARALLEL_MIN_CHILDREN` (default 64) top-level entries, it uses
  one pass with synchronous small-file reads on Linux and `Bun.file` read-ahead
  on macOS/Windows. Above the threshold, top-level children are split into
  contiguous groups; child processes write tar fragments (no end blocks) and
  the parent concatenates them in order. A pre-walk records `dev:ino` for
  hardlinked files into a shared map so links can cross fragments.
  `FAST_CACHE_PARALLEL_SAVE=0` disables fragment mode.
- Fragment mode uses temporary tar fragments under `TMPDIR`; total temporary
  bytes are the uncompressed tar size. Trees with very large files usually
  have few top-level children and stay on the single-pass path.
- Extract: the parser validates entries and keeps 64 async file handles in
  flight. Files up to 256 KiB are handed to a write pool: 2 workers on Linux,
  4 on macOS, 0 on Windows (batched, transferred ArrayBuffers). Larger files
  use async handles and are flushed every 4 MiB. A global 128 MiB budget
  applies backpressure to the decompressor. `FAST_CACHE_WRITE_WORKERS`
  overrides the count.
- zstd uses Bun's libzstd binding (`node:zlib` streaming), with worker threads
  requested via `ZSTD_c_nbWorkers`.
- A full GC every 10,000 extracted files keeps RSS bounded on million-file
  trees; set `FAST_CACHE_GC_EVERY=0` to disable.
- Optional sync paths:
  - `FAST_CACHE_SYNC_READ=1` (default on Linux) uses `readFileSync` for small
    files; Linux syscalls are cheaper than promise allocation.
  - `FAST_CACHE_SYNC_EXTRACT_LIMIT=<bytes>` controls the small-file threshold
    for the write pool (256 KiB by default when workers are enabled).
- Multi-GB archives are never materialised. Peak RSS is driven by the
  concurrency budgets, not archive size.

## Distribution

`action.yml` uses a tiny Node bootstrap (`dist/*/index.js`). The bootstrap
prefers, in order:

1. `bin/<platform>-<arch>/fast-cache` — standalone `bun build --compile` binary
2. `dist/bun/index.js` — Bun bundle (no install needed when Bun is present)
3. `dist/node/index.js` — Node 24 fallback using the same streaming code

`bun run build` creates the bundles and bootstraps. `bun run build:native`
adds a binary for the host; `bun run scripts/build.ts --native --all`
cross-compiles Linux x64/arm64, macOS x64/arm64 and Windows x64.

On Bun 1.5-dev/main, `--aot` compiles the CLI ahead of time. The canary
workflow uses it (`bun run build:native -- --aot`); on the local 50k-file test
the AOT binary was 61 MiB vs 134 MiB for the JIT build and restored about 10%
faster. AOT is not enabled for the pinned 1.4.5 artifacts.

## Verification

- `bun test`: unit, lifecycle, protocol (mock v2/v1 service), compatibility
  with system tar, randomized round-trips, security.
- `bun run formal`: Z3 cache-version/padding proofs, Alloy symlink/dot-dot
  counterexamples, TLA+ tar-parser and lifecycle model checking.
- `.github/workflows/e2e-cache.yml`: real cache service, both directions,
  upstream `actions/cache` ↔ this action, on Ubuntu and macOS.
- `.github/workflows/benchmark.yml`: real GitHub-hosted runners, 300k files.

## Known limitations

- Sparse-file tar entries are not reconstructed.
- Linux, macOS and Windows are validated against the real cache service in
  both directions (upstream save → this restore, this save → upstream restore).
- On Linux, save is still limited by the JavaScript per-file read loop when
  the page cache is warm. Extraction uses parallel workers and a smaller
  archive, but raw syscall throughput is close to GNU tar on ext4/overlayfs.
- The archive size is smaller than upstream because upstream emits a PAX header
  per entry; this is valid but not byte-identical.
