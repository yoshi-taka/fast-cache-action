# Released v0.2.0 ecosystem performance evaluation

`.github/workflows/release-perf.yml` is a dispatch-only comparison of the
released `fast-cache-action` v0.2.0 distribution against
`actions/cache` v6.1.0 across real dependency/build caches and four hosted
runner platforms. It checks out both action distributions on the runner at
the exact release commits; it does not build or use the current branch for
the archive implementation.

Each condition runs on one disposable VM with alternating order over rounds:

- Round 1: fast save, upstream save; upstream restore + build + test, fast
  restore + build + test.
- Round 2 (and later): reversed save/restore order.

Timed spans:

- **Save**: direct invocation of each distribution's `dist/save-only` entry
  point with the runner's cache service credentials.
- **Restore**: direct invocation of each distribution's
  `dist/restore-only` entry point from an empty cache directory.
- **Install + build**: the ecosystem's dependency-install and build commands
  after restore, with offline/local flags so a broken or incomplete cache is
  visible. The cache directory is cleared before every restore; unrelated
  build outputs live outside the cached path.
- **Test**: the repository-specific smoke/unit test run after each build.

The cached path is always `${{ runner.temp }}/cache`, with only the target
ecosystem cache inside it. Cache sizes are read from the GitHub Actions cache
API before the entries for the condition are deleted. The uncompressed file
count and byte size are measured before saving, so archive/source compression
ratios are derived from the same content that both actions saved.

## Targets

| Ecosystem    | Repository                                         | Cached target                              |
| ------------ | -------------------------------------------------- | ------------------------------------------ |
| `go`         | `grpc/grpc-go`                                     | `GOMODCACHE`                               |
| `npm`        | `axios/axios`                                      | npm cache (`NPM_CONFIG_CACHE`)             |
| `pnpm`       | `vitejs/vite`                                      | pnpm content-addressable store             |
| `rust`       | `BurntSushi/ripgrep`                               | `CARGO_HOME` registry + `CARGO_TARGET_DIR` |
| `python`     | `psf/requests`                                     | uv cache (wheels/metadata)                 |
| `java`       | `spring-projects/spring-petclinic`                 | `GRADLE_USER_HOME`                         |
| `ruby`       | `fastlane/fastlane`                                | Bundler install path                       |
| `c`          | `facebook/zstd`                                    | `CCACHE_DIR`                               |
| `playwright` | generated Playwright 1.66.1 Chromium smoke project | `PLAYWRIGHT_BROWSERS_PATH`                 |

Repository commits are pinned in `eval.sh`. The Playwright condition uses a
minimal generated project because the measured target is the browser cache
distribution itself, not repository source.

## Dispatch

The workflow is registered on the default branch and can be dispatched on a
branch containing the harness:

```sh
gh workflow run release-perf.yml --ref <branch> \
  -f ecosystems=go,npm,pnpm,rust,python,java,ruby,c,playwright \
  -f platforms=linux-x64,linux-arm64,macos,windows \
  -f rounds=2 -f max_parallel=4
```

Artifacts contain per-condition `result.json` (events, cache API sizes,
metrics, expected/restored stats, host fingerprint) and a combined
`report.md` / `summary.json`. Each condition deletes its cache entries after
collection, and the cleanup job removes any entries left by failed jobs.

The completed v0.2.0 evaluation is recorded in
[`bench/history/v0.2.0-release-eval.md`](../history/v0.2.0-release-eval.md).

## Targeted diagnostics

`release-perf-diag.yml` and `bench/release-eval/diag.ts` isolate the v0.2.0
defeat conditions:

- `playwright`: macOS save variants (zstd level 1/3/5, threads, upload block
  size and concurrency, sync read), upload-only comparison on one fixed
  archive, and per-file compression sampling.
- `pnpm`: Linux arm64 store hardlink/inode structure, native walker/encoder
  coverage, nlink=1 copy comparison, JS fallback comparisons.
- `python`: six independent macOS VMs repeating the alternating restore test.

Dispatch with `gh workflow run release-perf-diag.yml --ref <branch> -f
suites=playwright,pnpm,python`. The `fast_source=branch` input runs the
dispatched branch's built `dist/` instead of the v0.2.0 tag for fix
validation. Findings and fixes are recorded in
[`bench/history/v0.3-perf-investigation.md`](../history/v0.3-perf-investigation.md).

## All-condition physical floors

`release-perf-diag.yml` also has a `floor` suite. It warms the target cache
with the normal `eval.sh` flow and then measures four lower bounds on the same
VM using the branch source (`bench/release-eval/floor.ts`):

- `localArchive`: the exact streamed save archive pipeline into a discard
  sink (no upload).
- `uploadOnly`: reserve + 4 MiB × 8 block upload + finalize of one prebuilt
  archive (no archive production).
- `downloadOnly`: v2 lookup + signed-URL connect + ranged/single download
  drained without decompression or extraction.
- `localExtract`: local archive read + decompression/framing + `TarExtractor`
  into an empty cache path (no network).

The job matrix defaults to all 9 ecosystems × 4 platforms = 36 conditions with
two rounds each. The workflow inputs `floor_ecosystems`, `floor_platforms`,
`floor_rounds` (1-3), and `floor_max_parallel` can narrow or tune a run:

```sh
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=floor -f floor_rounds=2 -f floor_max_parallel=8
```

Artifacts are `floor-<ecosystem>-<platform>-<attempt>` containing
`floor-results/result.json`. `bench/release-eval/floor-report.ts` combines
those artifacts with the v0.2.0 baseline artifacts to print the floor/target
comparison. Keys use the `diag-` prefix so the workflow cleanup job removes
leftover entries.

## Stream frame splitting comparison

`src/archive/streamFrames.ts` adds an experimental path that consumes the
ordinary ordered tar byte stream and cuts it into independent zstd frames
without depending on a tree's top-level child count. Each frame is compressed
by its own zstd process (`-T1`, bounded frame concurrency) and emitted in
archive order; the concatenated decompressed bytes are identical to the
single-stream archive, so tar order, PAX names and hardlinks are preserved and
the existing framed restore reader can consume it. The feature is off unless
one of these env vars is set:

- `FAST_CACHE_STREAM_FRAME_MIB`: fixed target in MiB (`16`, `32`, `64`, `128`,
  ...), `dynamic`, or `0`/`off` to keep the current path.
- `FAST_CACHE_STREAM_FRAME_BYTES`: explicit byte target (tests/diagnostics).
- `FAST_CACHE_STREAM_FRAME_CONCURRENCY`: number of concurrent frame
  compressors (default `min(4, CPUs - 1)`).
- `FAST_CACHE_STREAM_FRAME_ZSTD_THREADS`: per-frame zstd thread count
  (default `1`).

The `frames` diagnostic suite runs `fast-single`, fixed `16/32/64/128`, the
dynamic target, and upstream `actions/cache` with the same warmed cache. It
saves, swaps the source cache aside, restores the saved entry into the empty
cache path, runs `stats-check`, and restores the source for the next variant:

```sh
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=frames -f frames_rounds=2 -f frames_max_parallel=8
```

`frames_ecosystems` and `frames_platforms` narrow the matrix like the floor
suite. Artifacts are `diag-frames-<ecosystem>-<platform>-<attempt>` containing
`diag-results/result.json`; `bench/release-eval/frames-report.ts` summarizes
the artifacts and paired deltas. The completed 36-condition comparison and
its findings are in
[`bench/history/v0.3-stream-frames.md`](../history/v0.3-stream-frames.md).

## Parallel decompression study

`src/archive/parallelFrames.ts` decodes independent framed zstd frames in a
persistent worker-thread pool (`node:zlib zstdDecompressSync`) and emits output
strictly in archive order. It is experimental and not the default restore path.
The `pdecompress` diagnostic suite keeps Save untouched: it creates single/
16/32/64 MiB archives once per condition with the current Save path, downloads
each archive to a local file, deletes the remote entry, then times:

- `A`: current single zstd decompressor + existing `TarExtractor`;
- `B`: per-frame parallel decode with null sink (discarded in worker);
- `C`: per-frame parallel decode with ordered output into `TarExtractor`.

It sweeps concurrency 1/2/4/8 and frame sizes 16/32/64 MiB:

```sh
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=pdecompress \
  -f pdec_ecosystems=pnpm,java,ruby,go,playwright \
  -f pdec_platforms=linux-x64,linux-arm64,macos,windows \
  -f pdec_rounds=2 -f pdec_max_parallel=8
```

Artifacts are `diag-pdec-<ecosystem>-<platform>-<attempt>` containing
`diag-results/result.json`; `bench/release-eval/pdecompress-report.ts` produces
the summary and per-condition tables. The completed 20-condition results and
findings are in
[`bench/history/v0.3-parallel-decompress.md`](../history/v0.3-parallel-decompress.md).

The restore action can opt into the worker pool with
`FAST_CACHE_PARALLEL_DECOMPRESS=<1..32>` (default off; single-stream archives
still use the normal path). The `restore-parallel` suite measures real
cache-service action restores of the same single/16/32/64 MiB archive with
current vs parallel concurrency 2/4, alternating order and stats-checking each
restore:

```sh
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=restore-parallel \
  -f pdec_ecosystems=pnpm,java,ruby,go,playwright \
  -f pdec_platforms=linux-x64,linux-arm64,macos,windows \
  -f pdec_rounds=2 -f pdec_max_parallel=8
```

Artifacts are `diag-restpar-*` and are summarized by
`bench/release-eval/restore-parallel-report.ts`; see
[`bench/history/v0.3-restore-parallel.md`](../history/v0.3-restore-parallel.md).

## Compression ratio study

The `compression` suite materializes the exact uncompressed tar stream once
from the warmed cache and runs zstd CLI variants through stdin with the
production default thread count:

```sh
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=compression \
  -f comp_ecosystems=pnpm,java,ruby,go,playwright \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_rounds=2 -f comp_max_parallel=8
```

Variants compare level-3 baseline with larger window logs (`wlog=24`, `wlog=27`),
long-distance matching (`--long=27`, `--long=29`) and higher strategies
(`strategy=5`, `strategy=6`). Artifacts are
`diag-comp-<ecosystem>-<platform>-<attempt>`; summarize with
`bench/release-eval/compression-report.ts`. The completed 20-condition results
are in [`bench/history/v0.3-compression-study.md`](../history/v0.3-compression-study.md); the
follow-up `longstudy` suite runs the real branch Save+Restore action with
`FAST_CACHE_ZSTD_LONG=27/28/29` and `FAST_CACHE_ADAPTIVE_COMPRESSION=0` (the
production env enables `--long=<N>` on the external zstd compressor), and
summarizes with `bench/release-eval/longstudy-report.ts`; results are in
[`bench/history/v0.3-longstudy.md`](../history/v0.3-longstudy.md).

The `frame-ldm` suite materializes raw tar once, sweeps single-stream
`--long=24..29` (similar-data distance-radius curve) and compares independent
16/32/64 MiB frames with L3 and per-frame `--long=29`:

```sh
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=frame-ldm \
  -f comp_ecosystems=pnpm,java,ruby,go,playwright,rust \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_rounds=2 -f comp_max_parallel=8
```

Artifacts are `diag-frameldm-*`; summarize with
`bench/release-eval/frame-ldm-report.ts`. Results are in
[`bench/history/v0.3-frame-ldm.md`](../history/v0.3-frame-ldm.md).

## Tar entry placement study

`src/archive/placement.ts` implements research-only tar ordering transforms
that preserve every record byte/header and enforce directory-ancestor,
duplicate-entry and hardlink target-before-link dependencies:

- `A`: baseline original archive order
- `B`: lexicographic path order
- `C`: extension grouping then path
- `D`: size bucket + extension grouping
- `E`: basename grouping (same filenames across versions/directories)
- `F`: cheap fixed-sample content MinHash-LSH clustering
- `G`: full-content content-defined-chunk MinHash-LSH clustering with
  nearest-neighbor ordering (expensive theoretical bound)

The `placement` suite materializes raw tar once and compares all placements
over level 1/3, no-LDM/`long24`/`long27`/`long28`/`long29` single-stream, and
independent 16/32/64 MiB frames (with window radius matched to frame size),
recording archive ratios and preparation-time breakdown (scan, fingerprint,
sort, rewrite):

```sh
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=placement \
  -f comp_ecosystems=pnpm,java,ruby,go,playwright,rust \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_rounds=1 -f comp_max_parallel=8
```

Artifacts are `diag-place-*`; summarize with
`bench/release-eval/placement-report.ts`.

## pnpm store structure analysis

`pnpm-structure` runs the warmed `vitejs/vite` pnpm install and analyzes the
store before any compression: file/inode counts, logical bytes, exact content
hashes (duplicate bytes by path and by distinct inode), store layout
(`files`, `dir-clone-cache`, `index.db`), extension/size distributions and
sampled MinHash-LSH similarity components.

```sh
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=pnpm-structure -f comp_ecosystems=pnpm \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_max_parallel=4
```

Artifacts are `diag-pstore-*`; summarize with
`bench/release-eval/pnpm-structure-report.ts`. Findings are in
[`bench/history/v0.3-pnpm-structure.md`](../history/v0.3-pnpm-structure.md).

## pnpm macOS cache-target comparison (A/B/C/D)

`pnpm-targets` runs fresh warm/install cycles for pnpm macOS and compares:
A full store; B store without `dir-clone-cache` (prepared after warm);
C `PNPM_PACKAGE_IMPORT_METHOD=hardlink` and `copy` (passed to pnpm install
during warm and post-restore measure); D exact-content dedup by replacing
duplicate files with hardlinks before save (`D-dedup-hardlink`), plus
`D-dedup-clone` restoring hardlinks via Node `COPYFILE_FICLONE` (APFS clone
research). Every variant runs action Save, reset, Restore, stats-check, and
offline `pnpm install` + build (and a test), recording archive bytes, restore
and install+build times.

```sh
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=pnpm-targets -f comp_ecosystems=pnpm -f comp_platforms=macos \
  -f comp_rounds=2 -f comp_max_parallel=1
```

Artifacts are `diag-pnpmtarget-*`; summarize with
`bench/release-eval/pnpm-targets-report.ts`; results in
[`bench/history/v0.3-pnpm-targets.md`](../history/v0.3-pnpm-targets.md).

## Restore tuning (identity skip and small-file path options)

`restore-tuning` saves one archive per condition and repeats restores with
variant env: baseline fresh and warm (existing identical destination),
`FAST_CACHE_FAST_PARENT=1` (cheaper parent path / Windows canonical target),
`FAST_CACHE_SYNC_EXTRACT_LIMIT=1048576`, `FAST_CACHE_WRITE_WORKERS=0/2`, and
`FAST_CACHE_SKIP_IDENTICAL=1` fresh and warm. Warm runs test repeated
restores with identical existing files; fresh runs show new-VM overhead.

```sh
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=restore-tuning -f comp_ecosystems=pnpm,npm,python \
  -f comp_platforms=linux-x64,macos,windows \
  -f comp_rounds=2 -f comp_max_parallel=4
```

Artifacts are `diag-resttune-*`; summarize with
`bench/release-eval/restore-tuning-report.ts`; results in
[`bench/history/v0.3-restore-tuning.md`](../history/v0.3-restore-tuning.md). CI-OS
ext4/rustfs full-cycle integration is summarized in
[`bench/history/v0.3-cios.md`](../history/v0.3-cios.md).

## Single-pass ordered writer (low-cost placement candidates)

`src/archive/orderedWriter.ts` is an env-gated research path
(`FAST_CACHE_PLACEMENT`) used when `createArchiveStream` builds a tar. It
collects a metadata index (native walker `encode=false` metadata on Linux,
JS metadata walk on other hosts), applies the ordering policy and streams
file bytes directly into tar headers; it never creates an intermediate raw
tar. Modes: `pass` (metadata index baseline), `dir` (local per-directory
sort by extension/basename/size), `window` (fixed entry window,
`FAST_CACHE_PLACEMENT_WINDOW`, default 128), `large` (sampled MinHash-LSH
clustering only for files ≥ `FAST_CACHE_PLACEMENT_LARGE_MIB`, default 1),
and global metadata-only controls `path`/`ext`/`sizeext`/`basename`.
`order-action` runs the real branch Save+Restore action with selected modes
and LDM windows; `ordered` compares single-pass generation time and
compression ratios without any action upload.

```sh
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=ordered -f comp_ecosystems=pnpm,java,ruby,go,playwright,rust \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_rounds=1 -f comp_max_parallel=8
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=order-action -f comp_ecosystems=pnpm -f comp_platforms=macos \
  -f comp_rounds=2 -f comp_max_parallel=1
```

Artifacts are `diag-order-*` / `diag-orderact-*`; summarize with
`bench/release-eval/ordered-report.ts` and
`bench/release-eval/action-variants-report.ts`; results in
[`bench/history/v0.3-ordered-writer.md`](../history/v0.3-ordered-writer.md) and
[`bench/history/v0.3-order-action.md`](../history/v0.3-order-action.md).

## LDM memory/speed action sweep

`ldm-memory` runs the branch Save+Restore action with `fast-l3` and
`FAST_CACHE_ZSTD_LONG=22..29` (fixed L3, adaptive off), capturing wall time,
archive bytes, process-tree peak RSS (via `ps` sampling on POSIX) and CPU
metrics from the action. Intended for Java/Ruby/Go small-window evaluation:

```sh
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=ldm-memory -f comp_ecosystems=java,ruby,go \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_rounds=2 -f comp_max_parallel=8
```

Artifacts are `diag-ldmmem-*`; summarize with
`bench/release-eval/action-variants-report.ts`; results in
[`bench/history/v0.3-ldm-memory.md`](../history/v0.3-ldm-memory.md).

## Three-way 36-condition release performance

The existing `release-perf.yml` dispatch on `research/v0.3-performance`
adds a third `candidate` arm (the dispatched branch checkout with
`FAST_CACHE_ADAPTIVE_COMPRESSION=0`, i.e. validated default hardlink/macOS
improvements with experimental opt-ins disabled) alongside v0.2.0 and
actions/cache v6.1.0:

```sh
gh workflow run release-perf.yml --ref research/v0.3-performance \
  -f ecosystems=go,npm,pnpm,rust,python,java,ruby,c,playwright \
  -f platforms=linux-x64,linux-arm64,macos,windows \
  -f rounds=2 -f max_parallel=4
```

Artifacts are `release-perf-*`; report with
`bench/release-eval/report-3way.ts`; results in
[`bench/history/v0.3-3way-36.md`](../history/v0.3-3way-36.md).
