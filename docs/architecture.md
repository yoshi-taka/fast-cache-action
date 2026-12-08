# fast-cache-action architecture

A from-scratch, Bun-native replacement for `actions/cache`. It keeps the
GitHub Actions Cache Service (v1 and v2), cache keys, versions, state and
outputs, but replaces the archive pipeline with a streaming implementation.

## Data paths

### Restore

Restore streams end-to-end:

```
fetch ─► magic sniff ─► libzstd/gzip ─► streaming tar parser ─► write pool
```

For archives written by this version on a large tree, each tar fragment is a
separate zstd frame preceded by a skippable byte-length header. Bun on Linux
decodes the concatenated frames in one pass; macOS and Node split at those
headers and use one decompressor per frame (Node's zstd decoder stops after the
first concatenated frame, and macOS pipelines better this way). Skippable
frames are ignored by normal zstd decoders, so the same bytes remain a valid
`cache.tzst` for GNU tar and upstream `actions/cache`.

We also measured one child process per frame on the 300k-file Linux fixture:
12.75 s versus 12.99 s for streaming, while tar took 11.13 s. It was not a
win, so parallel restore is not part of the implementation. An earlier
entry-aligned byte-range experiment was also removed (36.2 s versus 9.8 s).

### Save

```
glob resolution (Bun.Glob)
        │
        ▼
  top-level children split into contiguous groups
        │
        ├─ child 0: walk/read/encode ─► zstd frame 0
        ├─ child 1: walk/read/encode ─► zstd frame 1
        └─ child 2: walk/read/encode ─► zstd frame 2
        │
  parent: marker, root frame, fragment frames, hardlink tail, end marker
        │
        ▼
  v2 Azure block upload (block list) or v1 PATCH chunks
        │
        ▼
  FinalizeCacheEntryUpload (v2) / commit (v1)
```

Each frame is preceded by a skippable byte-length header so restore can split
the stream without scanning a decompressed tar. Compression and upload
overlap. v2 uploads blocks while frames are still being generated; v1 uses
ranged PATCH requests. The archive size is not needed until finalize/commit.
For small trees and gzip, a single streaming compressor is used instead.

## Compatibility

| Contract | Behaviour |
|---|---|
| Inputs | `path`, `key`, `restore-keys`, `upload-chunk-size`, `enableCrossOsArchive`, `fail-on-cache-miss`, `lookup-only`, `save-always` (accepted) |
| Outputs | `cache-hit`, `cache-primary-key`, `cache-matched-key` |
| State | `CACHE_KEY`, `CACHE_RESULT` |
| Service | v2 Twirp (`GetCacheEntryDownloadURL`, `CreateCacheEntry`, `FinalizeCacheEntryUpload`) and v1 `_apis/artifactcache` on GHES |
| Version hash | identical component order: paths, compression method, `windows-only`, salt `1.0` |
| Compression | zstd (default when upstream would choose it) and gzip; archive format is sniffed on restore |
| Archive format | POSIX ustar + PAX, GNU longname/longlink; reads upstream GNU tar `--posix` archives and writes archives GNU/BSD tar can read. Large zstd archives are concatenated frames with skippable frame headers and an end marker, which `unzstd`/`tar` ignore |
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
- Hardlinks are tracked per `dev:ino`. In fragment mode, a link whose target is
  written by a later fragment is emitted after all fragments so tar never sees
  a forward reference; the extractor also defers unresolved links until the
  target appears and applies directory metadata after linking.
- Files outside `GITHUB_WORKSPACE` are stored as absolute names (upstream
  stores relative `../..` names; both are accepted on restore).
- Framed archives written by this action use a fast parser: the 512-byte
  checksum loop and GNU-only `longname`/`globalPax`/sparse branches are
  skipped, while PAX `path`/`linkpath` and the normal entry types are still
  handled. Upstream archives use the full parser.
- Sparse tar entries are rejected explicitly rather than silently corrupted.

### Metadata policy

File mtimes are restored because make/ninja, Cargo fingerprints, Python
`.pyc` headers, TypeScript incremental builds and persistent bundler caches use
them. A conditional fast mode may skip file mtime only for caches known to be
content-addressed; it should not be the default. Directory and symlink mtimes
are low-risk to skip, but their saving is small compared with open/write/close.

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
  contiguous groups; child processes write independently compressed zstd
  frames. A pre-walk records `dev:ino` for hardlinked files into a shared map
  so links can cross fragments; deferred links are appended after the
  fragments. `FAST_CACHE_PARALLEL_SAVE=0` disables fragment mode.
- Frame mode keeps only compressed fragments under `TMPDIR` (not the
  uncompressed tar). Trees with very large files usually have few top-level
  children and stay on the single-pass path.
- Restore is streaming on every platform. Frame-aware splitting is used on
  macOS (better pipelining) and on Node (its zstd decoder cannot follow
  concatenated frames); Linux uses one concatenated decoder.
- Streaming extraction: the parser validates entries and keeps 64 async file
  handles in flight. Files up to 256 KiB are handed to a write pool: 2 workers
  on Linux, 4 on macOS, 0 on Windows (batched, transferred ArrayBuffers).
  Workers use one `writeFileSync` with `wx` (never follows a symlink), then
  `chmod` only for special bits and `utimesSync`. Larger files use async
  handles and are flushed every 4 MiB. A global 128 MiB budget applies
  backpressure to the decompressor. `FAST_CACHE_WRITE_WORKERS` overrides the
  count.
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
