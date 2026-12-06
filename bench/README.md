# Benchmarks

The benchmark compares this implementation with the archive pipeline used by
`actions/cache` on Linux: GNU/BSD tar `--posix` piped through zstd/unzstd.

```sh
bun run bench:fixture --files 300000 --out /tmp/fast-cache-bench/fixture
bun run bench -- --workdir /tmp/fast-cache-bench --files 300000 --runs 3 --strict
```

Each measured process is isolated and reports wall time, CPU time, peak RSS and
archive size. Restore is measured both from a local archive and through a local
HTTP server to exercise the streaming download path.

## GitHub-hosted Linux x64 results

Fixture: 300,000 files, 90.7 MiB, 15,000 package directories. Median of 3
runs on `ubuntu-latest`:

| benchmark | wall ms | cpu ms | peak RSS MiB | archive MiB |
|---|---:|---:|---:|---:|
| save, our async Bun.file read-ahead | 10,817 | 19,004 | 278 | 8.06 |
| save, our sync read (Linux default) | 7,883 | 9,101 | 275 | 8.04 |
| save, tar + zstdmt | 3,510 | — | 44 | 16.77 |
| restore, ours | 10,433 | 24,808 | 86 | — |
| restore, tar + unzstd | 10,246 | — | 7 | — |
| download + restore, ours (local HTTP) | 12,353 | 25,106 | 113 | — |

Interpretation:

- Restore is at parity with GNU tar on this Linux runner. The file-creation
  syscalls dominate; the archive is 50% smaller, so network time is lower.
- Save on Linux is still limited by Bun's per-file JavaScript read loop. On
  macOS the read-ahead path is much faster than GNU tar (local 200k-file run:
  ~4.2 s vs ~22 s for tar+zstd).
- Peak RSS is bounded by the concurrency budgets, not the archive size. The
  extractor's live heap after a forced GC is ~5 MiB.

## Reproducing on a runner

Use the `Benchmark` workflow (`workflow_dispatch`). Inputs:

- `files`: fixture size (default 300000)
- `runs`: measured runs (default 3)
- `sync_read`: force sync file reads (`1`) or async read-ahead (`0`)
- `sync_limit`: opt-in synchronous small-file extraction limit

Artifacts contain the full `results.json`, including per-run CPU/RSS and phase
timings.
