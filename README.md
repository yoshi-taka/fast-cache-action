# fast-cache-action

[![GitHub Marketplace](https://img.shields.io/badge/Marketplace-Fast%20Cache%20Action-blue?logo=github)](https://github.com/marketplace/actions/fast-cache-action)

A streaming replacement for [`actions/cache`](https://github.com/actions/cache)
with the same `with:` options and outputs as `actions/cache@v6.1.0`, including
the `/restore` and `/save` sub-actions. To switch, change the `uses:` reference
and keep your existing options and keys. Cache entries are shared when the
key and cache version match. [Real-service tests](.github/workflows/e2e-cache.yml)
verify that caches saved by either action can be restored by the other on
Linux, macOS, and Windows (same OS).

## Quick start

After checking out your repository, cache npm downloads with the main
action. `setup-bun` is optional for the cache action: it enables the faster
Bun path. Skip it if Bun is already installed or if you want to use Node 24
alone.

```yaml
- uses: oven-sh/setup-bun@v2

- uses: yoshi-taka/fast-cache-action@v0.4.1
  with:
    path: ~/.npm
    key: ${{ runner.os }}-npm-${{ hashFiles('**/package-lock.json') }}
    restore-keys: |
      ${{ runner.os }}-npm-
```

To control when the cache is restored and saved, use the `restore` and
`save` sub-actions. This example caches Bun's package downloads; it uses
`setup-bun` to run `bun install` as well as to speed up the cache steps.

```yaml
- uses: oven-sh/setup-bun@v2

# setup-bun caches only the Bun executable. Cache downloaded packages separately.
- uses: yoshi-taka/fast-cache-action/restore@v0.4.1
  id: cache
  with:
    path: ~/.bun/install/cache
    key: ${{ runner.os }}-bun-${{ hashFiles('**/bun.lock') }}

- run: bun install --frozen-lockfile

- uses: yoshi-taka/fast-cache-action/save@v0.4.1
  if: steps.cache.outputs.cache-hit != 'true'
  with:
    path: ~/.bun/install/cache
    key: ${{ steps.cache.outputs.cache-primary-key }}
```

When migrating, keep the corresponding entry point (main, `/restore`, or
`/save`) and its existing inputs. To pin the version in your workflow, use
[a workflow lockfile or a full commit SHA](#security-and-limitations).

### Runner requirements

Linux, macOS and Windows are supported. Self-hosted runners need Actions
Runner `2.327.1` or newer for the `node24` action runtime. The action uses
Bun when it is on `PATH` and falls back to the runner's Node 24 otherwise.
[Standalone binaries](docs/architecture.md#distribution) are available
separately as release assets.

## Performance

[Real-world benchmarks](bench/README.md#real-repository-benchmarks) measured
**25–34% shorter cache restore times** than `actions/cache` on Apache
Superset, rust-analyzer, and Grafana. Grafana's average restore fell from
84.0 to 58.5 seconds, and rust-analyzer's from 28.9 to 18.9 seconds. Next.js
restore times were similar. These are averages over 2–6 measurements per
action per repository; the action revisions and runner type were not
recorded in the summary.

- **Save:** packs, compresses and uploads data as it becomes available,
  overlapping work instead of waiting for a complete local archive.
- **Restore:** decompresses and extracts while the download is still in
  progress. On supported Bun runners, parallel range requests help keep
  the extractor fed.

In the [v0.3.0 release evaluation](bench/history/v0.3.0-release-eval.md),
the Bun path cut median save time by **41.5%** and restore time by **30.8%**
compared with `actions/cache` across 36 conditions on Linux x64/arm64, macOS
and Windows. This matrix measures **v0.3.0**; the examples use **v0.4.1**.
Results vary with the workload,
runner and cache service.

A [separate restore benchmark](bench/history/v0.3-restore-coldstart.md) found
that large-cache extraction took 1.5–4× as long on the Node fallback as on Bun.

On Linux runners, mounting
[tmpdskfs](https://github.com/yoshi-taka/tmpdskfs) at the path you cache moves
the save and restore file I/O onto a filesystem built for short-lived CI
workspaces. Mount it from the workflow and pass the mounted path to `path`:

```yaml
- uses: yoshi-taka/tmpdskfs@main
  id: cache-fs
  with:
    mount-point: ${{ runner.temp }}/cache

- uses: yoshi-taka/fast-cache-action@v0.4.1
  with:
    path: ${{ runner.temp }}/cache
    key: ${{ runner.os }}-deps-${{ hashFiles('**/bun.lock') }}
```

The mount is Linux-only; on other runners use the path directly.

## Inputs

| Input                  | Required | Default | Description                                                               |
| ---------------------- | -------- | ------- | ------------------------------------------------------------------------- |
| `path`                 | yes      |         | Files, directories or wildcard patterns to cache and restore.             |
| `key`                  | yes      |         | Explicit key for the cache entry.                                         |
| `restore-keys`         | no       |         | Ordered multiline prefix keys to try when `key` has no exact hit.         |
| `upload-chunk-size`    | no       |         | On GitHub.com, accepted only for compatibility; ignored by both actions.  |
| `enableCrossOsArchive` | no       | `false` | Allow an archive saved on one operating system to be restored on another. |
| `fail-on-cache-miss`   | no       | `false` | Fail the workflow when no entry is found.                                 |
| `lookup-only`          | no       | `false` | Check for an entry without downloading it. Does not change save behavior. |
| `save-always`          | no       | `false` | Deprecated and ignored by both actions.                                   |

The [`restore` sub-action](restore/action.yml) accepts `path`, `key`,
`restore-keys`, `enableCrossOsArchive`, `fail-on-cache-miss` and
`lookup-only`. The [`save` sub-action](save/action.yml) accepts `path`,
`key`, `upload-chunk-size` and `enableCrossOsArchive`.

## Outputs

| Output              | Action           | Description                                                                           |
| ------------------- | ---------------- | ------------------------------------------------------------------------------------- |
| `cache-hit`         | Main, `/restore` | `true` for an exact `key` match, `false` for a `restore-keys` match, empty on a miss. |
| `cache-primary-key` | `/restore` only  | Primary key used for the lookup.                                                      |
| `cache-matched-key` | `/restore` only  | Key matched by the lookup, which may be a prefix match.                               |

The main action exposes only `cache-hit`. The `/save` sub-action has no
outputs.

## Behavior

- The main action restores in its main step and saves in a post step guarded
  by `success()`. A save is skipped when the primary key was an exact hit.
- `save-always` does not change the automatic save condition. Use `/save`
  with an explicit `if:` to control when a save runs.
- If `GITHUB_REF` is unset or empty, both restore and save skip with a
  warning. This applies to the main action and both sub-actions. A
  `pull_request` merge ref counts as a ref.
- Restoring with a read-only cache token is allowed. Saving with one logs a
  warning and completes successfully instead of failing the job.
- Save failures (reservation, finalize, upload) are reported but do not fail
  the job.
- `lookup-only: true` skips the download and reports the same lookup outputs.

### Overlapping restore with other steps

On runners that support parallel steps, `restore` can run alongside other
work. `parallel:` starts a group of steps together and waits for all of them
before the next step, which is the simplest form:

```yaml
- parallel:
    - name: Restore cache
      uses: yoshi-taka/fast-cache-action/restore@v0.4.1
      id: cache
      with:
        path: ~/.bun/install/cache
        key: ${{ runner.os }}-bun-${{ hashFiles('**/bun.lock') }}
    # A step that mostly waits, such as a health check or a slow HTTP call.
    - run: curl -fsS --retry 10 --retry-delay 3 http://127.0.0.1:8080/health

- run: bun install --frozen-lockfile
```

Outputs such as `cache-hit` are available after the group. If the other work
should stay in the foreground and the cache is only needed further down, give
the restore step `background: true` and add a `wait:` where it is needed; the
main action's automatic save runs after the runner's implicit wait for
background steps.

Overlap is only worth it when the other step is mostly waiting. Restore
already pipelines download, decompression and extraction and uses parallel
requests where available, so its bottleneck moves between phases; steps that
move bytes or use CPU or disk compete with whichever phase is running and can
cancel the gain. Until the wait, do not read or write the restored paths: the
restore path checks assume no concurrent process in the workspace.

## Compatibility

Existing `actions/cache` entries are reusable when the key and cache version
match. Use `enableCrossOsArchive: true` for cross-OS archives.

## Security and limitations

- Restore targets must be within `GITHUB_WORKSPACE` or a literal prefix of
  the configured `path` inputs. Use a trusted runner: a concurrent process
  running as the same user can still race filesystem path checks during
  restore. See [restore safeguards](docs/architecture.md#security).
- Sparse tar entries are rejected.
- [Workflow dependency lockfiles](https://docs.github.com/actions/concepts/security/workflow-dependency-lockfiles)
  can pin the tagged examples in the repository that runs the workflow.
  Without a lockfile, use a full commit SHA in `uses:` to pin the action.

## Documentation and benchmarks

- [Architecture and internals](docs/architecture.md)
- [Runtime settings and diagnostics](docs/architecture.md#runtime-settings)
- [Benchmarks, measurements and reproduction](bench/README.md)
- [Benchmarking notes for third parties](docs/benchmarking.md)
- [Formal models and scope](formal/README.md)
- [Release process](docs/release.md)

## License

[MIT](LICENSE)
