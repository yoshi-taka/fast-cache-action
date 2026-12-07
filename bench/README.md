# Benchmarks

The benchmark compares this implementation with the archive pipeline used by
`actions/cache` on Linux: GNU/BSD tar `--posix` piped through zstd/unzstd.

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
- download: `download.connect`, `download.stream`, `downloadWaitMs`

Restore is measured from a local archive and through a local HTTP server, so
network wait, decompression wait and extractor write time are separate.

## GitHub-hosted Linux x64 results

Fixture: 300,000 files, 90.7 MiB, 15,000 package directories. Median of 3 runs
on `ubuntu-latest` (commit `c631ac0`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (sync read queue) | 5,748 | 6,660 | 279 | 7.80 |
| save through local v2 upload | 5,962 | 6,692 | 336 | 7.80 |
| save, tar + zstdmt | 2,689 | — | 44 | 16.63 |
| restore, ours | 8,127 | 16,212 | 78 | — |
| restore, tar + unzstd | 8,112 | — | 7 | — |
| download + restore, ours (local HTTP) | 9,177 | 15,911 | 101 | — |

The write-pool build measured 11.7 s restore / 18.7 s CPU on the same runner;
it is therefore disabled by default on Linux. The 8.6 s row is the default
(asynchronous 64-handle path).

Phase profile for restore (run 0): `extractWriteMs` 7.27 s, `finishMs` 1.23 s,
`decompressWaitMs` 49 ms, `readWaitMs` 4 ms. Extraction is the wall-clock
bottleneck; decompression and local download are effectively free.

Phase profile for save (run 0): `producerReadMs` 1.52 s, `compressWriteMs`
0.16 s, total 6.48 s. The remainder is the per-file metadata/iterator layer.
A direct no-queue walk (9.3 s) and a 4-thread read pool (7.9 s, 13.4 s CPU)
were both slower and are opt-in experiments.

## GitHub-hosted macOS results

Fixture: 100,000 files (smaller macOS runner disk), median of 3 runs:

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (`Bun.file` read-ahead) | 9,614 | 13,158 | 98 | 2.52 |
| save through local v2 upload | 8,414 | 12,676 | 108 | 2.52 |
| save, BSD tar + zstd | 9,288 | 8,180 | — | 5.92 |
| restore, ours (4-thread write pool) | 14,852 | 20,752 | 46 | — |
| restore, BSD tar + unzstd | 20,245 | 13,980 | — | — |
| download + restore, ours (local HTTP) | 14,964 | 20,818 | 50 | — |

The macOS runner is noticeably slower and more variable than Linux; the
v2-upload row is the cleaner end-to-end save measurement. On the 5-run Linux
sample, restore was 5.78 s vs tar 4.76 s; on the 3-run sample above it was
8.13 s vs 8.11 s. Compare rows from the same run.

## Interpretation

- **Extraction is the target. It is ~1.36x faster than BSD tar on macOS and at
  parity with GNU tar on Linux** (run-to-run range 0.7–1.2x), while the archive
  is ~2.1x smaller. On a real network the smaller archive reduces download
  time and bytes transferred.
- **Save on Linux is still slower than tar+zstdmt** (~2.1x in this sample,
  4.6 s vs 1.6 s in the 5-run sample). The gap is Bun's per-file JavaScript
  read/metadata loop, not compression (~0.2 s) or tar encoding. The archive is
  half the size because upstream emits a PAX header per entry.
- Peak RSS is bounded by the concurrency budgets; restore's live heap after a
  forced GC is ~5 MiB and the feed buffer peaks around 20 MiB. Save's RSS is
  higher because read-ahead/queue pages are retained by the allocator.
- On million-file trees, extraction syscalls (open/write/utimes/close) are the
  floor. Parallelising those works on macOS but oversubscribes the GitHub Linux
  runner; both strategies are selectable at runtime.

## Reproducing on a runner

Use the `Benchmark` workflow (`workflow_dispatch`). Inputs:

- `files`: fixture size (default 300000 Linux, 100000 macOS)
- `runs`: measured runs (default 3)
- `sync_read`: `auto` (Linux sync, macOS/Windows read-ahead), `0`, `1`
- `sync_limit`: opt-in synchronous small-file extraction limit

Artifacts contain the full `results.json`.

GitHub-hosted runner I/O varies noticeably between runs (typically ±20–30%
for 300k-file extraction). The tables above are medians; compare the
`restore-ours` and `restore-tar+unzstd` rows from the same run rather than
mixing runs. A 5-run job can be requested with `runs=5`.
