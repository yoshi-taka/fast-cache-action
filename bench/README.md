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
- framed restore: `restore.buffer`, `restore.frames`
- download: `download.connect`, `download.stream`, `downloadWaitMs`

Restore is measured from a local archive and through a local HTTP server, so
network wait, decompression wait and extractor write time are separate.
`save-ours` writes the production frame-indexed archive on large trees;
`restore-ours` decodes it as one concatenated stream and `restore-framed` uses
the per-frame headers and one child per fragment. The framed archive keeps the
skippable index that makes upstream `unzstd`/tar output unchanged.

## GitHub-hosted Linux x64 results

Fixture: 300,000 files, 90.7 MiB, 15,000 package directories. Median of 3 runs
on `ubuntu-latest` (commit `058d25a`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (parallel fragments) | 5,881 | 2,304* | 128 | 8.01 |
| save through local v2 upload | 5,067 | 2,351* | 179 | 8.01 |
| save, tar + zstdmt | 3,772 | — | 45 | 16.92 |
| restore, ours (2 write workers) | 9,827 | 25,403 | 82 | — |
| restore, tar + unzstd | 10,390 | — | 7 | — |
| download + restore, ours (local HTTP) | 11,331 | 24,726 | 105 | — |

\* Parent-process CPU only; tar/read work runs in child processes.

Run-to-run ranges across the measured jobs: save 3.3–5.9 s vs tar 3.3–3.8 s;
restore 8.4–11.7 s vs tar 8.1–10.9 s. Linux uses two small-file write workers;
larger files use the async 64-handle path.

Phase profile for restore (run 0): extraction dominates the wall time;
`decompressWaitMs` and `readWaitMs` are tens of milliseconds. On save,
compression is a small fraction; per-file metadata and read work dominates,
which is why the large-tree path shards that work across child processes.

We also measured entry-aligned byte-range extraction on this fixture. It took
36.2 s versus 9.8 s for streaming, so it is not part of the implementation.

## GitHub-hosted macOS results

Fixture: 100,000 files (smaller macOS runner disk), median of 3 runs (commit
`058d25a`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (`Bun.file` read-ahead) | 23,859 | 3,176 | 75 | 2.65 |
| save through local v2 upload | 20,785 | 2,287 | 109 | 2.65 |
| save, BSD tar + zstd | 32,129 | 14,740 | — | 6.35 |
| restore, ours (4-thread write pool) | 19,714 | 25,224 | 46 | — |
| restore, BSD tar + unzstd | 18,916 | 16,370 | — | — |
| download + restore, ours (local HTTP) | 16,349 | 23,578 | 51 | — |

The macOS runner is noticeably slower and more variable than Linux. Compare
rows from the same run rather than mixing runs; a ±30% swing between jobs is
normal on this fixture.

## Interpretation

- **Extraction is the target.** It is at parity with GNU tar on Linux and
  within run-to-run noise of BSD tar on macOS (the latest macOS job was
  slightly slower), while the archive is ~2x smaller. On a real network the
  smaller archive reduces download time and bytes transferred.
- **Save on Linux is now close to tar+zstdmt** (3.3–5.9 s vs 3.3–3.8 s).
  Above 64 top-level children, contiguous groups are written as tar fragments
  by child processes and concatenated; below that the single-pass writer is
  used. A pre-walk records hardlinked inodes so cross-fragment hardlinks
  survive; links whose target is in a later fragment are appended after the
  fragments so GNU tar never sees a forward reference. The archive is half the
  size because upstream emits a PAX header per entry.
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

Artifacts contain the full `results.json`.

GitHub-hosted runner I/O varies noticeably between runs (typically ±20–30%
for 300k-file extraction). The tables above are medians; compare the
`restore-ours` and `restore-tar+unzstd` rows from the same run rather than
mixing runs. A 5-run job can be requested with `runs=5`.
