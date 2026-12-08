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
- framed restore: `restore.frames`
- download: `download.connect`, `download.stream`, `downloadWaitMs`

Restore is measured from a local archive and through a local HTTP server, so
network wait, decompression wait and extractor write time are separate.
`save-ours` writes the production framed archive on large trees;
`restore-ours` decodes it as one concatenated stream and `restore-framed`
decompresses one frame at a time (used on macOS and Node). Frame headers and the
end marker are skippable zstd frames, so upstream `unzstd`/tar output is
unchanged.

## GitHub-hosted Linux x64 results

Fixture: 300,000 files, 90.7 MiB, 15,000 package directories. Median of 3 runs
on `ubuntu-latest` (commit `5b044ff`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (framed fragments) | 4,435 | 1,283* | 65 | 7.81 |
| save through local v2 upload | 4,145 | 1,296* | 163 | 7.81 |
| save, tar + zstdmt | 3,213 | — | 44 | 16.36 |
| restore, ours (single stream) | 12,203 | 18,394 | 82 | — |
| restore, frame-aware baseline | 12,557 | 18,300 | 81 | — |
| restore, tar + unzstd | 11,652 | — | 7 | — |
| download + restore, ours (local HTTP) | 13,830 | 18,348 | 103 | — |

\* Parent-process CPU only; tar/read work runs in child processes.

Run-to-run ranges across recent jobs: save 4.1–5.9 s vs tar 3.2–3.8 s;
restore 10.3–12.2 s vs tar 10.2–11.7 s. Linux uses two small-file write
workers; larger files use the async 64-handle path. At this scale the win over
tar is the archive size (7.8 vs 16.4 MiB) and download time, not extraction
wall time.

Entry-aligned byte-range extraction and one-child-per-frame restore were both
measured on this fixture and not adopted: 36.2 s and 12.75 s versus 9.8 s and
12.99 s for streaming at the time.

## GitHub-hosted macOS results

Fixture: 100,000 files (smaller macOS runner disk), median of 3 runs (commit
`5b044ff`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (`Bun.file` read-ahead) | 20,207 | 1,759 | 25 | 2.55 |
| save through local v2 upload | 21,397 | 1,370 | 49 | 2.55 |
| save, BSD tar + zstd | 21,082 | 10,400 | — | 5.87 |
| restore, ours (single stream) | 14,820 | 19,955 | 46 | — |
| restore, frame-aware (production) | 12,846 | 18,824 | 46 | — |
| restore, BSD tar + unzstd | 17,255 | 15,130 | — | — |
| download + restore, ours (local HTTP) | 14,377 | 19,548 | 54 | — |

The macOS runner is noticeably slower and more variable than Linux. Compare
rows from the same run rather than mixing runs; a ±30% swing between jobs is
normal on this fixture. The frame-aware result repeated across two jobs
(12.8–13.9 s versus 14.8–15.8 s for one concatenated stream).

## Interpretation

- **Extraction is at parity with GNU tar on Linux and ~1.3x faster than BSD tar
  on macOS** with frame-aware streaming, while the archive is ~2x smaller. On a
  real network the smaller archive reduces download time and bytes transferred.
- **Save is close to tar+zstdmt on Linux** (4.1–5.9 s vs 3.2–3.8 s) and faster
  than BSD tar on macOS. Above 64 top-level children, contiguous groups are
  written as independently compressed frames; below that the single-pass
  writer is used. A pre-walk records hardlinked inodes so cross-fragment
  hardlinks survive; links whose target is in a later fragment are appended
  after the fragments so GNU tar never sees a forward reference. The archive is
  half the size because upstream emits a PAX header per entry.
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
