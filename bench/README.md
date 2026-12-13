# Benchmarks

The benchmark compares this implementation with the archive pipeline used by
`actions/cache` on Linux: GNU/BSD tar `--posix` piped through zstd/unzstd.
`bench/race` additionally compares the save and restore entry points against
upstream `actions/cache` through the real cache service on one VM.

```sh
bun run bench:fixture --files 300000 --out /tmp/fast-cache-bench/fixture
bun run bench -- --workdir /tmp/fast-cache-bench --files 300000 --runs 3 --strict
```

Each measured process is isolated. `results.json` contains per-run wall time,
CPU time, peak RSS, archive size and phase metrics:

- save: `save.reserve`, `save.upload`, `save.finalize`
- writer: `producerMs`, `producerReadMs`, `consumerReadMs`, `compressWriteMs`,
  `compressSourceWaitMs`
- upload: `uploadRequestMs`, `uploadBytes`
- restore: `restore.connect`, `restore.extract`, `readWaitMs`,
  `decompressWaitMs`, `extractWriteMs`, `finishMs`
- framed restore: `restore.frames`
- download: `download.connect`, `download.stream`, `downloadWaitMs`

Restore is measured from a local archive and through a local HTTP server, so
network wait, decompression wait and extractor write time are separate.
`save-ours` writes the production framed archive on large trees;
`restore-ours` decodes it as one concatenated stream and `restore-framed`
decompresses one frame at a time (used on macOS and Node). Frame headers and the
end marker are skippable zstd frames, so upstream `unzstd`/tar output is
unchanged.

## Real cache service race on Linux (same VM per run)

`bench/race` is a local Node action that times the save-only and restore-only
entry points against the real GitHub Actions cache service, with no mock
server. Each label gets a fresh cache key; restore asserts `cache-hit=true`,
and the restored tree must match the fixture digest from
`bench/race/manifest.py` (content, mode, second-resolution mtime and link
topology). `sync -f .` runs before each measured process, and `/usr/bin/time`
records user time, system time and peak RSS.

### Final results (post-fix)

[Run 49102647715](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49102647715)
has two AMD Linux replicates: race-1 (artifact 16671318447) on EPYC 9V45 and
race-2 (artifact 16671084391) on EPYC 7763. A is upstream `actions/cache`; B
uses `maxPending` 2048; C is the adopted lean pool with `maxPending` 1024 and
a 64 MiB payload bound. Medians of two interleaved samples: total ms for
3k/30k/300k, 300k B→C, and restore peak RSS MiB B→C (A).

| job | CPU | 3k A→C | 30k A→C | 300k A→C | 300k B→C | restore RSS B→C (A) |
|---|---:|---:|---:|---:|---:|---:|
| race-1 (16671318447) | EPYC 9V45 | 1418.5→871 | 2555.5→2070.5 | 11881→7290 | 7491.5→7290 | 120.5→119.1 (118.4) |
| race-2 (16671084391) | EPYC 7763 | 2519→1552.5 | 4042→2968.5 | 16331→8420.5 | 8255.5→8420.5 | 124.9→117.8 (112.6) |

C is not universally faster: at 300k it beat B in race-1 and lost in race-2.
The A→C gain ranges from about 1.2x to 1.9x, not a universal 2x. Only 300k
switched configurations; at 3k and 30k B and C are the same implementation,
so only A→C is a configuration comparison there. Restore RSS is
`/usr/bin/time %M`, a per-process maximum, not a sum. A/B 30k compatibility
was verified in both directions on both jobs.

### Earlier 300k race (pre-fix)

300,000 files, median of the interleaved samples (seconds):

| run | label | variant | save | restore | total |
|---|---|---|---:|---:|---:|
| [49094787717](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49094787717) | A | upstream actions/cache | 4.9 | 9.8 | 14.8 |
| 49094787717 | B | previous adaptive Linux build | 5.1 | 8.8 | 13.9 |
| [49095266178](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49095266178) | A | upstream actions/cache | 5.4 | 9.7 | 15.0 |
| 49095266178 | B | single-pass save, JS writer, 2 workers | 2.4 | 8.6 | 11.0 |
| 49095266178 | C | native writer, 2 workers | 2.4 | 6.9 | 9.4 |
| 49095266178 | D | native writer, 3 workers | 2.4 | 6.1 | 8.6 |
| 49095266178 | E | native writer, 4 workers | 2.4 | 5.9 | 8.4 |
| [49095811202](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49095811202) | A | upstream actions/cache | 4.0 | 5.3 | 9.3 |
| 49095811202 | B | updated JS save, native writer, 3 workers | 2.5 | 3.9 | 6.4 |
| 49095811202 | C | B + native read | 2.6 | 3.6 | 6.2 |
| 49095811202 | D | C + openat, 4 parallel workers | 2.5 | 3.7 | 6.3 |
| [49096057655](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49096057655) | A | upstream actions/cache | 4.9 | 9.3 | 14.2 |
| 49096057655 | B | production defaults (native writer, 3 workers) | 3.0 | 7.0 | 10.0 |
| 49096057655 | C | B + 4 write workers | 2.9 | 6.6 | 9.4 |
| 49096057655 | D | C + GC disabled | 2.9 | 6.5 | 9.4 |

Each label appears twice per size in an interleaved order (`ABBA`,
`ABCDEEDCBA` or `ABCDDCBA`), so a median is the midpoint of two samples;
differences near the spread between those samples are noise. Total is the
median of each sample's save+restore, so it can differ by 0.1 s from the sum
of the rounded phase medians. Every row is from
one `ubuntu-latest` VM, and comparisons are only fair within a run: upstream's
own 300k total ranged from 9.3 s to 15.0 s across these four runs. These are
same-VM observations, not a claim of a fixed speedup. Run 49095811202 measured
only the 300k fixture; other sizes, where measured, are in the artifacts.

Memory: `/usr/bin/time` reports `%M`, the peak RSS of each measured process.
Save and restore are separate processes, so these values are maxima, not a
sum; do not add them. At 300k files the per-process peaks are roughly
70–105 MiB for save and 90–126 MiB for restore.

### Earlier post-fix matrix race

[Run 49101679327](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49101679327)
has two matrix jobs: race-1 (artifact 16671092365) on AMD and race-2
(artifact 16670783644) on Intel. A is upstream `actions/cache`; B and C use
the fast parent path, with 64-wide and 256-wide write batches respectively.
Medians of two interleaved samples: totals in seconds, restore peak RSS in MiB
(30k / 300k).

| job | CPU | label | 30k total | 300k total | restore RSS |
|---|---|---:|---:|---:|---:|
| race-1 | AMD | A | 2.18 | 13.63 | 89 / 122 |
| race-1 | AMD | B | 1.79 | 7.14 | 95 / 111 |
| race-1 | AMD | C | 1.80 | 6.63 | 94 / 123 |
| race-2 | Intel | A | 3.54 | 10.95 | 88 / 115 |
| race-2 | Intel | B | 2.68 | 6.70 | 96 / 112 |
| race-2 | Intel | C | 2.73 | 6.43 | 93 / 122 |

The untimed 30k reciprocal check passed in both directions (A save → B
restore and B save → A restore) in both jobs. Restore RSS is
`/usr/bin/time %M`, a per-process maximum (median of the two samples), not a
sum.

Caveat: earlier pre-fix race benchmarks suffered a GNU tar directory-mtime
incompatibility, evidenced by runs
[49099946742](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49099946742)
and
[49100997147](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49100997147).
It is now fixed by re-emitting affected parent headers in the shared-inode
trailer; treat pre-fix timings as historical.

### Reproducing the race

The workflow used for these runs (`.github/workflows/race.yml`, push to the
`race-linux-d96y2w` branch) runs on `ubuntu-latest` and:

1. checks out this repository, and `actions/cache` at
   `55cc8345863c7cc4c66a329aec7e433d2d1c52a9` into `upstream/`;
2. installs Bun from `.bun-version`, runs `bun run build` and the archive
   tests;
3. runs the local action `./bench/race`;
4. uploads `timings.jsonl` and `metrics.jsonl`.

`bench/race/action.yml` runs `race.cjs` with Node 24 as a local action, so both
implementations inherit the job's cache service credentials; it is not meant
to run as a bare shell command. The script generates 3k, 30k and 300k
fixtures, checks the digest, then for each label does save-only and
restore-only with a fresh key and verifies the restored tree. `RACE_ORDER`
selects `ABBA` (default) or `BAAB`; one matrix job runs the reversed order,
and keys are scoped per run attempt and job. After the timed rows, a 30k
untimed reciprocal check saves with A and restores with B, then the reverse,
requiring a cache hit and an identical manifest; it does not append to
`timings.jsonl`. The C/D/E labels in the table came from environment
overrides in that race branch's copy of `race.cjs`
(`FAST_CACHE_WRITE_WORKERS`, `FAST_CACHE_GC_EVERY`, and the experimental
native/read/openat switches).

Artifacts: 16668116791, 16668825365, 16668880640, 16668857232 (in run order
above).

## Earlier same-VM Linux restore comparison (300,000 files)

This predates the native writer, the slab save loop and the adaptive Linux
x64 worker default; it remains a restore-only reference with a local archive.

[Run 49092578986](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49092578986)
compared A (`a979bd5`) and B (`e6e84bc`) using the same benchmark driver,
local framed archive (8,425,385 bytes), Bun 1.4.5 and production Linux
defaults: a concatenated zstd stream, fast tar parser and two write workers.
No mount or sysctl changes. Fresh output directory per process; `sync` before
each run and again **outside** its measured time. The job was cancelled after
all measurements; `linux-ab` artifact 16668345151 contains `measure.log` and
all nine `samples.jsonl` records. Each reported 315,707 entries, 300,000 files
and zero async file handles. Excluding one A warm-up, order was ABBAABBA.

| version | wall samples (ms) | median wall | CPU ms | finish ms | peak RSS MiB |
|---|---|---:|---:|---:|---:|
| A | 6448, 6088, 6181, 6003 | 6135 | 10824 | 1807 | 101.0 |
| B | 4609, 4510, 4533, 4560 | 4547 | 8398 | 620 | 101.6 |

Wall time fell 25.9% and CPU time 22.4%. Phase medians are independent;
`finish` includes draining writers, hardlinks and directory metadata.

The Xeon 6973P-C VM exposed two cores with SMT (4 vCPUs), 16.76 GB RAM
and ext4 on virtual NVMe. For B, holding measured CPU work constant and
assuming ideal scheduling, 8.398 CPU-s / 4 gives a **conditional** 2.100 s
floor, 2.447 s below observed wall time. SMT, serialization and I/O prevent
assuming that all of this gap is recoverable. A separate four-thread C probe
wrote 300k 317-byte files with mtimes in 1.830 s, excluding directories,
parsing and validation; this is a reference, not a lower bound.

Four-thread memory copy reached 29.85 GB/s median counting reads and writes
(about 23 ms for one copy of 325 MiB). Direct I/O at depth 16 measured
223 MB/s write, 464 MB/s read and 29.2k scattered 4 KiB writes/s. Partition
counters showed 368 MB written by B's return, 1,780 MB including the subsequent
system-wide sync, which took another 5.04 s. These counters include unrelated
VM activity. Applying the direct write rate to all bytes would predict about
8 s of disk service, not a lower bound on buffered restore latency.

## Earlier GitHub-hosted Linux x64 results

Fixture: 300,000 files, 90.7 MiB, 15,000 package directories. Median of 3 runs
on `ubuntu-latest` (commit `01d625d`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (framed fragments) | 4,760 | 1,389* | 64 | 7.87 |
| save through local v2 upload | 4,799 | 1,457* | 163 | 7.87 |
| save, tar + zstdmt | 3,598 | — | 44 | 16.64 |
| restore, ours (single stream) | 9,755 | 24,256 | 82 | — |
| restore, frame-aware baseline | 10,596 | 24,245 | 81 | — |
| restore, tar + unzstd | 10,200 | — | 7 | — |
| download + restore, ours (local HTTP) | 11,723 | 24,057 | 103 | — |

\* Parent-process CPU only; tar/read work runs in child processes.

At that commit, jobs ranged from 8.8–9.8 s for ours versus 8.3–10.2 s for
tar, so Linux extraction was at parity; the later race above measures the
current build against upstream actions/cache instead. The consistent wins
here are archive size (7.9 vs 16.6 MiB) and download time. A binary pack
format was also built; it reduced save time and archive size further but made
restore slower, so it was not adopted.

## GitHub-hosted macOS results

Fixture: 100,000 files (smaller macOS runner disk), median of 3 runs (commit
`9cc722a`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (`Bun.file` read-ahead) | 16,092 | 1,877 | 25 | 2.53 |
| save through local v2 upload | 11,589 | 1,321 | 49 | 2.53 |
| save, BSD tar + zstd | 19,378 | 9,480 | — | 5.83 |
| restore, ours (single stream) | 16,401 | 19,526 | 44 | — |
| restore, frame-aware (production) | 13,145 | 20,163 | 46 | — |
| restore, BSD tar + unzstd | 14,228 | 12,860 | — | — |
| download + restore, ours (local HTTP) | 14,518 | 19,386 | 52 | — |

The macOS runner is noticeably slower and more variable than Linux. Compare
rows from the same run rather than mixing runs; a ±30% swing between jobs is
normal on this fixture. Frame-aware restore is consistently ahead of one
concatenated stream and was 8–40% ahead of BSD tar across recent jobs.

## Local restore A/B (Apple M1, macOS, Bun 1.4.5)

Compared `a979bd5` with the adaptive writer, octal parser and directory changes.
Both used `fastTar: true`, four workers and `restore-framed` with the same
archive, a fresh output tree and a separate process per run. The old benchmark
worker needed `fastTar: true` explicitly to match production. Times exclude
fixture generation and cleanup. No mount or writeback tuning.

| files | median wall ms, before → after | CPU ms | user CPU ms | peak RSS MiB |
|---|---:|---:|---:|---:|
| 30,000 (ABBAABBA) | 1,204 → 1,097 | 3,926 → 3,516 | 513 → 406 | 70 → 70 |
| 300,000 (ABBAAB) | 11,904 → 11,010 | 36,781 → 33,559 | 3,432 → 2,607 | 72 → 71 |

The 300k wall times overlapped (11.62–14.19 s before, 10.25–13.62 s
after). These are local measurements, not a hardware limit or hosted Linux
results. The 30k manifests matched, including links, modes and mtimes.

## Rejected: syscall batching, io_uring and pack format

The hosted `ubuntu-latest` VM reports kernel 7.0, `kernel.io_uring_disabled=0`,
no seccomp, and both `io_uring_setup` and `openat2` succeed. We measured 300k
files of 300 bytes (15k directories) with `bench/io-bench.c` and
`bench/io-sync.ts`.

Thread scaling (median of 3):

| method | 1 | 2 | 4 |
|---|---:|---:|---:|
| Bun sync workers | — | 6,140 | 4,730 |
| C sync threads | 9,400 | 5,130 | 3,460 |
| C io_uring open/write/close | 7,630 | 6,020 | 3,680 |

Syscall variants at two workers/threads (median of 3, separate job):

| method | median ms |
|---|---:|
| Bun sync (current) | 9,910 |
| Bun phased batch | 9,120 |
| Bun without `futimens` | 10,720 |
| C sync | 5,910 |
| C sync, phased batch | 5,610 |
| C sync, no `futimens` | 5,640 |
| C io_uring | 6,270 |
| C io_uring, no `futimens` | 6,660 |
| C `close_range`, 1 thread | 11,390 |

Findings:

- io_uring is 19% faster than sync with one thread, but loses at two and four
  threads. `futimens` has no io_uring opcode, so one metadata syscall per file
  remains.
- `close_range` (only valid with one thread because file descriptors are
  process-wide) was slower than plain close.
- Phased batching (open N, write N, futimens N, close N) is the only small win:
  5–8%. Removing `futimens` entirely saves only ~5% in C, so it is not worth a
  compatibility break.
- Four write workers lost on the full archive in an earlier local job
  (restore 13.15 s versus 11.76 s with two), but the race did not reproduce
  that: 2/3/4 workers differed by at most about 1 s, with 4 slightly ahead in
  two runs. The Linux x64 default is 4 for large framed archives on 4+ CPUs
  and 3 otherwise.
- A same-VM A/B on 300k files measured warm baseline restore at 3.93–4.09 s.
  Raising dirty writeback to 256 MB/64 MB with 1 s expiry made it 6.05–6.21 s
  (worse), and `mount -o remount,nodiscard /` left restore at 3.95–3.99 s.
  The first baseline run was 7.36 s while the page cache was cold. No sysctl or
  mount tuning is applied by the action; earlier cross-job "wins" were machine
  variance.

A binary pack format (magic + fixed records + raw data, no tar headers/PAX/
padding) was built and measured on 300k files with four workers:

| pack experiment | ours pack | tar |
|---|---:|---:|
| save | 2.28 s | 1.80 s |
| restore | 6.79 s | 5.64 s |
| archive | 6.38 MiB | 15.92 MiB |

The pack parser itself is fast (`extractWriteMs` 4.2–4.8 s, `finishMs` ~1 s),
but the write-worker/syscall floor and C tar's extraction still win. Pack was
not adopted; save is closer and the archive is much smaller, but restore is
the hot path. The experiment did uncover two real fixes that were merged:
missing compressor drain handling and an unbounded WritePool capacity wakeup.
- Phased batching inside the Bun write pool did not transfer from the C
  microbenchmark: opening a 128-job batch before writing was 13.31 s versus
  8.77 s for `writeFileSync`, so it was reverted.

Linux therefore keeps the native open/write/futimens/close path, an adaptive
3- or 4-worker default, and no io_uring path. The remaining gap is main-thread
parsing/validation and JS overhead, not the number of syscalls.

Reproduce on Linux (needs `liburing-dev` and `gcc`):

```sh
gcc -O2 -pthread -o /tmp/io-bench bench/io-bench.c -luring
bun bench/io-sync.ts --files 300000 --workers 2 --dir /tmp/io-tree
bun bench/io-sync.ts --files 300000 --workers 2 --phased --dir /tmp/io-tree
/tmp/io-bench --mode sync --threads 2 --files 300000 --dir /tmp/io-tree
/tmp/io-bench --mode sync-phased --threads 2 --files 300000 --dir /tmp/io-tree
/tmp/io-bench --mode uring --threads 2 --files 300000 --dir /tmp/io-tree
```

## Interpretation

- **Same-VM race**: the current Linux build's median save+restore total was
  below upstream's in every run, by 0.8 s in the pre-native run and by as much
  as 6.7 s later. Upstream itself varied from 9.3 s to 15.0 s across runs, so
  this is a within-run comparison, not a fixed speedup.
- **Extraction is at parity with GNU tar in the earlier GitHub-hosted table**
  (8.8–9.8 s versus 8.3–10.2 s) and **8–40% faster than BSD tar on macOS**,
  while the archive is about half the size. The race above is the current
  comparison against upstream actions/cache; on a real network the smaller
  archive also reduces download time and bytes transferred.
- **Save**: above 64 top-level children, contiguous groups are written as
  independently compressed frames; below that the single-pass writer is used.
  Multiply-linked files are deferred to one links frame after the fragments,
  so GNU tar never sees a forward reference. The smaller archive comes from
  not emitting a PAX header per entry. In the later race runs the save median
  was 2.4–3.0 s versus 4.0–5.4 s for upstream; the pre-native run was 5.1 s
  versus 4.9 s.
- Peak RSS is bounded by the concurrency budgets; restore's live heap after a
  forced GC is ~5 MiB and the feed buffer peaks around 20 MiB. Save's RSS is
  higher because read-ahead/queue pages are retained by the allocator. The
  `/usr/bin/time` values in the race are per-process maxima, not sums.
- Small files on Linux x64 Bun go through a native writer (exclusive open,
  write loop, `fchmod` only for special bits, `futimens`, close) compiled in
  memory by Bun's bundled TCC; other platforms use `writeFileSync` (`wx`) and
  `utimesSync`, and macOS keeps the descriptor open. Framed archives also skip
  the tar checksum loop and GNU-only metadata. The Linux x64 default is 4
  write workers for a known framed archive of at least 4 MiB when at least 4
  CPUs are available, otherwise 3; in the race 2/3/4 differed by at most
  about 1 s, with 4 slightly ahead in two runs, and macOS uses four. The
  remaining cost is metadata syscalls plus main-thread parsing, not
  decompression or download.

## Reproducing on a runner

Use the `Benchmark` workflow (`workflow_dispatch`). Inputs:

- `files`: fixture size (default 300000 Linux, 100000 macOS)
- `runs`: measured runs (default 3)
- `sync_read`: `auto` (Linux sync, macOS/Windows read-ahead), `0`, `1`
- `sync_limit`: `auto` uses the production small-file threshold; `0` selects
  async-only extraction (the previous workflow default)
- `tune_dirty`: `1` raises dirty writeback for the experiment (shown to be slower)
- `nodiscard`: `1` remounts `/` without discard (does not affect writes)

Artifacts contain the full `results.json`.

GitHub-hosted runner I/O varies noticeably between runs (typically ±20–30%
for 300k-file extraction). The tables above are medians; compare the
`restore-ours` and `restore-tar+unzstd` rows from the same run rather than
mixing runs. A 5-run job can be requested with `runs=5`.
