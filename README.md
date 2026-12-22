# fast-cache-action

A streaming replacement for [`actions/cache`](https://github.com/actions/cache)
with the same `with:` options and outputs as `actions/cache@v6.1.0`, including
the `/restore` and `/save` sub-actions. To switch, change the `uses:` reference
and keep your existing options and keys. Cache entries are shared when the
key and cache version match.

## Quick start

Cache dependencies and reuse them in later steps:

```yaml
- uses: oven-sh/setup-bun@v2

- uses: yoshi-taka/fast-cache-action@v0.3.1
  with:
    path: ~/.npm
    key: ${{ runner.os }}-npm-${{ hashFiles('**/package-lock.json') }}
    restore-keys: |
      ${{ runner.os }}-npm-
```

To restore and save at explicit points, use the `restore` and `save`
sub-actions:

```yaml
- uses: oven-sh/setup-bun@v2

- uses: yoshi-taka/fast-cache-action/restore@v0.3.1
  id: cache
  with:
    path: path/to/dependencies
    key: ${{ runner.os }}-deps-${{ hashFiles('**/bun.lock') }}

# ... install or build ...

- uses: yoshi-taka/fast-cache-action/save@v0.3.1
  if: steps.cache.outputs.cache-hit != 'true'
  with:
    path: path/to/dependencies
    key: ${{ steps.cache.outputs.cache-primary-key }}
```

### Runner requirements

Linux, macOS and Windows are supported. Self-hosted runners need Actions
Runner `2.327.1` or newer for the `node24` action runtime. The examples install
Bun for the faster path. Skip `setup-bun` if `bun` is already on `PATH`. If
you run without Bun, the cache still works using the runner's Node 24.
[Standalone binaries](docs/architecture.md#distribution) are available
separately as release assets.

## Performance

[Real-world benchmarks](bench/README.md#real-repository-benchmarks) measured
**25–34% shorter cache restore times** than `actions/cache` on Apache
Superset, rust-analyzer, and Grafana. Grafana's average restore fell from
84.0 to 58.5 seconds, and rust-analyzer's from 28.9 to 18.9 seconds. Next.js
restore times were similar in the same comparison.

- **Save:** packs, compresses and uploads data as it becomes available,
  overlapping work instead of waiting for a complete local archive.
- **Restore:** decompresses and extracts while the download is still in
  progress. On supported Bun runners, parallel range requests help keep
  the extractor fed.

In the [v0.3.0 release evaluation](bench/history/v0.3.0-release-eval.md),
the Bun path cut median save time by **41.5%** and restore time by **30.8%**
compared with `actions/cache` across 36 conditions on Linux x64/arm64, macOS
and Windows. Results vary with the workload, runner and cache service.

A [separate restore benchmark](bench/history/v0.3-restore-coldstart.md) found
that large-cache extraction took 1.5–4× as long on the Node fallback as on Bun.

## Inputs

| Input                  | Required | Default | Description                                                                                                                                                                         |
| ---------------------- | -------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `path`                 | yes      |         | Files, directories or wildcard patterns to cache and restore.                                                                                                                       |
| `key`                  | yes      |         | Explicit key for the cache entry.                                                                                                                                                   |
| `restore-keys`         | no       |         | Ordered multiline prefix keys to try when `key` has no exact hit.                                                                                                                   |
| `upload-chunk-size`    | no       |         | On GitHub.com, accepted only for compatibility and has no effect. Both this action and `actions/cache` choose their own upload block sizes.                                         |
| `enableCrossOsArchive` | no       | `false` | Allow an archive saved on one operating system to be restored on another.                                                                                                           |
| `fail-on-cache-miss`   | no       | `false` | Fail the workflow when no entry is found.                                                                                                                                           |
| `lookup-only`          | no       | `false` | Check for an entry without downloading it. Does not change save behavior.                                                                                                           |
| `save-always`          | no       | `false` | Deprecated in both this action and `actions/cache`. Setting it does not make either action save after a failed job. Use `/save` with an explicit `if:` to control when saving runs. |

The [`restore` sub-action](restore/action.yml) accepts `path`, `key`,
`restore-keys`, `enableCrossOsArchive`, `fail-on-cache-miss` and
`lookup-only`. The [`save` sub-action](save/action.yml) accepts `path`,
`key`, `upload-chunk-size` and `enableCrossOsArchive`.

## Outputs

| Output              | Action         | Description                                                                           |
| ------------------- | -------------- | ------------------------------------------------------------------------------------- |
| `cache-hit`         | cache, restore | `true` for an exact `key` match, `false` for a `restore-keys` match, empty on a miss. |
| `cache-primary-key` | restore        | Resolved key used for the lookup.                                                     |
| `cache-matched-key` | restore        | Key of the restored entry, which may be a prefix match.                               |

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

Existing `actions/cache` entries are reusable when the key and cache version
match. Use `enableCrossOsArchive: true` for cross-OS archives. Real-service
tests verify same-OS exchanges with `actions/cache` in both directions on
Linux, macOS and Windows.

## Security and limitations

- Restore targets must be within `GITHUB_WORKSPACE` or a literal prefix of
  the configured `path` inputs. Use a trusted runner: a concurrent process
  running as the same user can still race filesystem path checks during
  restore. See [restore safeguards](docs/architecture.md#security).
- Sparse tar entries are rejected.
- [Workflow dependency lockfiles](https://docs.github.com/actions/concepts/security/workflow-dependency-lockfiles)
  can pin the tagged examples above in the repository that runs the workflow.

## Documentation and benchmarks

- [Architecture and internals](docs/architecture.md)
- [Runtime settings and diagnostics](docs/architecture.md#runtime-settings)
- [Benchmarks, measurements and reproduction](bench/README.md)
- [Benchmarking notes for third parties](docs/benchmarking.md)
- [Formal models and scope](formal/README.md)
- [Release process](docs/release.md)

## License

[MIT](LICENSE)
