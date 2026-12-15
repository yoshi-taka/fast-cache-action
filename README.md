# fast-cache-action

A streaming replacement for `actions/cache` that uses the same GitHub Actions
cache service, workflow inputs, and cache version calculation. It is written
in TypeScript and optimized for Bun.

## Performance on real repositories

On eight GitHub-hosted Azure Linux runners, Fast Cache Action with Bun
reduced median time from cache restore through the next build or install:

| Repository and timed workload | Fast Cache Action, default single GET | Fast Cache Action, eight parallel ranges |
| --- | ---: | ---: |
| Go 1.25.5 `cmd/go`: restore the Go build cache and run `go build` | 9.1% less time | 11.5% less time |
| `actions/cache` v6.1.0: restore the npm cache and run offline `npm ci` with scripts disabled | 2.2% less time | 3.4% less time |

Each percentage is the median of the eight per-runner reductions versus
`actions/cache` v6.1.0. All variants restored the same archive for each
workload. With the default setting, Go was faster on seven runners and npm
on six. All Go builds reused cached packages, and all npm installs succeeded.
Parallel ranges are opt-in and use more memory.
[Benchmark details](bench/README.md#range-integration-check-against-upstream) ·
[GitHub Actions run](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49234437579)

## Compatibility with `actions/cache`

The main action and the `restore` and `save` sub-actions accept the same
workflow inputs and return the same outputs. Both actions use the same cache
key and version calculation for equivalent inputs and settings. Standard
tar/zstd and tar/gzip archives allow either action to restore the other's
cache. See [compatibility details](#compatibility-details) for platform and
archive behavior.

The [compatibility workflow](.github/workflows/e2e-cache.yml) checks
save-and-restore in both directions against `actions/cache` v6.1.0. In
[run 49550134046](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49550134046),
the bidirectional check passed on macOS and Windows. The Ubuntu job failed
the upstream-to-Fast-Cache verification.

## Why it is faster

- **Restore while downloading.** The extractor reads a tar stream as zstd or
  gzip decompresses it, so file creation can start while bytes are still
  arriving.
- **Batch small-file writes.** On Linux x64 with Bun, eligible files are
  written in native batches, reducing per-file JavaScript and worker
  overhead.
- **Start uploading while packing.** Cache reservation overlaps archive
  preparation. For large directory trees, workers compress tar fragments
  independently and upload can start as frames become ready. The result
  remains readable by standard zstd and tar tools.

[Architecture and internals](docs/architecture.md)

## Requirements

- A GitHub Actions runner. The action declares the `node24` runtime, so
  self-hosted runners need Actions Runner `2.327.1` or newer.
- Bun is optional. Add `oven-sh/setup-bun@v2` before the cache step to run
  the Bun bundle; without it the same code runs on Node 24.

The launcher prefers a compiled platform binary in `bin/`, then the Bun
bundle, then the Node bundle.

## Quick start

Cache dependencies and reuse them in later steps:

```yaml
- uses: yoshi-taka/fast-cache-action@main
  with:
    path: ~/.npm
    key: ${{ runner.os }}-npm-${{ hashFiles('**/package-lock.json') }}
    restore-keys: |
      ${{ runner.os }}-npm-
```

To restore and save at explicit points, use the `restore` and `save`
sub-actions:

```yaml
- uses: yoshi-taka/fast-cache-action/restore@main
  id: cache
  with:
    path: path/to/dependencies
    key: ${{ runner.os }}-deps-${{ hashFiles('**/bun.lock') }}

# ... install or build ...

- uses: yoshi-taka/fast-cache-action/save@main
  if: steps.cache.outputs.cache-hit != 'true'
  with:
    path: path/to/dependencies
    key: ${{ steps.cache.outputs.cache-primary-key }}
```

## Inputs

| Input | Required | Default | Description |
| --- | --- | --- | --- |
| `path` | yes | | Files, directories or wildcard patterns to cache and restore. |
| `key` | yes | | Explicit key for the cache entry. |
| `restore-keys` | no | | Ordered multiline prefix keys to try when `key` has no exact hit. |
| `upload-chunk-size` | no | | Chunk size in bytes for splitting large files during upload. |
| `enableCrossOsArchive` | no | `false` | Allow an archive saved on one operating system to be restored on another. |
| `fail-on-cache-miss` | no | `false` | Fail the workflow when no entry is found. |
| `lookup-only` | no | `false` | Check for an entry without downloading it. Does not change save behavior. |
| `save-always` | no | `false` | Accepted for compatibility but deprecated: the post step still runs only after a successful job. |

The [`restore` sub-action](restore/action.yml) accepts `path`, `key`,
`restore-keys`, `enableCrossOsArchive`, `fail-on-cache-miss` and
`lookup-only`. The [`save` sub-action](save/action.yml) accepts `path`,
`key`, `upload-chunk-size` and `enableCrossOsArchive`.

## Outputs

| Output | Action | Description |
| --- | --- | --- |
| `cache-hit` | cache, restore | `true` for an exact `key` match, `false` for a `restore-keys` match, empty on a miss. |
| `cache-primary-key` | restore | Resolved key used for the lookup. |
| `cache-matched-key` | restore | Key of the restored entry, which may be a prefix match. |

## Behavior

- The main action restores in its main step and saves in a post step guarded
  by `success()`. A save is skipped when the primary key was an exact hit.
- Runs without a branch or tag ref are skipped with a warning.
- Restoring with a read-only cache token is allowed. Saving with one logs a
  warning and completes successfully instead of failing the job.
- Save failures (reservation, finalize, upload) are reported but do not fail
  the job.
- `lookup-only: true` still sets `cache-hit` and the restore outputs.

## Compatibility details

The action keeps the public cache contract, not only the archive layout:

- Input names, output names and state keys (`CACHE_KEY`, `CACHE_RESULT`) are
  unchanged.
- Cache version hashing keeps the same component order (paths, compression
  method, cross-OS flag, salt), so entries are shared with other clients.
- The v2 cache service API is used, with the v1 artifact cache API on GitHub
  Enterprise Server. `ACTIONS_CACHE_MODE` read/write gating is respected.
- zstd and gzip archives are written when appropriate, and the format is
  detected on restore. Archives are POSIX ustar with PAX extensions and can
  be read by GNU/BSD tar.
- Regular files, directories, symlinks and hardlinks are preserved with
  modes, mtimes and PAX long names. Sparse tar entries are rejected.
- Linux, macOS and Windows are supported, including cross-OS archives when
  enabled.

## Experimental and performance settings

These are environment variables on the cache step. They are independent
and off by default.

| Variable | Effect |
| --- | --- |
| `FAST_CACHE_DOWNLOAD_CONCURRENCY` | `2`, `4` or `8` requests HTTP byte ranges for HTTPS Azure Blob cache URLs on Linux with Bun. `2`/`4` use 4 MiB blocks, `8` uses 2 MiB blocks, with a 16 MiB window. Other values and hosts use one GET. |
| `FAST_CACHE_NOATIME` | `1` applies `chattr +A` to new literal cache directories on Linux, so reads in the next step do not update access times. No mount or root access is needed. It does not speed up restore itself and is not for caches that use atime for eviction. |
| `FAST_CACHE_INODE_PREFETCH` | `1` opts into non-interactive sudo for a bundled helper on GitHub-hosted Linux x64 runners with Bun. It advises the kernel to prefetch up to 112 MiB of ext4 inode tables read-only. It can increase disk traffic and page-cache use; restore continues if it is unavailable. |
| `FAST_CACHE_METRICS_FILE` | Write phase metrics to the given file. `FAST_CACHE_METRICS=1` or `RUNNER_DEBUG` also enables metrics output. |

`FAST_CACHE_WRITE_WORKERS`, `FAST_CACHE_GC_EVERY`, `FAST_CACHE_PARALLEL_SAVE`,
`FAST_CACHE_PARALLEL_MIN_CHILDREN`, `FAST_CACHE_SYNC_READ`,
`FAST_CACHE_SYNC_EXTRACT_LIMIT` and `FAST_CACHE_SOCKET_TIMEOUT_MS` expose
lower-level tuning and keep their built-in defaults unless set.

## Documentation and benchmarks

- [Benchmarks and measurements](bench/README.md)

## License

[MIT](LICENSE)
