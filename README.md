# fast-cache-action

A streaming cache action for GitHub Actions, written in TypeScript and
optimized for Bun. It stores dependencies and build outputs in the GitHub
Actions cache service and replaces the archive pipeline with a single-pass
tar/zstd stream. The workflow-facing contract stays the same, so existing
cache keys, versions, state and outputs keep working.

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

## Compatibility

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

These are environment variables on the cache step. They are independent.
`FAST_CACHE_NOATIME` and `FAST_CACHE_INODE_PREFETCH` are on by default on
GitHub-hosted Linux runners (the latter needs x64 and Bun); set them to `0`
to disable.

| Variable | Effect |
| --- | --- |
| `FAST_CACHE_DOWNLOAD_CONCURRENCY` | Sets the HTTP byte-range window (1–32) for HTTPS Azure Blob cache URLs when Bun is available. `1` disables ranges and uses one GET. Defaults on GitHub-hosted runners are 16 on Linux, 8 on macOS and 8 on Windows; elsewhere one GET. Windows of 8 or more use 8 MiB blocks, smaller windows 4 MiB (the remaining bytes of small archives are split to fill the window), capped by the window byte budget. |
| `FAST_CACHE_NOATIME` | On Linux, applies `chattr +A` to new literal cache directories, so reads in the next step do not update access times. Default on for GitHub-hosted Linux runners; `1` forces it, `0` disables it. No mount or root access is needed. It does not speed up restore itself and is not for caches that use atime for eviction. |
| `FAST_CACHE_INODE_PREFETCH` | On GitHub-hosted Linux x64 runners with Bun, runs a bundled helper through non-interactive sudo. It advises the kernel to prefetch up to 112 MiB of ext4 inode tables read-only. Default on there for archives of at least 16 MiB; smaller archives skip the helper startup. `0` disables it and `1` forces it. It can increase disk traffic and page-cache use; restore continues if it is unavailable. |
| `FAST_CACHE_METRICS_FILE` | Write phase metrics to the given file. `FAST_CACHE_METRICS=1` or `RUNNER_DEBUG` also enables metrics output. |
| `FAST_CACHE_PRECONNECT` | Set to `0` to disable optional connection warm-up (`fetch.preconnect` and the save-side speculative upload preconnect). Preconnect is best-effort and has no effect on Windows, on non-Bun runtimes, or when an HTTP proxy is configured. |
| `FAST_CACHE_PRECONNECT_THRESHOLD_MS` | TCP-connect latency threshold for save-side speculative upload preconnect (default `50` ms). Preconnect is only armed when a cheap metadata estimate predicts a single-block archive (archive estimate at most 90% of the upload block size). On slower links, TLS connections to the configured cache-storage shard candidates are opened while `CreateCacheEntry` is in flight; the matching one is used for a single-block upload and all others are closed. |
| `FAST_CACHE_PRECONNECT_COUNT` | Opt-in number of shard hosts to preconnect when the slow-link threshold is met (`0`–`23`, default `0`). Hosts are ordered by observed frequency; `23` uses every known shard, `0` disables probing and candidate sockets while leaving `fetch.preconnect` warm-up intact. Counts such as `4`, `8` and `16` trade hit rate for fewer speculative sockets. Unknown hosts always fall back to the normal upload path. |
| `FAST_CACHE_PRECONNECT_BATCH` / `FAST_CACHE_PRECONNECT_STAGGER_MS` | Candidate launch is staged in batches (`4` hosts) separated by a delay (`10` ms) instead of opening every socket at once. Unlaunched candidates are dropped if the reservation resolves first. |
| `FAST_CACHE_PRECONNECT_WAIT_MS` | Maximum time in milliseconds to wait for the chosen preconnected socket before falling back to the normal upload (default `120`). The speculative and normal paths are never sent concurrently. |

`FAST_CACHE_WRITE_WORKERS`, `FAST_CACHE_GC_EVERY`, `FAST_CACHE_PARALLEL_SAVE`,
`FAST_CACHE_PARALLEL_MIN_CHILDREN`, `FAST_CACHE_SYNC_READ`,
`FAST_CACHE_NATIVE_WALK`, `FAST_CACHE_NATIVE_ENCODE`,
`FAST_CACHE_NATIVE_COMPRESS`, `FAST_CACHE_ZSTD_WORKERS`,
`FAST_CACHE_ZSTD_LEVEL`, `FAST_CACHE_ZSTD_JOB_SIZE`,
`FAST_CACHE_SYNC_EXTRACT_LIMIT` and `FAST_CACHE_SOCKET_TIMEOUT_MS` expose
lower-level tuning and keep their built-in defaults unless set (save zstd
defaults to level 5 for larger macOS saves and level 3 for tiny archives on
all platforms; the external zstd child uses one fewer than the available CPU
count when at least three CPUs are present, leaving a core for the producer,
and `FAST_CACHE_ZSTD_THREADS=0` restores zstd auto). `FAST_CACHE_BUN_READ=0` uses `fs/promises`
`readFile` read-ahead on save instead of `Bun.file` (macOS uses `readFile` by
default; `1` restores `Bun.file`). `FAST_CACHE_FAST_TAR=0` disables the fast
tar parser for archives written by this action.

## Documentation and benchmarks

- [Architecture and internals](docs/architecture.md)
- [Benchmarks and measurements](bench/README.md)

## License

[MIT](LICENSE)
