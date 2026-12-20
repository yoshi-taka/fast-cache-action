# v0.3.0 performance handoff

## Repository state

- Working directory: `/Users/as/var/localrepos/fast-cache-action`
- `main`: released v0.2.0 plus the 36-condition evaluation harness/report
  (`bench/v0.2.0-release-eval.md`), diagnostics workflow, and v0.2 baseline.
- Active research branch: `research/v0.3-performance` (pushed; latest
  `d6300cd`). The v0.3 fixes and measurements are on this branch, **not yet
  merged to main**.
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
  install/build work floor alone. Save/restore/total need median additional
  reductions of 16.8% / 21.7% / 42.3% to hit half-upstream P50.

## Next steps (priority order)

1. **CI-OS reversed order**: repeat CIOS pnpm/Rust/Python with kfs-first vs
   ext4-first VMs (or separate matrix replicates) to remove the current
   position confound; confirm `host.json` now reports `rustfs` on kfs runs.
2. **Adaptive compression validation**: compare adaptive-on vs fixed L3
   across all 36 conditions including sampling cost; improve sample slice
   ratio accuracy if needed (current 128 KiB slice L3 ratio on Playwright
   sample is ~0.69 vs ~0.43 for full-file/stream compression). Ensure
   prediction does not pick L1 for Playwright-like data.
3. **All-36 physical floors**: add lean floor suite measuring local
   archive-only, upload-only (reserve+upload+finalize), download-only and
   local decompress+extract floor for each condition; combine with the
   existing install/build floor and recalculate v0.3 P50 targets.
4. **Remaining hardlink tail**: ~220 ms wall after parallelization; source
   canonicalization is repeated per hardlink. Investigate caching canonical
   source safety within the fixed symlink snapshot or native batched link,
   keeping all security tests green.
5. **Full v0.3 matrix**: rerun all 36 conditions on the branch (extend main
   `release-perf.yml` with a branch fast action option or use diag); confirm
   no regressions from macOS L3 and adaptive sampling on Go/Java/Ruby/etc.
6. **Merge/commit discipline**: branch is not merged; run
   `bun run typecheck`, `bun test`, `bun run build` and update tracked `dist/`
   before merging. Current state at `d6300cd`: 192 pass / 2 skip, typecheck
   clean. Note main CI has a pre-existing failure in the official Bun Docker
   test (not caused by this branch; present before v0.3 work).

## Useful dispatch commands

```sh
# Diagnostics on branch (uses branch files, fast action from branch dist)
gh workflow run release-perf-diag.yml --ref research/v0.3-performance \
  -f suites=playwright,pnpm,hardlink,python,cios \
  -f fast_source=branch

# Release v0.2.0 evaluation (main workflow)
gh workflow run release-perf.yml --ref main \
  -f ecosystems=go,npm,pnpm,rust,python,java,ruby,c,playwright \
  -f platforms=linux-x64,linux-arm64,macos,windows \
  -f rounds=2 -f max_parallel=4
```

Key docs: `bench/v0.3-perf-investigation.md`,
`bench/v0.3-floor-analysis.md`, `bench/release-eval/README.md`.
