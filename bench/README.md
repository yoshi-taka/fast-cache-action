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
on `ubuntu-latest` (commit `7df01d9`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (framed fragments) | 4,528 | 1,278* | 65 | 7.84 |
| save through local v2 upload | 4,495 | 1,392* | 163 | 7.84 |
| save, tar + zstdmt | 3,212 | — | 44 | 16.60 |
| restore, ours (single stream) | 11,760 | 18,487 | 82 | — |
| restore, frame-aware baseline | 13,183 | 18,422 | 81 | — |
| restore, tar + unzstd | 11,289 | — | 7 | — |
| download + restore, ours (local HTTP) | 13,496 | 18,704 | 105 | — |

\* Parent-process CPU only; tar/read work runs in child processes.

Run-to-run ranges across recent jobs: save 4.1–5.9 s vs tar 3.2–3.8 s;
restore 10.3–12.2 s vs tar 10.2–11.7 s. Linux uses two small-file write
workers; larger files use the async 64-handle path. At this scale the win over
tar is the archive size (7.8 vs 16.6 MiB) and download time, not extraction
wall time.

Entry-aligned byte-range extraction and one-child-per-frame restore were both
measured on this fixture and not adopted: 36.2 s and 12.75 s versus 9.8 s and
12.99 s for streaming at the time.

## GitHub-hosted macOS results

Fixture: 100,000 files (smaller macOS runner disk), median of 3 runs (commit
`7df01d9`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (`Bun.file` read-ahead) | 15,267 | 1,787 | 25 | 2.60 |
| save through local v2 upload | 20,043 | 1,354 | 49 | 2.60 |
| save, BSD tar + zstd | 17,799 | 9,630 | — | 5.94 |
| restore, ours (single stream) | 14,049 | 15,624 | 47 | — |
| restore, frame-aware (production) | 14,063 | 20,057 | 46 | — |
| restore, BSD tar + unzstd | 21,059 | 16,240 | — | — |
| download + restore, ours (local HTTP) | 16,123 | 20,588 | 51 | — |

The macOS runner is noticeably slower and more variable than Linux. Compare
rows from the same run rather than mixing runs; a ±30% swing between jobs is
normal on this fixture. Frame-aware and single-stream restore tie in this job
(14.0 s each); two earlier jobs favored frame-aware (12.8–13.9 s versus
14.8–15.8 s). Both paths are well ahead of BSD tar's 21.1 s.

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

- **Extraction is at parity with GNU tar on Linux and ~1.5x faster than BSD tar
  on macOS**, while the archive is ~2x smaller. On a real network the smaller
  archive reduces download time and bytes transferred.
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
