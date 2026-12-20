# v0.3.0 performance handoff

## Repository state

- Working directory: `/Users/as/var/localrepos/fast-cache-action`
- `main`: released v0.2.0 plus the 36-condition evaluation harness/report
  (`bench/v0.2.0-release-eval.md`), diagnostics workflow, and v0.2 baseline.
- Active research branch: `research/v0.3-performance` (pushed; includes the
  all-condition floor suite after `82726a8`, floor diagnostic run `50664045065`).
  The v0.3 fixes and measurements are on this branch, **not yet merged to main**.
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

## Latest measurements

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

## Next steps (priority order)

1. **Hardlink concurrency default**: current default is 32. macOS sweep shows
   8 is close to 32 (125–222 ms vs 132–194 ms hardlink wall) and Linux/Windows
   are not yet checked for contention. Validate 8 vs 32 on Linux/Windows and
   consider lowering the default to 8; keep security tests green.
2. **Adaptive compression real-service A/B**: compare adaptive on/off (and fixed
   L3/L1 where relevant) across all 36 conditions with sampling cost included;
   validate actual win frequency and regression magnitude, not just
   predicted ratio. Fix Playwright slice-ratio bias (~0.69 sampled vs ~0.43
   full-file) and ensure it does not select L1 for Playwright-like data.
3. **CI-OS full-job evaluation and order separation**: reverse kfs-first vs
   ext4-first VMs to remove position confound and confirm `host.json` records
   `rustfs`; then measure whole job (`mount → restore → install → build →
   test → save → unmount`) with memory/backing I/O. Cache-only kfs did not
   uniformly win (pnpm slower, Rust mixed, Python similar), so evaluate whole
   CI value, not cache time alone.
4. **P1 parallel decompression/extraction**: target heavy local-extract cases
   (`pnpm-macos`, `pnpm-windows`, macOS/Windows Java/Ruby/Go) and independent
   zstd frames; for download-dominated cases (`playwright-macos`,
   `java-macos`, `playwright-windows`, macOS pnpm/npm/rust/go) evaluate archive
   size/compression and download protocol. Also handle
   upload-dominated saves within the upload/bytes floor.
5. **Full v0.3 matrix**: rerun all 36 conditions on the branch (extend main
   `release-perf.yml` with a branch fast action option or use diag); confirm no
   regressions from macOS L3 and adaptive sampling on Go/Java/Ruby/etc., and
   recheck close floor>target cases with more VMs.
6. **Merge/commit discipline**: branch is not merged; run
   `bun run typecheck`, `bun test`, `bun run build` and update tracked `dist/`
   before merging. Current state: 192 pass / 2 skip, typecheck clean,
   `verify:release` passes. Note main CI has a pre-existing failure in the
   official Bun Docker test (not caused by this branch; present before v0.3
   work).

## Useful dispatch commands

```sh
# Diagnostics on branch (uses branch files, fast action from branch dist)
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=playwright,pnpm,hardlink,python,cios \
  -f fast_source=branch

# All-36 physical floor suite (2 rounds, 8 concurrent condition jobs)
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=floor -f floor_rounds=2 -f floor_max_parallel=8

# Release v0.2.0 evaluation (main workflow)
gh workflow run release-perf.yml --ref main \
  -f ecosystems=go,npm,pnpm,rust,python,java,ruby,c,playwright \
  -f platforms=linux-x64,linux-arm64,macos,windows \
  -f rounds=2 -f max_parallel=4
```

Key docs: `bench/v0.3-perf-investigation.md`,
`bench/v0.3-floor-analysis.md`, `bench/release-eval/README.md`.
