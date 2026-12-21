# v0.3.0 performance handoff

## Repository state

- Working directory: `/Users/as/var/localrepos/fast-cache-action`
- `main`: released v0.2.0 plus the 36-condition evaluation harness/report
  (`bench/v0.2.0-release-eval.md`), diagnostics workflow, and v0.2 baseline.
- Active research branch: `research/v0.3-performance` (pushed; includes the
  all-condition floor suite run `50664045065` and the stream-frame splitter /
  comparison run `50713321705`). The v0.3 fixes and measurements are on this
  branch, **not yet merged to main**.
- Branch validation after the stream-frame work: `bun check --no-script`,
  `bun test` (198 pass / 2 skip), `bun run build` and `verify:release` pass;
  tracked `dist/` includes the stream-frame experiment code.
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

1. **P0 stream frames: remove overhead and measure parallel restore**
   - Current frame path is opt-in and loses on save. Next iteration should
     remove disk spool (bounded in-memory compressed frames or direct ordered
     emission), avoid one process spawn per frame (persistent worker pool or
     in-process workers), allow frame 0 upload before later frames finish, and
     use all available CPUs for frame workers (currently `-T1` x CPU-1; macOS
     uses only 2 of 3 cores). Re-test 16/32/64/128 MiB.
   - Implement **parallel frame decompression** with ordered emission into
     `TarExtractor` and measure on the heavy local-extract conditions from the
     floor report (`pnpm-macos`, `pnpm-windows`, macOS/Windows Java/Ruby/Go).
     The completed run only measured the existing non-parallel restore
     (near parity), so restore potential is still untested.
   - Make `dynamic` deterministic: sort the bounded scan entries, restrict to
     fixed candidate targets and require a minimum predicted frame
     count/benefit; do not pick 90 x 16 MiB frames for pnpm-macos.
2. **P0 transfer bytes: compression ratio vs speed** — all-36 real-service
   comparison of adaptive on/off and fixed L1/L3 variants including sampling
   cost; fix Playwright slice-ratio bias (~0.69 sampled vs ~0.43 full-file)
   and confirm it never selects L1 for Playwright-like data. The floor run
   shows upload/download bytes dominate most save/restore targets, so this
   remains the direct P0 lever.
3. **P1 heavy extract and save pockets**: parallel extraction/I/O for
   `pnpm-macos`/`pnpm-windows` (floor local extract 7.88s/5.92s), macOS Ruby
   (2.21s), macOS/Windows Java/Ruby/Go; Linux x64 pnpm/Playwright local
   archive production; Windows Rust walker/encoder/read path. Reuse the floor
   table and stream-frame suite for targeted A/B.
4. **CI-OS full-job evaluation and order separation**: reverse kfs-first vs
   ext4-first VMs to remove position confound and confirm `host.json` records
   `rustfs`; then measure whole job (`mount → restore → install → build →
   test → save → unmount`) with memory/backing I/O. Cache-only kfs did not
   uniformly win (pnpm slower, Rust mixed, Python similar), so evaluate whole
   CI value, not cache time alone.
5. **Hardlink concurrency default**: current default is 32. macOS sweep shows
   8 is close to 32 (125–222 ms vs 132–194 ms hardlink wall); Linux/Windows
   contention is not yet checked. Validate 8 vs 32 and consider lowering.
6. **Full v0.3 matrix and merge**: rerun all 36 conditions on the branch
   (extend main `release-perf.yml` with a branch fast action option or use
   diag); confirm no regressions from macOS L3 and adaptive sampling on
   Go/Java/Ruby/etc., and recheck close floor>target cases with more VMs. Before
   merging run `bun run typecheck`, `bun test`, `bun run build` and update
   tracked `dist/`; `verify:release` must pass. Note main CI has a pre-existing
   failure in the official Bun Docker test (not caused by this branch).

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

# Release v0.2.0 evaluation (main workflow)
gh workflow run release-perf.yml --ref main \
  -f ecosystems=go,npm,pnpm,rust,python,java,ruby,c,playwright \
  -f platforms=linux-x64,linux-arm64,macos,windows \
  -f rounds=2 -f max_parallel=4
```

Key docs: `bench/v0.3-perf-investigation.md`,
`bench/v0.3-floor-analysis.md`, `bench/v0.3-floor-measurements.md`,
`bench/v0.3-stream-frames.md`, `bench/release-eval/README.md`.
