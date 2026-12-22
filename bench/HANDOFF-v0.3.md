# v0.3.0 performance handoff

## Repository state

- Working directory: `/Users/as/var/localrepos/fast-cache-action`
- `main`: v0.2.0 plus the 36-condition evaluation harness/report
  (`bench/v0.2.0-release-eval.md`) and diagnostics workflow.
- Release candidate: `research/v0.3-performance` at package version
  `0.3.0`. Final 36-condition evaluation run `50934363729` (v0.2.0 / v0.3
  default / actions/cache v6.1.0) is recorded in
  `bench/v0.3.0-release-eval.md`; summary and cleanup in Update 5 below.
- Production `src/` contains adopted v0.3 changes only: deterministic
  adaptive L3/c8 compression, native hardlink encoding, parallel deferred
  hardlink restore, macOS zstd thread default, lightweight phases/startup
  telemetry. Unadopted prototypes (stream frames, parallel frame decode,
  ordered writer/placement, range scheduling/head streaming/adaptive hedge,
  restore opt-ins) were removed from production and archived under
  `bench/release-eval/research/`; historical result docs remain in `bench/`.
- Branch validation on the release candidate:
  `bun check --no-script`, `bun test` (192 pass / 2 skip),
  `bun run build`, `bun run verify:release`, `bun run formal`,
  and the compatibility e2e workflow pass; tracked `dist/` is rebuilt.
- Local disk is nearly full. Run additional measurements on GitHub-hosted
  runners and clean cache entries/temp files after each run.
- `/Users/as/var/localrepos/ci-os` is a separate existing repo (pre-existing
  uncommitted changes in its working tree; do not reset it). CI-OS evaluation
  uses the remote action `yoshi-taka/ci-os@instant-clone-kernel` with its
  verified prebuilt module; no local clone is required.

## Implemented on `research/v0.3-performance`

1. **macOS save compression**
   - `src/archive/compression.ts`: default zstd level 3 on all platforms
     (removed macOS large-save level 5); macOS external zstd uses automatic
     threads (`-T0`), Linux keeps `CPU count - 1`.
   - Validated on Playwright macOS: branch save 3.70–4.32 s vs upstream
     4.63–6.70 s, archive 271.3 vs 271.6 MiB.

2. **Native hardlink encoding**
   - `src/archive/walk-native.c`, `nativeWalk.ts`, `writer.ts`: the native
     Linux walker/encoder now tracks `(dev, ino)` and encodes the first
     occurrence as a regular file and later occurrences as native tar
     hardlinks (including PAX `linkpath`), instead of rejecting every
     `nlink > 1` file. Fragment children with deferred hardlinks still send
     those entries to the JS sidecar so the parent links frame remains
     complete. Fallback reason telemetry was also fixed.
   - Validated on pnpm Linux arm64: all 31,464 entries native, 0 fallback,
     save 1.71–1.89 s vs upstream 2.93–3.61 s, archive 207.6 vs 208.5 MiB.
   - Regression tests in `test/nativeWalk.test.ts`.

3. **Parallel hardlink restore + timing breakdown**
   - `src/archive/reader.ts`: independent deferred hardlinks resolve
     concurrently (default 32; `FAST_CACHE_HARDLINK_CONCURRENCY` override).
     Conflicts (same/ancestor targets, target/source overlap, duplicate
     entries) preserve archive order and serialization. Source boundary
     checks, canonical root checks, target directory checks, unlink
     replacement and inode verification remain on every item.
   - Metrics added: `finishAfterBodyMs`, `finishWriterWaitMs`,
     `finishHardlinkMs`, `finishDirMetaMs`, `hardlinkSourceMs`,
     `hardlinkSafetyMs`, `hardlinkTargetPrepMs`, `hardlinkLinkMs`,
     `hardlinkCount`, `hardlinkConcurrency`.
   - Regression tests in `test/hardlink.test.ts`.

4. **Adaptive compression sampler**
   - `src/archive/adaptive.ts`, `compression.ts`, `save.ts`: bounded
     metadata scan (default 1,024 entries) + size-weighted sample (largest
     files plus spread; 128 KiB slices, up to 3 per file, 8 files; L1/L3
     in-process estimate; prediction uses `max(compress, upload)`).
     `FAST_CACHE_ADAPTIVE_COMPRESSION=0` disables it; explicit
     `FAST_CACHE_ZSTD_LEVEL`/`_THREADS` still override the policy;
     `FAST_CACHE_ADAPTIVE_UPLOAD_MBPS` (default 60) tunes the transfer
     assumption.
   - Sampling overhead measured ~5–7 ms on pnpm/Rust, ~14–45 ms on the
     620 MiB Playwright tree. Playwright policy selected L3/all threads.
   - Tests in `test/adaptive.test.ts`.

5. **Diagnostics harness/workflow updates**
   - `bench/release-eval/diag.ts`: suites `playwright`, `pnpm`, `python`,
     `hardlink`, `cios` support; hardlink suite saves separate fast/upstream
     keys and captures timing breakdown; `EVAL_FAST_DIR` support.
   - `bench/release-eval/run.ts`: `EVAL_ORDER=ABBA|BAAB` for per-VM balanced
     order, `EVAL_FAST_DIR`, `EVAL_RUN_DIR` support; logs order in results.
   - `bench/release-eval/eval.sh`: `EVAL_RUN_DIR` support for kfs cache/build
     roots; host fingerprint now uses the run root (`RUN_ROOT`).
   - `.github/workflows/release-perf-diag.yml` (branch version) adds
     `hardlink-macos`, six-VM `python-macos-restore` with ABBA/BAAB matrix,
     and `cios-pnpm` / `cios-rust` / `cios-python` jobs mounting RustFS.
6. **All-condition physical floor suite**
   - `bench/release-eval/floor.ts` and the `floor` suite in
     `release-perf-diag.yml`: for all 36 ecosystem/platform conditions it
     measures local archive-only (exact save pipeline to discard),
     upload-only (reserve + 4 MiB×8 upload + finalize of one prebuilt
     archive), download-only (v2 lookup + connect + ranged/single drain), and
     local extract-only (exact decompression/framing + `TarExtractor`).
     `floor_*` workflow inputs select ecosystems/platforms/rounds/parallelism;
     keys use the `diag-` prefix so cleanup collects leftovers.
   - Run `50664045065` completed 36/36 (two rounds each, all stats checks
     passed, no leftover `diag-*` caches); results and per-condition table in
     `bench/v0.3-floor-measurements.md`, generated by
     `bench/release-eval/floor-report.ts` from the v0.2 baseline and floor
     artifacts.
7. **Generalized stream-frame splitter experiment (opt-in, default off)**
   - `src/archive/streamFrames.ts`: consumes the ordinary ordered tar byte
     stream and cuts it into independent zstd frames at fixed target bytes or
     a `dynamic` policy, independent of top-level directory count. Per-frame
     zstd processes (`-T1`, bounded concurrency) spool compressed frames to
     temp files and emit them in archive order with the existing skippable
     JSON frame headers; concatenated tar bytes, PAX names, hardlink and
     deferred-hardlink semantics are preserved and the existing framed restore
     reader consumes the archives.
   - Env controls: `FAST_CACHE_STREAM_FRAME_MIB` (`16/32/64/128/dynamic/0`),
     `FAST_CACHE_STREAM_FRAME_BYTES`, `FAST_CACHE_STREAM_FRAME_CONCURRENCY`,
     `FAST_CACHE_STREAM_FRAME_ZSTD_THREADS`; default unset = current path.
     `src/archive/compression.ts` exposes `saveZstdProcessArgs`/thread
     override for per-frame compressors.
   - `bench/release-eval/diag.ts` adds the `frames` suite and
     `release-perf-diag.yml` adds `frames-plan` / `frames` matrix jobs. After
     each save the suite renames the warmed source aside, restores the saved
     entry into the empty cache path, runs `stats-check`, removes the restore
     and renames the source back, keeping one remote entry at a time.
     `bench/release-eval/frames-report.ts` summarizes results.
   - A Bun custom-stdio Transform pipeline stalled on large frames (about
     >12 MiB / >48 chunks of input); fixed by spawning per-frame zstd directly
     with explicit stdin/stdout wiring. Regression test uses 16 MiB / 64
     chunks in `test/streamFrames.test.ts`; tests also cover exact tar-byte
     equality, hardlinks/PAX, awkward chunk boundaries, in-process fallback,
     env selection and protocol save/restore integration.
   - Run `50713321705` completed 36/36 conditions × 7 variants × 2 rounds
     (504 save + 504 restore samples), all `stats-check` passed, no leftover
     `diag-*` caches. Results and findings in
     `bench/v0.3-stream-frames.md`.
8. **Parallel frame decompression experiment (opt-in, restore default unchanged)**
   - `src/archive/parallelFrames.ts`: persistent worker-thread pool using
     `node:zlib zstdDecompressSync`; `feedFramedStreamParallel` parses frame
     headers and emits decoded frames strictly in archive order into
     `TarExtractor`; discard mode drops output inside the worker. Frame
     reader `ByteReader`/`readSkippable` exported from `framedRestore.ts`.
   - `pdecompress` diagnostic suite (`diag.ts`, `pdecompress-report.ts`,
     `release-perf-diag.yml`): creates single/16/32/64 MiB archives once per
     condition, downloads each to a local file once, then compares A (single
     decompressor + writer), B (parallel decode + null sink) and C (parallel
     decode + ordered TarExtractor) at 16/32/64 MiB × concurrency 1/2/4/8.
   - 20 conditions (pnpm/java/ruby/go/playwright × 4 platforms; ruby-windows
     rerun after a transient warm failure) in runs `50728861301` +
     `50731196487`: all stats checks passed. Results/findings in
     `bench/v0.3-parallel-decompress.md`.
   - Tests in `test/streamFrames.test.ts` cover ordered parallel decode,
     discard, corrupt-frame rejection and long29-window worker decode.
9. **Compression ratio study + LDM validation (opt-in)**
   - `compression` diagnostic suite (`diag.ts`, `compression-report.ts`,
     workflow): exact raw tar once per condition, zstd CLI through stdin with
     production default threads; compares L3 baseline with `wlog=24/27`,
     `--long=27/29`, `strategy=5/6`. Run `50730521423` completed 20/20
     (`bench/v0.3-compression-study.md`).
   - `FAST_CACHE_ZSTD_LONG` env appends `--long=<windowLog>` to external zstd
     save args (`compression.ts`); `longstudy` suite compares actual branch
     action Save+Restore for `long27/28/29` with adaptive disabled
     (`FAST_CACHE_ADAPTIVE_COMPRESSION=0`). Run `50735487371` completed 20/20
     (`bench/v0.3-longstudy.md`, `longstudy-report.ts`).
   - Long29 archives initially failed restore in Bun with “Frame requires too
     much memory for decoding”; fixed by setting `ZSTD_d_windowLogMax=29` in
     `createDecompressor` and the parallel worker, with regression test.
     Separate finding: adaptive sampling can flip between level 1 and 3 for
     the same tree across rounds due timed sample predictions (observed in
     the un-isolated longstudy run), adding archive-size variance.
10. **Opt-in parallel restore action integration + real-service suite**
    - `src/cache/restore.ts`: `FAST_CACHE_PARALLEL_DECOMPRESS=<1..32>` selects
      `FrameDecoderPool`/`feedFramedStreamParallel` for framed archives; default
      off keeps existing path. Single-stream archives unchanged; security/
      hardlink validation remains in `TarExtractor`; test covers env restore.
    - `restore-parallel` diag suite (`diag.ts`, `restore-parallel-report.ts`,
      workflow): saves single/16/32/64 archive once, reuses the remote entry
      across current/par2/par4 action restores, swaps source aside and
      stats-checks every restore. Run `50743952547` completed 20/20
      (`bench/v0.3-restore-parallel.md`).
11. **LDM vs frame compatibility + distance window sweep**
    - `frame-ldm` diag suite (`diag.ts`, `frame-ldm-report.ts`, workflow):
      raw tar once; single-stream `--long=24..29` sweep; independent
      16/32/64 MiB frames with L3 and per-frame `--long=29`. Runs
      `50744016670` + rust `50746426220` completed 24/24 conditions
      (`bench/v0.3-frame-ldm.md`).
12. **Research-only tar entry placement study (A–G, not wired into action)**
    - `src/archive/placement.ts`: parses raw tar including PAX/global headers,
      enforces parent-directory, duplicate-entry and hardlink-target-first
      dependencies via stable topological sort, then copies original record
      bytes unchanged into the reordered tar. Methods A baseline, B path,
      C extension, D size-bucket+extension, E basename, F fixed-4KiB-sample
      MinHash-LSH clustering, G full-content CDC MinHash-LSH with greedy
      nearest-neighbor ordering (expensive theoretical oracle).
    - `placement` diag suite + `placement-report.ts` + workflow job: raw tar
      once per condition, prepare all A–G placements with timing breakdown,
      compress across single/framed × L1/L3 × no-LDM/long24/27/28/29 grid
      (matched-window frames long24/25/26). Runs `50750830207` (smoke),
      `50753748349` (24 conditions initial) and `50755907920` (24 conditions
      with long28; 15 configs × 7 placements). Test `test/placement.test.ts`
      extracts every placed tar and verifies manifest/PAX/hardlink order.
    - Results in `bench/v0.3-placement-study.md`; module/research suite only,
      no production writer integration and unchanged `dist/`.
13. **pnpm store structure analysis (P0)**
    - `pnpm-structure` diag suite + `pnpm-structure-report.ts`: warmed pnpm
      store analysis across 4 platforms (same lockfile/pnpm 12.29.0/options):
      file/inode counts, logical bytes, store prefixes, exact content hashes
      (duplicate bytes by path and distinct inode), extension/size histograms,
      sampled 4KiB MinHash-LSH similarity components.
    - Run `50761332866` completed 4/4; found macOS-only pnpm
      `v11/dir-clone-cache` (31,293 files / 653.21 MiB = 49.9% duplicate
      bytes) explaining the 11.6% placement+long28 outlier. Report:
      `bench/v0.3-pnpm-structure.md`.
14. **Single-pass research ordered writer + action/ldm suites (P1)**
    - `src/archive/orderedWriter.ts` (env `FAST_CACHE_PLACEMENT`, default
      off): metadata index from native walker `encode=false` on Linux / JS
      walk elsewhere, dependency-safe topological ordering, direct streaming
      tar emission without intermediate raw tar. Modes `pass`, `dir`,
      `window` (`FAST_CACHE_PLACEMENT_WINDOW`), `large`
      (`FAST_CACHE_PLACEMENT_LARGE_MIB`), global controls
      `path`/`ext`/`sizeext`/`basename`. `test/orderedWriter.test.ts` covers
      all modes, PAX/hardlinks/dependencies and large grouping. Hooked into
      `createArchiveStream` only when env is set; default path/dist behavior
      unchanged.
    - `ordered` suite (24 conditions, 8 modes × 5 zstd configs, no double tar;
      run `50763029956`), `order-action` suite (real action Save+Restore with
      placement+windows; pnpm macOS run `50765523819`), `ldm-memory` suite
      (Java/Ruby/Go ×4 platforms, windows 22–29, action Save+Restore with
      tree RSS/CPU; run `50763716493`), `ordered-report.ts` and
      `action-variants-report.ts`. Reports:
      `bench/v0.3-ordered-writer.md`, `bench/v0.3-order-action.md`,
      `bench/v0.3-ldm-memory.md`.
15. **Three-way 36-condition comparison (P2)**
    - `run.ts` accepts optional candidate arm via `EVAL_CANDIDATE_DIR/ENV/REF`;
      `release-perf.yml` on `research/v0.3-performance` adds candidate
      (branch checkout, `FAST_CACHE_ADAPTIVE_COMPRESSION=0`) to v0.2.0 and
      actions/cache; `report-3way.ts` outputs arms, gap-to-50, loss>5%,
      platform/ecosystem tables and per-condition results.
    - Runs `50763668280` (34 conditions; 2 macOS jobs canceled in runner queue)
      + `50770650485` (c + playwright macOS) = 36 conditions ×2 rounds ×3
      arms. Results in `bench/v0.3-3way-36.md`.
16. **pnpm cache-target A/B/C/D + restore tuning + CI-OS (follow-up)**
    - `eval.sh` supports `PNPM_PACKAGE_IMPORT_METHOD` (passed as
      `--package-import-method` during warm and post-restore measure).
      `pnpm-targets` suite prepares A full store, B clone-cache removed,
      C import hardlink/copy, D exact-content hardlink dedup (plus D-clone via
      `FAST_CACHE_CLONE_HARDLINKS=1` APFS clone restore), runs action Save,
      reset, Restore, stats-check, offline install+build and test.
    - `src/archive/reader.ts`: opt-in `FAST_CACHE_SKIP_IDENTICAL=1`
      (size/mtime/mode existing-file skip), `FAST_CACHE_CLONE_HARDLINKS=1`
      (hardlinks restored via `copyFile` `COPYFILE_FICLONE`), and
      `FAST_CACHE_FAST_PARENT=1` (cheaper parent path + canonical Windows/
      absolute-root shortcuts), all default off. `test/restore-opt.test.ts`
      covers skip/clone/fast-parent preservation.
    - `restore-tuning` suite repeats action restores with baseline/fast-parent/
      sync-limit/workers/skip-identical fresh vs warm destinations. Reports:
      `bench/v0.3-pnpm-targets.md`, `bench/v0.3-restore-tuning.md`,
      `bench/v0.3-cios.md`, refreshed floor doc.

## Latest measurements

- **Parallel decompression (runs `50728861301` + `50731196487`,
  `bench/v0.3-parallel-decompress.md`):** B decode-only ceiling scales with
  workers: c4/c8 vs c1 median decode time −42.5%/−42.2%/−33.9% for 16/32/64
  MiB frames; B is 61–80% faster than A. C ordered parallel decode + existing
  writer improves A on 17–19/20 conditions: median speedup +16.7/+23.8/+26.9/
  +27.3% (16 MiB at c1/2/4/8), +13.9/+22.4/+19.7/+22.3% (32 MiB), +8.7/+17.1/
  +17.9/+17.5% (64 MiB). c2–4 captures most gains; c8 adds little. Big wins on
  Java (−20 to −43%), Playwright (−43 to −60%), Ruby Linux (−10 to −17%),
  Linux pnpm (−29%), Ruby/Go macOS. Exceptions: `pnpm-macos` is slower with C
  (+27% to +37%; writer/hardlink-bound), `pnpm-windows` near parity — next
  case for D (independent-entry parallel writer), not more C tuning.
- **Compression ratio (`bench/v0.3-compression-study.md`, run `50730521423`):**
  `long29` is the ratio winner: 20/20 smaller, median size saving 9.3% / mean
  11.0% vs L3 at +39% median zstd wall time. Playwright ratio 42.2–45.8% ->
  33.8–38.2% (15–22% relative reduction), pnpm macOS 25.4% -> 20.1%, pnpm
  Linux/Windows 28.6–28.9% -> 24.2–25.2%, Java 65.0% -> 61.9%, Ruby 24–25%,
  Go 25.6% -> 24.3%. Non-LDM wlog24/27 (~0.6% saving) and strategy5/6
  (~2–3% at +110/+296% time) rejected.
- **LDM actual action (`bench/v0.3-longstudy.md`, run `50735487371`, adaptive
  off):** long29 archive saving matches raw study (median 9.3% / mean 11.0%);
  Save median +2.1% / mean +2.2% (18 wins/22 losses — near parity; Playwright
  saves −5 to −8%, pnpm Linux arm −10%, pnpm macOS −4%, small/cache-bound
  conditions slower); Restore median +0.7% / mean +2.7% (17/23, no clear
  speedup; 512 MiB decoder window memory cost and 2-round noise). long27:
  Save +4.0%, Restore −3.0% with 128 MiB window and 5.1% byte saving. Keep
  `FAST_CACHE_ZSTD_LONG` opt-in; validate memory/decode cost and focused
  repeats on transfer-heavy Playwright/pnpm macOS before defaulting.
- **Adaptive compression determinism issue:** same tree flipped between level
  1 and 3 across rounds in longstudy unisolated run (and 4 conditions in the
  frames run: Go Windows, Ruby macOS/Windows, Playwright Linux arm64) because
  timed sample predictions cross the policy threshold. Fix/hysteresis needed
  before trusting adaptive as default.
- **Real-service parallel restore (`bench/v0.3-restore-parallel.md`, run
  `50743952547`):** 20 conditions, all stats-check passed. Paired vs current
  action restore on same archive: 16 MiB par2 median **+0.7%** (mean +3.5%,
  7 condition wins/6 losses/7 ties; 21/19 samples), par4 +0.3% (20/20 samples);
  32 MiB par2 median **+1.6%** (10/6, 24/16 samples), par4 −0.8% (18/22);
  64 MiB par4 −0.5% (20/20). Worst-5% sample outcomes −9% to −31%, loss>5% on
  7–14/40 samples — fails 50%-median and 5%-loss adoption targets. Real wins
  remain on extraction-heavy conditions (e.g. pnpm macOS 8.9s -> 7.0s,
  ruby macOS 2.3s -> 1.6s, Playwright Windows 2.0s -> 1.6s at 16 MiB par2),
  but network/action overhead, worker startup and ordered whole-frame output
  dominate the ~2s median restore.
- **LDM vs frame compatibility (`bench/v0.3-frame-ldm.md`, runs `50744016670`
  + `50746426220`, 24 conditions incl Rust):** independent frames at L3 lose
  ~0% ratio vs single L3, but per-frame `--long=29` retains only +1.0%/+1.9%/
  +3.9% median saving (16/32/64 MiB) versus single-stream long29 **+14.1%**
  (+9.3% on the earlier 20 without Rust). Frame archives are 6.5–13.2
  percentage points of raw larger than single long29. Window sweep shows why:
  Playwright's gain appears almost entirely between 256 and 512 MiB windows
  (41.7–43.7% -> 33.8–38.2%), Java mainly beyond 128 MiB, pnpm across all
  distances (largest at long28->29), Rust has strong local (<16 MiB) plus
  long-range similarity, Go mostly within 16 MiB. Naively combining LDM and
  independent small frames cancels the benefit for Playwright/pnpm/Java;
  tar placement/clustering or shared cross-frame context is needed instead.
- **Tar placement A–G (`bench/v0.3-placement-study.md`, run `50755907920`,
  24 conditions, 1 round):** best placement vs original order saves median
  **+2.0%** / mean **+3.5%** at single-stream L3, +1.9–2.0% on framed L3, and
  +0.9% on L1; gains are skewed (pnpm macOS 19.7%, Ruby Linux 7.7–7.9%, other
  pnpm 4.5%, Playwright 0.7–4.3%, Java 1.8–2.0%, Go 1.6–2.0%, Rust 0.4–1.6%).
  Placement + small windows recovers LDM-like size for Java (long24 62.1–62.4%
  vs unplaced long29 61.9–62.2%), Ruby (within ~0.6 pp) and Playwright at
  256 MiB single-stream (macOS 38.3% vs long29 38.2%; Linux/Windows 4–5%
  larger). Playwright 16–64 MiB independent frames remain 12.6–20.6% larger
  than long29 even after placement: huge binaries span frames and need
  cross-frame/internal long-range history. pnpm macOS is a major outlier but
  suspicious: 68,444 records / 1425 MiB raw vs ~31.5k / 694–741 MiB on other
  platforms — reproduce and explain store/layout difference before trusting
  as portable. Prototype preparation cost is 272–288 ms (B–E), 374 ms (F; only
  ~40 ms fingerprint), 1928 ms (G; 1577 ms full-content scan) over 629 ms raw
  creation; almost all method cost is the second full tar scan/rewrite, so
  streaming-compatible integration and real-service Save/Restore/memory
  checks are required before any production use.
- **P0 pnpm structure (`bench/v0.3-pnpm-structure.md`, run `50761332866`,
  4 VMs):** same lockfile/pnpm 12.29.0/install options; Linux/Windows stores
  are ~640–687 MiB / ~31.2k files with 0–0.7% exact duplicate bytes, while
  macOS has 1,308 MiB / 62.5k files because pnpm created
  `v11/dir-clone-cache` (653.21 MiB, 31,293 files) duplicating `v11/files`
  content (another 31,206 files). No hardlinks (`unique inodes == files`);
  27,233 exact duplicate groups / 31,296 extra files / **49.9% duplicate
  bytes**; 93.6% of files / 98.7% of bytes in similar components (max 361)
  vs 0.5–0.6% / 0.7–2.3% elsewhere. Largest duplicate pair is 147.1 MiB
  `workerd`; 16–32 MiB has 8 files (163.5 MiB total), 128–256 MiB 2 files
  (294.2 MiB total). Ordering groups clone-cache copies next to originals,
  and long28's 256 MiB window spans the 147 MiB pairs/clusters; hence D/F/G
  reach 11.6–11.9% at long28 while long24 can only reach 17.2–22.7%.
  Root cause is pnpm's macOS clone-cache store layout; direct detection/
  dedup of clone-cache/duplicate content would be far cheaper than long28+sort.
- **P0/P1 real-service pnpm macOS reproduction (`bench/v0.3-order-action.md`,
  run `50765523819`, independent VM, 2 rounds):** `FAST_CACHE_PLACEMENT=sizeext`
  + `FAST_CACHE_ZSTD_LONG=28` produced 165.5 MiB vs 361.9 MiB L3 baseline
  (−54.3% archive size; exactly 11.6% of raw), stats-checked restores passed.
  Cost: Save 17.0 s vs 12.4 s (+36.6%), Restore 11.7 s vs 14.1 s (−16.4%),
  Save RSS 573 vs 307 MiB, Restore RSS 580 vs 273 MiB. `pass+long28` gave
  identical bytes to plain long28 (lossless metadata pass) but Save 21.9 vs
  13.2 s (+66%) on 68k macOS entries; `dir` gave +0.1% size at 20.0 s;
  `large1+long28` reached 198.1 MiB (−45.3%) with Save 17.7 s / Restore
  11.3 s. Not an adoption recommendation for pnpm macOS; direct clone-cache
  dedup is the right fix.
- **P1 single-pass ordered writer (`bench/v0.3-ordered-writer.md`, run
  `50763029956`, 24 conditions, 8 modes ×5 zstd configs, no double tar):**
  directory-local `dir` and `window128` are neutral/slightly negative
  (median 0.00% vs native; Rust up to −1.8%); `large0.25` (≥256 KiB sampled
  content LSH only) is the best low-cost heuristic: median saving vs native
  +1.54% L3, +1.86% long24, +1.56% long27, +0.41% long28; L3 ecosystem
  medians Playwright +2.5%, Ruby +1.9%, Java +1.5%, Go +1.2%, pnpm +0.7%,
  Rust 0% (can regress Rust long24 −1.0% / macOS long28 −1.8%). `sizeext`
  reproduces offline D (pnpm macOS long28 11.6%); `basename` reproduces E.
  `large0.25` reads only 16 KiB/file for large files. Overhead: on Linux
  x64/arm64 (native C encoder active), metadata+JS streaming adds median
  +69–88% generation and +48–59% write time vs native; `large0.25` sample cost
  is negligible over metadata pass. On macOS/Windows (existing async JS
  writer) ordered is 16–51% faster except pnpm macOS (68k entries, ~2x slower).
  Preserving native walker speed on Linux requires moving ordered emission
  into C/native encoder, not another JS pass.
- **P1 LDM memory/speed Java/Ruby/Go (`bench/v0.3-ldm-memory.md`, run
  `50763716493`, 12 conditions ×9 windows, action Save+Restore):** Go gets
  99% of its LDM gain by long26 (64 MiB, +5.0% vs long29 +5.1%) with Save/
  Restore RSS ~217 MiB vs ~346/318 MiB at long29 (−37%/−32%) and no
  compression speed penalty; long24 (16 MiB) gives +4.1% at ~167/175 MiB.
  Ruby plateaus at long27 (128 MiB, +9.8% = long29) and since its tar is
  <128 MiB long27+ uses similar ~230–244 MiB restore RSS; long26 saves less
  (+6.0%) at ~200 MiB. Java needs long29 for full +4.8% (long26 only +1.0%,
  long27 +1.8%) at Restore RSS ~783 vs ~329 MiB L3 (long26 ~374 MiB);
  offline placement+long24 already matches long29 ratio for Java, so that is
  the path to low memory if placement is ever integrated. Action wall-time
  deltas are noisy (e.g Java long29 Save −3.9%, Go long29 Restore +15.8%
  median over 8 samples; no stable timing win), while memory/bytes are stable.
- **P2 three-way 36-condition (`bench/v0.3-3way-36.md`, runs `50763668280` +
  `50770650485`, 2 rounds, 72 paired samples/op):** candidate (`v0.3` branch
  fixed L3, adaptive off, experimental opt-ins off) vs actions/cache:
  **Save median −45.3% (gap 4.7 pts to 50%; 71/72 wins, >5% loss 1.4%, P95
  −16.9%), Restore −34.7% (gap 15.3 pts; 71/72, loss 1.4%, P95 −11.1%),
  Restore+install/build −15.1% (gap 34.9 pts; 65/72), full cycle −22.6% (gap
  27.4 pts; 69/72)**. v0.2.0 vs actions/cache: Save −44.1%, Restore −33.4%,
  Restore+install/build −12.5%, full cycle −16.8%. Candidate vs v0.2 median
  Save −2.9% (40/32), Restore −1.8% (40/32), restore+install −0.7%, full
  −1.7%; gains concentrated macOS Save (−21.3% platform median) and Linux
  arm (−4.9%) while Linux x64/Windows Save slightly worse (+0.9/+1.3%);
  candidate vs v0.2 tail losses >5% are 19.4% Save / 26.4% Restore and
  `macos ruby` Save +77% outlier. Candidate archive total 4,630.5 MiB vs
  v0.2 4,591.5 (+39 MiB, all macOS due v0.2 level5→L3) and upstream 4,645.0.
  Windows Save already exceeds 50% (−57.0%), but Restore lags by 5.3 pts there
  and 15.3 pts median overall; macOS/c/Playwright/Python Save still need
  16–21 pts.
- **P0 pnpm cache-target A/B/C/D (`bench/v0.3-pnpm-targets.md`, run
  `50800848077`, pnpm-macos, 2 rounds, restore+install+build+test):** A
  full store 62,500 files / 1308 MiB → archive 361.9 MiB, Restore 14.6 s,
  install+build 8.6 s, Total 23.2 s. B remove clone-cache → 655 MiB / 193.5
  MiB, Restore 7.87 s (−46%), install+build 14.5 s (+68%), Total **22.4 s
  (−3.5%)**. C import hardlink/copy → archive 193.4 MiB, Restore 9.4–9.8 s,
  install+build 17.3–18.3 s, Total **28.1/26.7 s (+21/+15% worse)**. D exact
  dedup hardlink → archive 175.7 MiB (−51.5%), Restore 18.3 s (31k hardlink
  entries), install+build 11.0 s, Total **29.3 s (+26%)**, plus 16–20 s hash
  + 18–21 s link preprocessing per round; D-clone (APFS) Restore 15.7 s,
  Total 27.8 s (+20%). All stats/build/test pass. Conclusion: excluding
  clone-cache speeds restore/transfer but pnpm install regenerates it and
  loses the gain; C/D regress end-to-end; keep A and make any B/C/D explicit
  pnpm-specific opt-in, never implicit exclusion.
- **P0 restore tuning / identity skip (`bench/v0.3-restore-tuning.md`, runs
  `50802043290` + `50817007054`, 9 conditions npm/pnpm/python ×
  linux-x64/macos/windows, 2 rounds, warm-destination vs fresh):** matched
  median deltas vs baseline fresh: fast-parent +0.7%, sync-limit 1 MiB −1.2%
  (noise), workers0 +2.2%, workers2 +3.6% — defaults already best.
  `FAST_CACHE_NATIVE_WRITE=1` on pnpm-macos was 15.8 s vs 10.6 s baseline
  (+51.5% slower, 2 samples on macos-15) — leave off. `FAST_CACHE_SKIP_IDENTICAL=1`
  on fresh destination +3.9% (extra lstat, 0 skipped); on warm identical
  destination −11.7% pooled matched delta and large for file-heavy stores:
  pnpm-macos 16.7→7.0 s (−58%; earlier macos run 11.6→3.25 s = −72%),
  pnpm-windows 6.32→1.38 s (−78%), pnpm-linux 2.18→1.71 s (−22%),
  npm-windows −16%; flat/noisy for small download-bound caches. All
  stats-check pass; check is metadata-only (size/mtime/mode), so opt-in only,
  no fresh-VM benefit. Small-file path/worker/native-writer knobs do not close
  the remaining 23.4% Restore gap; next gain must come from work elimination
  in transfer/decompress/extract (or native C/native addon outside JS).
- **P2 CI-OS integration (`bench/v0.3-cios.md`, run `50806023924`,
  branch `a762605` vs actions/cache v6.1.0, 2 rounds, ext4 vs rustfs):**
  full cycle (save + restore + offline install/build + test) fast wins
  upstream on pnpm ext4 −26.4% / rustfs −19.6%, Rust ext4 −43.5% / rustfs
  −42.2%, Python rustfs −24.2% (Python ext4 noisy −6.8% with one 994 ms
  restore outlier; round2 −28.5%). Restore+install/build fast wins pnpm
  −17.9%/−12.1%, Rust −33.6%/−29.7%, Python rustfs −11.1%. RustFS adds ~1 s
  pnpm install/build and ~0.1–0.2 s Rust versus ext4; fallback false and
  both filesystems confirmed. Fast remains faster than upstream on both.
- **Hardlink restore (6 VMs × 2 rounds, balanced ABBA/BAAB):** fast restore
  median 2.47 s vs upstream 3.06 s; 11/12 wins; paired median −18.1%,
  mean −19.8%; restore+build 10/12 wins. ABBA 6/6 wins (−18.1% median),
  BAAB 5/6 (−15.4% median; single outlier fast 4,858 vs 3,265 ms).
  Breakdown mean: `finishAfterBody` 323 ms (was 583–933 ms), writer drain
  15.7 ms, hardlink wall 220 ms, dir metadata 45.8 ms. Concurrency sweep:
  c1 hardlink 350–653 ms, c8 125–222 ms, c32 132–194 ms, c64 128–219 ms.
- **CI-OS preliminary (2 rounds, ext4 run before kfs on same VM):**
  fast wins upstream on both filesystems for pnpm, Rust and Python.
  RustFS was not uniformly faster: pnpm kfs save/restore was slower,
  Rust mixed, Python small cache similar/slightly faster. `findmnt`
  confirmed `rustfs`; `fallback: false`, `module-source=prebuilt`.
  The old CIOS result `host.json` still says ext4 because the host-dir fix
  was committed after that run; a fresh run will record `rustfs`.
- **P2 floor refresh (`bench/v0.3-floor-measurements.md`, runs `50806023924`
  + `50817007054` + `50811217863`):** full 36-condition physical floors
  refreshed on the current branch against the three-way v0.2 baseline
  (2 rounds; 35-condition run concurrent with CI-OS jobs, pnpm-macos rerun on
  macos-15 after queue cancellation). Save floor ≤ target 17/36 (earlier
  50664045065: 19/36), Restore 22/36 (was 25/36), Restore+install/build 8/36
  (was 6/36); median additional reduction still needed vs v0.2 fast: Save
  29.8% (was 30.6%), Restore 29.7% (was 26.5%), restore+work 43.5% (was
  42.9%). Upload floor exceeds Save target 17/36; download floor exceeds
  Restore target 13/36; local extract 3/36; local archive 3/36. Component
  medians: localArchive 787 ms, uploadOnly 1,368 ms, downloadOnly 901 ms,
  localExtract 747 ms, work floor 4.77 s. pnpm-macos floor: archive 7.72 s,
  upload 6.24 s, download 6.65 s, local extract 9.34 s, work 7.04 s, total
  floor 16.6 s vs target 12.6 s. Network/IO floors are noisy between runs;
  recheck close cases with isolated VMs before treating any count as exact.
- **Stream frames (run `50713321705`, `bench/v0.3-stream-frames.md`):**
  generalized byte-stream framing works on all 36 conditions (all restores
  verified) but the current implementation loses on save: median paired
  deltas vs single stream are +9.7% (16 MiB), +14.6% (32), +15.8% (64),
  +22.4% (128), +11.7% (dynamic); multi-frame subset +12.8% to +30.6%.
  Archive bytes differ by <=+0.1%. Restore with the existing non-parallel
  decoder is near noise (-1.7% at 32 MiB, -1.3% at 64, +0.5% at 16). Overhead
  comes from per-frame process spawn, disk spool (~full archive written/read)
  and waiting for a whole frame before upload starts; single-stream zstd
  already uses multi-thread on 4 vCPU. Dynamic targets were nondeterministic
  across hosts due bounded scan order (e.g. pnpm-linux-x64 16 MiB / 47 frames,
  pnpm-macos 16 MiB / 90 frames -> 19.0s vs 14.3s single). Default stays
  single-stream/off.

## Latest update (2026-12-21, commit e58c550 + docs)

- **Save target reached (with tradeoff):** branch `e58c550` changes the
  default zstd fallback/adaptive compressible level to **2** (deterministic:
  L1 only when sampled L3 ratio >= 0.95, otherwise L2; timing flip removed)
  and default upload concurrency to **16** on non-Windows (Windows 8).
  Three-way runs `50871432002` + `50876935062` (36 conditions x 2 rounds,
  full report `bench/v0.3-3way-l2.md`): **Save median -51.4%, 71/72 wins,
  loss>5% 1.4% (P95 -17.2%)** — reaches the 50% goal. Mean archive size
  **4815.6 vs upstream 4645.6 MiB (+170 MiB, +3.7%)**; Restore median
  -28.8% (68/72 wins, loss>5% 4.2%) vs old -34.7% (71/72). If smaller
  archives / 71/72 Restore wins are mandatory, keep L3 default; details
  and local/upload evidence in `bench/v0.3-save-upload.md`.
- **Upload-only matrix (`50868388028`, Linux 256 MiB, 8 rounds):** 4 MiB x 16
  upload median 286 ms (896 MiB/s) vs 4 MiB x 8 406 ms with an 8.5 s slow-shard
  outlier; 32/64 and 8 MiB blocks slower/tailier. See
  `bench/v0.3-save-upload.md`.
- **Local archive study (`50869640690`):** L1/L2 cut localArchive 21-41%
  on large caches (Java +1.5% bytes for L2, Playwright/pnpm +4-6%, Python
  +3-4%); LDM long29 is 7-54% slower locally despite smaller bytes; thread
  sweeps and mac sync-read/native-walker had no stable gain.
- **Restore A-E + upstream baseline, all 36 (`50869640690`,
  `bench/v0.3-restore-stages.md`):** current fast restore reaches 50% target
  on only 2/36; free-write cold-action estimate A_free reaches 17/36
  (network/action floors block the rest); hot-process download+decompress
  floor B/C reaches 34/36 (failures playwright-macos, rust-linux-arm64 C);
  tmpfs local extract E reaches 35/36 (pnpm-windows extraction alone too
  slow). Extract optimization alone is futile on the 19 A_free>target
  conditions.
- **Native small-file (`50861747526`, `bench/v0.3-native-smallfile.md`):**
  old +51.5% `FAST_CACHE_NATIVE_WRITE` result was network/run variance
  (native r1 download 17.4 s vs 8.7 s baseline; compile only 18-41 ms;
  steady-state native parity/slightly faster); C/dirfd no reliable win;
  metadata setting costs ~20%; path validation not bottleneck. Keep native
  write off.
- **RustFS Rust size anomaly (`50861747526`, `bench/v0.3-rustfs-diff.md`):**
  ext4/RustFS file sets, hardlink/duplicate topology and fixed L3 sizes
  match within 0.03% (130.8 MiB both); 146.6 MiB was adaptive choosing L1
  on both. Fix adaptive determinism before enabling adaptive default
  (already fixed in `e58c550`).
- **pnpm macOS cache target:** keep A (full store); B/C/D already rejected
  end-to-end (`bench/v0.3-pnpm-targets.md`), any exclusion/dedup stays
  explicit opt-in/documented recommendation.

## Update 2 (later 2026-12-21): L2/c16 separated; cold-start decomposed

- **L2 default reverted; upload concurrency default back to 8.** L3-c8
  remains the default (deterministic adaptive chooses L1 only when L3 is
  incompressible; it no longer flips to L1 on Rust or defaults to L2).
  See `bench/v0.3-save-restore-matrix.md` (run `50885136123` +
  python-macos `50889945239`, all 36 conditions x 2 rounds):
  L3-c8 Save -46.7% / Restore -36.4%; L3-c16 -47.3% / -36.1%; L2-c8
  -48.5% / -35.0%; L2-c16 -53.1% / -38.6% (restore ignores upload
  concurrency; L2-c16 restore better than L3 is shard/2-round noise and
  conflicts with the 3-way L2 Restore loss). B alone does not reach 50%;
  L2 costs +4% archive bytes. Weighted Save+N*Restore medians: L3-c8
  -41.3/-39.6/-37.8% and L2-c16 -47.0/-41.9/-38.9% for N=1/3/10; keep
  L3/c8 default, expose L2 only as opt-in for save-heavy/low-repeat jobs.
- **Restore cold-start fixed cost (`bench/v0.3-restore-coldstart.md`,
  run `50884785627` + netprobe `50886079005`):** startup spawn→metrics
  begin median 52.4 ms with Node bootstrap vs 20.3 ms direct Bun (saves
  ~32 ms); Node fallback bundle is 1.5-4x slower extracting large caches.
  Cold lookup 103.3 ms + connect 163.7 ms dominate before extraction;
  response headers ~162 ms, first chunk +1 ms, extract starts +0.5 ms,
  first file entry +40 ms; post-body EOF→finish 18 ms and exit ~18 ms
  (file-heavy pnpm-macos finish 364 ms). Netprobe: blob DNS/TCP/TLS on
  linux-x64/arm64/windows/macos = 158/98/102/25 ms total; cache TLS
  121/92/76/22 ms; early preconnect saves ~19 ms median on lookup.
  **Next P0:** speculative blob-shard preconnect during lookup and reuse of
  the matched socket for the initial download request (targets 50-150 ms
  Linux/Windows, ~20 ms mac); direct Bun/native avoids 32 ms bootstrap.
- **Restore A-E all 36:** current A reaches 50% on 2/36; A_free 17/36;
  hot download+decompress C 34/36; tmpfs extract E 35/36; cold action/API/
  network floors block extractor-only work on 19/36
  (`bench/v0.3-restore-stages.md`).

## Update 3 (latest 2026-12-21): archive-level L2/L3 restore, host prediction, transfer structure

- **Default remains L3/c8 provisionally.** Archive-level split run
  `50900361631` (16 conditions; L3/L2 generated once with upload c8 fixed,
  restored on 2 independent VMs x 3 alternating rounds/level; upload
  concurrency completely removed): 29 paired VM samples, all-condition
  median delta L2 vs L3 **-1.28%** (mean -1.12%); for +4-5% archive bytes
  subset median **+1.68%**, mean +1.34%; >=5% subset median +2.58%. Per
  condition spread -17.5%..+14.2% even for c with 0% bytes. The earlier
  3-way L2 Restore -5.9 pts was mostly run/shard noise, and the matrix's
  apparent L2 Restore gain was also noise; working estimate is ~1-2%
  Restore penalty for 4-5% larger archives. L2 remains opt-in for
  save-heavy/low-repeat jobs (`bench/v0.3-archive-level-restore.md`).
- **Blob host prediction / TLS reuse (`50892512388`, netprobe + 48-key
  probe):** no deterministic pre-lookup host identifier found: 48 keys
  produced 18 shards; top 8 observed hosts cover 65%, old 16-host list ~90%;
  weighted random assignment. Bun `node:tls` session resumption is not
  working (`isSessionReused=false`, no meaningful handshake gain). Keep-alive
  connection reuse works and is much faster on the second request (same
  local port; e.g. linux-x64 blob 134 -> 29 ms). Do **not** adopt speculative
  blob preconnect with 120 ms waits; if experimented, limit to a few
  candidates and only use sockets already ready.
- **Transfer time structure (`bench/v0.3-transfer-structure.md`,
  `50900361631` 138 range-based restores):** initial range headers slower
  than follow ranges in 92.8% of restores (p50 195 vs 114 ms); per-range
  throughput p10/p50/p90 7.3/30.6/134.5 MiB/s; consumer stalls waiting for
  in-order ranges p50 184 ms / p90 2.2 s, with later ranges already ready in
  up to 7 stalls (p90); remaining action work after last network byte p50
  287 ms / p90 664 ms. Network and extraction already overlap heavily; large
  file-heavy caches become extraction-bound before download finishes.
- **Cold-start decomposition docs:** `bench/v0.3-restore-coldstart.md`
  covers startup 52.4 ms Node vs 20.3 ms Bun direct, cold lookup 103 ms +
  connect 164 ms, no connect->extract gap (0.5 ms), netprobe DNS/TCP/TLS,
  host/TLS/reuse findings.

## Update 4 (latest 2026-12-22): range scheduling variants B/C/D/E/F

- **Order wait vs slow-line separation (138 restores, 50900361631):** all
  522 stall events had already started before the consumer waited (queue wait
  0 ms). Event-sum totals: wait 102.6 s; HOL (later ranges already complete)
  61.7 s = 60.1%; net/slow-line 40.9 s = 39.9%. Per-restore stall P50/P90
  184/2200 ms; HOL 80/1284 ms; net 103/746 ms. pnpm-macos median wait 2405 ms
  = 763 HOL + 1600 net, so 50% wait reduction needs slow-range remainder too.
  See `bench/v0.3-transfer-structure.md`.
- **Implemented experimental variants in `src/cache/ranges.ts`
  (`openRangesScheduled`, gated by `FAST_CACHE_RANGE_VARIANT`; default path
  unchanged):** B small initial 512 KiB; C first 2 ranges 1 MiB; D consumer
  lookahead (default 4); E abort+split unreceived remainder with reserved
  helper slots and no duplicate bytes; F bounded hedged GET of unreceived
  remainder (max 4 total / 2 concurrent / 1 per range; actual duplicate cap
  min(5%,16 MiB); first complete wins, loser aborted). All follow/split/hedge
  requests use strong ETag If-Match and validate Content-Range/Content-Length/
  ETag/exact bytes. Local tests in `test/ranges.test.ts`; synthetic delayed
  server benchmark `bench/range-variants-local.ts` + table in
  `bench/v0.3-transfer-structure.md`.
- **Fixed two implementation defects found by real runs:** consumed range
  buffers were retained in `entries`, doubling RSS (~0.6 GB vs ~0.3 GB);
  cleared after delivery (`b449f08`) restored RSS/A to 0.94-1.18. Hedge
  reservation is now released when a hedge wins without overlap and tracks
  actual duplicate bytes; local F dropped 473->246 ms. Report script
  `bench/release-eval/range-variant-report.ts`; suite `range-variant-restore`
  in diag.ts/workflow.
- **Independent-VM results:** run 1 screen (16 conditions, 32 paired samples/
  variant, slow_ms 300) rejected D (lookahead 4 slowed large restores, e.g.
  playwright-linux-x64 +56%, pnpm-macos +30%) and B (+6.4% p50); E/F reduced
  stall P90 to 696/675 ms (A 1310) and pnpm-macos wait, but overall Restore
  p50 was near neutral. Focused pnpm-macos combined across runs 1-4 (19 pairs/
  variant): F restore p50 -11.3% (15/19 wins), total wait -64.1% (HOL -54.3%),
  dup max 0.39%; E p50 -5.0% with total wait -16%; C -5.5%; CE/CF worse.
  Run 4 broad slow_ms 150 (16 conditions) over-hedged playwright and worsened
  P90 stall (F 1899 vs A 1676); run 5 slow_ms 300 completed 14 conditions
  (2 large mac jobs cancelled queued): E/F overall p50 -0.5%/+0.8%, A P90
  stall only 281 ms (fast network state). P95 clearly regressed in overall
  samples. Details `bench/v0.3-range-variants.md`.
- **Decision:** default remains A (current openRanges) + L3/c8; F is the most
  promising opt-in candidate for large HOL/slow-line stalls, E zero-duplicate
  alternative but sometimes worsens HOL; B/D rejected; C inconsistent. Need
  adaptive trigger (avoid hedging marginal waits) before adopting.

## Update 5 (final 2026-12-22): head streaming gate, cleanup, v0.3.0 evaluation

- **Head-range streaming (H) / adaptive hedge (HF) tested and not adopted.**
  Run `50930543437` (15 conditions; `c-macos` canceled while queued), 3
  balanced rounds, 45 paired samples/variant: H Restore p50 -1.7%, p95
  +23.3%; HF p50 -1.0%, p95 +11.3%, hedges triggered in only 3/45 restores.
  pnpm-macos improved (H -15.5% / wait -61%, HF -18.1%), and the synthetic
  delayed server showed H wait 120->43 ms, but the overall P95 gate failed.
  Per the agreed rule, hedged GET research is ended and H/HF were not
  integrated (`bench/v0.3-head-streaming.md`).
- **Unadopted production experiment code removed/moved.** Deleted tests for
  stream frames, parallel frame decode, placement/ordered writer and restore
  opt-ins; moved those prototypes to `bench/release-eval/research/`; removed
  their production hooks (stream-frame save branch, parallel-decompress
  restore branch, placement/ordered writer, skip-identical/clone-hardlinks/
  fast-parent, LDM/long29 and preconnect-all/contiguous-body toggles); removed
  range scheduling/head-streaming/hedge code from `src/cache/ranges.ts`
  (default whole-range path with telemetry remains). Production `src` now
  contains adopted v0.3 changes only: deterministic adaptive compression
  (L3/c8 default), native hardlink encoding, parallel deferred-hardlink
  restore, macOS zstd thread default, and lightweight startup/phase telemetry.
  Package version is 0.3.0; tracked `dist/` rebuilt; research docs remain.
- **Full 36-condition final evaluation (run `50934363729`, report
  `bench/v0.3.0-release-eval.md`).** All 36 conditions (two rounds, 3 arms:
  v0.2.0, v0.3.0 candidate default env `{}`, actions/cache v6.1.0); 34
  completed in the first attempt and the 2 queued macOS jobs were rerun
  successfully. Candidate vs actions/cache:
  - Save: 72/72 wins, loss>5% 0%, **median -41.5%**, P95 -14.3%.
  - Restore: 72/72 wins, loss>5% 0%, **median -30.8%**, P95 -7.6%.
  - Restore+install/build: 66/72 wins, loss>5% 4.2%, median -15.4%, P95 +2.5%.
  - Save+restore+install/build: 69/72 wins, loss>5% 4.2%, median -22.8%,
    P95 -2.7%.
  - Mean cache size 134.9 MiB vs upstream 135.4 MiB (total 4587.7 vs
    4602.6 MiB), meeting the smaller-archive comparison.
  - Candidate vs v0.2.0: Save median -3.3% (macOS -19.5% from zstd threads),
    Restore +0.8% median (near parity; P95 noise +21.7%), full cycle -0.3%.
  The 50% Save/Restore targets are not reached with L3/c8 default; L2 opt-in
  remains the documented save-heavy tradeoff. Release gates `bun check
  --no-script`, `bun test` (192 pass/2 skip), `bun run build`,
  `bun run verify:release`, `bun run formal` all passed on `e27d49c`/release
  commit.

## Update 6 (post-v0.3.0): install/build loss isolation

- Re-measured the six v0.3.0 `Restore + install/build` losses on independent
  VMs with alternating AB (v0.3 vs actions/cache), AA (official vs official
  on the same VM), and AB-settled (`sync` + 5 s) modes; run `50964031693`
  (22/22 jobs success), detailed results in `bench/v0.3-postrestore-losses.md`.
  Workflow `.github/workflows/release-perf-losses.yml`, report
  `bench/release-eval/loss-report.ts`, split timing/internal volume in
  `eval.sh`/`internal.ts`, metadata+hardlink digest in `stats.ts`/`run.ts`.
- **No Fast-Cache-caused slowdown found; no production fix made.** AB build1
  median delta -0.3% (range -15.2..+7.0) matches official AA median -0.3%
  (range -10.2..+4.6); restore remained faster in 20/20 AB pairs (median
  -27.3%). All 88 restored samples matched pre-save metadata and hardlink
  digests; internal processing volumes were identical (Go 4,647 GOCACHE files
  / 521,773,115 B / 743 packages, npm node_modules/lock/added package counts,
  Gradle 5/5 tasks and 109/3,157,917 B classes, ccache hit/miss counts).
  Repeat builds on the same restored tree (build2: AB/AA median +0.2%) and
  `sync`+5 s settled runs (c +0.5%, go +0.7%) showed no writeback/layout
  effect. Original losses were transient build/VM variation (c configure
  outlier; Go macOS host loadavg 27-33 on 3 vCPUs; npm/java within 2-3% A/A
  noise). v0.3.0 production code/dist untouched.

## Next steps (priority order)

1. **P0 verify 50% restore reachability in the real service (currently not met)**
   - Real-service action restore with C (`50743952547`) is only +0.7–1.6%
     median on 16/32 MiB par2, with balanced wins/losses and worst-5% losses
     up to −31%; it fails both the 50%-median and ≤5%-loss targets. The local
     C gain (17–27% median) is real but action/network overhead, worker
     startup and whole-frame ordered output dominate ~2s restores.
   - Follow-up restore research (`bench/v0.3-restore-tuning.md`, `50802043290`):
     identity skip (`FAST_CACHE_SKIP_IDENTICAL=1`) adds +8.7% on a fresh/empty
     VM (extra lstat, zero skipped) and only helps warm/repeated restores
     (pooled −12.1%; pnpm-macos 11.6→3.25 s −72%, pnpm-windows −78%,
     pnpm-linux −22%; small download-bound caches flat/noisy). Small-file
     knobs are exhausted: fast-parent +3.7%, sync-limit 1 MiB +12.9%,
     workers0 +4.2%, workers2 +5.8% vs default; current defaults are best.
   - Next: Windows Save already passes 50% (−57.0%); median Restore still
     needs 15.3 points (even with current candidate, v0.2.0 baseline −33.4%),
     and Restore+install/build needs 34.9 points because shared install/build
     noise dominates P95 (+1.3%). Focus on fresh-VM work elimination:
     native syscall-batched small-file writing (Node path), faster
     decompress/extract overlap, and removing transfer bytes without
     regressing install (see pnpm targets), plus P95/loss control.
2. **P0 pnpm macOS clone-cache dedup / low-cost ordering decision**
   - Root cause identified (`bench/v0.3-pnpm-structure.md`, `50761332866`):
     pnpm 12.29.0 macOS creates `v11/dir-clone-cache` duplicating every
     `v11/files` entry (653 MiB / 49.9% duplicate bytes; 147 MiB `workerd`
     pair explains the 256 MiB long28 threshold). Real-service reproduction:
     165.5 MiB (11.6%) vs 361.9 MiB L3 (−54.3%) but Save +36.6%, Restore
     −16.4%, RSS +266/+307 MiB (`bench/v0.3-order-action.md`, run
     `50765523819`).
   - Tested A–D with restore+install (`bench/v0.3-pnpm-targets.md`, run
     `50800848077`): A full store total 23.2 s; B exclude clone-cache halves
     archive (193.5 MiB) and cuts Restore 14.6→7.87 s but install rebuilds
     the clone cache (8.6→14.5 s), total 22.4 s (−3.5%) with worse install;
     C pnpm import hardlink/copy total 28.1/26.7 s (+21/+15%); D exact dedup
     hardlink total 29.3 s (+26%) plus 34–41 s preprocessing; D-clone APFS
     total 27.8 s (+20%). Keep A; any B/C/D must be explicit opt-in or pnpm
     recommendation, never silent exclusion. Do not adopt long28+global
     ordering for this outlier; `large1` only recovers 45.3% at lower cost.
     For general ordering, move emission into the native C encoder before
     claiming native-walker speed; current metadata-index JS pass adds
     +69–88% gen on Linux and ~2x on pnpm macOS. `dir`/`window128` rejected.
     Placement is not a general 25–30% lever (23 other conditions 0.4–7.9%
     at L3; Playwright independent frames still 12.6–20.6% larger).
3. **P1 LDM/adaptive policy**
   - LDM memory sweep (`bench/v0.3-ldm-memory.md`, run `50763716493`):
     Go → long24–long26 (16–64 MiB; long26 gets 98% of long29 saving with
     −37% Save/−32% Restore RSS); Ruby → long27 plateau (128 MiB, same
     saving as long29, tar <128 MiB so same decoder bound); Java → long29
     only if full +4.8% is required (~783 MiB restore RSS vs ~329 MiB L3;
     long26 +1.0% at ~374 MiB), otherwise placement+long24 offline matches
     long29 ratio. Implement these per-ecosystem window caps only after
     fixing adaptive determinism and validating action memory on Java/Ruby/
     Go; do not enable one global long29 for all.
   - Fix adaptive sampling nondeterminism (L1 vs L3 flip across rounds on the
     same tree) with deterministic/hysteretic selection or keep disabled
     (`FAST_CACHE_ADAPTIVE_COMPRESSION=0` used for candidate). Validate the
     candidate vs v0.2 tail regressions (P95 +16.7% Save/+34.2% Restore,
     macos ruby/npm) with repeats before adopting any new defaults.
4. **P1 heavy extract/save pockets**: parallel extraction/I/O and writer
   improvements for `pnpm-macos`/`pnpm-windows` (floor local extract
   7.88s/5.92s), macOS Ruby (2.21s), macOS/Windows Java/Ruby/Go; Linux x64
   pnpm/Playwright local archive; Windows Rust walker/encoder/read path.
5. **CI-OS full-job evaluation and order separation**: updated integration
   run (`bench/v0.3-cios.md`, `50806023924`, branch `a762605`) confirms
   `host.json` records ext4/rustfs and fast beats upstream on full
   save+restore+install/build loop for pnpm/Rust on both FS and Python
   rustfs; rustfs adds ~1 s pnpm build / ~0.1–0.2 s Rust vs ext4. Remaining:
   reverse kfs-first vs ext4-first VMs; whole job including mount/test/save
   with memory/backing I/O and investigate Rust fast archive size on rustfs
   (146.6 vs upstream129.2 MiB).
6. **Adoption gate before merge** (user criteria): Save and Restore paired
   median >=50% shorter, per-condition loss rate <=5%, all 36 conditions
   compatibility/validity, smaller archive size, P95 improvement, bounded
   memory under high parallel decompression, and no single-ecosystem
   overfitting. Run full 36-condition matrix only after a promising combined
   mode is found; then typecheck/test/build/verify and merge. Main CI has a
   pre-existing official Bun Docker test failure unrelated to this branch.

## Useful dispatch commands

```sh
# Diagnostics on branch (uses branch files, fast action from branch dist)
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=playwright,pnpm,hardlink,python,cios \
  -f fast_source=branch

# All-36 physical floor suite (2 rounds, 8 concurrent condition jobs)
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=floor -f floor_rounds=2 -f floor_max_parallel=8

# Stream-frame comparison (all 9 ecosystems x 4 platforms, 7 variants)
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=frames \
  -f frames_ecosystems=go,npm,pnpm,rust,python,java,ruby,c,playwright \
  -f frames_platforms=linux-x64,linux-arm64,macos,windows \
  -f frames_rounds=2 -f frames_max_parallel=8

# Parallel decompression study (A/B/C; 5 ecosystems x 4 platforms)
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=pdecompress \
  -f pdec_ecosystems=pnpm,java,ruby,go,playwright \
  -f pdec_platforms=linux-x64,linux-arm64,macos,windows \
  -f pdec_rounds=2 -f pdec_max_parallel=8

# Compression ratio study and real-action LDM validation
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=compression \
  -f comp_ecosystems=pnpm,java,ruby,go,playwright \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_rounds=2 -f comp_max_parallel=8
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=longstudy \
  -f comp_ecosystems=pnpm,java,ruby,go,playwright \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_rounds=2 -f comp_max_parallel=8

# Real-service parallel restore validation and LDM/frame compatibility
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=restore-parallel \
  -f pdec_ecosystems=pnpm,java,ruby,go,playwright \
  -f pdec_platforms=linux-x64,linux-arm64,macos,windows \
  -f pdec_rounds=2 -f pdec_max_parallel=8
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=frame-ldm \
  -f comp_ecosystems=pnpm,java,ruby,go,playwright,rust \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_rounds=2 -f comp_max_parallel=8

# Tar entry placement study (A-G × compression grid)
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=placement \
  -f comp_ecosystems=pnpm,java,ruby,go,playwright,rust \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_rounds=1 -f comp_max_parallel=8

# P0 pnpm store structure analysis (4 platforms)
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=pnpm-structure -f comp_ecosystems=pnpm \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_max_parallel=4

# P1 single-pass ordered writer study (24 conditions)
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=ordered \
  -f comp_ecosystems=pnpm,java,ruby,go,playwright,rust \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_rounds=1 -f comp_max_parallel=8

# P0/P1 pnpm macOS real-service order-action reproduction
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=order-action -f comp_ecosystems=pnpm -f comp_platforms=macos \
  -f comp_rounds=2 -f comp_max_parallel=1

# P1 LDM memory/speed sweep for Java/Ruby/Go
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=ldm-memory -f comp_ecosystems=java,ruby,go \
  -f comp_platforms=linux-x64,linux-arm64,macos,windows \
  -f comp_rounds=2 -f comp_max_parallel=8

# P2 three-way 36-condition evaluation (v0.2.0 / v0.3 candidate / actions/cache)
gh workflow run release-perf.yml --ref research/v0.3-performance \
  -f ecosystems=go,npm,pnpm,rust,python,java,ruby,c,playwright \
  -f platforms=linux-x64,linux-arm64,macos,windows \
  -f rounds=2 -f max_parallel=5

# pnpm cache-target A/B/C/D comparison and restore tuning
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=pnpm-targets -f comp_ecosystems=pnpm -f comp_platforms=macos \
  -f comp_rounds=2 -f comp_max_parallel=1
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=restore-tuning -f comp_ecosystems=pnpm,npm,python \
  -f comp_platforms=linux-x64,macos,windows \
  -f comp_rounds=2 -f comp_max_parallel=4

# Floor refresh + CI-OS integration
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=floor,cios -f fast_source=branch \
  -f floor_ecosystems=go,npm,pnpm,rust,python,java,ruby,c,playwright \
  -f floor_platforms=linux-x64,linux-arm64,macos,windows \
  -f floor_rounds=2 -f floor_max_parallel=6

# Release v0.2.0 evaluation (main workflow)
gh workflow run release-perf.yml --ref main \
  -f ecosystems=go,npm,pnpm,rust,python,java,ruby,c,playwright \
  -f platforms=linux-x64,linux-arm64,macos,windows \
  -f rounds=2 -f max_parallel=4
```

Key docs: `bench/v0.3-perf-investigation.md`,
`bench/v0.3-floor-analysis.md`, `bench/v0.3-floor-measurements.md`,
`bench/v0.3-stream-frames.md`, `bench/v0.3-parallel-decompress.md`,
`bench/v0.3-restore-parallel.md`, `bench/v0.3-compression-study.md`,
`bench/v0.3-longstudy.md`, `bench/v0.3-frame-ldm.md`,
`bench/v0.3-placement-study.md`, `bench/v0.3-pnpm-structure.md`,
`bench/v0.3-ordered-writer.md`, `bench/v0.3-order-action.md`,
`bench/v0.3-ldm-memory.md`, `bench/v0.3-3way-36.md`,
`bench/v0.3-pnpm-targets.md`, `bench/v0.3-restore-tuning.md`,
`bench/v0.3-cios.md`, `bench/release-eval/README.md`.
