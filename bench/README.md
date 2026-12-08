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
on `ubuntu-latest` (commit `9cc722a`):

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, ours (framed fragments) | 3,815 | 1,136* | 66 | 7.78 |
| save through local v2 upload | 3,726 | 1,192* | 163 | 7.78 |
| save, tar + zstdmt | 2,725 | — | 44 | 16.23 |
| restore, ours (single stream) | 8,774 | 16,123 | 83 | — |
| restore, frame-aware baseline | 9,131 | 16,328 | 81 | — |
| restore, tar + unzstd | 8,289 | — | 7 | — |
| download + restore, ours (local HTTP) | 9,730 | 16,515 | 104 | — |

\* Parent-process CPU only; tar/read work runs in child processes.

Recent jobs range from 8.8–9.5 s for ours versus 8.3–10.1 s for tar, so Linux
extraction is at parity rather than a clear win. CPU dropped from ~23 s to
~16 s after the framed-archive fast parser. The consistent wins are archive
size (7.8 vs 16.2 MiB) and download time.

Entry-aligned byte-range extraction and one-child-per-frame restore were both
measured on this fixture and not adopted: 36.2 s and 12.75 s versus 9.8 s and
12.99 s for streaming at the time. syscall batching, `close_range`, io_uring
and four write workers were also measured and rejected; see the section below.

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

- **Extraction is at parity with GNU tar on Linux** (8.8 vs 8.3 s in the
  latest job; 9.0 vs 9.5 s in the previous one) and **8–40% faster than BSD
  tar on macOS**, while the archive is ~2x smaller. On a real network the
  smaller archive reduces download time and bytes transferred.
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
  the JS-to-native calls and moved Linux restore from 11.8 s to 9.0 s. Framed
  archives also skip the tar checksum loop and GNU-only metadata, cutting CPU
  from ~23 s to ~16 s. Two write workers help Linux; four oversubscribe it.
  macOS uses four. The remaining cost is metadata syscalls plus main-thread
  parsing, not decompression or download.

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
