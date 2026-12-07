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
on `ubuntu-latest` (commits `0a63164`/`069c6f0`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (parallel fragments) | 4,203 | 982* | 130 | 7.83 |
| save through local v2 upload | 5,860 | 6,469* | 157 | 7.83 |
| save, tar + zstdmt | 3,484 | — | 44 | 16.56 |
| restore, ours (2 write workers) | 9,581 | 24,682 | 82 | — |
| restore, tar + unzstd | 10,053 | — | 7 | — |
| download + restore, ours (local HTTP) | 10,806 | 24,048 | 106 | — |

\* Parent-process CPU only; tar/read work runs in four child processes.

Run-to-run ranges across the measured jobs: save 3.3–4.7 s vs tar 3.3–3.5 s;
restore 9.6–11.7 s vs tar 10.0–10.9 s. Linux now uses two small-file write
workers; larger files use the async 64-handle path.

Phase profile for restore (run 0): `extractWriteMs` 7.27 s, `finishMs` 1.23 s,
`decompressWaitMs` 49 ms, `readWaitMs` 4 ms. Extraction is the wall-clock
bottleneck; decompression and local download are effectively free.

Phase profile for save: compression is ~0.2 s; the wall time is dominated by
the per-file metadata/read work, which is why the large-tree path shards that
work across child processes.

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
- **Save on Linux is now close to tar+zstdmt** (3.3–4.7 s vs 3.3–3.5 s).
  Above 64 top-level children, contiguous groups are written as tar fragments
  by four child processes and concatenated; below that the single-pass writer
  is used. A pre-walk records hardlinked inodes so cross-fragment hardlinks
  survive. The archive is half the size because upstream emits a PAX header
  per entry.
- Peak RSS is bounded by the concurrency budgets; restore's live heap after a
  forced GC is ~5 MiB and the feed buffer peaks around 20 MiB. Save's RSS is
  higher because read-ahead/queue pages are retained by the allocator.
- On million-file trees, extraction syscalls (open/write/utimes/close) are the
  floor. Two write workers help Linux slightly; four oversubscribe it. macOS
  uses four. The remaining Linux restore gap is syscall/JS overhead, not
  decompression or download.

## Reproducing on a runner

Use the `Benchmark` workflow (`workflow_dispatch`). Inputs:

- `files`: fixture size (default 300000 Linux, 100000 macOS)
- `runs`: measured runs (default 3)
- `sync_read`: `auto` (Linux sync, macOS/Windows read-ahead), `0`, `1`
- `sync_limit`: small-file write-pool threshold override
- `tune_dirty`: on a disposable Linux runner, delay dirty writeback
  (`bench/tune-linux.sh`) to avoid background flushes during extraction

Artifacts contain the full `results.json`.

GitHub-hosted runner I/O varies noticeably between runs (typically ±20–30%
for 300k-file extraction). The tables above are medians; compare the
`restore-ours` and `restore-tar+unzstd` rows from the same run rather than
mixing runs. A 5-run job can be requested with `runs=5`.
