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
bundle, then the Node bundle. Release binaries are attached to GitHub
Releases; a repository checkout without `bin/` uses the checked-in `dist/`
bundles.

## Performance

Against upstream `actions/cache` in the final v0.3.0 evaluation: 36
conditions (nine dependency/build ecosystems on Linux x64/arm64, macOS and
Windows), two alternating rounds per condition, and every restore checked:

- Save time reduction median: **41.5%** (72/72 wins; P95 delta -14.3%)
- Restore time reduction median: **30.8%** (72/72 wins; P95 delta -7.6%)
- Restore + install/build median: **15.4%**; Save + restore + install/build
  median: **22.8%**
- Mean cache size: **128.6 MiB vs 129.1 MiB** for upstream

The 50% Save/Restore targets are not met yet; the remaining gaps and
per-condition tables are in [bench/README.md](bench/README.md). Numbers vary
with runner storage and cache service; compare pairs from the same run rather
than mixing hosts.

## Quick start

Cache dependencies and reuse them in later steps:

```yaml
- uses: yoshi-taka/fast-cache-action@v0.3.0
  with:
    path: ~/.npm
    key: ${{ runner.os }}-npm-${{ hashFiles('**/package-lock.json') }}
    restore-keys: |
      ${{ runner.os }}-npm-
```

To restore and save at explicit points, use the `restore` and `save`
sub-actions:

```yaml
- uses: yoshi-taka/fast-cache-action/restore@v0.3.0
  id: cache
  with:
    path: path/to/dependencies
    key: ${{ runner.os }}-deps-${{ hashFiles('**/bun.lock') }}

# ... install or build ...

- uses: yoshi-taka/fast-cache-action/save@v0.3.0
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

## Default configuration

The release defaults are fixed to the configuration used for the validation
matrix above:

- Restore: streaming tar extraction with the fast parser for this action's
  archives, 2 write workers on Linux (adaptive up to 4 on large framed Linux
  x64 Bun restores with 4+ CPUs), 4 on macOS and Windows, 256 KiB small-file
  threshold, 64 in-flight files, 128 MiB buffered budget, GC every 10,000
  files. Bun uses bounded ranged downloads on GitHub-hosted runners (16 on
  Linux, 8 on macOS and Windows); Node uses one GET. Independent deferred
  hardlinks are resolved concurrently (default 32, opt-out via
  `FAST_CACHE_HARDLINK_CONCURRENCY=1`) while duplicate targets and dependent
  links stay ordered.
- Save: zstd (external CLI when present, in-process fallback), level 3 on
  all platforms, 4 MiB v2 upload blocks with 8 in flight, 32 MiB v1 chunks,
  parallel fragments for large trees, native walker/tar encoding on Linux
  x64/arm64 Bun (including PAX and hardlinks), and native small-file writes
  on Linux x64 Bun. A bounded size-weighted sample of file slices estimates
  level-1/3 ratios and compression throughput and picks level/threads by
  predicted streaming completion time (`FAST_CACHE_ADAPTIVE_COMPRESSION=0`
  disables sampling). The external zstd child uses one fewer thread than the
  available CPUs on Linux and automatic threads (`-T0`) on macOS. Speculative
  shard preconnect is off (`FAST_CACHE_PRECONNECT_COUNT=0`); ordinary
  `fetch.preconnect` warm-up is on.
- Hosted Linux optimizations: `FAST_CACHE_NOATIME` and
  `FAST_CACHE_INODE_PREFETCH` are on for GitHub-hosted Linux runners (inode
  prefetch also requires x64 and Bun and skips archives below 16 MiB).

All overrides below are independent environment variables on the cache step.

### Experimental and tuning settings

| Variable | Effect |
| --- | --- |
| `FAST_CACHE_DOWNLOAD_CONCURRENCY` | Sets the HTTP byte-range window (1–32) for HTTPS Azure Blob cache URLs when Bun is available. `1` disables ranges and uses one GET. Defaults on GitHub-hosted runners are 16 on Linux, 8 on macOS and 8 on Windows; elsewhere one GET. Windows of 8 or more use 8 MiB blocks, smaller windows 4 MiB, capped by the 256 MiB window budget. The window adapts between 2 and the configured size unless `FAST_CACHE_ADAPTIVE_DOWNLOAD=0`. |
| `FAST_CACHE_NOATIME` | On Linux, applies `chattr +A` to new literal cache directories, so reads in the next step do not update access times. Default on for GitHub-hosted Linux runners; `0` disables it and `1` forces it elsewhere. No mount or root access is needed. It does not speed up restore itself and is not for caches that use atime for eviction. |
| `FAST_CACHE_INODE_PREFETCH` | On GitHub-hosted Linux x64 runners with Bun, runs a bundled helper through non-interactive sudo. It advises the kernel to prefetch up to 112 MiB of ext4 inode tables read-only. Default on there for archives of at least 16 MiB; smaller archives skip the helper startup. `0` disables it and `1` bypasses the 16 MiB threshold on supported hosted hosts. It can increase disk traffic and page-cache use; restore continues if it is unavailable. |
| `FAST_CACHE_METRICS_FILE` | Write phase metrics to the given file. `FAST_CACHE_METRICS=1` or `RUNNER_DEBUG` also enables metrics output. |
| `FAST_CACHE_PRECONNECT` | Set to `0` to disable optional connection warm-up (`fetch.preconnect` and the save-side speculative upload preconnect). Preconnect is best-effort and has no effect on Windows, on non-Bun runtimes, or when an HTTP proxy is configured. |
| `FAST_CACHE_PRECONNECT_THRESHOLD_MS` | TCP-connect latency threshold for save-side speculative upload preconnect (default `50` ms). Preconnect is only armed when a cheap metadata estimate predicts a single-block archive (archive estimate at most 90% of the upload block size). On slower links, TLS connections to the configured cache-storage shard candidates are opened while `CreateCacheEntry` is in flight; the matching one is used for a single-block upload and all others are closed. |
| `FAST_CACHE_PRECONNECT_COUNT` | Opt-in number of shard hosts to preconnect when the slow-link threshold is met (`0`–`23`, default `0`). Hosts are ordered by observed frequency; `23` uses every known shard, `0` disables probing and candidate sockets while leaving `fetch.preconnect` warm-up intact. Counts such as `4`, `8` and `16` trade hit rate for fewer speculative sockets. Unknown hosts always fall back to the normal upload path. |
| `FAST_CACHE_PRECONNECT_BATCH` / `FAST_CACHE_PRECONNECT_STAGGER_MS` | Candidate launch is staged in batches (`4` hosts) separated by a delay (`10` ms) instead of opening every socket at once. Unlaunched candidates are dropped if the reservation resolves first. |
| `FAST_CACHE_PRECONNECT_WAIT_MS` | Maximum time in milliseconds to wait for the chosen preconnected socket before falling back to the normal upload (default `120`). The speculative and normal paths are never sent concurrently. |

Lower-level tuning: `FAST_CACHE_WRITE_WORKERS`, `FAST_CACHE_GC_EVERY`,
`FAST_CACHE_PARALLEL_SAVE`, `FAST_CACHE_PARALLEL_MIN_CHILDREN`,
`FAST_CACHE_SYNC_READ`, `FAST_CACHE_NATIVE_WALK`,
`FAST_CACHE_NATIVE_ENCODE`, `FAST_CACHE_NATIVE_WRITE`,
`FAST_CACHE_ZSTD_WORKERS`, `FAST_CACHE_ZSTD_LEVEL`,
`FAST_CACHE_ZSTD_JOB_SIZE`, `FAST_CACHE_ZSTD_THREADS`,
`FAST_CACHE_SYNC_EXTRACT_LIMIT`, `FAST_CACHE_SOCKET_TIMEOUT_MS`,
`FAST_CACHE_FAST_TAR`, `FAST_CACHE_UPLOAD_BLOCK_SIZE`,
`FAST_CACHE_RANGE_BLOCK_BYTES`, `FAST_CACHE_RANGE_WINDOW_BYTES`,
`FAST_CACHE_EXTRACT_CONCURRENCY`, `FAST_CACHE_MAX_BUFFERED_BYTES`,
`FAST_CACHE_HARDLINK_CONCURRENCY`, `FAST_CACHE_ADAPTIVE_COMPRESSION`,
`FAST_CACHE_ADAPTIVE_SCAN_LIMIT`, `FAST_CACHE_ADAPTIVE_SAMPLE_FILES`,
`FAST_CACHE_ADAPTIVE_SAMPLE_BYTES`, `FAST_CACHE_ADAPTIVE_UPLOAD_MBPS`,
`CACHE_UPLOAD_CHUNK_SIZE` and `CACHE_UPLOAD_CONCURRENCY`. They keep their
built-in defaults unless set. `FAST_CACHE_ZSTD_THREADS=0` restores zstd auto
thread selection.

Internal/benchmark-only switches (not part of the user contract):
`FAST_CACHE_STARTUP_TRACE`, `FAST_CACHE_WRITE_DIAG`,
`FAST_CACHE_COMPRESSION`, `FAST_CACHE_FRAGMENT_*`,
`FAST_CACHE_DEFERRED_HARDLINKS`, `FAST_CACHE_ZSTD_PROCESS`,
`FAST_CACHE_PREFETCH`, `FAST_CACHE_SAVE_GC`, `FAST_CACHE_PARALLEL_WORKERS`,
`FAST_CACHE_FIRST_FRAME_FRACTION`, `FAST_CACHE_PARALLEL_BALANCE` and
`FAST_CACHE_FRAGMENT_CONCURRENCY`.

The rejected native streaming extractor, native save reader threads, native
in-process save compression (E1), native HTTP client selection and
download-only diagnostics were removed from the release path; they are
preserved only on `experiment/unadopted-pre-beta` (E1C spool scheduling is on
`e1c-spool-scheduling`). `FAST_CACHE_NATIVE_READERS`,
`FAST_CACHE_NATIVE_COMPRESS`, `FAST_CACHE_NATIVE_STREAM*`,
`FAST_CACHE_HTTP_CLIENT`, `FAST_CACHE_DOWNLOAD_ONLY`/`_HASH`,
`FAST_CACHE_FRAME_STREAM` and `FAST_CACHE_BUN_READ` are no longer read.

## Security and limitations

- Restore targets are confined to `GITHUB_WORKSPACE` or the literal prefix of
  the configured `path` inputs. Archive-created symlinks are tracked, cached
  directory decisions are invalidated when a path is replaced, in-flight
  writes are drained before a later symlink can replace their parent, and an
  archive symlink cannot replace a workspace/cache-root trust boundary.
- Pre-existing hardlinks are never truncated in place; restoring a file
  unlinks the old name and creates a fresh inode. Directory metadata is applied
  through a descriptor opened with `O_DIRECTORY|O_NOFOLLOW`, never through a
  symlink. Windows device names, alternate-data-stream separators, and
  trailing dot/space path components are rejected.
- Save glob expansion does not traverse symlinked directories and file reads
  open with `O_NOFOLLOW`, so a checked-out symlink cannot exfiltrate targets
  outside the requested paths.
- **Trusted-runner limitation:** path-based Node filesystem APIs are used for
  portability, so a concurrent process running as the same user that races
  path components during restore can still create a TOCTOU window; run the
  action on a trusted runner without untrusted concurrent processes sharing
  the workspace. Archive-local ordering races and deterministic symlink/
  hardlink attacks are covered by `test/security.test.ts`.
- Sparse tar entries are rejected rather than reconstructed. Cross-OS archive
  exchange is supported with `enableCrossOsArchive=true`; the real-service
  cross-compatibility workflow validates same-OS bidirectional transfers on
  Linux, macOS and Windows, not every cross-OS OS pair.
- Save RSS on very large trees is higher than upstream `actions/cache` in the
  measurements recorded on the experiment branch; the default zstd child path
  is the validated release configuration. See
  [docs/architecture.md](docs/architecture.md) for the concurrency and memory
  model.

## Documentation and benchmarks

- [Architecture, mechanism and internals](docs/architecture.md)
- [Benchmarks, measurements and reproduction](bench/README.md)
- [Benchmarking notes for third parties](docs/benchmarking.md)
- [Formal models and scope](formal/README.md)
- [Release process](docs/release.md)

## License

[MIT](LICENSE)
