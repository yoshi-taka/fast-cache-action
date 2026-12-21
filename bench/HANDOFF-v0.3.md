# v0.3.0 performance handoff

## Repository state

- Working directory: `/Users/as/var/localrepos/fast-cache-action`
- `main`: released v0.2.0 plus the 36-condition evaluation harness/report
  (`bench/v0.2.0-release-eval.md`), diagnostics workflow, and v0.2 baseline.
- Active research branch: `research/v0.3-performance` (pushed; includes the
  floor suite run `50664045065`, stream-frame comparison run `50713321705`,
  parallel-decompression study runs `50728861301`/`50731196487`, compression
  ratio study run `50730521423`, LDM action validation run `50735487371`,
  real-service parallel restore run `50743952547`, LDM/frame compatibility
  runs `50744016670`/`50746426220`, and tar placement study run
  `50755907920`). The v0.3 fixes and measurements are on this branch, **not
  yet merged to main**.
- Branch validation: `bun check --no-script`, `bun test` (202 pass / 2 skip),
  `bun run build` and `verify:release` pass; tracked `dist/` includes the
  experimental code, opt-in parallel restore (`FAST_CACHE_PARALLEL_DECOMPRESS`)
  and decoder window-log-29 support.
- Local disk is nearly full. Do not add local clones or large local builds;
  run measurements on GitHub-hosted runners and clean cache entries/temp
  files after each run.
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
- **P2 floor analysis:** `bench/v0.3-floor-analysis.md` — from v0.2.0
  baseline, 18/36 end-to-end conditions are already blocked by the
  install/build work floor alone. Full 36-condition physical floors measured
  in run `50664045065` (`bench/v0.3-floor-measurements.md`): save floor is
  at/below target in 19/36 (12/36 already hit in v0.2), restore floor in
  25/36, total floor in only 6/36; work floor alone exceeds total target in
  18/36. Upload+metadata exceeds save target in 14/36; local archive alone in
  3/36 (`pnpm-linux-x64`, `playwright-linux-x64`, `rust-windows`). Download
  alone exceeds restore target in 9/36; local extract alone in 1/36
  (`ruby-macos`); heaviest local extract is `pnpm-macos` 7.88s (target 7.92s)
  and `pnpm-windows` 5.92s (target 6.48s). Network floors vary between two
  rounds, so recheck close cases with more VMs.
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

## Next steps (priority order)

1. **P0 verify 50% restore reachability in the real service (currently not met)**
   - Real-service action restore with C (`50743952547`) is only +0.7–1.6%
     median on 16/32 MiB par2, with balanced wins/losses and worst-5% losses
     up to −31%; it fails both the 50%-median and ≤5%-loss targets. The local
     C gain (17–27% median) is real but action/network overhead, worker
     startup and whole-frame ordered output dominate ~2s restores.
   - Next: measure per-condition action restore P50/P95, loss rate and memory;
     reduce worker startup/ordered-output cost (chunked/staged frames, bounded
     memory independent of concurrency×frame size, overlap extraction), and
     validate combinations with LDM/long29. Do not adopt C as default yet.
   - Re-evaluate `pnpm-macos`/`pnpm-windows` writer bottleneck (D independent-
     entry parallel writer) because C alone cannot help them.
2. **P0 LDM × frame compatibility: redesign history across frames**
   - Naively combining LDM long29 with independent 16–64 MiB frames cancels
     most of the benefit (single long29 saves ~14% median on 24 conditions;
     per-frame long29 only 1–4%; Playwright/Java/pnpm lose cross-frame
     matches). `bench/v0.3-frame-ldm.md` has window-radius curves and
     per-condition ratios.
   - Placement/clustering study completed (`50755907920`,
     `bench/v0.3-placement-study.md`): cheap E/F capture most benefit, Java/
     Ruby can use 16–64 MiB windows, Playwright works at 256 MiB single-stream
     but not independent 16–64 MiB frames, and prototype prep overhead is too
     high (second full tar write + 40–1577 ms fingerprint). Next: reproduce the
     pnpm macOS store outlier; test whether basename/extension/size ordering
     or bounded sampling can be integrated into the walker without losing
     native speed; if promising, validate real-service Save/Restore/memory.
     Otherwise keep research-only. Shared dictionaries/context across frames
     remains an alternative for Playwright independent frames.
3. **P0 compression policy: long29 memory/speed and adaptive determinism**
   - Long29 gives 9–11% smaller archives on the 20-condition action run but
     actual Save is near parity (+2.1% median), Restore +0.7% median (no
     clear speedup), and decoder requires a 512 MiB window (`ZSTD_d_windowLogMax
     =29` fix). Measure peak RSS/memory and restore decode cost, then run
     focused multi-round repeats on Playwright/pnpm macOS/Linux-arm; compare
     long27 (128 MiB window) vs long29. Keep opt-in until proven.
   - Fix adaptive sampling nondeterminism (L1 vs L3 flip across rounds on the
     same tree) with deterministic/hysteretic selection or disable before
     any default policy change.
4. **P1 heavy extract/save pockets**: parallel extraction/I/O and writer
   improvements for `pnpm-macos`/`pnpm-windows` (floor local extract
   7.88s/5.92s), macOS Ruby (2.21s), macOS/Windows Java/Ruby/Go; Linux x64
   pnpm/Playwright local archive; Windows Rust walker/encoder/read path.
5. **CI-OS full-job evaluation and order separation**: reverse kfs-first vs
   ext4-first VMs; confirm `host.json` records `rustfs`; measure whole job
   (`mount → restore → install → build → test → save → unmount`) with memory/
   backing I/O.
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
`bench/v0.3-placement-study.md`, `bench/release-eval/README.md`.
