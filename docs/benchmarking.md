# Benchmarking cache actions on GitHub Actions

This guide is for third parties comparing `fast-cache-action` with
`actions/cache` or another cache implementation. Cache actions spend much of
their time waiting on APIs, shared storage shards, runner CPUs and build
tools. Methodology noise is often larger than the implementation difference.

## Checklist

1. Compare on the **same VM**, with the **same input tree** and **same cache
   contents**. For a pure restore comparison, restore the **same cache entry**
   with both actions when their cache version hashes are compatible. For an
   end-to-end comparison, save separate keys but record the cache shard/host.
2. Alternate the arm order (`A/B/B/A` or a balanced Latin square) for both
   Save and Restore, and across independent VMs. Do not keep one arm first.
3. Run **multiple independent VMs**, not just multiple rounds on one VM.
   Include an **official-version A/A arm** (same upstream action twice on one
   VM) to measure the natural noise band.
4. Disable debug/metrics output on both sides (`RUNNER_DEBUG`,
   `ACTIONS_STEP_DEBUG`, `FAST_CACHE_METRICS_FILE`, `FAST_CACHE_STARTUP_TRACE`,
   `FAST_CACHE_WRITE_DIAG`). Debug logging changes I/O and CPU behaviour.
5. Use the **same external timing boundary** for Save and Restore: invoke the
   actual action entry point declared by `action.yml` in a fresh child process
   and time until it exits, including Node startup and exit. Do not compare
   an internal hot-loop function against the other action's process wall time.
6. Distinguish **restore to a new/empty directory** from **overwrite of
   existing files**, and **cold action/process/network** from **warm OS/page
   cache and repeated builds**. Reset the workspace and build outputs, but
   keep only the cache path being tested.
7. Use the actual **release tag** (for example `v0.3.0`) and verify its
   commit/SHA in the result. Do not run research-branch environment switches
   or diagnostic defaults when claiming release performance.
8. Check restored content, not only file counts: compare a metadata digest
   (paths, type, mode, mtime, size, symlink target) and hardlink groups
   against a pre-save snapshot. Then time install/build separately from
   Restore if CI end-to-end latency is the claim.
9. Report paired per-condition/per-round deltas: median, P95, tail losses,
   absolute ms saved, relative %, 95% CI and A/A noise band, not only pooled
   raw medians or win/loss rate. Bucket by independent task size/duration for
   scaling claims.
10. Record the runner CPU/cloud fingerprint (GitHub-hosted Linux jobs can run
    on Azure or AWS) and do not mix providers across arms or rounds.

## What we learned that is specific to GitHub-hosted runners

### Cache entries are assigned to different storage shards

The Actions cache service maps each cache key to one of many Azure Blob
storage accounts (`productionresultssaN.blob.core.windows.net`). In our probe,
48 distinct keys landed on **18 different shards**; the top 8 observed hosts
covered about 65% and the old 16-host list about 90%. Assignment was not a
deterministic hash we could predict before lookup. Shard latency/throughput
varies substantially.

Consequences:

- Saving Fast with key A and upstream with key B means comparing **two
  different storage hosts**, not only two implementations. A 5–10% restore
  difference can come from shard assignment alone.
- With compatible cache version hashes, save **one cache entry** and restore
  it with both implementations to isolate Restore. Our archive-level L2/L3
  comparison restored the same key on 3 independent VMs × 3 alternating
  rounds: even when archive sizes were identical (c conditions), per-condition
  restore deltas were roughly ±10%. For archives 4–5% larger (L2 vs L3), the
  direct same-archive penalty was about **1–2%**, not the 5–6 points suggested
  by separate-key runs.
- Do not report cache-host URLs only as background: record the host for every
  round and avoid comparing a fast-shard round against a slow-shard round.

### Cache visibility across jobs is eventually consistent

A cache entry that was just finalized can still look missing to the next
lookup/job. In our diagnostics a save job logged the exact key and version,
but an immediate cross-job restore returned `No cache entry was found`.
Causes to check:

- Cache service propagation delay; poll until the key/host is visible, or put
  Save and Restore in separate jobs and allow a short settle time.
- The version hash must still match after changing path lists, compression
  method, `enableCrossOsArchive` or tool availability. A different zstd/gzip
  choice changes the version and produces a legitimate miss.
- Scope/ref: caches restored under a different branch/ref/token can be
  invisible even with the same key.

Our release runner sleeps 2 seconds after saves, then polls the cache API
before restoring and deletes unique `relperf-<run>-<attempt>-...` keys after
the run. Use unique key prefixes per run and clean them up.

### Linux hosted runners can land on either Azure or AWS (multi-cloud)

GitHub Actions uses a **multi-cloud compute pool** for eligible Linux jobs:
standard 2-core and 4-core Linux runners (and compatible larger Linux runners
without specialized configuration such as private networking) can be scheduled
on either **Microsoft Azure or Amazon Web Services**, automatically. Windows
runners and Linux runners outside that pool remain on Azure VMs; macOS runners
use separate Apple/Mac infrastructure. This is a recent change from the older
single-cloud (Azure for Linux/Windows) setup, so older benchmarks and new
`ubuntu-latest` runs may not be measuring the same hardware/network provider.
The official details and eligibility rules evolve; check GitHub's hosted
runner documentation when reproducing a run.

Consequences for cache-action benchmarks:

- The same workflow label (`ubuntu-latest`, `ubuntu-24.04`,
  `ubuntu-24.04-arm`) does **not** pin the cloud provider. Two replicas or
  rounds can be Azure and AWS machines with different CPU models, host load,
  disk and network paths to the Azure Blob cache storage.
- Record the runner fingerprint for every job: CPU model/count, RAM, kernel,
  runner image, CPU architecture and host/cloud metadata if available. Our
  own results on nominally identical `linux-arm64` runs included both
  Neoverse-V3 and Neoverse-N2 CPUs; x64/Windows results included EPYC 7763
  and EPYC 9V74. Raw milliseconds across those runs are not directly
  comparable.
- The network path to the cache service also differs by provider (for example
  Azure/AWS outbound region and routes), so Save/Restore shard latency can mix
  with VM compute variance. Pair arms on the same VM and use paired deltas;
  do not compare one arm's AWS run with another arm's Azure run.
- If a benchmark must pin a provider, use a self-hosted runner or a larger
  runner with specialized/private-networking configuration (which is excluded
  from multi-cloud scheduling), and state that explicitly. For standard
  runners, report the cloud/provider distribution or at least CPU/runner
  fingerprint and use enough independent VMs.
- Multi-cloud also changes outbound IP behaviour; Azure-only allowlists and
  Azure SDK credential paths can behave differently on AWS-scheduled Linux
  jobs. For cache-action measurements this is primarily a compatibility note,
  but it explains why some jobs fail differently despite the same workflow
  label.

### macOS hosted runners queue, cancel, and have high host variance

Large matrix runs occasionally had queued macOS jobs canceled by the CI
service. A partial matrix is not a completed 36-condition result: rerun the
missing jobs and report the actual condition count. Prefer an explicit image
label such as `macos-15` when reproducing a run, and record the image.

On the macOS hosted VMs we measured (Apple M1 virtual, 3 vCPUs, 7 GB RAM),
`loadavg` often sat around 27–33 even while the job itself was mostly idle,
and `os.freemem()` was low because inactive/file-cache pages held memory
(swap was 0). In our post-restore loss investigation:

- Same-version build deltas on one VM often ranged **−10% to +5%** and
  repeat builds ranged **−33% to +11%**.
- Identical official actions compared A/A on the same VM produced restore
  deltas from **−55% to +33%** on small/network-heavy conditions.
- Different VM replicas took about 8 s vs 13.7 s for the same Java build and
  10.6 s vs 18 s for the same npm Windows build, with both arms on each VM
  behaving similarly.
- A Go build on one VM was ~40–47 s for both Fast and official; the original
  “loss” came from one upstream sample at ~29 s on a different host state.

Take A/A and multiple replicas seriously; a single 10% build difference is
usually VM/host variation rather than cache-action overhead.

### Linux/Windows resource observations

- Linux runners had ample free RAM (~14 GB/16 GB) and no swap. Dirty
  writeback immediately after restore was often 100–500 MB, but `sync` + 5 s
  wait before build did not change the Fast-vs-official arm difference in
  our tests. If you suspect writeback, add a settled arm rather than guessing.
- The action process exits before the next install/build step, so JS GC state
  and action-process memory do not survive into a later workflow step. Only
  restored files, filesystem layout, OS page cache and dirty writeback can
  carry over.
- Save/restore measurements are not install/build measurements. In the
  detailed loss study, all 88 restored samples matched the pre-save metadata
  digest (mode/mtime/size/symlink target) and hardlink digest, and internal
  work was identical (Go 4,647 GOCACHE files / 521,773,115 bytes / 743
  packages; npm node_modules file/byte counts and lock/installed package
  counts; Gradle 5/5 tasks and the same 109 class files / 3,157,917 bytes;
  ccache hits/misses). The original six end-to-end “losses” were natural
  build/VM variation.

### Paired deltas can disagree with pooled medians

In the final 36-condition run, candidate vs v0.2 Restore pooled raw P50 was
1770 ms vs 1818 ms (candidate appears faster), while the paired median delta
was **+0.8%** (slightly slower). Pooled medians weight conditions differently
and can even flip sign when condition mixes or shard latencies differ.
Always compute the delta inside each condition/round pair, then aggregate
those deltas; report both median and tail (P95 / loss>5%).

## Task duration scaling and measurement noise

Cache savings grow in absolute terms with task duration, but noise does too.
In the v0.3.0 36-condition final run, official-time buckets showed median
paired reductions of:

| Official time |      Save delta / saved |  Restore delta / saved |
| ------------- | ----------------------: | ---------------------: |
| <1 s          |   -27.8% / 143 ms (n=2) |  -21.6% / 169 ms (n=4) |
| 1-3 s         |  -39.6% / 724 ms (n=15) | -28.2% / 620 ms (n=16) |
| 3-5 s         | -38.0% / 1217 ms (n=10) | -40.5% / 1385 ms (n=9) |
| >=5 s         |  -57.4% / 5214 ms (n=9) | -38.6% / 3062 ms (n=7) |

The trend survives independent classification by cache input size quartiles
(Save -27.8%/-41.5%/-42.9%/-46.8%; Restore -23.7%/-24.8%/-34.2%/-39.7%) and
leave-one-round-out official-time classification, so it is not only
same-run selection bias. Still, use a pre-measured baseline or cache
size/bytes rather than the same run's observed time when classifying
strictly; file count alone is a weaker proxy.

A/A official-vs-official measurement across duration buckets (10 conditions x
2 VMs x 4 rounds; separate keys so the noise includes cache-service/shard
variance) gave:

| Operation | Duration bucket | median duration | abs paired diff median / p90 | 95% single-pair band | median abs relative |
| --------- | --------------: | --------------: | ---------------------------: | -------------------: | ------------------: |
| Save      |             <1s |           0.9 s |                 100 / 245 ms |            +/-325 ms |               11.6% |
| Save      |            1-3s |           2.0 s |                 159 / 542 ms |            +/-646 ms |                7.3% |
| Save      |            3-5s |           3.6 s |                 241 / 673 ms |            +/-753 ms |                6.6% |
| Save      |            >=5s |          22.9 s |              2671 / 11911 ms |          +/-12105 ms |               10.8% |
| Restore   |             <1s |           0.9 s |                  34 / 167 ms |            +/-165 ms |                3.7% |
| Restore   |            1-3s |           1.4 s |                  99 / 232 ms |            +/-297 ms |                6.0% |
| Restore   |            3-5s |           3.7 s |                 241 / 577 ms |            +/-747 ms |                6.7% |
| Restore   |            >=5s |           9.8 s |               1163 / 5502 ms |           +/-5985 ms |                9.4% |

Noise is heteroskedastic and heavy-tailed: occasional cache-service shard
outliers create multi-second differences even between identical official
actions. Use paired deltas with median/P90/P95/bootstrap CI, report the
sample count and A/A band, and do not use a fixed +/-300 ms model alone.
Long builds must be evaluated separately from cache operations (e.g. Go
builds of 29-67 s can move by seconds while a 0.3-1.3 s cache win is real).
See `bench/history/v0.3-duration-noise.md` for the full tables and robustness checks.

### Primary and secondary metrics

Primary: absolute P50 latency (ms), absolute P95/tail loss, absolute reduction
ms/s by independent task-size bucket, relative reduction with 95% CI, and
A/A noise band by task duration. Secondary: per-condition win/loss rate.
Always report Save, Restore, and Restore+install/build as separate rows.

## Cache defaults, keys, and tags

### Use release defaults, not research settings

The v0.3.0 release defaults are fixed:

- Save: zstd level 3, 8 concurrent upload blocks, deterministic adaptive
  sampling picks L1 only for incompressible data; L2/L1 and higher upload
  concurrency are explicit opt-ins.
- Restore: whole-range 8 MiB ranged download window (16 ranges on Linux, 8
  on macOS/Windows with Bun), parallel hardlink restore, no parallel-frame
  decoder, no placement/ordered writer, no head-streaming/hedge scheduler,
  no speculative blob-shard preconnect.
- `FAST_CACHE_ADAPTIVE_COMPRESSION=0` only disables sampling; it does not
  change the default level to L2. Earlier research runs that wanted a fixed
  level or candidate branch used special env settings; do not copy them into
  a release benchmark.

### Compression and archive size

- L2 saves more time than L3 (~5 points of Save delta in our matrix) but
  grows the archive by ~3–4% and adds a small Restore penalty (~1–2% est.).
  Compare compressed bytes alongside time; do not compare a forced-L2 run as
  if it were the default release configuration.
- Compression method/tool availability can change the **cache version hash**.
  Pin the toolchain (zstd availability, Node/Bun versions, runner image) for
  both arms and record it. If Save and Restore use different compression
  methods, the version mismatch produces a cache miss, not a slow restore.
- Longer zstd windows/LDM (`--long=...`) and alternate ordering were research
  experiments; they are not in the release path and can inflate restore RSS
  or time.

### Action entry points and runtime

The action declares Node 24 and uses the checked-in `dist/` bundles, or a
Bun/standalone bundle when launched through a compatible bootstrap. Startup is
part of the user-visible boundary: in our cold-start measurements a Node
bootstrap took ~52 ms to reach metrics start versus ~20 ms for a direct Bun
process, and process exit added ~18 ms. A benchmark that imports internal
modules or runs hot loops can show a different ratio from a benchmark that
runs the real action process. State the boundary explicitly and use the same
entry point declared in `action.yml` for both implementations.

## Cold vs warm, fresh vs overwrite

- **Cold action/process**: new VM, new node process, cold Node/Bun startup,
  cache lookup, DNS/TCP/TLS and cache-service API. In our measurements cold
  lookup (~103 ms) + connect (~164 ms) dominate before extraction; startup
  and exit are material for small caches.
- **Warm OS/page cache**: repeated builds on the same restored tree or a
  second restore on the same VM. Keep this separate from cold-cache numbers.
  Our repeat-build experiment (clear repo/build outputs but keep the restored
  cache tree) was intended specifically to isolate layout/page-cache effects;
  it did not reveal a Fast-specific penalty.
- **Fresh restore path vs overwrite**: restoring into a new directory is not
  the same as overwriting existing files with matching mtimes/sizes.
  Identity-skip and small-file optimizations can behave completely
  differently (for example, skip-identical was slower on fresh VMs but much
  faster on warm repeated restores). Always delete the destination and reset
  the repository between measured rounds unless that is the scenario under
  test.

## Reporting template

At minimum record:

| Field                               | Example / notes                                                                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Action refs and commits             | `fast-cache-action@v0.3.0` (`<sha>`), `actions/cache@v6.1.0` (`<sha>`)                                                                  |
| Effective env                       | release default `{}`; explicitly list any overrides                                                                                     |
| Runner image / CPU / memory / cloud | from `host.json`, CPU model, vCPU count; Linux may be Azure or AWS                                                                      |
| Cache host/shard                    | per key/round (`productionresultssaN...`)                                                                                               |
| Input                               | tree path, file count, bytes, cache bytes compressed                                                                                    |
| Cache conditions                    | v2 vs v1, fresh vs overwrite, cold vs warm, round count, VM count                                                                       |
| Order                               | ABBA/BAAB/rotated; Save and Restore orders                                                                                              |
| Timing boundary                     | child process exit-to-exit; install/build split if measured                                                                             |
| Results                             | paired median / P95 / absolute ms saved / 95% CI / A/A band / win-loss (secondary) for Save, Restore, Restore+install/build, full cycle |
| Validity                            | metadata/hardlink digest match, internal work counts, A/A noise band                                                                    |

## Evidence from this repository

- `bench/history/v0.3.0-release-eval.md` — final 36-condition three-way run
  (`50934363729`): v0.3.0 vs actions/cache Save median −41.5% (72/72 wins),
  Restore −30.8% (72/72), Restore+install/build −15.4%, full cycle −22.8%;
  mean archive size 128.6 MiB vs 129.1 MiB. Candidate vs v0.2.0 was Save
  −3.3%, Restore +0.8% (parity within noise), full cycle −0.3%.
- `bench/history/v0.3-postrestore-losses.md` — independent-VM isolation of the six
  end-to-end losses, with A/A official baseline, metadata/hardlink digests,
  split install/build times, internal work volume, repeat builds and
  settled/writeback runs.
- `bench/history/v0.3-archive-level-restore.md` — same-archive L2 vs L3 restore
  isolation showing the random-shard noise floor and the ~1–2% size penalty.
- `bench/history/v0.3-restore-coldstart.md` — cold startup/lookup/connect phases,
  TLS session resumption failure, keep-alive reuse, and 48-key shard probe.
- `bench/history/v0.3-transfer-structure.md` — range timing structure and why
  per-range/stall measurements need the same external boundary.
- `bench/release-eval/run.ts`, `eval.sh`, `stats.ts`,
  `internal.ts`, `loss-report.ts` — working reference implementation of the
  paired, alternating, metadata-checked benchmark harness used here.
