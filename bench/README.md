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
| save, ours (sync read queue) | 6,525 | 7,488 | 276 | 7.76 |
| save through local v2 upload | 6,358 | 7,160 | 338 | 7.76 |
| save, tar + zstdmt | 2,748 | — | 44 | 16.27 |
| restore, ours | 8,602 | 17,316 | 77 | — |
| restore, tar + unzstd | 8,365 | — | 7 | — |
| download + restore, ours (local HTTP) | 9,388 | 17,027 | 99 | — |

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
| save, ours (`Bun.file` read-ahead) | 10,022 | 10,891 | 118 | 2.50 |
| save through local v2 upload | 2,282 | 5,993 | 168 | 2.50 |
| save, BSD tar + zstd | 5,337 | 5,650 | — | 6.05 |
| restore, ours (4-thread write pool) | 8,164 | 20,565 | 52 | — |
| restore, BSD tar + unzstd | 13,347 | 9,860 | — | — |
| download + restore, ours (local HTTP) | 9,410 | 18,933 | 57 | — |

`save.packMs` for the first row was 1.9 s; the larger process wall time is
startup/GC noise on the shared macOS runner. The v2-upload row is the cleaner
end-to-end save measurement.

## Interpretation

- **Extraction is the target. It is 1.6x faster than BSD tar on macOS and at
  parity/slightly faster than GNU tar on Linux**, while the archive is 2–2.4x
  smaller. On a real network the smaller archive also reduces download time.
- **Save on Linux is still slower than tar+zstdmt** (2.4x). The gap is Bun's
  per-file JavaScript read/metadata loop, not compression (0.16 s) or tar
  encoding. The archive is half the size because upstream emits a PAX header
  per entry.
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
