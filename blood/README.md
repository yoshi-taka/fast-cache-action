# fast-cache-core in Blood

A Blood port of the pure core logic of `fast-cache-action`, built with
Blood 0.0.19. It lives beside the TypeScript sources so both can be compared.

## What is ported

| Blood file | TypeScript original |
| --- | --- |
| `src/constants.blood` | `src/constants.ts` (`CompressionMethod`, salt, user agent, Twirp service) |
| `src/version.blood` | `src/cache/version.ts` (cache version hashing, compression override) |
| `src/ranges.blood` | `src/cache/ranges.ts` (Content-Range parsing, adaptive window, block size, concurrency policy, Azure host check) |
| `src/config.blood` | `src/cache/config.ts` (GHES detection, service version/URL, hosted runners, cache mode, runtime token) |
| `src/http.blood` | `src/cache/http.ts` and `src/cache/v2.ts` pure helpers (`joinBase`, API/Twirp URLs, retryable statuses, entry id) |
| `src/save.blood` | `src/cache/save.ts` (path/key validation, upload chunk size and concurrency) |
| `src/mode.blood` | `src/main.ts` (`modeFromArgv`) |
| `src/runtime.blood` | `src/runtime/core.ts` + `src/runtime/lifecycle.ts` (command escaping, input names/lines, booleans, exact key match) |
| `src/archive_spike_tests.blood` | `src/archive/*` + gzip: tar writer/reader and a tar + gzip + `std.sys.Fs` round-trip (spike) |
| `src/http_spike_tests.blood` | `src/cache/http.ts` client path: request/response through `http.Call.Loopback` and a real socket (spike) |
| `src/archive.blood` | `src/archive/*`: tree walking, tar building and extraction |
| `src/cli.blood` | `src/cli*.ts` + `src/cache/{save,restore}.ts`: the action entry point (v2 Twirp, zstd) |
| `src/v1_slice_tests.blood` | v1 artifactcache save/restore slice over HTTP (tar + gzip) |
| `src/v1.blood` | `src/cache/v1.ts`: the `_apis/artifactcache` client |
| `src/paths.blood` | `src/archive/paths.ts`: pattern parsing, glob matching, path resolution |
| `src/paths_tests.blood` | glob matcher parity (vs `Bun.Glob`), pattern validation and MemFs expansion |
| `src/v2_slice_tests.blood` | v2 Twirp save/restore slice over HTTP (tar + zstd, real filesystem) |
| `src/stream.blood` | streaming save/restore: file chunks -> tar -> zstd -> uploads (v1 offset chunks, v2 Azure blocks + blocklist), and download body -> zstd decoder -> tar extractor -> Fs |
| `src/stream_tests.blood` | proves a multi-MiB file goes up in many bounded chunks and streams back out |
| `src/metadata_tests.blood` | FS metadata round-trip: symlink, hardlink, executable mode and a fixed mtime |

## Running the action

`bench/mock-server.ts` is a local v1 + v2 cache service. Build and run the
entry point against it. The CLI mirrors the action contract: `cache-hit`
(unset on a miss), `cache-primary-key` / `cache-matched-key` for the
sub-actions, `CACHE_KEY` / `CACHE_RESULT` state for the post save step (which
skips an exact hit), `restore-keys` prefix matching, `fail-on-cache-miss`,
`lookup-only` and `enableCrossOsArchive`. Archives preserve modes, mtimes,
symlinks and hardlinks.

```sh
bun bench/mock-server.ts &
blood build -o /tmp/fca-blood
GITHUB_WORKSPACE=$PWD/ws INPUT_PATH=tree INPUT_KEY=demo \
  ACTIONS_RESULTS_URL=http://127.0.0.1:18731 GITHUB_OUTPUT=/tmp/out \
  /tmp/fca-blood save     # then delete ws/tree and:
GITHUB_WORKSPACE=$PWD/ws INPUT_PATH=tree INPUT_KEY=demo \
  ACTIONS_RESULTS_URL=http://127.0.0.1:18731 GITHUB_OUTPUT=/tmp/out \
  /tmp/fca-blood restore  # restores the tree, writes cache-hit=true
```

## TLS

The CLI wires `std.sys.Host` (including `TlsRoots.Live`) and the
HTTPS-capable client, resolving hosts with `http.DnsLookup` over
`std.sys.Dns` (IP literals still resolve directly). For local verification
`FAST_CACHE_TLS_ROOTS_PEM` swaps in `std.sys.TlsRoots.Test` with the given
certificate, so the TLS path is exercised against `https://127.0.0.1:18732`
without touching the system trust store.

## Distribution

The Blood build is a native binary, so the action is a composite action plus
one binary per platform; `bin/select-bin.sh` maps `uname` to
`fast-cache-{macos-arm64,linux-x86_64,linux-arm64}`:

- `action.yml` restores and publishes the three outputs; `save/action.yml`
  saves. Composite actions cannot have post steps, so saving is its own step
  with an explicit `if:`, mirroring the repository's `/restore` and `/save`
  sub-actions.
- A Docker action was rejected: container actions only run on Linux runners,
  while Blood also builds natively for macOS arm64.
- Windows is experimental in Blood and is not packaged.

## Fidelity notes

The port keeps the original decisions, including the strings that are part of
the cache contract. Known differences from the JavaScript originals:

- `is_ghes` returns false for an invalid or empty URL; `new URL` would throw.
- `parse_download_concurrency` parses plain decimal integers; JavaScript's
  `Number` also accepts forms such as `"2e1"` or `"0x10"`.
- `is_exact_key_match` folds ASCII case only, so non-ASCII case distinctions
  count as different keys (`localeCompare` with `sensitivity: "accent"` is
  Unicode-aware).
- `input_name` and `get_boolean_input` uppercase/lowercase ASCII only.
- `parse_entry_id` requires the whole string to be decimal; `parseInt` would
  accept a `"42abc"` prefix.

## Verify

Blood's own verification features are used on the port:

- **Contracts**: `requires`/`ensures` on the ported functions (e.g.
  `adapt_window` requires and ensures `2 <= limit <= max`, the cache version is
  64 hex chars, parsed ranges satisfy `start <= end < total`).
- **Refinement type**: `Concurrency = u64 where 1 <= self <= 32`, the return
  type of `parse_download_concurrency`.
- **Model checking** (`pkg/verify`): the adaptive window as a finite state
  machine; exploration proves `2 <= limit <= max` in every reachable state,
  and a variant without the lower clamp is caught (non-vacuity).
- **Property tests** with fuzzing for the range parser.

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood test           # 62 tests
blood test --fuzz 5s # fuzzes the property tests
blood check
blood lint           # one advice: bool params on get_cache_service_version (upstream shape)
```

The repository's own formal models (`formal/`) also pass in this worktree via
`bun run formal`: Z3 proves the cache-version component sequence (the same
construction this port implements, pinned to real hashes by the version
tests), Alloy checks the path policy with its expected counterexamples, and
the TLA+ models pass with their buggy configs still producing the expected
violations. Those are bounded models, not unbounded proofs.

## Performance

Micro-benchmarks of the ported functions, medians over three runs (each a
median of seven samples), on Apple Silicon macOS: Blood 0.0.19 native `-O3`
vs Bun 1.5.0 (JSC). `blood bench --samples 7 --warmup-ms 200 --min-ms 100`
against `bun bench/compare.ts`.

| bench | Blood ns/op | Bun ns/op | faster |
| --- | ---: | ---: | --- |
| `adapt_window` | 2.2 | 9.2 | Blood ~4x |
| `escape_data` | 20 | 136 | Blood ~7x |
| `is_cache_readable` | 2.2 | 11 | Blood ~5x |
| `range_block_bytes` | 3.3 | 9.7 | Blood ~3x |
| `parse_download_concurrency` | 6.5 | 13 | Blood ~2x |
| `cache_version` | 242 | 349 | Blood ~1.4x |
| `input_lines` | 58 | 53 | ~equal |
| `content_range` | 101 | 78 | Bun ~1.3x |
| `join_base` | 19 | 8.4 | Bun ~2x |
| `download_concurrency` | 68 | 9.6 | Bun ~7x |

Caveats: these are tiny-function microbenchmarks with run-to-run noise (up
to ~2x on the Bun side), on one machine, comparing a native compiler against
a JIT. They say nothing about end-to-end action time, which is dominated by
network, tar and compression work that this port does not cover. The largest
split is `download_concurrency`: the Blood port hashes into a `std.sys.EnvMap`
on every lookup, while Bun reads plain object properties.
