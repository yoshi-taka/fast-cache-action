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
on `ubuntu-latest` (commit `d74fed4`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (framed fragments) | 5,086 | 1,485* | 64 | 7.80 |
| save through local v2 upload | 5,397 | 1,752* | 163 | 7.80 |
| save, tar + zstdmt | 3,939 | — | 44 | 16.48 |
| restore, ours (single stream) | 9,004 | 23,403 | 83 | — |
| restore, frame-aware baseline | 10,402 | 23,310 | 80 | — |
| restore, tar + unzstd | 9,535 | — | 7 | — |
| download + restore, ours (local HTTP) | 10,668 | 23,417 | 103 | — |

\* Parent-process CPU only; tar/read work runs in child processes.

Run-to-run ranges across recent jobs: save 4.1–5.9 s vs tar 3.2–3.9 s;
restore 9.0–12.2 s vs tar 9.5–11.7 s. Linux uses two small-file write
workers; larger files use the async 64-handle path. At this scale the win over
tar is extraction (small but repeatable in the latest job), archive size
(7.8 vs 16.5 MiB) and download time.

Entry-aligned byte-range extraction and one-child-per-frame restore were both
measured on this fixture and not adopted: 36.2 s and 12.75 s versus 9.8 s and
12.99 s for streaming at the time. syscall batching, `close_range`, io_uring
and four write workers were also measured and rejected; see the section below.

## GitHub-hosted macOS results

Fixture: 100,000 files (smaller macOS runner disk), median of 3 runs (commit
`d74fed4`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (`Bun.file` read-ahead) | 19,532 | 1,946 | 24 | 2.53 |
| save through local v2 upload | 16,828 | 1,654 | 48 | 2.53 |
| save, BSD tar + zstd | 21,984 | 10,900 | — | 6.14 |
| restore, ours (single stream) | 14,646 | 20,330 | 46 | — |
| restore, frame-aware (production) | 12,365 | 17,511 | 45 | — |
| restore, BSD tar + unzstd | 17,333 | 13,630 | — | — |
| download + restore, ours (local HTTP) | 12,439 | 19,113 | 51 | — |

The macOS runner is noticeably slower and more variable than Linux. Compare
rows from the same run rather than mixing runs; a ±30% swing between jobs is
normal on this fixture. Frame-aware restore is consistently ahead of one
concatenated stream (12.4–13.9 s versus 14.0–15.8 s) and well ahead of BSD
tar.

## Rejected: syscall batching, io_uring and extra write workers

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
- On the full archive, four write workers also lost: restore was 13.15 s versus
  11.76 s with two in a separate job.

Linux therefore keeps two workers, four syscalls per file, and no io_uring
path. The remaining gap is main-thread parsing/validation and JS overhead, not
the number of syscalls.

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

- **Extraction is slightly ahead of GNU tar on Linux in the latest job**
  (9.0 s vs 9.5 s; previous jobs were within a few percent either way) and
  ~1.4x faster than BSD tar on macOS, while the archive is ~2x smaller. On a
  real network the smaller archive reduces download time and bytes transferred.
- **Save is close to tar+zstdmt on Linux** (4.1–5.9 s vs 3.2–3.9 s) and faster
  than BSD tar on macOS. Above 64 top-level children, contiguous groups are
  written as independently compressed frames; below that the single-pass
  writer is used. A pre-walk records hardlinked inodes so cross-fragment
  hardlinks survive; links whose target is in a later fragment are appended
  after the fragments so GNU tar never sees a forward reference. The archive is
  half the size because upstream emits a PAX header per entry.
- Peak RSS is bounded by the concurrency budgets; restore's live heap after a
  forced GC is ~5 MiB and the feed buffer peaks around 20 MiB. Save's RSS is
  higher because read-ahead/queue pages are retained by the allocator.
- Small files are written with one `writeFileSync` (`wx`, so symlinks are never
  followed) plus `chmod` only for special bits and `utimesSync`; this halved
  the JS-to-native calls and moved Linux restore from 11.8 s to 9.0 s. Two
  write workers help Linux; four oversubscribe it. macOS uses four. The
  remaining cost is metadata syscalls plus main-thread parsing, not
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
