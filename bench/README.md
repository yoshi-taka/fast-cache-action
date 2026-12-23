# Benchmarks

> Before comparing cache actions on GitHub-hosted runners, read
> [docs/benchmarking.md](../docs/benchmarking.md) for shard assignment,
> cache visibility, A/A variance, cold/warm and metadata-check methodology.

> Historical experiment harnesses and prototypes (native stream/extract/http
> prototypes, E1 matrix/final A/B, upload-copy A/B, walk A/B, io_uring
> microbenchmarks and macOS restore diagnostics) are preserved on
> `experiment/unadopted-pre-beta`; they are not part of the release branch.
> The reproducible tools kept here are the production benchmark
> (`bench/run.ts`, `bench/worker.ts`, `bench/gen-fixture.ts`), the L1 parser
> and L2 extraction comparisons, the race harness (`bench/race`) and the RSS
> sampler. Historical measurements below remain for context; detailed
> research and evaluation records live in [`bench/history/`](history/).

The benchmark compares this implementation with the archive pipeline used by
`actions/cache` on Linux: GNU/BSD tar `--posix` piped through zstd/unzstd.
`bench/race` additionally compares the save and restore entry points against
upstream `actions/cache` through the real cache service on one VM.

The [v0.3.0 release evaluation](history/v0.3.0-release-eval.md) has paired results
and per-condition tables for the 36-condition matrix. Median save and restore
times fell by 41.5% and 30.8% respectively, leaving gaps of 8.5 and 19.2
percentage points to the 50% reduction targets. Compare pairs from the same
run; storage and cache service performance vary between runners.

### Real repository benchmarks

Re-measured in December 2026 by forking each target repository and running the
measurement workflow on `ubuntu-latest`: the Go/npm/pnpm/Cargo caches are
populated once, then `actions/cache@v4` and `fast-cache-action@main` save and
restore the same paths in one job. Six to seven runs per action alternated the
order (`actions/cache` first, then fast-cache first). The cache directories
are deleted and the page cache is dropped before every restore, so a restore
never extracts over existing files or reads warm pages. Times are means in
seconds as `actions/cache` → `fast-cache-action`.

| Repository                | Cache                                                | Restore (s) |    Save (s) |
| ------------------------- | ---------------------------------------------------- | ----------: | ----------: |
| `apache/superset`         | `~/.npm` + `superset-frontend/node_modules` (692 MB) | 11.2 → 10.8 |  9.0 → 11.3 |
| `vercel/next.js`          | pnpm store (466 MB)                                  |   8.0 → 6.5 |  9.2 → 10.2 |
| `rust-lang/rust-analyzer` | Cargo registry + `target` (390 MB)                   |   7.7 → 8.2 |   6.3 → 8.5 |
| `grafana/grafana`         | Go module cache + build cache (3346 MB)              | 78.6 → 56.7 | 93.7 → 91.7 |

Restore wins most clearly on the large caches (Grafana −28%, Next.js −19%)
and is within noise on Superset and rust-analyzer. Medians are similar:
Superset restore 11.0 → 12.0, Next.js 8.0 → 6.0, rust-analyzer 8.0 → 7.0,
Grafana 75.0 → 52.0. Save is slower for fast-cache in three repositories by
mean (Superset +26%, rust-analyzer +35%, Next.js +11%), but a Grafana save
profile shows 99.7% of its time in upload to the cache service, and per-run
save times ranged from 54 to 232 s for `actions/cache` and 66 to 124 s for
fast-cache. Treat the save column as inconclusive rather than a regression.
Cache sizes are the compressed archive size reported by the action and differ
from the older full-build measurements.

### Save memory with smaller zstd jobs

On macOS arm64 with Bun 1.5.0, zstd 1.6.0 and a local mock v2 cache service,
we compared zstd's automatic job size (`FAST_CACHE_ZSTD_JOB_SIZE=0`) with
the new 1 MiB default at the normal compression levels. These are medians
of six alternating saves per variant after warm-up. Peak RSS is sampled
across the action process and its children.

| Input                                                  | Peak RSS, auto → 1 MiB | Save time, auto → 1 MiB | Archive size change |
| ------------------------------------------------------ | ---------------------: | ----------------------: | ------------------: |
| 32,768-file fixture                                    |          273 → 189 MiB |            659 → 660 ms |              +0.01% |
| Same fixture, 120 ms added to upload responses         |          360 → 283 MiB |        1,068 → 1,054 ms |              +0.01% |
| Prometheus and etcd modules in a fresh Go module cache |          137 → 119 MiB |            162 → 158 ms |              +1.90% |

The compressed backlog between the compressor and the sink is capped at
8 MiB (it was 64 MiB). On a 165 MiB mixed tree with four fragment workers,
the process-tree peak fell from 553–560 to 475–482 MiB, one large
incompressible fragment child from 229 to 119–127 MiB, and the fast-sink
case from 562 to 461–488 MiB, with no CPU-time increase. On `ubuntu-latest`
with a 300k-file fixture and 128 MiB of random blobs, the process-tree peak
fell from 356 to 274 MiB (median of three) at the same save time. The zstd
job-size change does not reach fragment children (they compress in-process);
the backlog cap does. Full tables and caveats:
[history/v0.3-save-backlog-cap.md](history/v0.3-save-backlog-cap.md).

These measurements compare two settings of this action on one machine.
They do not establish memory parity with `actions/cache` on hosted Linux.

### Running the benchmarks

```sh
bun run bench:fixture --files 300000 --out /tmp/fast-cache-bench/fixture
bun run bench -- --workdir /tmp/fast-cache-bench --files 300000 --runs 3 --strict
# or any real tree, e.g. a Go module cache:
bun run bench -- --workdir /tmp/real-bench --tree ~/go/pkg/mod --runs 2
```

`--save-ab` runs only the save side and pairs the JS walk with the native
walker, alternating which one goes first on each run. Variants are JS walk,
native walk, and native tar encoding. It records `walk-ab` (medians of
alternating in-process walk samples, including the C counter breakdown),
plus `tar-only` and `save-ours` for each variant. `FAST_CACHE_NATIVE_WALK=0`
disables the native walk; `1` forces the portable branch on non-Linux hosts.
`FAST_CACHE_NATIVE_ENCODE=0` keeps JS tar encoding.

### Native readers (not adopted; removed from release path, branch `experiment/unadopted-pre-beta`)

[Run 50299974802](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50299974802)
on the 300k fixture (AMD EPYC 7763, 4 vCPU) compared JS reads, the native
walker with JS reads, and the native walker with four reader threads.
Medians of three runs, in that order: tar-only 3,380 / 3,274 / 5,450 ms,
save-ours 3,615 / 3,467 / 5,590 ms. In the alternating walk alone,
4,649 ms with readers versus 1,057 ms without (JS: 1,316 ms), including
2.5 s of read time and 0.9 s of open time. strace shows 1.6 M futex calls
versus 20 k, so per-file synchronization rather than the read syscalls
dominates; the traced times themselves are inflated. Reads stay in JS and
the reader pool remains opt-in.

### Real repositories against actions/cache

[Run 50315167555](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50315167555)
timed the save and restore steps in milliseconds around both actions for six
Go module caches. The arm runner cannot use the native walker (x64 only), so
it is the JS baseline. Fallback is the share of walked entries that still go
through the JS encoder (PAX long names, hardlinks).

| repo             | cache MiB | save fast / upstream ms | restore fast / upstream ms | JS fallback |
| ---------------- | --------: | ----------------------: | -------------------------: | ----------: |
| etcd (x64)       |     2,203 |          12,945 / 7,436 |              5,491 / 9,512 |       47.7% |
| cobra            |         3 |               659 / 772 |                  619 / 713 |       16.3% |
| grpc-go          |       199 |           2,374 / 3,189 |              2,021 / 2,632 |       44.4% |
| terraform        |     2,406 |         11,023 / 10,777 |              6,363 / 9,310 |       88.2% |
| prometheus       |     2,827 |           7,472 / 8,619 |             5,331 / 10,689 |       65.0% |
| etcd (arm64, JS) |     2,203 |           6,001 / 6,831 |              5,460 / 8,626 |           – |

Save won four, tied one and lost one; restore won all six. The save result
tracks the native share: terraform, with 88% fallback, only ties, while the
etcd x64 save ranged from 7.6 s to 12.8 s across VMs. Extending the native
encoder to PAX names is the targeted follow-up; the compression step is not
yet implicated.

### PAX long names and fallback attribution

Fallback records carry a reason (error, type, hardlink, metadata, descriptor)
and the writer reports count, bytes and wall time per reason. Encoding PAX
path/linkpath records in C removed the remaining x64 fallbacks on Go module
caches:

| repo       | fallback before | after | PAX headers |
| ---------- | --------------: | ----: | ----------: |
| etcd (x64) |           47.7% |    0% |      42,375 |
| cobra      |           16.3% |    0% |          50 |
| grpc-go    |           44.4% |    0% |       5,168 |
| terraform  |           88.2% |    0% |     213,862 |
| prometheus |           65.0% |    0% |     100,714 |

[Run 50319751363](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50319751363)
repeated the real-service inventory with PAX: save won on all six repositories
and restore on five of six (cobra, 3 MiB, lost by 125 ms). Save
fast/upstream ms: etcd 5,761/7,852; cobra 321/407; grpc-go 2,102/2,922;
terraform 7,247/11,523; prometheus 6,180/9,000; etcd arm 6,072/6,805. The arm
runner still uses the JS walker.

[Run 50321004983](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50321004983)
compared main, D1, PAX-D1 and actions/cache on one VM per repository in
alternating order (save wall ms, median of two): etcd main 4,942 / D1 6,338 /
PAX 4,511 / upstream 6,896; terraform 5,543 / 7,800 / 3,659 / 8,442. D1 is
slower than main when most entries fall back, because the C walk's work is
repeated by the JS encoder; PAX removes that penalty.

### Upload block size and concurrency (local v2 server)

`save-http` on the etcd module cache (705 MiB compressed), medians of two
runs, tree RSS from `bench/rss-tree.ts`. In-flight is the logical
`block x concurrency`; the sink also holds the block being assembled.

| block x concurrency | in-flight | wall ms | upload ms | producer wait ms | tree RSS MiB |
| ------------------- | --------: | ------: | --------: | ---------------: | -----------: |
| 32 x 6 (current)    |   192 MiB |  12,471 |    12,455 |           11,774 |          723 |
| 16 x 4              |    64 MiB |  11,283 |    11,278 |           10,588 |          517 |
| 8 x 8               |    64 MiB |  10,571 |    10,565 |            9,860 |          441 |
| 8 x 4               |    32 MiB |  10,428 |    10,423 |            9,759 |          405 |
| 4 x 8               |    32 MiB |   4,312 |     4,306 |            3,643 |          366 |
| 4 x 4               |    16 MiB |   4,281 |     4,276 |            3,585 |          344 |
| 2 x 8               |    16 MiB |   4,263 |     4,257 |            3,571 |          337 |

The local server buffers each whole request body, so this ranks the
configurations on one host rather than predicting Azure Blob throughput. The
current 32 x 6 was both the slowest and the heaviest here; the real-service
comparison is the next step before changing defaults.

### Upload buffer ownership and copy elimination

The save loop now hands exclusive chunks to the upload sink
(`write(chunk, { owned: true })`): compressor output buffers, framed-archive
headers/spool reads, and fresh per-call native compression buffers are not
reused after they are yielded. `AzureBlockSink` and `ChunkUploadSink` keep a
block as a list of owned slices and send it with a `ReadableStream` body plus
`Content-Length`; they do not copy bytes into a contiguous upload block.
Retries build a new stream over the same unmodified slices. Callers that pass
borrowed chunks (the default one-argument `write(chunk)` used by tests and
fallback paths) are still copied synchronously into a fixed-capacity pool of
`concurrency + 1` block buffers, released only after the HTTP request settles;
failed requests and early responses whose body stream did not close or cancel
quarantine their buffers instead of recycling them. An owned slice whose
backing buffer is more than twice the slice length is compacted into an exact
size buffer, so a tiny slice cannot pin a large backing buffer. Metrics expose
`uploadSinkOwnedBytes`, `uploadSinkCopiedBytes`, `uploadSinkCompactedBytes`,
`uploadBufferPoolCapacity`, `uploadBufferPoolAllocated`, and
`uploadBufferPoolQuarantined`. On the production save path the owned bytes
equal the uploaded bytes and copied bytes are zero. Unit tests cover borrowed
mutation safety, owned retries, compaction of small slices, slow uploads
bounded to `concurrency` blocks, early responses, and abort quarantine.

HTTP client checks: Bun's `fetch` copies a `Uint8Array` body synchronously at
call time (mutating the source immediately after `fetch()` did not change the
bytes received by the server). A `ReadableStream` body is read lazily
(mutating the source after `fetch()` did change the received bytes), so the
stream body avoids an additional full-block copy in the client. Node 26
requires `duplex: "half"` for stream request bodies and accepts an explicit
`Content-Length`; both Bun and Node paths pass the owned-sink tests.

Direct `AzureBlockSink` measurement on one host: 256 MiB of fresh 64 KiB
chunks uploaded as 4 MiB blocks x 8 in flight to a local Node HTTP server that
discards the body. Five alternating rounds, medians:

| sink                              | wall ms | user+sys ms | max RSS MiB |
| --------------------------------- | ------: | ----------: | ----------: |
| copy into block + Uint8Array body |      92 |         132 |         214 |
| owned parts + ReadableStream body |      60 |         100 |         173 |

The wall reduction is localhost-specific, but it isolates the two removed
copies (producer to block buffer, and block buffer to fetch body); the peer
server and chunk allocation are identical in both arms. Real-service
verification: [run 50582296881](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50582296881)
passed the cache compatibility e2e job (cross-OS save/restore, root action,
large blocks, packaged Linux round-trip and native restore). The run also
surfaced a native-walker chunk-ownership bug in framed fragment children,
fixed by allocating a fresh output buffer per `walkNext` call and covered by a
framed regression test.

Real-service comparison against old PAX-D1 (`cfe15b0`) used
[run 50583484783](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50583484783)
(4 alternating rounds) plus
[run 50583119916](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50583119916)
(2 rounds), with `go mod verify` after every restore (all 36 checks passed).
The 4-round means:

| repo       | old save ms | new save ms | old save RSS MiB | new save RSS MiB |
| ---------- | ----------: | ----------: | ---------------: | ---------------: |
| etcd       |        7683 |        6740 |            361.1 |            301.6 |
| terraform  |        5231 |        5413 |            377.3 |            325.3 |
| prometheus |        5804 |        5879 |            389.4 |            327.4 |
| all repos  |        6239 |        6011 |            375.9 |            318.1 |

Combining both runs (18 samples per variant), mean save time moved 6007 →
5790 ms (-3.6%) and save RSS 354.6 → 301.7 MiB (-14.9%). The save-time win is
small and not uniform across repositories/rounds; the consistent improvement
is the ~15% lower save RSS. Restore code is unchanged between the two
variants, so restore-time differences are treated as service/disk variance.

### Upload block size and concurrency on the real service

[Run 50505790389](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50505790389)
swept eight settings per VM through the real cache service, in a fixed
shuffled order with the 32 x 6 default repeated at the end. Every restore hit
and its digest matched. Save wall ms and peak Bun RSS MiB:

| block x conc     | requests | save x64 / arm | RSS x64 / arm |
| ---------------- | -------: | -------------: | ------------: |
| 32 x 6 (default) |       23 |  5,730 / 6,168 |     774 / 769 |
| 16 x 4           |       44 |  5,940 / 6,333 |     571 / 470 |
| 8 x 8            |       86 |  5,401 / 6,018 |     589 / 589 |
| 8 x 4            |       86 |  5,959 / 7,368 |     354 / 392 |
| 4 x 8            |      170 |  5,702 / 6,756 |     333 / 461 |
| 4 x 4            |      170 |  8,646 / 9,562 |     313 / 308 |
| 2 x 8            |      170 |  5,789 / 6,915 |     415 / 383 |
| 32 x 6 (repeat)  |       23 |  6,168 / 5,925 |     763 / 844 |

No 429 or 503 responses and no retries appeared at up to 170 requests. The
default has no save-time advantage but roughly twice the RSS of 4 x 8 or
8 x 4; 4 x 4 was the slowest save on both hosts, so the local ranking did not
carry over. Restore numbers are not comparable per setting here because the
eight restores run back to back into the same path and writeback pressure
accumulates. A repeat before changing defaults is still needed.

A December 2026 repeat on a Grafana fork (3,346 MiB archive) measured the
settings in one job: the first save took 88 s, 39.5 s of which was reading the
tree with a cold page cache, while every later save took 39.5–43.4 s (about
84 MiB/s of upload) across 4–32 MiB blocks and 8–16 in-flight blocks. The
spread between settings was under 10%, so block size and concurrency are not
the lever here; the cold first read is. Raises to zstd level 9/15/19 cut the
archive by 8/9/17% but took 93/488/1,617 s, so compression level is not a
lever either. Defaults stayed at 4 MiB x 8.

### Multi-platform real-service check

PAX-D1 against actions/cache on the same Go module cache, using the real cache
service and checking every restore with `go mod verify`. Two completed rounds
per platform unless noted; times in seconds, fast/upstream.

| Platform              | save                  | restore               |
| --------------------- | --------------------- | --------------------- |
| Linux x64             | 5.1–6.2 / 7.8–8.8     | 6.6–7.2 / 10.8–13.6   |
| Linux arm64 (JS walk) | 3.6–7.1 / 5.4–6.5     | 3.3–5.7 / 6.3–8.5     |
| Windows               | 7.7–15.0 / 15.5–23.3  | 26.7 / 30.2           |
| macOS (old commits)   | 30.5–52.2 / 35.3–50.7 | 53.1–53.2 / 33.5–40.3 |
| macOS (current)       | 21.3–38.6 / 27.8–41.3 | 12.7–19.5 / 20.3–37.0 |

Save won 15 of 16 samples, restore 13 of 16 (plus a Windows restore that won
three times and lost once). The two macOS restore losses predate the
single-stream and parallel-range fixes; after them macOS won save and restore
in all four completed samples. arm64 save lost once in five. Small caches
(cobra) won every repeated sample, so no dedicated small-cache path is
needed.

Save peak RSS is still above upstream: 0.65–0.80 GiB after the compressed
backlog was capped at 64 MiB (it was 0.8–1.35 GiB before), versus
0.09–0.17 GiB for actions/cache. Restore RSS is at or below upstream. The
remaining gap is Bun allocator/GC retention, which the current plan leaves
for allocator work rather than trading away save wins.

### Final multi-platform performance comparison

[Run 50584802036](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50584802036)
compared the current build against `actions/cache@55cc8345` on all five
repositories (cobra, grpc-go, terraform, prometheus, etcd) across Linux x64,
Linux arm64, Windows and macOS. Each condition ran on one VM for two rounds
with reversed order (round 1 fast save first / upstream restore first; round 2
reversed); every restore checked `cache-hit` and `go mod verify`. Mean of the
two rounds, delta = (fast − upstream) / upstream; negative is faster.

| platform    | repo       | cache MiB | save fast / upstream |  delta | restore fast / upstream |  delta |
| ----------- | ---------- | --------: | -------------------: | -----: | ----------------------: | -----: |
| Linux x64   | cobra      |         2 |           911 / 1061 | -14.1% |              738 / 1131 | -34.7% |
| Linux x64   | grpc-go    |       168 |           714 / 1588 | -55.1% |               627 / 984 | -36.2% |
| Linux x64   | terraform  |      1757 |         6680 / 11495 | -41.9% |            7151 / 12151 | -41.2% |
| Linux x64   | prometheus |      2405 |          7368 / 9471 | -22.2% |            7871 / 15550 | -49.4% |
| Linux x64   | etcd       |      1949 |          5947 / 7284 | -18.4% |            5781 / 10963 | -47.3% |
| Linux arm64 | cobra      |         2 |            533 / 629 | -15.3% |               388 / 594 | -34.6% |
| Linux arm64 | grpc-go    |       168 |           885 / 1768 | -49.9% |              970 / 1227 | -21.0% |
| Linux arm64 | terraform  |      1757 |         6762 / 11236 | -39.8% |             6499 / 9752 | -33.4% |
| Linux arm64 | prometheus |      2405 |          6394 / 7659 | -16.5% |            5781 / 10367 | -44.2% |
| Linux arm64 | etcd       |      1949 |         5365 / 11836 | -54.7% |             4638 / 8508 | -45.5% |
| Windows     | cobra      |         2 |            475 / 813 | -41.5% |               400 / 724 | -44.8% |
| Windows     | grpc-go    |       168 |          1660 / 4344 | -61.8% |             3149 / 4693 | -32.9% |
| Windows     | terraform  |      1757 |        22713 / 51137 | -55.6% |           56054 / 75037 | -25.3% |
| Windows     | prometheus |      2405 |        13967 / 41784 | -66.6% |           36877 / 45690 | -19.3% |
| Windows     | etcd       |      1949 |        12906 / 23799 | -45.8% |           31893 / 31788 |   0.3% |
| macOS       | cobra      |         2 |          1297 / 1633 | -20.6% |             1220 / 1709 | -28.6% |
| macOS       | grpc-go    |       168 |          2538 / 3145 | -19.3% |             3971 / 3889 |   2.1% |
| macOS       | terraform  |      1757 |        56063 / 68755 | -18.5% |           28022 / 40110 | -30.1% |
| macOS       | prometheus |      2405 |        42036 / 56169 | -25.2% |           31276 / 38492 | -18.7% |
| macOS       | etcd       |      1949 |        33079 / 41901 | -21.1% |           23304 / 35801 | -34.9% |

Save won all 20 conditions and restore 18 of 20 in the two-round matrix. The
two marginal restore losses (macOS grpc-go +2.1%, 1/2 rounds; Windows etcd
+0.3%, 1/2 rounds) were rechecked with four additional alternating rounds in
[run 50586078972](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50586078972):
macOS grpc-go fast 4241 vs upstream 4741 ms (-10.6%, fast won 3/4) and Windows
etcd fast 22428 vs upstream 25809 ms (-13.1%, fast won 3/4). Neither loss
reproduced; no condition-specific bottleneck was needed. The focused recheck
and full-matrix workflows were temporary and removed after the runs; the
reusable evaluation harness is `.github/workflows/release-perf.yml`, and the
results are recorded above.

### Platform follow-up after the final matrix

The follow-up run profiled the save and restore phases for the remaining
sub-20% conditions and split work by platform:

- **macOS save**

  A single root below the fragment threshold fell through to the synchronous
  slab walker even though macOS uses read-ahead. A probe on terraform showed
  asynchronous `readFile` read-ahead at 26.6 s versus 50.6 s for the
  synchronous path (hosted-runner page cache and VM speed vary widely across
  rounds, so absolute times should not be compared across runs; all variants
  in one round read the same tree). The fallback now follows the platform read
  policy for both the main stream and fragment children. Tiny macOS trees
  (at most 1024 entries after a bounded scan) keep the synchronous slab path so
  promise setup cannot dominate a 2 MiB save. Descriptor read-ahead is used
  on macOS and elsewhere in the release path (the historical `Bun.file` toggle
  was removed). macOS saves also
  use zstd level 5, which stayed hidden behind source reads or upload while
  reducing archive bytes; level 5 on arm64 Linux slowed save wall time by
  about 15%, so Linux remains at level 3.

- **Windows restore**

  Windows previously used a single GET. An explicit range probe on the real
  705 MiB etcd archive took restore from 16.4 s to 11.7 s with eight ranges
  (and a second prometheus probe cut 41.8 s to 35.6 s). GitHub-hosted Windows
  Bun runners now default to an eight-range window. Four write workers also
  won on prometheus (28.4 s to 25.1 s) and etcd (17.8 s to 17.2 s over two
  rounds), so Windows defaults to four workers instead of zero.

- **Linux arm64 save**

  The native walker uses its portable system-header branch on arm64 Linux and
  is enabled there by default. A prometheus probe with warmup gave
  5,837/5,656 ms native versus 6,320/6,502 ms JS across two alternating
  rounds. Tiny trees skip native compilation after a bounded entry scan; this
  mattered most for 2 MiB cobra, where compiling a walker cost more than the
  JS walk.

- **Small saves**

  The v2 reservation now overlaps walking, reading and compressor startup,
  `Bun.which` resolves zstd without spawning `zstd --version`, archives whose
  uncompressed source ends within the first 3 MiB are compressed with one
  in-process `zstdCompressSync` call, and a single-block blob is sent as one
  contiguous Put Blob body. On cobra this moved x64 save from 911 ms to a
  588 ms mean and arm64 from 533 ms to 963/1265 ms against a slower host
  round (the matrix below has the paired numbers); every run compared the
  two actions inside the same job.

- **Restore fast path and prefetch**

  Single-stream zstd archives now begin with an eight-byte standard skippable
  marker (0x184d2a51). Restore recognizes both our markers, strips the single
  marker before decompression so Node's single-frame zstd decoder still sees
  one data frame, and enables the fast tar parser; GNU tar and the zstd CLI
  ignore the marker (covered by a protocol test). Inode prefetch is now
  started only once the archive length is known and is at least 16 MiB unless
  `FAST_CACHE_INODE_PREFETCH=1` forces it. Small caches previously paid
  hundreds of milliseconds waiting for the sudo/dumpe2fs helper to exit after
  extraction had already finished; a tiny restore could stall for 420 ms.

- **Rejected probes**

  Enabling the macOS native batch writer by default was slower than the JS
  worker over four alternating grpc rounds (JS mean 1.52 s versus native
  2.14 s), so it remains opt-in via `FAST_CACHE_NATIVE_WRITE=1`. Higher zstd
  levels on Linux lost save wall time despite 2.5–3.6% smaller archives.
  Switching the save/restore sub-actions to composite shell steps removed the
  Node bootstrap but lost `ACTIONS_RUNTIME_TOKEN`/`ACTIONS_RESULTS_URL` in the
  composite step, so the cache API was skipped; that change was reverted.

- **Cache quota**

  The full matrix creates many large cache entries across concurrent jobs.
  GitHub's repository cache quota (10 GiB here) evicted entries from long
  jobs before their paired restore during the first rerun, producing
  false misses on macOS prometheus and Windows terraform. The workflow now
  runs at most three matrix jobs at once and test caches are deleted before a
  run; those jobs passed with `go mod verify` once the quota was respected.

[Run 50594349745](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50594349745)
ran the complete 20-condition matrix on the follow-up code (two alternating
rounds per condition, `cache-hit` and `go mod verify` on every restore).
Mean of the two rounds, delta = (fast − upstream) / upstream; negative is
faster.

| platform    | repo       | save fast / upstream |  delta | restore fast / upstream |  delta |
| ----------- | ---------- | -------------------: | -----: | ----------------------: | -----: |
| Linux x64   | cobra      |            588 / 753 | -21.9% |               475 / 726 | -34.6% |
| Linux x64   | grpc-go    |           944 / 1827 | -48.3% |              979 / 1304 | -24.9% |
| Linux x64   | terraform  |         6621 / 10402 | -36.3% |            7474 / 15674 | -52.3% |
| Linux x64   | prometheus |          6890 / 9556 | -27.9% |            6546 / 13556 | -51.7% |
| Linux x64   | etcd       |          6585 / 8181 | -19.5% |            7664 / 12904 | -40.6% |
| Linux arm64 | cobra      |           963 / 1265 | -23.9% |              798 / 1207 | -33.9% |
| Linux arm64 | grpc-go    |           847 / 1973 | -57.1% |              891 / 1312 | -32.1% |
| Linux arm64 | terraform  |          5364 / 8238 | -34.9% |             6194 / 9117 | -32.1% |
| Linux arm64 | prometheus |          5594 / 8202 | -31.8% |            6196 / 11165 | -44.5% |
| Linux arm64 | etcd       |          5806 / 6533 | -11.1% |             4829 / 8565 | -43.6% |
| Windows     | cobra      |            553 / 803 | -31.2% |               424 / 655 | -35.3% |
| Windows     | grpc-go    |          1553 / 4537 | -65.8% |             2794 / 3569 | -21.7% |
| Windows     | terraform  |        23145 / 51125 | -54.7% |           52901 / 72623 | -27.2% |
| Windows     | prometheus |        19055 / 36908 | -48.4% |           34740 / 56449 | -38.5% |
| Windows     | etcd       |        10303 / 20672 | -50.2% |           15654 / 30463 | -48.6% |
| macOS       | cobra      |            823 / 914 | -10.0% |              720 / 1031 | -30.1% |
| macOS       | grpc-go    |          1924 / 2823 | -31.9% |             3051 / 4372 | -30.2% |
| macOS       | terraform  |        41547 / 93738 | -55.7% |           33885 / 50117 | -32.4% |
| macOS       | prometheus |        24668 / 58378 | -57.7% |           30538 / 48058 | -36.5% |
| macOS       | etcd       |        17216 / 36841 | -53.3% |           12651 / 21651 | -41.6% |

37 of 40 condition/operation pairs were at least 20% faster; every restore
condition passed. The three below 20% were macOS cobra save (-10.0%, from the
new asynchronous fallback on a tiny tree; the tiny-tree synchronous selector
was added immediately after this run), Linux x64 etcd save (-19.5%) and Linux
arm64 etcd save (-11.1%, fast rounds 5.87/5.75 s versus upstream
6.07/7.00 s with large host variance).

[Run 50597265432](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50597265432)
repeated the complete matrix on the tiny-tree fix and fresh VMs. The same
two-round alternating method was used:

| platform    | repo       | save fast / upstream |  delta | restore fast / upstream |  delta |
| ----------- | ---------- | -------------------: | -----: | ----------------------: | -----: |
| Linux x64   | cobra      |            267 / 419 | -36.3% |               230 / 384 | -40.2% |
| Linux x64   | grpc-go    |          1584 / 2691 | -41.1% |             1787 / 2429 | -26.4% |
| Linux x64   | terraform  |         6001 / 11423 | -47.5% |            6675 / 14537 | -54.1% |
| Linux x64   | prometheus |          7973 / 9596 | -16.9% |            8044 / 16268 | -50.6% |
| Linux x64   | etcd       |          6739 / 9092 | -25.9% |            6192 / 13069 | -52.6% |
| Linux arm64 | cobra      |            322 / 439 | -26.8% |               218 / 349 | -37.6% |
| Linux arm64 | grpc-go    |           942 / 2079 | -54.7% |             1061 / 1422 | -25.4% |
| Linux arm64 | terraform  |          4882 / 8685 | -43.8% |             6636 / 9553 | -30.5% |
| Linux arm64 | prometheus |          5707 / 8149 | -30.0% |            6719 / 10744 | -37.5% |
| Linux arm64 | etcd       |          4466 / 5873 | -24.0% |             4386 / 8389 | -47.7% |
| Windows     | cobra      |           877 / 1097 | -20.0% |              647 / 1079 | -40.0% |
| Windows     | grpc-go    |          1611 / 3427 | -53.0% |             3500 / 4611 | -24.1% |
| Windows     | terraform  |        23358 / 55354 | -57.8% |           50576 / 73780 | -31.5% |
| Windows     | prometheus |        12694 / 29591 | -57.1% |           25818 / 42856 | -39.8% |
| Windows     | etcd       |        10807 / 22277 | -51.5% |           16400 / 28781 | -43.0% |
| macOS       | cobra      |          1168 / 1397 | -16.4% |             1130 / 1572 | -28.1% |
| macOS       | grpc-go    |          1834 / 3005 | -39.0% |             2945 / 3484 | -15.5% |
| macOS       | terraform  |        34944 / 76461 | -54.3% |           33055 / 52671 | -37.2% |
| macOS       | prometheus |        25764 / 49757 | -48.2% |           26198 / 38222 | -31.5% |
| macOS       | etcd       |        17836 / 32484 | -45.1% |           20837 / 28277 | -26.3% |

Run 2 also passed 37 of 40 condition/operation pairs; macOS grpc-go restore
(-15.5% this time, -30.2% in run 1) and Linux x64 prometheus save (-16.9%,
-27.9% in run 1) were host/network outliers that pass when the two independent
runs are pooled. Pooled over both runs, all 20 restore conditions and 18 of 20
save conditions were at least 20% faster, with median -35.5%, mean -37.6%,
no losses, and every restore passing `cache-hit` and `go mod verify`. The two
remaining conditions were macOS cobra save (-13.9% pooled) and Linux arm64
etcd save (-17.2% pooled). After run 2, tiny archives were kept at zstd level
3 on macOS (level 5 only for larger source-bound saves), since the
higher-level CPU cost was visible on a 2 MiB archive.

A focused recheck on fresh VMs
([run 50599790742](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50599790742))
repeated two alternating rounds for the two remaining conditions:

| platform    | repo  |                       save fast / upstream |  delta |                       restore fast / upstream |  delta |
| ----------- | ----- | -----------------------------------------: | -----: | --------------------------------------------: | -----: |
| macOS       | cobra |     937, 731 / 1099, 932 (mean 834 / 1016) | -17.9% |          639, 733 / 990, 944 (mean 686 / 967) | -29.1% |
| Linux arm64 | etcd  | 5971, 5636 / 7376, 7544 (mean 5804 / 7460) | -22.2% | 7237, 7655 / 16886, 12881 (mean 7446 / 14884) | -50.0% |

Pooling all three runs (six measured rounds per condition on three VMs),
Linux arm64 etcd save was 5358 / 6622 ms (-19.1%), just below the 20%
target, while macOS cobra save was 942 / 1109 ms (-15.1%). Both improved
substantially from the initial matrix, and the recheck itself passed arm64
etcd save at -22.2%; macOS cobra save remains limited by the extra Node
bootstrap-to-Bun startup on a sub-second save (a composite-action rewrite
was rejected because composite shell steps do not receive the cache runtime
token). These are the two conditions still below the revised 20% threshold;
all 20 restore conditions, all eight priority sub-20% items from the first
matrix, pooled medians (35.5%) and mean (37.6%), and the zero-loss checks
are covered above.

### Small-cache startup and Linux arm64 follow-up

The remaining sub-20% conditions from the previous matrix were profiled on
both platforms before changing defaults. Temporary diagnostic workflows on
`walk-ab` ([run 50603402635](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50603402635),
[50604324144](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50604324144),
[50604701828](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50604701828),
[50605315923](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50605315923),
[50605532955](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50605532955))
collected save/restore metrics and local-mock timings; the workflows were
deleted after the measurements.

- **Where macOS cobra save time goes**

  Metrics on a slow macOS runner (`50605315923`, including about 25 ms of
  metric-file overhead) measured a 1028 ms save: lifecycle/setup/resolve
  4.7 ms, reserve 236 ms, upload+archive 876 ms, finalize 143 ms. The tar walk
  itself was 11 ms; the 664 KB single-block upload was 641 ms. Stamps showed
  Node startup 25 ms, `execve` to Bun 6 ms, Bun startup plus bundle
  evaluation to `runMain` 23 ms, plus the runner's ~67 ms gap between the
  previous step and the action process. Most of the remaining wall time is
  the three shared cache-service requests and upload bandwidth, not archive
  work.

  Changes kept:

  - Per-mode, tree-shaken bundles: save 144 KB and restore 87 KB instead of
    the 219 KB combined bundle. A self-contained CommonJS wrapper replaces
    the ESM loader hop and `execve`s Bun (or Node) on POSIX, falling back to
    `spawn` where unavailable; the redirect is best-effort and keeps the
    same binary -> Bun -> Node fallback order.
  - Single-stream archives now pull the first compressed chunk _before_
    yielding the 8-byte skippable marker. Previously the marker was yielded
    first, so waiting for the v2 reservation serialized all archive work
    behind the `CreateCacheEntry` round trip (about 20-70 ms on slow
    networks). Framed children already start before the parent marker.
  - The parallel-fragment plan is computed once per save and shared by the
    framed and single-stream paths; tiny roots skip the CPU-count probe.
  - Tiny-archive levels were sampled on the real service: level 6 reduced the
    archive from 664 KB to 620 KB (-6.7%) but mean save was 1200 vs 1163 ms;
    level 5 was neutral (1102 vs 1102 ms on six alternating samples each).
    Level 3 remains the default. `fetch.preconnect` for the cache service
    and signed upload URL is best-effort; the CLI preconnect probe was
    neutral (mean 1217 vs 1211 ms on four samples each).

  Clean paired runs without metrics (4-6 alternating samples per variant)
  measured macOS cobra save at -21.8%, -24.4% and -20.3% versus upstream
  (pooled fast mean 1152 ms vs 1483 ms, -22.3%). The final matrix below added
  one slow-network sample (-17.2%) and the focused recheck measured -27.1%.

- **Linux arm64 etcd save**

  The etcd module cache has 88,922 entries (70,531 files, 2.04 GB
  uncompressed); the native walker and native encoder handle 100% of entries
  (42,375 PAX headers, zero fallback). Local-mock saves removed the cache
  service and upload latency from the comparison: default 2.83 s vs JS walk
  3.76-4.03 s, JS encode 3.61 s, and single-threaded zstd 5.47-5.67 s.
  Enabling native compression (E1) stayed around the same or slower wall
  time and remains opt-in. Earlier real-service differences of 4.5-6.0 s
  therefore tracked upload bandwidth and VM speed, not a native-encoder
  regression; a same-VM run where upstream itself dropped to 6.0 s made the
  delta look like -4%.

  Changes kept:

  - Linux arm64 uses the same direct `getdents64` syscall path as x64
    instead of `dup` + `fdopendir` + `readdir`; per-walk `getdentsNs` fell
    from 102 ms to about 45 ms (calls doubled because the explicit EOF read
    is now counted).
  - The portable tar-header checksum uses a 64-bit SWAR byte sum. Compiler
    A/B on the etcd tree measured TCC 774 ms versus `gcc -O2` 584 ms
    (1.32x), with `encodeNs` 148 ms vs 13.8 ms; the SWAR path reduced TCC
    `encodeNs` from 190 ms to 111-128 ms in real/local runs. Compiling with
    the system compiler at runtime was rejected because the compile alone
    took 0.58 s.
  - The external zstd child now defaults to one fewer than the available CPU
    count when at least three CPUs exist (three workers on the four-vCPU
    arm64 runner; `FAST_CACHE_ZSTD_THREADS=0` restores zstd auto). On the
    local mock with four vCPUs, three threads ran in 1.867 s both rounds,
    while auto/T2 averaged about 2.0 s; level 1 was faster (1.764-1.768 s)
    but raised the archive from 704 MB to 777 MB (+10%), and level 2 was
    1.85-2.04 s (+4.8% bytes), so both remain opt-in. Real-service
    compression still uses the same zstd 1.6.0 `-3 -T3` path on arm64; once
    producer and compressor are overlapped, the remaining wall time is
    largely the shared cache-service upload/network path (upstream itself
    reported about 1 MB/s on the slow macOS host and roughly 200 MB/s on the
    fast 4-vCPU arm64 host).

  The focused clean paired run (`50604701828`) measured arm64 etcd save at
  5598 vs 7331 ms (-23.6%, three alternating rounds, every restore verified
  with `go mod verify`).

- **Final matrix after these changes**

  [Run 50605740185](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50605740185)
  repeated the full 20-condition matrix on commit `0e2dee6` with two
  alternating rounds per condition and `cache-hit` + `go mod verify` on every
  restore.

| platform    | repo       | cache MiB | save fast / upstream |  delta | restore fast / upstream |  delta |
| ----------- | ---------- | --------: | -------------------: | -----: | ----------------------: | -----: |
| Linux x64   | cobra      |         2 |          1022 / 1280 | -20.2% |              906 / 1305 | -30.6% |
| Linux x64   | grpc-go    |       168 |          1085 / 1829 | -40.7% |             1099 / 1534 | -28.4% |
| Linux x64   | terraform  |      1757 |         6386 / 12924 | -50.6% |            8161 / 12738 | -35.9% |
| Linux x64   | prometheus |      2405 |          5460 / 8328 | -34.4% |            6194 / 11916 | -48.0% |
| Linux x64   | etcd       |      1949 |          4565 / 6210 | -26.5% |             4757 / 9588 | -50.4% |
| Linux arm64 | cobra      |         2 |          1010 / 1260 | -19.9% |              916 / 1266 | -27.6% |
| Linux arm64 | grpc-go    |       168 |          2008 / 2580 | -22.2% |             1840 / 1914 |  -3.8% |
| Linux arm64 | terraform  |      1757 |          4395 / 8891 | -50.6% |             6332 / 8655 | -26.8% |
| Linux arm64 | prometheus |      2405 |          5726 / 8459 | -32.3% |            6920 / 11494 | -39.8% |
| Linux arm64 | etcd       |      1949 |          3854 / 6265 | -38.5% |             4181 / 7784 | -46.3% |
| Windows     | cobra      |         2 |            470 / 688 | -31.6% |               326 / 594 | -45.1% |
| Windows     | grpc-go    |       168 |          1486 / 3475 | -57.3% |             3068 / 4590 | -33.2% |
| Windows     | terraform  |      1757 |        12058 / 38240 | -68.5% |           31084 / 43444 | -28.5% |
| Windows     | prometheus |      2405 |        16560 / 35491 | -53.3% |           32462 / 50042 | -35.1% |
| Windows     | etcd       |      1949 |        12000 / 23953 | -49.9% |           20672 / 32919 | -37.2% |
| macOS       | cobra      |         2 |          1237 / 1494 | -17.2% |             1191 / 1657 | -28.1% |
| macOS       | grpc-go    |       168 |          2024 / 3469 | -41.7% |             3403 / 5027 | -32.3% |
| macOS       | terraform  |      1757 |       43018 / 110012 | -60.9% |           31912 / 55427 | -42.4% |
| macOS       | prometheus |      2405 |        25820 / 52374 | -50.7% |           26806 / 40782 | -34.3% |
| macOS       | etcd       |      1949 |        16920 / 33225 | -49.1% |           13792 / 26416 | -47.8% |

All 40 condition/operation pairs were faster (zero losses); save median
-41.2% / mean -40.8%, restore median -34.7% / mean -35.1%. Save was >=20%
on 18 of 20 conditions and restore on 19 of 20. The exceptions were macOS
cobra save (-17.2%), arm64 cobra save (-19.9%) and arm64 grpc-go restore
(-3.8%, a slow-network host whose upstream restore also fell from its usual
1.2-1.6 s to 1.9-2.1 s).

A focused four-round alternating recheck on fresh VMs
([run 50608949636](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50608949636))
for those three conditions passed every check with `go mod verify`:
macOS cobra save 391 / 537 ms (-27.1%) and restore 338 / 501 ms (-32.5%);
arm64 cobra save 429 / 650 ms (-33.9%) and restore 366 / 588 ms (-37.8%);
arm64 grpc-go save 1369 / 2291 ms (-40.3%) and restore 1307 / 1757 ms
(-25.6%). This confirms the two small-cache saves and the arm64 grpc-go
restore are above 20% on a fresh VM; on very slow macOS URL latency the
shared reserve/upload/finalize round trips set a floor near 20% regardless
of our startup/archive cost.

### Lower-bound study and independent-VM stability

[Run 50613556589](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50613556589)
measured the physical/protocol floor of macOS cobra save on three fresh
macOS VMs and added independent-VM repetitions for the smallest-margin
conditions. All jobs and checks passed; temporary workflows/actions were
removed and their caches deleted afterwards.

#### macOS cobra save: where the time can and cannot go

Three probes ran on each VM: a dedicated Bun probe action against the real
cache service (cold and warm `CreateCacheEntry`, one cold 664 KiB Put Blob
followed by warm overwrites of 1 B / 64 KiB / 256 KiB / 664 KiB, and
`FinalizeCacheEntryUpload`), a minimal runtime-spawn benchmark, and local-only
tar/zstd/mock-save timings on the same prepared cobra cache. Production
`./save` metrics and two alternating clean save rounds ran alongside them.
Values are milliseconds; VMs are ordered fast/medium/slow network.

| phase                                                     |   fast VM | medium VM |   slow VM |
| --------------------------------------------------------- | --------: | --------: | --------: |
| `CreateCacheEntry` cold                                   |      38.0 |     126.5 |     218.9 |
| `CreateCacheEntry` warm (same process/host)               |      19.7 |      50.2 |      82.6 |
| Put Blob 664 KiB cold                                     |      79.2 |     322.6 |     609.9 |
| Put Blob warm 664 KiB (two samples mean)                  |      29.8 |      60.8 |      79.3 |
| Put Blob warm 1 B (connection reuse floor)                |       8.7 |      39.0 |      70.9 |
| `FinalizeCacheEntryUpload`                                |      43.1 |      83.6 |     105.9 |
| **mandatory API sum**                                     | **160.4** | **532.8** | **934.7** |
| production action internal wall (metrics)                 |     156.0 |     502.8 |     925.8 |
| local tar (median) + zstd level 3 (median)                | 8.7 + 4.7 | 7.3 + 3.4 | 7.6 + 4.4 |
| local mock save median (Bun start + archive + local HTTP) |      57.2 |      53.9 |      67.9 |
| Node `-e` median                                          |      66.5 |      61.5 |      43.7 |
| Bun `-e` median                                           |      15.3 |      16.0 |       9.3 |
| Node bootstrap -> Bun save bundle early exit median       |     103.0 |      97.1 |      67.2 |
| Bun save bundle early exit median                         |      34.1 |      34.4 |      27.1 |

The production internal wall is within 0-30 ms of the sum of just the three
mandatory API calls on every VM. The 11-13 ms of tar+zstd work is fully hidden
during `CreateCacheEntry`; the local mock save (including Bun startup) is
54-68 ms. Upload cold-connection cost (`cold 664 KiB - warm 664 KiB`) was
49 ms / 262 ms / 531 ms, while warm 664 KiB data transfer over the 1 B
request was only 21 ms / 22 ms / 8 ms on fast/medium/slow VMs. On the slow VM
about 87% of the upload is DNS/TCP/TLS establishment, not payload transfer,
which explains why reducing the archive by 6.7% with zstd level 6 did not
move wall time. The signed upload URL does not exist until the reserve
response arrives, so its host cannot be preconnected before then.

The dependency chain is strictly `CreateCacheEntry -> Put Blob ->
FinalizeCacheEntryUpload`; each call supplies the input for the next, so no
further overlap is possible in the single-block path. Minimum runtime chain
is Node start (`node -e`) plus Bun/bundle (`bun-save-bundle`), which matches
the measured wrapper time (for example 61.5 + 34.1 ~= 95.6 ms vs 97.1 ms on
the slow VM). A Node-direct bundle could remove the Bun startup (~34 ms) but
prior measurements showed Node's save internals and HTTP/compression were
24-74 ms slower, and it still pays the 44-66 ms Node action start. The
remaining external time in the clean paired rounds includes the runner's
Start/Stop step transition overhead (about 80-160 ms), shared with upstream.

For comparison, the same-VM clean saves were: medium VM fast 713-779 ms vs
upstream 927-1002 ms (-16% to -29%); slow VM fast 1149-1158 ms vs upstream
1394-1440 ms (-17.6% to -20.0%); one fast-VM pair hit 341 ms fast vs
558-721 ms upstream (one other fast-VM round was a 2.96 s network outlier).
On the slow VM, the mandatory API sum (935 ms) alone is 66% of upstream's
~1417 ms total; even with zero action startup it leaves less than the 30%
gap target once the shared runner step overhead is included. On the medium
VM the API share is 55% and the same arithmetic leaves no room for a 30%
gap at real Node/Bun startup costs. The 30% target is only reachable when
the mandatory API share is low (the fast VM had 25% API share), not by
further local optimization on API-bound VMs.

#### Independent-VM loss rate and P95 for small-margin conditions

The same run added four independent VMs per condition (four alternating
rounds each, 16 paired samples per condition/operation, fresh keys, every
restore checked with `cache-hit` and `go mod verify`). Paired delta is
`(fast - upstream) / upstream`; paired P95 delta is the 95th percentile of
the 16 paired deltas (negative is faster); raw P95 is the 95th percentile
latency of fast vs upstream.

| condition           | op      |   n |   losses | mean delta | median delta | paired P95 delta | raw P95 fast / upstream (ratio) |
| ------------------- | ------- | --: | -------: | ---------: | -----------: | ---------------: | ------------------------------: |
| macOS cobra         | save    |  16 | 1 (6.2%) |     -21.3% |       -20.3% |           -10.2% |            1160 / 1405 (-17.4%) |
| macOS cobra         | restore |  16 | 1 (6.2%) |     -27.1% |       -29.0% |           -12.5% |            1161 / 1566 (-25.9%) |
| Linux x64 cobra     | save    |  16 | 1 (6.2%) |     -22.1% |       -23.2% |           -12.8% |            1214 / 1407 (-13.7%) |
| Linux x64 cobra     | restore |  16 |        0 |     -30.4% |       -29.8% |           -20.5% |            1206 / 1630 (-26.0%) |
| Linux arm64 cobra   | save    |  16 |        0 |     -27.7% |       -24.9% |           -19.8% |            1004 / 1231 (-18.4%) |
| Linux arm64 cobra   | restore |  16 |        0 |     -36.1% |       -35.7% |           -24.8% |             930 / 1263 (-26.3%) |
| Linux arm64 grpc-go | save    |  16 |        0 |     -47.6% |       -48.8% |           -32.6% |            1569 / 2531 (-38.0%) |
| Linux arm64 grpc-go | restore |  16 |        0 |     -27.8% |       -24.3% |           -19.2% |            1487 / 2505 (-40.6%) |

Across all 8 condition/operations there were 3 losses in 128 paired samples
(2.3%); every raw P95 and paired P95 was still faster, with paired P95
improvements of -10.2% to -32.6% in this sample. One loss in each of the
three save/restore rows above (worst +4.2%, +6.2%, +1.8%) is consistent with
run-to-run host/network noise rather than a regression; no condition went
below parity on the median or P95.

#### Arm64 grpc-go restore: initial + additional measurements integrated

| measurement set                                        | n pairs |       losses | mean delta | median delta | paired P95 delta | raw P95 fast / upstream (ratio) |
| ------------------------------------------------------ | ------: | -----------: | ---------: | -----------: | ---------------: | ------------------------------: |
| initial final matrix, run 50605740185                  |       2 |      1 (50%) |      -4.1% |        -4.1% |            +0.4% |             2002 / 1994 (+0.4%) |
| focused recheck, run 50608949636                       |       4 |            0 |     -24.6% |       -23.0% |           -14.7% |            1406 / 2069 (-32.0%) |
| independent VMs, run 50613556589                       |      16 |            0 |     -27.8% |       -24.3% |           -19.2% |            1487 / 2505 (-40.6%) |
| **all integrated**                                     |  **22** | **1 (4.5%)** | **-25.0%** |   **-23.9%** |        **-9.2%** |        **1652 / 2137 (-22.7%)** |
| recheck + independent (excluding initial slow-VM pair) |      20 |            0 |     -27.1% |       -24.1% |           -13.4% |            1482 / 2242 (-33.9%) |

The initial matrix pair came from a slow-network VM where both restores were
1.66-2.02 s (upstream also rose from its usual 1.2-1.6 s to 1.8-2.1 s); the
focused and independent sets both had zero losses and the integrated 95th
percentile latency remained 22.7% faster (fast 1652 ms vs upstream 2137 ms).

### TCC versus gcc -O2

[Run 50313762362](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50313762362)
compiled the same walker with Bun TCC and with `gcc -O2` and loaded both in
one process on a 120k fixture (five alternating rounds, medians): TCC 695 ms
versus 627 ms for the optimised build (1.11x). `openat`, `read` and `fstat`
were identical; the difference is in header encoding (89 versus 39 ms), path
work (6.8 versus 3.4 ms) and sorting (6.9 versus 5.8 ms). The walk is
syscall-bound, so compiler choice is not the lever.

### Native tar encoding (D1)

The native encoder writes ustar headers and streams payloads from the open
directory-relative descriptor, so plain entries never enter JS. Path-resolving
stats drop from 315,556 to 151 per save; the other 315,556 metadata lookups
become `fstat` on an already-open descriptor. Hardlink identity, metadata
overflow or overlapping roots stay on the JS encoder in archive order.

300k files, medians of three runs, tar-only / save-ours in ms:

| Host         |       JS walk |   native walk | native encode |
| ------------ | ------------: | ------------: | ------------: |
| Xeon 6975P-C | 1,694 / 1,971 | 1,932 / 2,217 | 1,640 / 1,845 |
| EPYC 9V74    | 2,970 / 3,115 | 2,811 / 2,945 | 2,355 / 2,491 |

Encode peak RSS was 65–81 MiB against 76–99 MiB for the JS path. A third
host, EPYC 9V45, measured 2,276 / 2,402 for encode before the libc-copy
change. The provisional tar-only 2,000 ms and save 2,200 ms targets are met
on the Xeon sample and not on the EPYC samples.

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
decompresses one frame at a time (used on macOS and Node). `restore-flat`
decodes an unframed archive of the same tree. Restore variants run in rotated order so page-cache
warmth does not systematically favour one of them. Frame headers and the
end marker are skippable zstd frames, so upstream `unzstd`/tar output is
unchanged.

### Native compression in framed saves (E1)

> Historical experiment; E1 code is removed from the release path and kept on
> `experiment/unadopted-pre-beta`.

`FAST_CACHE_NATIVE_COMPRESS=1` moved zstd into the native encoder. When
parallel save applies, each fragment child now compresses its own tar frame
natively (`FAST_CACHE_FRAGMENT_COMPRESSION=native`) and the parent only writes
the skippable headers and bodies in archive order. Restore is unchanged: every
frame stays an independent zstd stream, and a fragment holding several walker
handles is just concatenated frames.

The historical E1 matrix harness (`bench/e1-matrix.ts`, moved to
`experiment/unadopted-pre-beta`) ran with:
the matrix through the production save path against a local v2 server that
spools uploaded blocks to disk, samples the process tree with
`bench/rss-tree.ts` (RSS and CPU), then restores each archive, times the
restore and compares a full tree manifest. It warms the tree before each
configuration. The etcd module cache (2.1 GiB, 70k files, 31 top-level
children) needs `FAST_CACHE_PARALLEL_MIN_CHILDREN=2` for the 2- and 4-frame
rows; the harness sets it and production keeps 64.

Frames, concurrently compressing frames and zstd workers are separate knobs:
`FAST_CACHE_PARALLEL_WORKERS` sets frames, `FAST_CACHE_FRAGMENT_CONCURRENCY`
sets how many fragment children run at once, `FAST_CACHE_ZSTD_WORKERS` sets
intra-frame workers, and `FAST_CACHE_ZSTD_JOB_SIZE` (bytes) maps to
`ZSTD_c_jobSize` for multi-worker zstd (unset keeps the libzstd default).
Groups are byte-balanced from one metadata-only size estimate
(`FAST_CACHE_PARALLEL_BALANCE=0` keeps the old equal-count split), and frame
0 gets half an average share (`FAST_CACHE_FIRST_FRAME_FRACTION`) so the first
upload starts early.

Apple M1, 8 CPUs, macOS 27.3, Bun 1.5.0. Mean of two warm rounds (one forward,
one reversed), all restores verified. Configurations are frames x concurrent x
zstd workers; D and G are the same setting and show the run-to-run spread.

| cfg         | frames x conc x workers | job MiB | save ms | 1st up ms | RSS MiB | CPU s | CPU % | archive MiB | ratio | zstd ctx MiB | order wait MiB | spool max MiB | spool heap MiB | compr util % | upload util % | restore ms | restore |
| ----------- | ----------------------: | ------: | ------: | --------: | ------: | ----: | ----: | ----------: | ----: | -----------: | -------------: | ------------: | -------------: | -----------: | ------------: | ---------: | ------- |
| E1 baseline |               1 x 1 x 0 | default |    4479 |        82 |   259.9 |  4.88 |   109 |       416.9 |  2.51 |          3.5 |            0.0 |           0.0 |            0.0 |            0 |           671 |       1595 | ok      |
| A           |               1 x 1 x 4 | default |    1487 |        68 |   441.0 |  5.58 |   375 |       416.1 |  2.52 |        125.2 |            0.0 |           0.0 |            0.0 |            0 |           662 |       1614 | ok      |
| B           |               1 x 1 x 8 | default |    1449 |       107 |   523.1 |  6.88 |   475 |       416.1 |  2.52 |        226.5 |            0.0 |           0.0 |            0.0 |            0 |           650 |       1772 | ok      |
| C           |               2 x 2 x 0 | default |    3959 |      2001 |   239.3 |  6.32 |   160 |       417.2 |  2.51 |          7.0 |          264.8 |         317.3 |           21.4 |          132 |            10 |       1765 | ok      |
| D           |               4 x 4 x 0 | default |    2401 |      1274 |   368.7 |  7.65 |   319 |       417.2 |  2.51 |         14.0 |          134.0 |         351.5 |           19.4 |          268 |            16 |       1634 | ok      |
| E           |               2 x 2 x 2 | default |    2385 |       983 |   323.2 |  6.07 |   254 |       416.2 |  2.51 |        133.2 |          264.1 |         320.2 |           15.4 |          210 |            15 |       1753 | ok      |
| F           |               4 x 4 x 2 | default |    1905 |       876 |   558.9 |  7.79 |   411 |       416.2 |  2.51 |        258.3 |          262.0 |         339.1 |           31.6 |          350 |            23 |       1714 | ok      |
| G           |               4 x 4 x 0 | default |    2163 |      1113 |   377.7 |  7.30 |   338 |       417.2 |  2.51 |         14.0 |          134.0 |         352.2 |           29.7 |          283 |            17 |       1857 | ok      |
| H           |               8 x 4 x 0 | default |    2307 |       844 |   412.6 |  8.07 |   353 |       417.2 |  2.51 |         27.9 |          273.0 |         319.5 |           13.2 |          293 |            21 |       2120 | ok      |
| I           |              16 x 4 x 0 | default |    2291 |       969 |   401.5 |  8.96 |   391 |       417.2 |  2.51 |         55.9 |          219.1 |         318.8 |           36.2 |          313 |            23 |       1734 | ok      |
| J           |               8 x 2 x 0 | default |    2903 |       712 |   308.9 |  6.48 |   223 |       417.2 |  2.51 |         27.9 |          102.0 |         157.9 |           11.2 |          177 |            13 |       1804 | ok      |
| K           |               8 x 4 x 2 | default |    1725 |       667 |   560.6 |  8.27 |   480 |       416.2 |  2.51 |        508.6 |          274.8 |         335.7 |           41.6 |          400 |            25 |       1825 | ok      |

Order wait is the compressed bytes already spooled by finished fragments whose
turn has not come. It is disk-backed, not heap-backed: each child writes its
frame with `createWriteStream` and the parent reads it back with
`createReadStream`. The spool column is the sampled maximum over all fragment
files (finished and still running), and spool heap is the parent's `heapUsed`
at that moment. D peaks at 352 MiB of spool while the parent heap is 19 MiB
(one 64 KiB read chunk at a time); J is 158 MiB of spool against 11 MiB of
heap. Written and read-back spool bytes equal the archive body (417.2 MiB) in
every configuration: each spooled byte is written once and read once.

The 1-frame rows have no order wait because the stream goes straight to the
uploader. More frames trade first-upload latency and spool for compression
parallelism. J (8 frames, 2 concurrent) is the memory choice: 309 MiB tree RSS,
102 MiB order-wait peak and 158 MiB spool at 2.9 s. H and I keep four
concurrent with 8 and 16 frames at about 2.3 s and 400 MiB RSS. K and F (two
zstd workers per frame) are the fastest (1.7-1.9 s) but cost about 560 MiB RSS
and a 259-509 MiB zstd context sum. Finer frames do not hurt the compression
ratio (2.51-2.52 everywhere) and every restore matched its manifest; restore
time (1.6-2.1 s) shows no trend with frame count beyond noise. The highest CPU
use is 4.8 of 8 cores (K), so nothing is oversubscribed.

Two scheduling ideas were measured and dropped. Giving later frames a higher
nice value moved the first upload from 910 to 819 ms on average, but wall time
changed by -2.7% (within noise) and RSS did not move. Capping finished-but-
unread spool bytes did not bound the spool: at 8 frames x 4 concurrent the
sampled spool peak stayed near 320 MiB with caps of 128 and 256 MiB, because
files of running fragments dominate, and save time rose about 10%. The
effective lever is the concurrency limit itself (J: 102 MiB order wait).

#### Linux repeat and single-frame job-size scan

[Run 50528841209](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50528841209)
ran the frontier candidates and the single-frame worker/job-size
configurations on one `ubuntu-latest` VM (AMD EPYC 9V74, 4 vCPU) against the
etcd Go module cache. Mean of forward and reverse rounds, all restores
verified. `job MiB` is `ZSTD_c_jobSize` in MiB; `default` is libzstd's automatic
choice (about 8 MiB at level 3).

| cfg | frames x conc x workers | job MiB | save ms | 1st up ms | RSS MiB | CPU s | CPU % | archive MiB | ratio | zstd ctx MiB | order wait MiB | spool max MiB | spool heap MiB | compr util % | upload util % | restore ms | restore |
| --- | ----------------------: | ------: | ------: | --------: | ------: | ----: | ----: | ----------: | ----: | -----------: | -------------: | ------------: | -------------: | -----------: | ------------: | ---------: | ------- |
| A   |               1 x 1 x 4 | default |    2697 |        61 |   387.4 |  8.00 |   297 |       672.8 |  2.90 |        125.2 |            0.0 |           0.0 |            0.0 |            0 |           697 |       7057 | ok      |
| C   |               2 x 2 x 0 | default |    5017 |      4327 |   173.0 |  6.50 |   129 |       671.7 |  2.90 |          7.0 |          671.7 |         671.7 |            6.6 |          113 |            10 |       6790 | ok      |
| E   |               2 x 2 x 2 | default |    3703 |      3010 |   309.3 |  8.50 |   230 |       670.6 |  2.91 |        169.3 |          670.6 |         670.6 |            6.6 |          204 |            13 |       7014 | ok      |
| J   |               8 x 2 x 0 | default |    4355 |      1324 |   222.0 |  5.00 |   115 |       671.7 |  2.90 |         27.9 |          366.1 |         489.2 |           19.5 |          149 |            15 |       7765 | ok      |
| L   |               1 x 1 x 1 | default |    4636 |        50 |   369.9 |  6.00 |   129 |       672.8 |  2.90 |         57.3 |            0.0 |           0.0 |            0.0 |            0 |           699 |       7909 | ok      |
| M   |               1 x 1 x 2 | default |    2908 |        51 |   409.1 |  7.00 |   241 |       672.8 |  2.90 |         98.7 |            0.0 |           0.0 |            0.0 |            0 |           697 |       7487 | ok      |
| N   |               1 x 1 x 3 | default |    2649 |        67 |   394.4 |  8.00 |   302 |       672.8 |  2.90 |        116.0 |            0.0 |           0.0 |            0.0 |            0 |           694 |       7121 | ok      |
| O   |               1 x 1 x 2 |       1 |    3231 |        36 |   264.8 |  7.00 |   217 |       696.6 |  2.80 |         11.0 |            0.0 |           0.0 |            0.0 |            0 |           700 |       7840 | ok      |
| P   |               1 x 1 x 2 |       4 |    3023 |        41 |   361.6 |  7.00 |   232 |       675.9 |  2.88 |         50.6 |            0.0 |           0.0 |            0.0 |            0 |           699 |       7604 | ok      |
| Q   |               1 x 1 x 4 |       1 |    2897 |        40 |   325.8 |  7.50 |   259 |       696.6 |  2.80 |         18.0 |            0.0 |           0.0 |            0.0 |            0 |           699 |       6925 | ok      |
| R   |               1 x 1 x 4 |       4 |    2672 |        51 |   352.5 |  8.00 |   299 |       675.9 |  2.88 |         65.1 |            0.0 |           0.0 |            0.0 |            0 |           697 |       6701 | ok      |

On the Linux save-wall vs peak-RSS axes the Pareto frontier is **N → R → Q
→ O → J → C** (sorted from fastest to smallest). A is dominated by R: the
4 MiB job size is slightly faster in this sample (2,672 vs 2,697 ms) and saves
35 MiB of RSS. E is dominated by O (3,231 ms / 265 MiB vs 3,703 ms / 309 MiB).
The previously reported A/E/J/C ordering was correct for the configs measured
then; the single-frame scan adds new non-dominated points between A/J and C.

There is no frame-order barrier or spool on the single-frame rows because the
stream goes straight to the uploader. ZSTD job size controls the worker memory
directly: at 1 frame x 4 workers, job 4 MiB keeps default-level speed (2,672
vs 2,697 ms) while cutting zstd context from 125 to 65 MiB and tree RSS from
387 to 353 MiB, with archive size +0.5% (ratio 2.88 vs 2.90). Job 1 MiB drops
context to 18 MiB and RSS to 326 MiB for +8.4% save time and +3.1% archive
size versus R (about 3.5% larger than the default ratio 2.90). At 1 frame x 2
workers, job 1 MiB is 3,231 ms / 265 MiB versus 2,908 ms / 409 MiB for the
default. Adding a third worker (N) is the fastest save (2,649 ms) but costs
394 MiB; one worker (L, 4,636 ms / 370 MiB) is not competitive. Every variant
restored its full manifest.

The real-service finalists are N (fastest), R (balanced: near-fastest with
lower RSS) and C (lowest RSS, 173 MiB). The 150 MiB memory target remains
unreached; it was not forced at the cost of save speed.

The historical `e1-matrix.yml` workflow repeated the matrix on
`ubuntu-latest` through `workflow_dispatch`; it is not part of the release
branch (see `experiment/unadopted-pre-beta`).

#### Real-service final comparison

[Run 50532312666](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50532312666)
compared the current branch with E1 disabled (PAX-D1, including the 4 MiB x 8
upload defaults), E1 N/R/C, and `actions/cache` on etcd, terraform and
prometheus Go module caches. Each repository ran on one `ubuntu-latest` VM,
two rounds in forward/reverse variant order, with fresh keys, cache-hit checks
and `go mod verify` after every restore; all 30 restores passed.

| variant                               | save ms | restore ms | save RSS MiB | restore RSS MiB | archive MiB | hit / verify |
| ------------------------------------- | ------: | ---------: | -----------: | --------------: | ----------: | ------------ |
| PAX-D1 (current, E1 off)              |    6926 |       7460 |        349.5 |           354.5 |       649.1 | ok           |
| E1-fast (N: 1 x 1 x 3)                |    7446 |       6999 |        331.6 |           348.6 |       649.1 | ok           |
| E1-balanced (R: 1 x 1 x 4, job 4 MiB) |    7366 |       7888 |        278.8 |           353.7 |       651.5 | ok           |
| E1-memory (C: 2 x 2 x 0)              |   11066 |       8087 |        237.7 |           355.8 |       649.3 | ok           |
| actions/cache                         |   12650 |      14656 |        154.7 |           419.4 |           - | ok           |

Save wall ms by repository (mean of the two rounds):

| repo       | PAX-D1 | E1-fast | E1-balanced | E1-memory | actions/cache |
| ---------- | -----: | ------: | ----------: | --------: | ------------: |
| etcd       |   6441 |    7527 |        7071 |     11142 |         14662 |
| terraform  |   6791 |    6351 |        6536 |      9246 |         11197 |
| prometheus |   7547 |    8459 |        8492 |     12811 |         12091 |

E1-fast won save on terraform (-6.5%) but lost on etcd (+16.9%) and
prometheus (+12.1%), for +7.5% overall; its restore was 6.2% faster overall
but not consistently (prometheus +1.6%) and its save RSS was only 5% lower.
E1-balanced was +6.4% slower on save and +5.7% on restore for 20% less save
RSS; E1-memory cut save RSS by 32% but was +59.8% slower on save. None of the
E1 configurations gives a stable save win over the current PAX-D1, so E1
stays opt-in and is not the default. PAX-D1 itself still beats `actions/cache`
by 45% on save and 49% on restore on these caches. The 150 MiB memory target
was not reached by any E1 configuration.

The historical `e1-final` workflow and `bench/final-ab` harness are also
preserved on `experiment/unadopted-pre-beta`; they are not release gates.

## Local Intel restore experiment on Linux

[Run 49112525419](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49112525419)
ran twice on four VMs each. The 30k fixture (795,430 compressed bytes) was
restored four times per variant per VM, alternating order and verifying each
manifest. B used the released worker policy; C tried native batches directly
in the parser. These are local archive reads, excluding cache service time.

| VM (attempt)           | Restore B → C, median [range] ms |    CPU ms | Peak RSS MiB |
| ---------------------- | -------------------------------- | --------: | -----------: |
| AWS Xeon 6975P-C (1)   | 425 [299–598] → 366 [362–377]    | 710 → 505 |      97 → 85 |
| Azure Xeon 6973P-C (2) | 534 [383–781] → 397 [382–443]    | 760 → 535 |      98 → 85 |

System-wide full I/O stall time fell from 38–291 to 0–0.2 ms on AWS
and 105–419 to 4–13 ms on Azure. This measures host pressure, not time
attributable to a specific process. At 300k (two samples each), B → C was
2767 → 3300 ms on AWS and 5363 → 4874 ms on Azure. Even at 30k the Azure
EPYC 7763 went from 580 to 980 ms. The prototype did not justify switching
all hosts or large archives to synchronous writes.

## Linux writeback and filesystem baseline (300k)

[Run 49145075851](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49145075851)
uses a local framed archive and verifies every restored tree. Each VM runs
two mirrored passes in rotated order. Times are median wall ms, excluding
the subsequent `sync -f`. B = stock dirty thresholds (10% background, 20%
foreground), C = 2/3 GiB, D = 64/256 MiB, E = stock with two writers
instead of four. The temporary workflow restores the original thresholds.

| Attempt / VM | Host        |     B |    C |     D |    E | C program: full / openat, 4 threads |
| ------------ | ----------- | ----: | ---: | ----: | ---: | ----------------------------------: |
| 1 / 0        | Azure 9V74  |  7497 | 8033 | 17539 | 8584 |                         2716 / 2609 |
| 1 / 1        | Azure 7763  |  4832 | 4701 |  6313 | 5531 |                         2672 / 2464 |
| 1 / 2        | Azure 9V74  | 10376 | 8462 |  9437 | 8976 |                         7343 / 2771 |
| 1 / 3        | Azure 7763  |  4811 | 4715 |  6320 | 5469 |                         2701 / 2487 |
| 2 / 0        | AWS 6975P-C |  2532 | 2522 |  5767 | 2617 |                          1046 / 999 |
| 2 / 1        | Azure 8573C |  5505 | 5361 |  6991 | 5324 |                         1932 / 1941 |
| 2 / 2        | Azure 8573C |  6013 | 6016 |  7284 | 5896 |                         6167 / 2096 |
| 2 / 3        | Azure 9V74  |  6574 | 6840 |  7469 | 6671 |                         2748 / 2615 |

The separate C program creates 15,000 directories under 256 existing
packages and 300,000 files of 330 bytes each, including `futimens`. It
omits parsing, links and directory metadata restoration. It is a reference
workload, not a theoretical limit. Outliers matter: full on VM 1/2 took
2850 and 11837 ms. On the two 7763 VMs, stock restore left ~1.2 GiB dirty;
raising the thresholds left ~1.3 GiB dirty for just 2–3% lower wall time.
Early writeback reduced the subsequent sync to ~0.8 s (from 4.5–4.9 s)
but increased restore by ~31%. Dirty pages and reclaimable slab are
system-wide counters, separate from process RSS.

Across the 16 stock restores, median peak RSS was 123 MiB, dirty memory
at return was 1227 MiB and reclaimable slab grew by 457 MiB. Raising the
thresholds cut median `nr_written` during restore from 103 MiB to less
than 1 MiB, but Intel wall time changed by only −2.6% to +0.05%. On Azure
8573C, full I/O pressure still accumulated 2.4–2.9 seconds per trial
(VM medians). This does not isolate the source of the stalls. The full C
reference on VM 2/2 ranged from 2204 to 10130 ms. No sysctl changes were
adopted.

[Run 49147250678](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49147250678)
tested parent FD reuse in the actual local restore pipeline, without
changing sysctls. Two samples per variant, median wall ms; all 32 manifests
matched. The deeper queue keeps the 64 MiB payload cap.

| Host        | Stock | `openat` | 4096 queued | Both |
| ----------- | ----: | -------: | ----------: | ---: |
| AWS 6975P-C |  3598 |     2460 |        2522 | 2434 |
| Azure 8573C |  4835 |     6029 |        5111 | 4937 |
| Azure 9V45  |  5843 |     5718 |        7767 | 5693 |
| Azure 9V74  |  8991 |     9685 |       10314 | 9781 |

The AWS baseline varied from 2869 to 4327 ms, and its full I/O pressure
was higher than in every alternative. The isolated C result did not predict
a consistent restore speedup. Keep the current writer and queue defaults.

## Directory scheduling and compact records

[Run 49196563288](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49196563288)
compares local restore from the same archive per VM. B includes the small
Intel inline path. C prevents multiple workers writing to the same parent
directory simultaneously in wide mode. D uses 16-byte records and finalizes
repeated directory headers only once. E combines C and D. All times below
are 300k medians in ms (two samples per label). The last two columns split
out parts of baseline finalization, not time spent waiting during streaming.

| Attempt / VM | Host        |    B |    C |    D |    E | B directory metadata | B drain |
| ------------ | ----------- | ---: | ---: | ---: | ---: | -------------------: | ------: |
| 1 / 0        | AWS 6975P-C | 2442 | 2511 | 2380 | 2422 |                   97 |      12 |
| 1 / 1        | Azure 9V45  | 5258 | 5607 | 5421 | 5309 |                  445 |      15 |
| 1 / 2        | Azure 8573C | 5431 | 5491 | 5640 | 5736 |                  626 |      16 |
| 1 / 3        | Azure 9V74  | 6961 | 6728 | 6153 | 6841 |                 1097 |      14 |
| 2 / 0        | Azure 9V45  | 4802 | 4897 | 4629 | 4685 |                  483 |      11 |
| 2 / 1        | Azure 9V74  | 9501 | 8747 | 7461 | 7673 |                  920 |      17 |
| 2 / 2        | Azure 9V45  | 4952 | 4973 | 5254 | 5199 |                  395 |      13 |
| 2 / 3        | Azure 8370C | 3288 | 3206 | 3011 | 3448 |                  221 |      15 |

All 128 manifests matched. At 300k, the median of the eight within-VM
changes in wall time relative to B was +0.76% for C, −3.07% for D and
+0.07% for E. D improved five of eight VMs (range −21.5% to +6.1%).
At 30k D ranged from −18.1% to +40.6% (median −1.79%). With only two
samples per label these are descriptive results, not a reliable speedup
estimate. Keep the smaller records and directory deduplication; grouping
added a median 238 ms of user CPU at 300k without a consistent wall-time win.

Across the first 32 large restores, system counters showed 8–14 journal
transactions and roughly 6,400–8,000 completed reads on the underlying
block devices per restore. These counters include unrelated activity and
do not measure time blocked in the journal or identify which files were read.

## Restore through incremental build on Azure

[Run 49211530040](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49211530040)
compares one local zstd archive per VM, two samples per variant in mirrored
order. After setup and restore, a native consumer stats and reads every
regular file, then GNU Make builds 20 stale targets out of 1000 with `cc`
and runs again without rebuilding any. All 32 trials matched the content,
mode, mtime and link checks. Reported times are ms, excluding fixture
generation, verification and benchmark-only tree deletion. There is no
cache-service traffic. A = GNU tar, B = normal Bun restore, C/D = Bun into
preallocated journal-free ext4 loop images mounted `noatime` (1/4 KiB
blocks). Only C/D require explicit release. Unmount was measured after
verification, so the kernel had additional time for writeback.

| VM  | CPU        |     A |    B | C through build | C incl. release | D incl. release |
| --- | ---------- | ----: | ---: | --------------: | --------------: | --------------: |
| 0   | Xeon 8573C |  7438 | 6359 |            4836 |            9244 |            9874 |
| 1   | EPYC 7763  | 11605 | 8674 |            7399 |            9852 |           11304 |
| 2   | Xeon 8573C |  6941 | 6235 |            4220 |            8327 |           10115 |
| 3   | EPYC 9V45  | 11183 | 7201 |            5600 |           11055 |           13253 |

The 1 KiB image reduced summed regular-file `st_blocks` from 1181 to
296 MiB (counting hardlinked paths separately). This is not RAM usage or
the space reserved by `fallocate`: the image reserved 1 GiB and system-wide
dirty memory was still ~1.25 GiB at return. Setup took 65–84 ms but
unmount and release took 2.45–5.46 s, reversing the benefit on every VM.

[Run 49212549646](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49212549646)
kept the native filesystem and compared its default `relatime` with a
temporary `noatime` bind mount and inherited `chattr +A` on a new restore
root. The latter two prevented access-time changes on the sampled file.
The table shows first read ms and total through Make (two samples).

| Host             | Read default / bind / inherited | Total default / inherited |
| ---------------- | ------------------------------: | ------------------------: |
| Azure Xeon 8573C |              2592 / 1224 / 1238 |               8792 / 5407 |
| Azure EPYC 9V45  |              2680 / 1613 / 1588 |               6424 / 5335 |
| AWS Xeon 6975P-C |                1219 / 953 / 952 |               3230 / 4781 |

Three VMs completed all checks. A fourth (Azure 9V74) failed the manifest
comparison on its first GNU tar extraction, before testing the other modes.
The exact difference was not captured. This run is partial. Restore
variability can outweigh read savings: the two AWS inherited totals were
3054 and 6508 ms. Workloads reading fewer files may benefit less.

### First reads after a real service hit

[Run 49214790560](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49214790560)
uses the same workload with fresh keys and separate save and restore
entry points. A = `actions/cache` at `55cc834`, B = normal build, D = same
build with `FAST_CACHE_NOATIME=1` only on restore. Each VM rotates three
orders so each variant runs once in each position. Times are medians of
three observations in ms. Hit = restore + full read + incremental Make
check. Paired totals use each sample's own times; verification and deletion
of disposable trees are excluded.

| Attempt / VM | Host        |  Read B/D |       Hit A/B/D |  Save + hit A/B/D |
| ------------ | ----------- | --------: | --------------: | ----------------: |
| 1 / 0        | AWS 6975P-C |  1210/941 |  4276/3297/3086 |    6543/4726/4512 |
| 1 / 1        | Azure 8573C | 2448/1184 |  7514/6422/5291 |   10889/8297/7190 |
| 1 / 2        | Azure 9V74  | 3197/1979 | 12255/8217/7562 | 17331/11089/10499 |
| 1 / 3        | Azure 7763  | 2911/2006 | 13310/7782/6868 | 18916/10969/10136 |
| 2 / 0        | Azure 9V45  | 2793/1701 | 10962/7195/6071 |   15117/9523/8566 |
| 2 / 1        | AWS 6975P-C |  1248/961 |  4645/3432/3166 |    7136/4836/4648 |
| 2 / 2        | Azure 9V74  | 3279/1984 | 12686/8084/7099 |  17778/10948/9941 |
| 2 / 3        | Azure 9V45  | 2656/1564 |  9105/6317/5183 |   12240/7937/6847 |

Read savings do not imply faster extraction. For example, on VM 1/1
median restore was 3731 ms (B) vs 3861 ms (D). On VM 1/2 the three D
hit times were 17995, 7058 and 7562 ms, with 15813 ms spent on restore
in the slowest trial. All samples are included. D ran first on four VMs,
and its mean hit time exceeded B on three of those VMs. Across six Azure
VMs the median of within-VM reductions in median time was 39.3% for the
first read and 13.9% for the hit. All 72 checks passed, including the
exact 20-object rebuild set and zero changes on a second Make. The sampled
file's atime changed on A/B only. Sixteen additional local GNU tar
extractions passed; the earlier mismatch was not reproduced.

### Fresh-runner check

[Run 49216723674](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49216723674)
moved fixture generation and both saves into a separate seed job. Six
consumers each tested one permutation of A/B/D and its mirror. B and D
shared the same cache key. Each hit restored to a new target; previous
outputs were renamed, not deleted. All 36 hits and Make checks passed.
Only the first trial per VM is cold. Hit medians are over two samples.

| Host          | First label | First hit ms |      Read B/D |           Hit A/B/D ms |
| ------------- | ----------- | -----------: | ------------: | ---------------------: |
| Azure 9V45    | A           |        11755 | 3163.5/1694.5 |   12066.5/10580/9359.5 |
| Azure 9V74    | B           |        20088 |   3547/2059.5 |  15028.5/17318/12242.5 |
| Azure 6973P-C | D           |        12582 |   2038/1003.5 |        8358/9107/10445 |
| Azure 7763    | A           |        13617 | 3103.5/2235.5 |  13877.5/9317.5/8668.5 |
| Azure 7763    | B           |        12683 | 3109.5/2180.5 | 12965.5/10672.5/7521.5 |
| AWS 6975P-C   | D           |        10918 |    2126.5/955 |     7549.5/7527.5/8420 |

All six VMs had lower median first-read time with D. On the five Azure
VMs, median within-VM reductions were 41.9% for reads and 11.5% for hits.
The two Intel VMs both drew D first. Their first restores took 11418 and
9781 ms vs 7092 and 4682 ms on the second D trials. This test cannot
separate CPU vendor from order effects for first hits.

### Parallel directory finalization experiment

[Run 49218469929](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49218469929)
reused the six-order experiment with both Bun variants using `+A`.
Serial finalization (S) and depth-barrier parallel finalization (P) both
preserved child-before-parent order, modes and mtimes. A is still the
official action. All 36 manifest and incremental checks passed. Values
are medians of two samples in ms.

| VM  | Host        | Directory S/P |            Hit A/S/P |
| --- | ----------- | ------------: | -------------------: |
| 0   | Azure 9V74  |       709/640 |  16339/11081.5/11151 |
| 1   | AWS 6975P-C |     291/447.5 |   6143.5/6822.5/5793 |
| 2   | Azure 8573C |     542/615.5 |  9607.5/8155/11098.5 |
| 3   | AWS 6975P-C |   438.5/290.5 | 7214.5/6012.5/5638.5 |
| 4   | Azure 9V74  |    992.5/1157 |    16038/15445/17280 |
| 5   | Azure 7763  |   276.5/140.5 | 12798.5/8175.5/10338 |

Keep serial finalization: P reduced directory time on only three VMs and
did not improve the median hit on any Azure VM. This does not establish
that parallelism caused the slow hits. VM 5 ran P first, with 5312 ms of
system-wide full I/O pressure vs 769 ms on its second P trial. Such stalls
are larger than the entire finalization phase.

### Inode table readahead on fresh Azure runners

[Run 49222237211](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49222237211)
used one shared Bun cache, `FAST_CACHE_NOATIME=1` and serial directory
finalization. Only the experimental runner changed ext4's
`inode_readahead_blks` for the duration of restore, checking the setting
and resetting it afterwards. All 36 hits passed manifest and Make checks.
Each row shows medians of two trials, in **32 (default) / 128 / 512**
order. Each VM ran one permutation and its reverse.

| VM  | CPU  | First setting | Device reads during restore |   Hit through Make (ms) |
| --- | ---- | ------------: | --------------------------: | ----------------------: |
| 0   | 9V74 |            32 |              6749/6615/6775 | 13521.5/10771.5/11453.5 |
| 1   | 7763 |           128 |          7773.5/7821.5/6655 |        7457/8933/8547.5 |
| 2   | 7763 |           512 |        7155.5/7219.5/7130.5 |       7755/8030.5/10011 |
| 3   | 7763 |            32 |          7439.5/7025.5/7201 |     10327.5/8412.5/8280 |
| 4   | 9V74 |           128 |            6350/6944.5/6758 |   15893.5/19736/17550.5 |
| 5   | 7763 |           512 |        6905.5/6954.5/7720.5 |     8428.5/7951.5/10537 |

Median within-VM changes vs 32 were +0.66% / +0.02% in read count,
−0.11% / +15.08% in restore time and −1.05% / +12.52% in hit time.
Keep the default. The first restore was slower than the last at the same
setting on five VMs. Device counters include other activity and full I/O
pressure is system-wide; neither identifies which filesystem operation
stalled. On VM 2 the first restore took 9769 ms vs 5529 ms despite fewer
reads (6781 vs 7480).

### Real npm and Go consumers on Azure

[Run 49225574371](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49225574371)
seeded separate caches for `actions/cache` at `55cc834` (npm, 1,117 files)
and Go 1.25.5 `cmd/go` (GOCACHE, 2,221 files). Four Azure VMs each tried
both workloads in balanced order with fresh workspace cache paths. B/D
means `FAST_CACHE_NOATIME=0/1`, two trials each in BDDB or DBBD order.
Times below include restore and consumer in ms. All 16 offline installs
with scripts disabled installed `@actions/core`. All 16 Go builds reported
zero recompiled packages and produced a runnable tool.

| VM  | CPU   |    npm ci B/D |  go build B/D |
| --- | ----- | ------------: | ------------: |
| 0   | 7763  |   6031.5/5609 | 1343.5/1375.5 |
| 1   | 9V74  |   5062.5/5380 |     1998/1895 |
| 2   | 8573C | 6652.5/6494.5 |   3243/3386.5 |
| 3   | 9V74  |   4183/4644.5 |     1170/1187 |

No consistent benefit: median within-VM changes were +1.95% (npm) and
+1.92% (Go). These are small samples with substantial order effects.
The Go archive was identical across VMs; median streaming download time
ranged from 371 to 1984 ms while extractor time ranged from 64 to 84 ms.
These intervals overlap. Device and network effects were not isolated.

All four runners had AppArmor enabled, but Node and Bun probes launched
from the shell both reported `unconfined` via `/proc/self/attr/current`.
The default `~/.cache/go-build` already existed, and `~/.npm` appeared
between the pre-check and completion of `npm --version` and `npm config
get cache`. Neither existing directory would receive `+A`. The fresh
paths used for the measurements did receive it in every D trial.

### Isolating transfer, decoding and file creation

[First run](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49228841814)
completed on two VMs. Two other VMs stopped before benchmarking because
the test server's writes coalesced into one read. Gating the tail on
receipt of the first chunk fixed the test. The
[second run](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49229236529)
completed on four VMs. Both runs used the npm and Go workloads above,
without `+A`. Within each run the same Go object was consumed through a
SHA-256 sink (including connection time, excluding lookup), then decoded
from memory separately. All hashes agreed within each run. All range
trials returned HTTP 206. Values are ms, with two observations for a
single GET, one per range shape, three per local test.

| Run/VM | Host        | Receive 1/2/4/8 (4 MiB ranges) | 4 × 8/16 MiB | Decode | Native replay | Copy |
| ------ | ----------- | -----------------------------: | -----------: | -----: | ------------: | ---: |
| 1/2    | Azure 9V45  |               859/1151/781/592 |      684/826 |    181 |          44.0 |  8.7 |
| 1/3    | Azure 9V74  |                881/861/684/671 |      799/772 |    198 |          35.2 |  9.3 |
| 2/0    | Azure 7763  |            2076/1879/1534/1397 |    1610/1921 |    243 |          46.5 | 12.4 |
| 2/1    | Azure 9V74  |            2592/1988/1545/1290 |    1607/1800 |    195 |          37.1 | 10.4 |
| 2/2    | Azure 8370C |            1982/1900/1620/1389 |    1926/1810 |    236 |          35.8 | 23.5 |
| 2/3    | AWS 6975P-C |            2487/2538/2087/1819 |    9670/2322 |    214 |          28.0 | 19.4 |

Replay uses four C threads to create the same Go files from memory,
including directories, modes and mtimes, with content verified afterwards.
Copy uses separate pre-touched memory. Neither measures a theoretical
hardware limit. Stages overlap in streaming restores.

| Run/VM | Go restore 1/4/8 | Go through build 1/4/8 | npm through install 1/4/8 |
| ------ | ---------------: | ---------------------: | ------------------------: |
| 1/2    |   1288/1092/1048 |         1930/1746/1708 |            4292/4278/4250 |
| 1/3    |    1114/1002/942 |         1738/1626/1576 |            5258/5007/4614 |
| 2/0    |   2716/2110/1894 |         3406/2795/2572 |            7458/7151/6887 |
| 2/1    |   2852/1926/2345 |         3454/2568/2960 |            6104/5696/5330 |
| 2/2    |   2881/2122/1816 |         3550/2782/2504 |            6316/6627/7180 |
| 2/3    |   3210/3002/2265 |         3742/3510/2774 |            5801/4826/4660 |

Live trials used mirrored orders, two samples per variant with 4 MiB
blocks, waiting for the first block before feeding the decoder. Across
five Azure VMs median within-VM savings for 4/8 vs 1 were 17.95%/14.28%
through Go build and 4.12%/7.66% through npm install. Go peak sampled
RSS rose from 101–118 MiB to 176–192 MiB with eight requests. All 36
Go builds reported zero recompiled packages; all 36 npm installs passed.

[Follow-up](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49230350303)
compared eight concurrent requests on four Azure VMs with fresh targets
and mirrored order. Streaming the first range lets decoding begin before
the whole block arrives. Below are medians of within-VM changes from
single GET (negative times are faster); RSS is the additional peak
sampled process memory, not the requested range window.

| First range / size | Go restore | Go through build |    Go RSS | npm restore | npm through install |   npm RSS |
| ------------------ | ---------: | ---------------: | --------: | ----------: | ------------------: | --------: |
| Buffered 4 MiB     |     −10.9% |            −7.4% | +66.5 MiB |      −14.2% |               −1.8% | +52.8 MiB |
| Streaming 4 MiB    |     −12.0% |            −7.9% | +56.9 MiB |      −10.5% |               −2.1% | +41.4 MiB |
| Streaming 2 MiB    |     −15.7% |           −10.7% | +39.6 MiB |      −20.8% |               −2.8% | +37.3 MiB |

The 2 MiB variant improved Go through build on all four VMs, but npm
through install on only two. On the two VMs where single GET took about
330 ms, the Go end-to-end gain was only 29–33 ms. The other two saw
350–416 ms savings. All 64 consumer checks passed.

### Range integration check against upstream

[Run 49232523455](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49232523455)
tested the first integration: it issued concurrent requests but deferred
reading each subsequent response body until its turn in archive order.
All four variants restored the same object, saved by Fast Cache Action. Four
rotations per VM put each variant in each position. All 128 consumer
checks passed. All 96 local byte counters matched the object length and
all 64 requested parallel transfers used ranges.

Despite that, **deferred body reads regressed performance**. On the two
Azure VMs, cumulative Go body wait rose from 1490 to 1828 ms and from
1035 to 1422 ms with eight requests. Time after EOF was just 7–10 ms.
The other two VMs (AWS) also saw longer waits. The median within-VM
change through Go build on Azure was +10.7% vs one GET and +23.6% vs
upstream. These results motivated draining subsequent bodies concurrently
within the bounded window.

[Run 49234437579](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49234437579)
drained each subsequent body when its response arrived, keeping the
first range streamed and delivering completed blocks in archive order.
The table shows median ms through the consumer over four rotations,
in order **upstream / single / 4 × 4 MiB / 8 × 2 MiB**. Only the restore
implementation varies; this is not a comparison of save formats.

| Attempt / VM | Host        |    Go through build | npm through install |
| ------------ | ----------- | ------------------: | ------------------: |
| 1 / 0        | Azure 7763  | 1619/1408/1370/1380 | 5886/5718/5727/5661 |
| 1 / 1        | Azure 9V74  | 1276/1161/1162/1156 | 4196/4086/4175/4098 |
| 1 / 2        | Azure 7763  | 1490/1354/1354/1361 | 5825/5722/5686/5680 |
| 1 / 3        | Azure 8573C | 1968/1930/1776/1674 | 5012/5034/4957/4840 |
| 2 / 0        | Azure 8573C | 1986/2122/1856/1796 | 5222/5394/5198/5178 |
| 2 / 1        | Azure 9V45  | 1800/1718/1637/1520 | 3925/3821/3885/3706 |
| 2 / 2        | Azure 9V74  | 1316/1162/1142/1140 | 4215/4155/4152/4076 |
| 2 / 3        | Azure 9V74  | 1310/1155/1168/1193 | 4322/4170/4190/4087 |

Across both attempts (256 successful hits), eight requests beat upstream
on all eight VMs for both consumers by median within-VM reductions of
11.47% for Go and 3.37% for npm (restore alone: 21.39% and 14.78%).
Against Fast Cache Action's single GET, the same end-to-end reductions were
1.91% (6/8 faster) and 1.95% (7/8 faster), at a median additional sampled
peak RSS of 42.18 and 28.57 MiB. This was a historical experiment; the
production default later adopted bounded/adaptive ranged downloads on hosted
runners (see README). All 128
Go builds recompiled zero packages, all 128 offline installs succeeded,
and all 192 local restores matched their requested concurrency and
reported the expected compressed byte count.

On attempt 1, eight requests reduced median time through build vs one GET
by only 1.2% for Go and 0.9% for npm across four Azure VMs. Additional
sampled peak RSS was 39.7 and 28.8 MiB respectively. On VM 3, Go body wait
fell from 534 to 330 ms while the other three single-GET waits were already
below 50 ms. Different VMs ran the deferred and eager body experiments;
their absolute times cannot be used as a paired comparison.

### Distance to a same-VM reference time

[Run 49238081832](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49238081832)
uses the same Go cache per VM and eight requests throughout. Each of three
rotations is bracketed by two download-only runs (GET to SHA-256 sink).
The measured operations are A = normal Node launcher and Bun decoder,
B = same launcher and direct `libzstd` streaming via Bun FFI, and
C = B without the Node launcher. C is diagnostic, not a drop-in JS action.
Separate verification restores avoid reading files before the timed
Go builds. All 36 builds recompiled zero packages. Restored paths, modes,
mtimes and contents agreed, as did both decoders' output hashes.

For each restore, estimate the reference as its own lookup time plus
the maximum of (mean of the two adjacent receive probes, median in-memory
native decode, median four-thread C file replay). This models ideal
overlap with no launcher or tar processing. It is **not a lower bound**:
the receive sink hashes bytes, network conditions change even within a
round, and stages can compete for cores. The ratio is the median of
per-trial reference / restore, not a hardware utilization counter.

| Azure VM | Decode A/B ms | C file replay ms | Restore A/B/C ms | A reference ratio | A gap ms |
| -------- | ------------: | ---------------: | ---------------: | ----------------: | -------: |
| 0 7763   |       219/164 |               59 |   1550/1596/1495 |               88% |      189 |
| 1 9V74   |       179/135 |               60 |      573/515/512 |               56% |      248 |
| 2 9V45   |       139/109 |               38 |   1609/1607/1563 |               93% |      117 |
| 3 8573C  |       228/179 |               52 |      613/609/542 |               55% |      275 |

B reduced process CPU time by 19.1% but improved median wall time by
only 0.39% and added 67.5 MiB sampled peak RSS (medians of within-VM
changes). Keep the standard decoder. C reduced time outside the action's
internal timer by about 28 ms vs B. On A, time after HTTP EOF was only
8–10 ms. All outliers were retained, including a 3332 ms receive probe
and a 4671 ms A restore on VM 0.

[Run 49238519727](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49238519727)
kept the normal launcher and built-in zstd decoder. A = default 128 KiB
chunks; B/C = 4 MiB writable and 512 KiB readable high-water marks with
128/512 KiB chunks respectively. Same rotating Go workload and digest
checks; all 36 builds were cache hits. Times in ms.

| VM            | Median receive probe |  Restore A/B/C | Through build A/B/C |
| ------------- | -------------------: | -------------: | ------------------: |
| Azure 8573C   |                  342 |    643/622/580 |      1297/1275/1227 |
| Azure 9V45    |                 1403 | 1660/1644/1696 |      2127/2117/2160 |
| Azure 6973P-C |                  362 |    646/590/518 |      1188/1094/1051 |
| AWS 6975P-C   |                 1940 | 2237/2384/2491 |      2750/2901/3018 |

C improved both fast-receive VMs but regressed both slow ones. This
sample alone cannot separate machine type from network performance.

[Run 49238926796](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49238926796)
isolated output chunk size on six Azure VMs. A/C are as above, but B
now uses 512 KiB output with the original 64 KiB stream thresholds.
All 54 live builds reused the Go package cache. Times in ms.

| VM      | Median receive probe |  Restore A/B/C | Through build A/B/C |
| ------- | -------------------: | -------------: | ------------------: |
| 6973P-C |                  242 |    551/552/521 |      1197/1160/1144 |
| 9V45    |                  696 |   944/1015/972 |      1543/1620/1583 |
| 9V45    |                  689 |  1009/935/1056 |      1502/1434/1563 |
| 7763    |                  226 |    582/571/559 |      1295/1349/1254 |
| 7763    |                 1008 | 1405/1419/1385 |      2138/2135/2163 |
| 8573C   |                  973 | 1394/1352/1399 |      2114/2041/2085 |

Changing only the chunk size reduced median restore time by 0.85%.
Across both tuning runs, C improved restore and build on the four VMs
whose median initial response time was below 100 ms. This cutoff was
selected after seeing these samples and needs independent validation.

[Run 49239836377](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49239836377)
tested this cutoff on new VMs. Each round bracketed one control and one
candidate with two receives, alternating order over four rounds. Both
used eight GETs. The candidate selected the larger buffers only on Linux
x64 Bun for a 16–64 MiB framed zstd object whose first chunk arrived
within 100 ms. The workload covers one size in that interval. Timings
in ms are medians. Rows with zero activations measure run-to-run noise,
not the speedup from changing buffers.

| Attempt/VM | Host        | Activations | Restore control/candidate | Through build control/candidate |
| ---------- | ----------- | ----------: | ------------------------: | ------------------------------: |
| 1/0        | Azure 9V45  |         0/4 |                   946/920 |                       1666/1662 |
| 1/1        | Azure 7763  |         4/4 |                   594/535 |                       1292/1242 |
| 1/2        | Azure 9V74  |         0/4 |                   901/924 |                       1644/1666 |
| 1/3        | AWS 6975P-C |         0/4 |                 2234/2170 |                       2720/2676 |
| 1/4        | Azure 7763  |         0/4 |                 1857/1798 |                       2588/2517 |
| 1/5        | Azure 9V74  |         0/4 |                 1608/1673 |                       2186/2256 |
| 2/0        | Azure 7763  |         4/4 |                   623/576 |                       1342/1303 |
| 2/1        | Azure 7763  |         4/4 |                   657/557 |                       1382/1278 |
| 2/2        | Azure 7763  |         4/4 |                   718/598 |                       1510/1358 |
| 2/3        | Azure 9V74  |         0/4 |                 1804/2038 |                       2450/2679 |
| 2/4        | Azure 8573C |         0/4 |                 1348/1405 |                       1995/2106 |
| 2/5        | AWS 6975P-C |         0/4 |                 2364/2468 |                       2872/2964 |

All 96 Go builds reused the cache without recompilation. The four VMs
where the gate fired were all Azure EPYC 7763. Median within-VM savings
were 12.54% on restore, 5.72% through build and 6.55% on process CPU,
with +2.74 MiB sampled peak RSS. The median reference ratio rose from
48.56% to 53.09%. Across all ten Azure VMs the observed reductions were
2.92% and 1.49% on restore and through build, including six VMs where
the gate never fired. The paired estimates on AWS VM 2/5 exceed 100%:
adjacent probe times can be slower than the actual transfer. No claim
of saturation follows from these ratios.

### Worker startup and downstream cost

The worker experiment uses the same saved cache across hosts within an
attempt. U is the control without detailed worker timing, M adds timing,
P starts four writers while opening the HTTP connection, and S uses one
writer with the same wide queue limits. Compare P and S to M to hold
instrumentation constant. All request up to eight ranges without `+A`.
Each VM rotates the four variants and reverses the second pass. The two
workloads alternate starting positions across VMs.

The Go consumer builds `cmd/go` with a restored `GOCACHE`. The tree
consumer scans 300,000 small files plus a Make fixture, then checks the
incremental build and a second no-op build. Through-build time sums the
restore, scan (tree only) and consumer process times. Cleanup adds the
time to remove the verified cache directory. Separate manifest checks
and pre-trial filesystem sync are excluded. Cleanup follows verification,
so it measures deletion with warm metadata, not durable writeback.

[Run 49286597150](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49286597150)
showed a substantial first-tree penalty in attempt 1. Comparing the
first and eighth tree restore (same variant) gives the following ms.
I/O pressure is the system-wide `full` stall delta during each restore;
it cannot be attributed to one process.

| VM            | First/last variant | Restore first/last | I/O pressure first/last |
| ------------- | ------------------ | -----------------: | ----------------------: |
| Azure 8573C   | U                  |         10668/3931 |                6956/883 |
| AWS 6975P-C   | M                  |          5325/2005 |                 3112/22 |
| Azure 9V74    | P                  |         10758/4597 |                6313/864 |
| Azure 6973P-C | S                  |          5847/4217 |                1509/480 |

Keep both passes in the primary comparison. Report the second pass
separately as a sensitivity check: it includes all four variants on
each VM after the first large restore, unlike dropping just one sample.

Both attempts passed (128 timed restores, plus 24 Go digest checks).
Go compiled zero packages; Make rebuilt exactly 20 targets and then none.
Seed saves took 1090/2004 ms (Go) and 10482/12866 ms (tree). Actual
range widths were eight and five respectively. All measured workers
used native writes. Attempt 2 added an Azure 9V45 (MSFT NVMe) and three
AWS 6975P-C hosts (EBS + instance storage). On the additional Azure VM,
U took 9618/4029 ms first/last, with 5271/649 ms of full I/O pressure.
The first tree restore was slower than the last on all eight hosts.

Median within-VM percentage change vs M, four VMs per cloud. Each
triplet is restore / through build / including deletion. Negative is
faster. Both-pass comparisons use each VM's mean of the two trials.

| Cloud/workload | Variant |      Both passes (%) | Second pass only (%) |
| -------------- | ------- | -------------------: | -------------------: |
| Azure Go       | P       |    −1.79/−1.50/−1.53 |    −5.00/−4.46/−4.43 |
| Azure Go       | S       |    +3.35/+1.65/+1.51 |    −6.05/−6.79/−6.67 |
| Azure tree     | P       |    −0.34/+0.03/−0.93 |    −0.41/+0.35/−0.58 |
| Azure tree     | S       | +58.67/+33.83/+24.24 | +48.40/+26.20/+15.93 |
| AWS Go         | P       |    −6.05/−4.65/−4.62 |    −9.31/−4.90/−4.81 |
| AWS Go         | S       |    −1.25/−1.32/−1.37 |   −14.09/−8.47/−8.35 |
| AWS tree       | P       | −17.05/−13.76/−11.18 |    +0.36/+0.45/+0.94 |
| AWS tree       | S       |    −3.57/−3.68/−5.37 | +31.11/+18.21/+11.37 |

Rotation balances the full matrix, not each cloud. Neither Azure M
nor AWS U ran first on tree. U vs M on Azure tree moved from +34.89%
restore overall to −0.03% on pass two; on Go it was +5.83% and +10.24%.
These data do not isolate a small instrumentation cost. P won through
cleanup on only two of four Azure Go hosts. S reduced Azure tree CPU
by 18.71% and RSS by 10.65%, but lost through cleanup on all four.
Keep the current worker policy.

Azure M phase medians (ms, both passes):

| Workload | Restore | Read | Consumer | Delete | Inclusive | Last ready estimate | Pack | Post | Capacity wait | Drain | Terminate | Directory metadata |
| -------- | ------: | ---: | -------: | -----: | --------: | ------------------: | ---: | ---: | ------------: | ----: | --------: | -----------------: |
| Go       |    1160 |    — |      635 |     41 |      1834 |                  25 |   14 |   10 |             0 |  0.14 |         5 |                  2 |
| Tree     |    3996 | 2619 |      221 |   3803 |     10640 |                  31 |  160 |  237 |           496 |  0.65 |         5 |                471 |

Medians are independent. Worker processing summed across threads was
67/8892 ms for 16.27/91.91 MiB of payload (16.59/124.90 MiB packed).
Post measures the caller's send, not delivery. Ready estimates can
include reply delivery delay when clocks differ. Worker phases overlap;
they cannot be added to infer a wall-time saving. These trials have no
separate receive or replay probes and do not update the reference ratio.

### Fresh-runner filesystem decomposition

Use a separate seed job to generate one 300k-file tree with the Make
fixture. Give each consumer the saved cache and a single packed copy
of the same input for native replay. This avoids first populating the
consumer's filesystem with a separate copy of every source file.

Rotate five starting conditions across ten VMs, then mirror each VM's
order. Only the first observation per VM is fresh. Compare it with
the same condition at the end of pass two. No cache eviction or mount
changes. The four-thread C replay times exclude loading the packed
input; the surrounding OS counters cover the process, including load.
The native modes are directories alone, directories plus empty files,
payload writes, and full replay including timestamps and links. The
fifth condition is a live Action restore, including startup, lookup,
transfer and decompression. Their difference is not just parser cost.

Check the full replays and Action restores with a scan, manifests,
incremental Make and no-op Make. After both passes, rotate five Action
variants independently: baseline, groups of 16 phased native writes,
checking newly created directory modes before chmod, `+A`, and
coalescing small worker submissions. These comparisons cover repeated
restores to fresh paths, not first-use performance. Report per-host
changes through the consumer; deletion is separate. Device counters
include unrelated activity, and writes can drain after a trial ends.

[Run 49306058715](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49306058715)
completed 150 trials on nine Azure VMs and one AWS VM. All 90 full
replays and Action restores passed the scan, both manifests and the
20-then-zero rebuild checks. The seed contained 302,001 regular files
and 96,374,972 payload bytes. Save took 2,984 ms.

| VM / device               | First condition | First/repeat ms | Full I/O stall ms | Device read ops | First read MiB |
| ------------------------- | --------------- | --------------: | ----------------: | --------------: | -------------: |
| 0 Azure 9V45 NVMe         | dirs            |         667/625 |            272/85 |             1/0 |           <0.1 |
| 1 AWS 6975P-C EBS + NVMe  | empty           |        8866/896 |           7500/21 |         11614/0 |           45.4 |
| 2 Azure 7763 Virtual Disk | data            |      12806/2879 |          9022/376 |         11996/0 |           46.9 |
| 3 Azure 9V74 NVMe         | full            |      13073/3752 |          9539/943 |         11608/0 |           45.5 |
| 4 Azure 9V74 NVMe         | action          |      15689/4522 |         10011/683 |          7314/1 |           28.7 |
| 5 Azure 9V74 NVMe         | dirs            |         838/803 |           423/278 |             1/0 |           <0.1 |
| 6 Azure 7763 Virtual Disk | empty           |       8804/2170 |          5976/153 |         14000/0 |           54.7 |
| 7 Azure 8573C NVMe        | data            |       9646/2415 |          7396/838 |          9434/0 |           37.0 |
| 8 Azure 7763 Virtual Disk | full            |      11992/3559 |          7855/397 |         13042/0 |           51.1 |
| 9 Azure 9V74 NVMe         | action          |      14319/4035 |          9773/724 |          7377/1 |           29.0 |

On VM 6 empty-file creation alone reproduced the large first-use
penalty. Summed thread time in exclusive open fell from 32.9 to 6.6 s;
there were zero major page faults in both trials. VM 0's directories
alone saw one read, then empty files took 10,934 ms and 11,079 reads.
The roughly 4 KiB reads are consistent with cold filesystem metadata
access, but the counters do not identify which blocks were read. On
VMs 4 and 9, first Action body waits were just 115 and 2 ms. The high
first-use cost needs neither network traffic nor file payload writes.

Azure pass-two median times were 566/2586/2952/3559/4215 ms for
dirs/empty/data/full/action. The median within-host Action minus full
gap was 718 ms. Full replay uses a different creation order and timing
boundary, so its 84.1% median ratio to Action is a comparison, not a
hardware utilization figure.

| Variant vs baseline, Azure | Restore |    Scan | Through build |    CPU | Through-build wins |
| -------------------------- | ------: | ------: | ------------: | -----: | -----------------: |
| Phased writes              |  −0.74% |  +1.43% |        −0.10% | −2.28% |                5/9 |
| Check directory modes      |  +1.57% |  +1.47% |        +1.13% | +0.34% |                3/9 |
| No-atime                   |  +0.04% | −38.60% |       −15.59% | −0.31% |                9/9 |
| Coalesce messages          |  +0.21% |  +0.37% |        −0.68% | −0.43% |                5/9 |

These are medians of paired percentage changes, one pair per VM.
Checking modes skipped 15,260 chmod calls but added lookups. Coalescing
reduced median batch count from 2,570 to 2,301. Neither yielded a
reliable end-to-end win. This historical note predates the release default;
`FAST_CACHE_NOATIME` is now on for GitHub-hosted Linux runners and can be
disabled with `FAST_CACHE_NOATIME=0`. Keep heavy
scans. The AWS baseline spent 4,529 ms waiting for body data; its
single-host variant timings were too variable to generalize.

### Mapping cold reads to ext4 metadata

Compare the current four writers (up to 256 jobs per batch) with
twelve writers (up to 64). Smaller batches let the same 1,024-job,
64 MiB queue feed more writers. This is a combined policy comparison,
not an isolated thread-count test. Both use `+A` and request eight
ranges. Rotate 4/12/4 and 12/4/12 across fresh VMs. The first trial
is a between-host comparison; only the last two trials are paired
within each VM. The primary timing includes the first scan and Make.

For the first trial only, match block read locations to filesystem
layout **after** the restore, so reading the layout does not pre-warm
the metadata being studied. This diagnostic runs on disposable hosted
runners; the cache action itself does not require tracing privileges.

[Run 49311019848](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49311019848)
passed all 36 scan, manifest and Make checks. On the ten Azure hosts,
72,232 of 72,346 matched first-restore read requests (99.84%) started
in ext4 inode tables. Of these, 72,220 started on a 4 KiB page containing
at least one inode of the restored tree. The mapping used 256-byte
inodes, 15,680 inodes per group and the actual table starts from
`dumpe2fs -g`, adjusted for partition offsets. No trace events were
reported lost. The two AWS device-mapper volumes had no matching
physical requests; they are excluded from this attribution.

| Azure median                              | 4 workers | 12 workers |
| ----------------------------------------- | --------: | ---------: |
| Fresh restore, ms (5 distinct hosts each) |     11934 |      10307 |
| Fresh through Make, ms                    |     14435 |      12669 |
| Repeated restore, ms (10 shared hosts)    |      4451 |       4600 |
| Repeated through Make, ms                 |      6693 |       6880 |
| Repeated process CPU, ms                  |      9064 |      10130 |
| Repeated peak RSS, MiB                    |       122 |        171 |

Different host mixes preclude attributing the fresh median difference
to the worker policy. On paired repeats twelve workers increased time
through Make by a median 3.59% (slower on 9/10), CPU by 11.55% and RSS
by 40.19%. Keep four workers. The tracing helper stops and classifies
reads between restore and scan, outside the reported time sum.

### Bounded inode-table advice on fresh runners

[Experiment source](https://github.com/yoshi-taka/fast-cache-action/tree/6a72cacc13f2551ef7212908856f49fdaaaf7054/bench/race)
and [run 49314299122](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49314299122).
Each attempt assigns even matrix slots to the normal restore and odd
slots to a concurrent Python helper. Both use four workers and `+A`.
The second restore on every VM runs without advice. Only the first
restore tests a fresh VM. These are between-host comparisons, not
paired speedups. The trace and subsequent inode survey are diagnostics
outside the reported timings.

The benchmark helper runs with elevated privileges on disposable VMs.
It opens the workspace block device read-only and issues
`POSIX_FADV_WILLNEED` for verified inode table ranges without copying
device data into the process. Every 30 ms it checks the new root and
immediate child directories. Newly observed inode numbers select the
current group and the next within the same 16-group window. Requests
are deduplicated, at most 256 KiB each and 112 MiB in total. Restore
includes helper startup and exit. Its RSS excludes filesystem page
cache. No mount, filesystem setting or archive format change is needed.
This experiment used directory polling. The optional v0.2.0 implementation
instead receives inode numbers directly from the extractor.

| Attempt, Azure | Hosts | Restore ms | Through Make ms | Full I/O stall ms | Device reads | Read MiB | First minus repeat restore ms |
| -------------- | ----: | ---------: | --------------: | ----------------: | -----------: | -------: | ----------------------------: |
| 1 control      |     6 |      10858 |           13256 |              5763 |         7310 |     28.8 |                          6580 |
| 1 advice       |     5 |       4728 |            7149 |              1182 |          511 |    102.3 |                           566 |
| 2 control      |     5 |       9868 |           11903 |              4451 |         7830 |     30.7 |                          4607 |
| 2 advice       |     6 |       4993 |            6751 |              1558 |          478 |    100.3 |                          1256 |
| Both control   |    11 |      10431 |           12403 |              4856 |         7403 |     29.1 |                          5721 |
| Both advice    |    11 |       4930 |            7050 |              1397 |          499 |    102.0 |                           718 |

All 48 restores on 22 Azure and two AWS hosts passed the scan, manifest
and Make checks. All 12 helpers exited on stdin closure with no advice
errors. Their measured peak RSS was 15.2–15.6 MiB and CPU time was
80–290 ms. On Azure the median first restore was 52.7% shorter, and
time through Make was 43.2% shorter. The device handled 93.3% fewer
reads but 3.5 times the bytes. The median difference between the outer
timer and the Action process on advised Azure hosts was 9 ms.

CPU and disk mixes differed, notably in attempt 2 (four 7763 controls
and no advised 7763). Even within CPU families the groups contain
different hosts. On the 7763, 9V45, 9V74 and 8573C, respectively,
through-Make medians in ms were 12339/7281, 10518/6521, 20481/10966
and 12157/6036 (control/advice). The sum including explicit deletion
was mixed: 48102/42396 ms in attempt 1 vs 35129/46807 ms in attempt 2.
Both used a full manifest check and a separate inode survey before
deletion, neither of which would normally run in a consumer job.

#### Immediate deletion without tracing

[Run 49353703973](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49353703973)
removed tracing and the inode survey. The first trial checked scan
checksum, file count, bytes, exact rebuild set and no-op Make, then
immediately deleted the tree. The second trial used the ordinary
restore and also checked both manifests. All 24 trials passed.
First-trial medians below are in ms on five Azure VMs per arm. Each
column is aggregated separately; cumulative timings are computed per
trial before taking medians.

| Policy  | Restore | Through Make | Delete alone | Through deletion | Through `sync -f` | Device reads | Read MiB |
| ------- | ------: | -----------: | -----------: | ---------------: | ----------------: | -----------: | -------: |
| Control |   13946 |        16273 |        21044 |            38474 |             38727 |         7050 |     27.7 |
| Advice  |    7287 |         9500 |        21260 |            27179 |             27353 |          488 |     99.3 |

The advised group was 41.6% faster through Make and 29.4% faster
through deletion. Deletion itself did not improve. On EPYC 9V74 alone
(four controls and three advised VMs) the corresponding differences
were 41.4% and 11.2%. The control group included a 39.3 s restore,
and one advised VM took 3.65 s to sync. No outliers were excluded.
With only one AWS VM per arm, no AWS effect is inferred. Explicit
deletion and sync are diagnostics, not requirements of a hosted cache
hit. The privileged helper remains experimental.

## Real cache service race on Linux (same VM per run)

`bench/race` is a local Node action that times the save-only and restore-only
entry points against the real GitHub Actions cache service, with no mock
server. Each label gets a fresh cache key; restore asserts `cache-hit=true`,
and the restored tree must match the fixture digest from
`bench/race/manifest.py` (content, mode, second-resolution mtime and link
topology). `sync -f .` runs before each measured process, and `/usr/bin/time`
records user time, system time and peak RSS.

### Intel follow-up against v0.1.0

[Run 49131324568](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49131324568)
compares A (`actions/cache` at `55cc834`), B (published `v0.1.0` at
`06fd391`) and C (built from `210fb36`). Each VM runs ABC, BCA, CAB or
the reverse of each order. Times below are medians of three samples in ms;
totals are medians of paired save + restore, not sums of medians.

| Attempt / VM | Cloud / CPU      | 30k restore A/B/C | 30k total A/B/C |  300k total A/B/C |
| ------------ | ---------------- | ----------------: | --------------: | ----------------: |
| 1 / 1        | Azure EPYC 7763  |    1584/1356/1380 |  2843/2122/2119 |   14535/7323/7369 |
| 1 / 2        | AWS Xeon 6975P-C |    2128/1494/1281 |  3874/2692/2507 |    9081/6381/5880 |
| 1 / 3        | Azure EPYC 9V45  |    1353/1406/1418 |  2502/2140/2091 |   11979/7295/7327 |
| 1 / 4        | Azure EPYC 7763  |    2318/1619/1655 |  4059/2822/2847 |   16482/8665/8395 |
| 2 / 1        | Azure EPYC 9V74  |      969/838/1260 |  1737/1335/1753 |   12881/9546/9475 |
| 2 / 2        | Azure Xeon 8573C |      796/1175/628 |  1601/1692/1118 |    8668/8122/8265 |
| 2 / 3        | Azure EPYC 7763  |    1195/1158/1154 |  1981/1729/1694 |   13925/7160/7029 |
| 2 / 4        | Azure EPYC 9V74  |     980/1541/1444 |  1727/2092/1972 | 13381/10279/11087 |

On AWS (attempt 1), 30k restore ranged from 1480–1510 ms for B and
1280–1360 ms for C. Median CPU time fell from 770 to 460 ms and peak RSS
from 100 to 75 MiB. C wrote 29,856–29,863 files inline per run. The counter
was zero on AMD and at 300k, so differences there cannot be credited to
inline writes. Each VM also checked reciprocal A/C restores at 30k.

On the Azure Xeon (attempt 2), 30k restore ranged from 1015–1298 ms for B
and 603–652 ms for C. CPU time fell from 1100 to 620 ms and peak RSS from
97 to 73 MiB; 29,866–29,867 files used the native inline path. At 300k the
same VM still favored upstream for restore alone (5371/6156/6369 ms).
Both Azure EPYC 9V74 VMs favored upstream for the 30k total. These are
same-VM comparisons, with only one Intel VM per cloud.

### Earlier results (post-fix)

[Run 49102647715](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49102647715)
has two AMD Linux replicates: race-1 (artifact 16671318447) on EPYC 9V45 and
race-2 (artifact 16671084391) on EPYC 7763. A is upstream `actions/cache`; B
uses `maxPending` 2048; C is the adopted lean pool with `maxPending` 1024 and
a 64 MiB payload bound. Medians of two interleaved samples: total ms for
3k/30k/300k, 300k B→C, and restore peak RSS MiB B→C (A).

| job                  |       CPU |      3k A→C |       30k A→C |     300k A→C |      300k B→C | restore RSS B→C (A) |
| -------------------- | --------: | ----------: | ------------: | -----------: | ------------: | ------------------: |
| race-1 (16671318447) | EPYC 9V45 |  1418.5→871 | 2555.5→2070.5 |   11881→7290 |   7491.5→7290 | 120.5→119.1 (118.4) |
| race-2 (16671084391) | EPYC 7763 | 2519→1552.5 |   4042→2968.5 | 16331→8420.5 | 8255.5→8420.5 | 124.9→117.8 (112.6) |

C is not universally faster: at 300k it beat B in race-1 and lost in race-2.
The A→C gain ranges from about 1.2x to 1.9x, not a universal 2x. Only 300k
switched configurations; at 3k and 30k B and C are the same implementation,
so only A→C is a configuration comparison there. Restore RSS is
`/usr/bin/time %M`, a per-process maximum, not a sum. A/B 30k compatibility
was verified in both directions on both jobs.

### Earlier 300k race (pre-fix)

300,000 files, median of the interleaved samples (seconds):

| run                                                                                     | label | variant                                        | save | restore | total |
| --------------------------------------------------------------------------------------- | ----- | ---------------------------------------------- | ---: | ------: | ----: |
| [49094787717](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49094787717) | A     | upstream actions/cache                         |  4.9 |     9.8 |  14.8 |
| 49094787717                                                                             | B     | previous adaptive Linux build                  |  5.1 |     8.8 |  13.9 |
| [49095266178](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49095266178) | A     | upstream actions/cache                         |  5.4 |     9.7 |  15.0 |
| 49095266178                                                                             | B     | single-pass save, JS writer, 2 workers         |  2.4 |     8.6 |  11.0 |
| 49095266178                                                                             | C     | native writer, 2 workers                       |  2.4 |     6.9 |   9.4 |
| 49095266178                                                                             | D     | native writer, 3 workers                       |  2.4 |     6.1 |   8.6 |
| 49095266178                                                                             | E     | native writer, 4 workers                       |  2.4 |     5.9 |   8.4 |
| [49095811202](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49095811202) | A     | upstream actions/cache                         |  4.0 |     5.3 |   9.3 |
| 49095811202                                                                             | B     | updated JS save, native writer, 3 workers      |  2.5 |     3.9 |   6.4 |
| 49095811202                                                                             | C     | B + native read                                |  2.6 |     3.6 |   6.2 |
| 49095811202                                                                             | D     | C + openat, 4 parallel workers                 |  2.5 |     3.7 |   6.3 |
| [49096057655](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49096057655) | A     | upstream actions/cache                         |  4.9 |     9.3 |  14.2 |
| 49096057655                                                                             | B     | production defaults (native writer, 3 workers) |  3.0 |     7.0 |  10.0 |
| 49096057655                                                                             | C     | B + 4 write workers                            |  2.9 |     6.6 |   9.4 |
| 49096057655                                                                             | D     | C + GC disabled                                |  2.9 |     6.5 |   9.4 |

Each label appears twice per size in an interleaved order (`ABBA`,
`ABCDEEDCBA` or `ABCDDCBA`), so a median is the midpoint of two samples;
differences near the spread between those samples are noise. Total is the
median of each sample's save+restore, so it can differ by 0.1 s from the sum
of the rounded phase medians. Every row is from
one `ubuntu-latest` VM, and comparisons are only fair within a run: upstream's
own 300k total ranged from 9.3 s to 15.0 s across these four runs. These are
same-VM observations, not a claim of a fixed speedup. Run 49095811202 measured
only the 300k fixture; other sizes, where measured, are in the artifacts.

Memory: `/usr/bin/time` reports `%M`, the peak RSS of each measured process.
Save and restore are separate processes, so these values are maxima, not a
sum; do not add them. At 300k files the per-process peaks are roughly
70–105 MiB for save and 90–126 MiB for restore.

### Earlier post-fix matrix race

[Run 49101679327](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49101679327)
has two matrix jobs: race-1 (artifact 16671092365) on AMD and race-2
(artifact 16670783644) on Intel. A is upstream `actions/cache`; B and C use
the fast parent path, with 64-wide and 256-wide write batches respectively.
Medians of two interleaved samples: totals in seconds, restore peak RSS in MiB
(30k / 300k).

| job    | CPU   | label | 30k total | 300k total | restore RSS |
| ------ | ----- | ----: | --------: | ---------: | ----------: |
| race-1 | AMD   |     A |      2.18 |      13.63 |    89 / 122 |
| race-1 | AMD   |     B |      1.79 |       7.14 |    95 / 111 |
| race-1 | AMD   |     C |      1.80 |       6.63 |    94 / 123 |
| race-2 | Intel |     A |      3.54 |      10.95 |    88 / 115 |
| race-2 | Intel |     B |      2.68 |       6.70 |    96 / 112 |
| race-2 | Intel |     C |      2.73 |       6.43 |    93 / 122 |

The untimed 30k reciprocal check passed in both directions (A save → B
restore and B save → A restore) in both jobs. Restore RSS is
`/usr/bin/time %M`, a per-process maximum (median of the two samples), not a
sum.

Caveat: earlier pre-fix race benchmarks suffered a GNU tar directory-mtime
incompatibility, evidenced by runs
[49099946742](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49099946742)
and
[49100997147](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49100997147).
It is now fixed by re-emitting affected parent headers in the shared-inode
trailer; treat pre-fix timings as historical.

### Reproducing the race

The workflow used for these runs (not in the current tree; it lived on the
`race-linux-d96y2w` branch) ran on `ubuntu-latest` and:

1. checks out this repository, and `actions/cache` at
   `55cc8345863c7cc4c66a329aec7e433d2d1c52a9` into `upstream/`;
2. installs Bun from `.bun-version`, runs `bun run build` and the archive
   tests;
3. runs the local action `./bench/race`;
4. uploads `timings.jsonl`, `metrics.jsonl` and `host.json`.

`bench/race/action.yml` runs `race.cjs` with Node 24 as a local action, so both
implementations inherit the job's cache service credentials; it is not meant
to run as a bare shell command. The script generates 3k, 30k and 300k
fixtures, checks the digest, then for each label does save-only and
restore-only with a fresh key and verifies the restored tree. `RACE_ORDER`
selects the initial order, e.g. `ABBA` (default) or `BAAB`. Set `RACE_ROUNDS=3`
to run `ABBA BAAB ABBA` (six samples per implementation and size; default one
round, maximum five). Set a distinct `RACE_MATRIX` for each VM to isolate keys.
Logs and job summaries give medians and ranges per VM. `host.json` records
CPU topology, cgroup limits, runner image, filesystem, disk models and cloud
evidence. Unidentified providers are reported as unknown. Compare variants
on the same VM before aggregating across CPUs or providers.
After the timed rows, a 30k
untimed reciprocal check saves with A and restores with B, then the reverse,
requiring a cache hit and an identical manifest; it does not append to
`timings.jsonl`. The C/D/E labels in the table came from environment
overrides in that race branch's copy of `race.cjs`
(`FAST_CACHE_WRITE_WORKERS`, `FAST_CACHE_GC_EVERY`, and the experimental
native/read/openat switches).

Artifacts: 16668116791, 16668825365, 16668880640, 16668857232 (in run order
above).

## Earlier same-VM Linux restore comparison (300,000 files)

This predates the native writer, the slab save loop and the adaptive Linux
x64 worker default; it remains a restore-only reference with a local archive.

[Run 49092578986](https://github.com/yoshi-taka/fast-cache-action/actions/runs/49092578986)
compared A (`a979bd5`) and B (`e6e84bc`) using the same benchmark driver,
local framed archive (8,425,385 bytes), Bun 1.4.5 and production Linux
defaults: a concatenated zstd stream, fast tar parser and two write workers.
No mount or sysctl changes. Fresh output directory per process; `sync` before
each run and again **outside** its measured time. The job was cancelled after
all measurements; `linux-ab` artifact 16668345151 contains `measure.log` and
all nine `samples.jsonl` records. Each reported 315,707 entries, 300,000 files
and zero async file handles. Excluding one A warm-up, order was ABBAABBA.

| version | wall samples (ms)      | median wall | CPU ms | finish ms | peak RSS MiB |
| ------- | ---------------------- | ----------: | -----: | --------: | -----------: |
| A       | 6448, 6088, 6181, 6003 |        6135 |  10824 |      1807 |        101.0 |
| B       | 4609, 4510, 4533, 4560 |        4547 |   8398 |       620 |        101.6 |

Wall time fell 25.9% and CPU time 22.4%. Phase medians are independent;
`finish` includes draining writers, hardlinks and directory metadata.

The Xeon 6973P-C VM exposed two cores with SMT (4 vCPUs), 16.76 GB RAM
and ext4 on virtual NVMe. For B, holding measured CPU work constant and
assuming ideal scheduling, 8.398 CPU-s / 4 gives a **conditional** 2.100 s
floor, 2.447 s below observed wall time. SMT, serialization and I/O prevent
assuming that all of this gap is recoverable. A separate four-thread C probe
wrote 300k 317-byte files with mtimes in 1.830 s, excluding directories,
parsing and validation; this is a reference, not a lower bound.

Four-thread memory copy reached 29.85 GB/s median counting reads and writes
(about 23 ms for one copy of 325 MiB). Direct I/O at depth 16 measured
223 MB/s write, 464 MB/s read and 29.2k scattered 4 KiB writes/s. Partition
counters showed 368 MB written by B's return, 1,780 MB including the subsequent
system-wide sync, which took another 5.04 s. These counters include unrelated
VM activity. Applying the direct write rate to all bytes would predict about
8 s of disk service, not a lower bound on buffered restore latency.

## Earlier GitHub-hosted Linux x64 results

Fixture: 300,000 files, 90.7 MiB, 15,000 package directories. Median of 3 runs
on `ubuntu-latest` (commit `01d625d`):

| benchmark                             | wall ms | cpu ms | peak RSS MiB | archive MiB |
| ------------------------------------- | ------: | -----: | -----------: | ----------: |
| save, ours (framed fragments)         |   4,760 | 1,389* |           64 |        7.87 |
| save through local v2 upload          |   4,799 | 1,457* |          163 |        7.87 |
| save, tar + zstdmt                    |   3,598 |      — |           44 |       16.64 |
| restore, ours (single stream)         |   9,755 | 24,256 |           82 |           — |
| restore, frame-aware baseline         |  10,596 | 24,245 |           81 |           — |
| restore, tar + unzstd                 |  10,200 |      — |            7 |           — |
| download + restore, ours (local HTTP) |  11,723 | 24,057 |          103 |           — |

\* Parent-process CPU only; tar/read work runs in child processes.

At that commit, jobs ranged from 8.8–9.8 s for ours versus 8.3–10.2 s for
tar, so Linux extraction was at parity; the later race above measures the
current build against upstream actions/cache instead. The consistent wins
here are archive size (7.9 vs 16.6 MiB) and download time. A binary pack
format was also built; it reduced save time and archive size further but made
restore slower, so it was not adopted.

## GitHub-hosted macOS results

Fixture: 100,000 files (smaller macOS runner disk), median of 3 runs (commit
`9cc722a`):

| benchmark                             | wall ms | cpu ms | peak RSS MiB | archive MiB |
| ------------------------------------- | ------: | -----: | -----------: | ----------: |
| save, ours (`Bun.file` read-ahead)    |  16,092 |  1,877 |           25 |        2.53 |
| save through local v2 upload          |  11,589 |  1,321 |           49 |        2.53 |
| save, BSD tar + zstd                  |  19,378 |  9,480 |            — |        5.83 |
| restore, ours (single stream)         |  16,401 | 19,526 |           44 |           — |
| restore, frame-aware (production)     |  13,145 | 20,163 |           46 |           — |
| restore, BSD tar + unzstd             |  14,228 | 12,860 |            — |           — |
| download + restore, ours (local HTTP) |  14,518 | 19,386 |           52 |           — |

The macOS runner is noticeably slower and more variable than Linux. Compare
rows from the same run rather than mixing runs; a ±30% swing between jobs is
normal on this fixture. Frame-aware restore is consistently ahead of one
concatenated stream and was 8–40% ahead of BSD tar across recent jobs.

## Local restore A/B (Apple M1, macOS, Bun 1.4.5)

Compared `a979bd5` with the adaptive writer, octal parser and directory changes.
Both used `fastTar: true`, four workers and `restore-framed` with the same
archive, a fresh output tree and a separate process per run. The old benchmark
worker needed `fastTar: true` explicitly to match production. Times exclude
fixture generation and cleanup. No mount or writeback tuning.

| files             | median wall ms, before → after |          CPU ms |   user CPU ms | peak RSS MiB |
| ----------------- | -----------------------------: | --------------: | ------------: | -----------: |
| 30,000 (ABBAABBA) |                  1,204 → 1,097 |   3,926 → 3,516 |     513 → 406 |      70 → 70 |
| 300,000 (ABBAAB)  |                11,904 → 11,010 | 36,781 → 33,559 | 3,432 → 2,607 |      72 → 71 |

The 300k wall times overlapped (11.62–14.19 s before, 10.25–13.62 s
after). These are local measurements, not a hardware limit or hosted Linux
results. The 30k manifests matched, including links, modes and mtimes.

## Rejected: syscall batching, io_uring and pack format

The hosted `ubuntu-latest` VM reports kernel 7.0, `kernel.io_uring_disabled=0`,
no seccomp, and both `io_uring_setup` and `openat2` succeed. We measured 300k
files of 300 bytes (15k directories) with the historical `bench/io-bench.c`
and `bench/io-sync.ts` (now on `experiment/unadopted-pre-beta`).

Thread scaling (median of 3):

| method                      |     1 |     2 |     4 |
| --------------------------- | ----: | ----: | ----: |
| Bun sync workers            |     — | 6,140 | 4,730 |
| C sync threads              | 9,400 | 5,130 | 3,460 |
| C io_uring open/write/close | 7,630 | 6,020 | 3,680 |

Syscall variants at two workers/threads (median of 3, separate job):

| method                    | median ms |
| ------------------------- | --------: |
| Bun sync (current)        |     9,910 |
| Bun phased batch          |     9,120 |
| Bun without `futimens`    |    10,720 |
| C sync                    |     5,910 |
| C sync, phased batch      |     5,610 |
| C sync, no `futimens`     |     5,640 |
| C io_uring                |     6,270 |
| C io_uring, no `futimens` |     6,660 |
| C `close_range`, 1 thread |    11,390 |

Findings:

- io_uring is 19% faster than sync with one thread, but loses at two and four
  threads. `futimens` has no io_uring opcode, so one metadata syscall per file
  remains.
- `close_range` (only valid with one thread because file descriptors are
  process-wide) was slower than plain close.
- Phased batching (open N, write N, futimens N, close N) is the only small win:
  5–8%. Removing `futimens` entirely saves only ~5% in C, so it is not worth a
  compatibility break.
- Four write workers lost on the full archive in an earlier local job
  (restore 13.15 s versus 11.76 s with two), but the race did not reproduce
  that: 2/3/4 workers differed by at most about 1 s, with 4 slightly ahead in
  two runs. The Linux x64 default is 4 for large framed archives on 4+ CPUs
  and 3 otherwise.
- A same-VM A/B on 300k files measured warm baseline restore at 3.93–4.09 s.
  Raising dirty writeback to 256 MB/64 MB with 1 s expiry made it 6.05–6.21 s
  (worse), and `mount -o remount,nodiscard /` left restore at 3.95–3.99 s.
  The first baseline run was 7.36 s while the page cache was cold. No sysctl or
  mount tuning is applied by the action; earlier cross-job "wins" were machine
  variance.

A binary pack format (magic + fixed records + raw data, no tar headers/PAX/
padding) was built and measured on 300k files with four workers:

| pack experiment | ours pack |       tar |
| --------------- | --------: | --------: |
| save            |    2.28 s |    1.80 s |
| restore         |    6.79 s |    5.64 s |
| archive         |  6.38 MiB | 15.92 MiB |

The pack parser itself is fast (`extractWriteMs` 4.2–4.8 s, `finishMs` ~1 s),
but the write-worker/syscall floor and C tar's extraction still win. Pack was
not adopted; save is closer and the archive is much smaller, but restore is
the hot path. The experiment did uncover two real fixes that were merged:
missing compressor drain handling and an unbounded WritePool capacity wakeup.

- Phased batching inside the Bun write pool did not transfer from the C
  microbenchmark: opening a 128-job batch before writing was 13.31 s versus
  8.77 s for `writeFileSync`, so it was reverted.

Linux therefore keeps the native open/write/futimens/close path, an adaptive
3- or 4-worker default, and no io_uring path. The remaining gap is main-thread
parsing/validation and JS overhead, not the number of syscalls.

Reproduce on Linux (needs `liburing-dev` and `gcc`):

```sh
# Historical commands; sources live on experiment/unadopted-pre-beta:
# gcc -O2 -pthread -o /tmp/io-bench bench/io-bench.c -luring
# bun bench/io-sync.ts --files 300000 --workers 2 --dir /tmp/io-tree
```

## Interpretation

- **Same-VM race**: the current Linux build's median save+restore total was
  below upstream's in every run, by 0.8 s in the pre-native run and by as much
  as 6.7 s later. Upstream itself varied from 9.3 s to 15.0 s across runs, so
  this is a within-run comparison, not a fixed speedup.
- **Extraction is at parity with GNU tar in the earlier GitHub-hosted table**
  (8.8–9.8 s versus 8.3–10.2 s) and **8–40% faster than BSD tar on macOS**,
  while the archive is about half the size. The race above is the current
  comparison against upstream actions/cache; on a real network the smaller
  archive also reduces download time and bytes transferred.
- **Save**: above 64 top-level children, contiguous groups are written as
  independently compressed frames; below that the single-pass writer is used.
  Multiply-linked files are deferred to one links frame after the fragments,
  so GNU tar never sees a forward reference. The smaller archive comes from
  not emitting a PAX header per entry. In the later race runs the save median
  was 2.4–3.0 s versus 4.0–5.4 s for upstream; the pre-native run was 5.1 s
  versus 4.9 s.
- Peak RSS is bounded by the concurrency budgets; restore's live heap after a
  forced GC is ~5 MiB and the feed buffer peaks around 20 MiB. Save's RSS is
  higher because read-ahead/queue pages are retained by the allocator. The
  `/usr/bin/time` values in the race are per-process maxima, not sums.
- Small files on Linux x64 Bun go through a native writer (exclusive open,
  write loop, `fchmod` only for special bits, `futimens`, close) compiled in
  memory by Bun's bundled TCC; other platforms use `writeFileSync` (`wx`) and
  `utimesSync`, and macOS keeps the descriptor open. Framed archives also skip
  the tar checksum loop and GNU-only metadata. The Linux x64 default is 4
  write workers for a known framed archive of at least 4 MiB when at least 4
  CPUs are available, otherwise 3; in the race 2/3/4 differed by at most
  about 1 s, with 4 slightly ahead in two runs, and macOS uses four. The
  remaining cost is metadata syscalls plus main-thread parsing, not
  decompression or download.

## Save-side speculative upload preconnect

The cache-service v2 API lives at
`results-receiver.actions.githubusercontent.com`, while the signed upload URL
returned by `CreateCacheEntry` points at one of
`productionresultssa<N>.blob.core.windows.net`. In 186 sampled reservations
across Linux x64/arm64 and macOS, 23 shard hosts appeared (`0`–`19` and
`30`–`32`) and the shard changed per entry (5/5 distinct within single jobs).
The upload host therefore cannot be derived from the API host or the key; it
is only known after the reservation response.

TLS/curl phase probes ([run 50618839982](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50618839982),
[run 50618965799](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50618965799))
showed that on high-latency VMs the upload connection (DNS + TCP + TLS) costs
hundreds of milliseconds and serializes behind `CreateCacheEntry`. A plain TCP
connect to the API host separated fast links (<40 ms) from slow ones
(55–100 ms). The save path probes TCP latency; above 50 ms (or when the probe
has not completed by then), it opens TLS connections to the configured shard
candidates while the reservation is in flight, keeps the socket named by the
signed URL, closes the others, and uses it for a single-block Put Blob. If the
chosen socket is not ready within the 120 ms wait bound it is destroyed and
the normal Bun fetch path runs; the two paths never PUT concurrently.
`FAST_CACHE_PRECONNECT=0` disables it; Windows, Node fallback and explicit
proxy environments skip it.

### Candidate count, gating and connection cost

Two alternating sweeps ([run 50623649326](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50623649326),
[run 50623850115](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50623850115))
compared candidate counts 0, 4, 8, 16 and 23 across nine VMs per sweep. On
slow links, paired hit saves had a median internal save-wall improvement of
about 14–16% at every count (the benefit per hit is the same); miss saves
stayed on the normal path and differed by only about 0.4–1.6% median noise.
Connection setup added a median 11 ms CPU at count 4, 16 ms at 8, 23–26 ms at
16 and 31 ms at 23, and peak RSS was roughly 35–37 MiB vs 33–35 MiB at lower
counts. Combined host frequencies put the most common 4/8/16 shards at about
27%/50%/86% of observed selections, so 16 captures most of the hit rate while
opening 7 fewer sockets than 23. Because 16 sockets are 15 unused connections
on a hit (95.9% wasted in the slow activation check), the default is now
`0` (disabled); `FAST_CACHE_PRECONNECT_COUNT` is opt-in and accepts
`0`–`23` (`0` skips the probe and every speculative socket).

Preconnect is now armed only after a bounded metadata estimate predicts a
single-block archive (`estimateArchiveWithinLimit`: tar estimate at most 90%
of the effective upload block size, counting 1 KiB per entry). Large and
multi-block saves therefore open no probe and no speculative sockets. On an
armed slow link, candidates launch in staggered batches of 4 every 10 ms;
unlaunched candidates are dropped if the reservation resolves first. A
gating check on six VMs ([run 50625826107](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50625826107))
found:

| Fixture                      | Default saves | Eligible | TCP probes |  TLS launched | Used |                    Unused TLS |
| ---------------------------- | ------------: | -------: | ---------: | ------------: | ---: | ----------------------------: |
| small, slow link             |            20 |       20 |         20 | 320 (16 each) |   13 | 307 (15 per hit, 16 per miss) |
| small, fast link             |             4 |        4 |          4 |             0 |    0 |                             0 |
| large (4.2 MiB, multi-block) |            24 |        0 |          0 |             0 |    0 |                             0 |

The slow activation saves (including candidate misses) averaged −83.8 ms /
median −97.2 ms internal wall versus the preconnect-off arm; the large-fixture
wall difference was −39.2 ms mean noise. On activated saves the maximum wait
for the chosen socket was 91.6 ms; 13/20 chosen hosts were in the candidate
set and used the preconnected Put Blob.

A real OSS repository check on spf13/cobra ([run 50629942454](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50629942454),
three slow VMs, three rounds per count, single-block gating) gave slower-job
medians of 958/955/942/807 ms internal wall for counts 0/4/8/16. Count 4 hit
0/9, count 8 hit 2/9 (paired mean −3.5%) and count 16 hit 7/9 (paired mean
−8.0%, median −12.1%, hit mean −14.6%). One count-16 save waited 121.2 ms,
timed out, and was +18.9% wall versus its count-0 pair: this is the concrete
120 ms regression condition (stalled chosen handshake; fallback adds the wait
before the normal connection). With the default now `0`, that tail and all
307/320 unused TLS connections disappear; opt-in users can lower
`FAST_CACHE_PRECONNECT_WAIT_MS` or choose 4/8.

### Safety

`test/uploadPreconnect.test.ts` covers TLS certificate/hostname rejection,
HTTPS Put Blob framing, non-2xx response bodies, idle timeout and socket
destruction, non-HTTPS rejection, single-block size gating and state cleanup.
The adapter checks `response.complete`, aborts incomplete responses, uses
`FAST_CACHE_SOCKET_TIMEOUT_MS` (default 30 s), verifies hostnames and
certificates, and destroys the chosen socket after the single request.
Unknown hosts or a missed candidate set fall back to the normal upload path
without opening an extra request. Fast-link probe overhead was measured on 42
paired saves ([run 50624843920](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50624843920)):
+0.49% mean / −2.78% median wall (noise) and +3.6 ms median CPU user time.

### grpc-go restore independent-VM focus

Two batches of four fresh VMs each (macOS and Windows, four rounds per VM)
gave 32 restore pairs per OS ([run 50629942454](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50629942454),
[run 50630513246](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50630513246);
all restores checked cache-hit and `go mod verify`):

| OS      | Pairs |  Wins |   Mean | Median |     P5 |    P95 | Raw P95 fast/up |
| ------- | ----: | ----: | -----: | -----: | -----: | -----: | --------------: |
| Windows |    32 | 32/32 | +30.8% | +31.2% | +15.9% | +46.3% |  3621 / 5380 ms |
| macOS   |    32 | 28/32 | +18.5% | +26.1% | −51.0% | +36.6% |  8587 / 6056 ms |

Windows is comfortably above 20% and above upstream at P95. macOS median is
+26.1%, but three of 32 fast restores (all in rounds 3–4 of a repeatedly
wiped VM) stalled at 8.5–8.8 s versus 4.6–5.8 s upstream, pulling mean down
and making the 32-pair raw P95 worse despite the median/P95-reduction being
positive. On the first two fresh-VM rounds (16 pairs across eight VMs, closer
to one restore per job) macOS was 15/16 wins, mean +26.8%, median +28.4%,
P5 −5.7%, P95 +36.6%, raw P95 4720/6056 ms; first restore only was 7/8 wins,
mean +25.7%. The repeated-restore tail on macOS remains an open restore/disk
investigation, not a preconnect issue.

### macOS grpc-go restore: extraction modes, APFS writeback and queues

[Run 50637226043](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50637226043)
ran 4 macOS VMs × 3 rounds × 10 variants (120 balanced-order trials) on one
47.1 MB compressed / 176.0 MB tar grpc-go module cache (9,118 files, 2,515
directories, 11,633 entries). Every trial extracted the same downloaded
archive offline except `online-w4`, which ran the production restore action.
Each trial started from a flushed filesystem; cumulative APFS disk writes and
transfers came from `iostat -Id`, the writeback drain from a following timed
`sync`, and worker/queue counters from `FAST_CACHE_WRITE_DIAG=1`. All 120
trials succeeded. Medians over 12 samples:

| Variant      | wall ms |  P95 |  max | disk MB | xfers | sync ms | sync MB | parser wait ms | queue max | batch max ms | create ms* | meta ms* |
| ------------ | ------: | ---: | ---: | ------: | ----: | ------: | ------: | -------------: | --------: | -----------: | ---------: | -------: |
| fresh-w1     |    1467 | 1771 | 1771 |     197 | 10141 |    28.4 |     3.8 |            930 |       248 |         32.3 |        539 |      174 |
| fresh-w2     |    1259 | 1453 | 1453 |     195 |  9972 |    44.7 |     4.2 |            552 |       231 |         25.2 |        835 |      301 |
| fresh-w4     |    1201 | 1419 | 1419 |     194 |  9861 |    38.6 |     4.1 |            303 |       161 |         39.0 |       1270 |      562 |
| delete-w1    |    1607 | 2333 | 2333 |     195 |  9802 |    41.6 |     4.3 |           1000 |       248 |         20.0 |        583 |      176 |
| delete-w2    |    1254 | 1429 | 1429 |     195 |  9717 |    40.4 |     4.0 |            536 |       218 |         19.7 |        808 |      283 |
| delete-w4    |    1183 | 1392 | 1392 |     195 |  9748 |    40.0 |     4.1 |            267 |       166 |         39.5 |       1274 |      559 |
| overwrite-w1 |    2174 | 2736 | 2736 |     197 | 10125 |    40.2 |     3.6 |           1766 |       248 |         38.8 |       1212 |      168 |
| overwrite-w2 |    1658 | 2314 | 2314 |     195 |  9985 |    38.5 |     3.0 |           1129 |       231 |         42.0 |       1805 |      266 |
| overwrite-w4 |    1584 | 2625 | 2625 |     195 |  9975 |    37.1 |     3.5 |            542 |       167 |         67.7 |       2677 |      474 |
| online-w4    |    1949 | 3543 | 3543 |     201 | 10824 |    31.2 |     2.1 |              — |         — |            — |          — |        — |

- create/meta/batch times are summed across all worker batches, not wall
  time. The parser waits for pool capacity when the 256-job queue is full.
  All 9,036 small files went through the JS worker pool (82 larger files used
  the main-thread path): 9,036 `futimens` calls, no `chmod` calls, and 0 native
  writer files on macOS. Each worker job on fresh targets did one exclusive
  create; on overwrite targets all 9,036 hit EEXIST and were unlinked and
  recreated (9,036 lstat+unlink cycles), which explains the larger create time
  and ~0.4–0.9 s wall penalty rather than extra APFS bytes. Existing Go module
  cache trees are read-only, so the harness granted owner write to the
  overwrite target before each overwrite trial; a raw read-only tree would
  fail instead of overwriting.

Findings:

- Four workers remain the right macOS default: 1→4 workers cut fresh/delete
  median from 1467/1607 to 1201/1183 ms and parser capacity wait from
  930/1000 to 303/267 ms; 2 workers are within 5–6% of 4.
- Overwrite costs 1584–2174 ms versus 1183–1467 ms fresh/delete and doubles
  worker create time; writing bytes/metadata does not add APFS write volume.
- APFS writes are steady ~194–197 MB (9.7–10.1k transfers) during every
  1.2–2.2 s extraction; the post-extraction `sync` drains only 2–4 MB in
  30–45 ms. A no-sync repeat sequence ([run 50637891289](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50637891289),
  4 VMs: 8 offline fresh-w4 + 6 online-w4 extractions back to back) had
  offline median 1312 ms / max 1998 ms, online median 1626 ms / P95 3072 ms /
  max 3212 ms, and a final sync of 52–68 ms (5–15 MB); it did **not**
  reproduce the 8.5–8.8 s stalls.
- A traced production loop ([run 50638109367](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50638109367),
  4 fresh VMs × 4 rounds = 16 grpc-go restore pairs, all verified) won 16/16,
  mean +28.2%, median +24.5% (min +6.9%); median spans were lookup 70 ms,
  connect 116 ms, extract 2,030 ms (download 1,920 ms, decompress 1,096 ms,
  extractor 827 ms, body wait 435 ms, finish-after-body 133 ms), max fast
  restore 4,599 ms. No extraction outlier appeared.
- The earlier 32-pair independent-VM restore run had 4 macOS losses: three
  late-round fast stalls of 8.5–8.8 s and one first-round −5.7% pair. Neither
  the isolated extraction modes/workers, the no-sync backlog loop, nor the 16
  traced production pairs reproduced them. The tail is therefore not an
  extraction-mode, worker-count or APFS-writeback artifact in these tests;
  remaining likely sources are runner disk pauses during the broader
  wipe/verify/upstream sequence or occasional network stalls. This remains
  open until an outlier is captured with the per-span trace.
- macOS grpc-go save loss reproducibility check ([same run 50637226043](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50637226043),
  4 fresh VMs × 4 alternating rounds = 16 save pairs): 16/16 wins, mean
  +40.0%, median +41.4%, min +29.4%, max +52.0%. The isolated −4.1% loss in
  the default-off final matrix was not reproduced; treat it as a single-VM or
  shard outlier rather than a systematic save regression.

### Final 20-condition comparison against actions/cache (default opt-out)

[Run 50630513287](https://github.com/yoshi-taka/fast-cache-action/actions/runs/50630513287)
at commit `d7b0bbc` ran the full 20-condition matrix with the new default
`FAST_CACHE_PRECONNECT_COUNT=0` (no probe and no speculative shard sockets):
4 OS × 5 external OSS Go repositories (etcd, terraform, prometheus, grpc-go,
cobra), two alternating rounds each, 80 operated pairs total; every restore
checked cache-hit and `go mod verify`. Positive = fast-cache faster:

| Operation | Pairs |  Wins |   Mean | Median |     P5 |    P95 | Raw P50 fast/up | Raw P95 fast/up |
| --------- | ----: | ----: | -----: | -----: | -----: | -----: | --------------: | --------------: |
| Save      |    40 | 39/40 | +40.2% | +42.6% | +19.2% | +61.2% |    5393/7687 ms |  25396/53736 ms |
| Restore   |    40 | 40/40 | +35.6% | +31.9% | +20.0% | +52.4% |   5990/10279 ms |  30662/52537 ms |
| All       |    80 | 79/80 | +37.9% | +36.2% | +19.3% | +59.8% |                 |                 |

Per-condition averages (two rounds each):

| OS          | Repository |  MiB | Save avg | Restore avg | Combined |
| ----------- | ---------- | ---: | -------: | ----------: | -------: |
| macOS       | etcd       | 1949 |   +46.3% |      +30.5% |   +38.4% |
| macOS       | grpc-go    |  168 |   +13.2% |      +23.0% |   +18.1% |
| macOS       | terraform  | 1757 |   +54.0% |      +45.7% |   +49.9% |
| macOS       | prometheus | 2405 |   +49.3% |      +29.9% |   +39.6% |
| macOS       | cobra      |    2 |   +21.5% |      +31.8% |   +26.7% |
| Linux arm64 | etcd       | 1949 |   +24.6% |      +54.8% |   +39.7% |
| Linux arm64 | grpc-go    |  168 |   +45.4% |      +29.7% |   +37.5% |
| Linux arm64 | terraform  | 1757 |   +44.8% |      +32.6% |   +38.7% |
| Linux arm64 | prometheus | 2405 |   +29.9% |      +39.9% |   +34.9% |
| Linux arm64 | cobra      |    2 |   +26.4% |      +29.1% |   +27.7% |
| Linux x64   | etcd       | 1949 |   +25.6% |      +38.0% |   +31.8% |
| Linux x64   | grpc-go    |  168 |   +54.9% |      +24.4% |   +39.7% |
| Linux x64   | terraform  | 1757 |   +41.5% |      +47.1% |   +44.3% |
| Linux x64   | prometheus | 2405 |   +43.0% |      +51.9% |   +47.4% |
| Linux x64   | cobra      |    2 |   +35.8% |      +42.6% |   +39.2% |
| Windows     | etcd       | 1949 |   +48.7% |      +40.7% |   +44.7% |
| Windows     | grpc-go    |  168 |   +62.2% |      +30.8% |   +46.5% |
| Windows     | terraform  | 1757 |   +59.6% |      +24.8% |   +42.2% |
| Windows     | prometheus | 2405 |   +49.1% |      +33.2% |   +41.1% |
| Windows     | cobra      |    2 |   +29.0% |      +31.5% |   +30.2% |

With opt-in speculative preconnect disabled (the production default), the
overall median is +36.2% (target ≥30%), overall mean +37.9%, defeat rate
1/80 = 1.25% (target ≤5%), raw P95 is lower for both save and restore, and
all restores passed cache-hit and `go mod verify`. One of two macOS grpc-go
save pairs was a single −4.1% outlier (multi-block, so preconnect was gated
off even when enabled); its condition combined average is 18.1%, the only
condition below 20% (the other 19 are 26.7–49.9%). The earlier opt-in 16
run on different VMs had that pair at +41.6% (80/80 wins, mean +38.4%,
median +37.0%), so the difference is VM/shard noise rather than a preconnect
regression; it also confirms that default-off retains nearly all of the
performance margin while eliminating all speculative connections.

### v0.2.0 release multi-ecosystem evaluation

[bench/history/v0.2.0-release-eval.md](history/v0.2.0-release-eval.md) records a same-VM
comparison of the released v0.2.0 distribution against `actions/cache`
v6.1.0 across Go, npm, pnpm, Rust, Python, Java, Ruby, C/C++ (ccache) and
Playwright browser caches on Linux x64/arm64, macOS and Windows (36
conditions, 2 alternating rounds, 72 paired samples per operation; pooled
P50/P95). Save won 68/72 (94.4%, median −38.9%) and restore won 68/72
(94.4%, median −35.7%); restore + dependency install/build won 65/72
(90.3%, median −14.0%) because shared build time dominates. All 144
post-restore build/test checks passed and restored caches matched pre-save
stats. Mean archive/source ratio was 45.7% vs 46.2% for upstream.

The reusable evaluation harness and dispatch-only workflow live in
[`bench/release-eval/`](release-eval/README.md) and
`.github/workflows/release-perf.yml` (the runner checks out the exact release
commits; no local clone or development-branch archive code is used).

The follow-up diagnostics and v0.3 fixes for the Playwright macOS save and
pnpm Linux arm64 save losses are in
[bench/history/v0.3-perf-investigation.md](history/v0.3-perf-investigation.md), and the
36-condition floor recalculation is in
[bench/history/v0.3-floor-analysis.md](history/v0.3-floor-analysis.md).

## Reproducing on a runner

Local production comparison (no cache service credentials needed):

```sh
bun install --frozen-lockfile
bun run bench:fixture --files 300000 --out /tmp/fast-cache-bench
bun run bench -- --workdir /tmp/fast-cache-bench --files 300000 --runs 3 --strict
# L1 parser and L2 extraction comparisons (Linux/macOS with tar/zstd):
bun run bench:parse -- --tree /tmp/fast-cache-bench/fixture/tree --runs 5
bun run bench:l2 -- --tree /tmp/fast-cache-bench/fixture/tree --out /tmp/fast-cache-l2 --runs 2
```

On GitHub-hosted runners use the `Benchmark` workflow
(`workflow_dispatch`, `.github/workflows/benchmark.yml`). Inputs:

- `files`: fixture size (default 300000 Linux, 100000 macOS)
- `runs`: measured runs (default 3)
- `sync_read`: `auto` (Linux sync, macOS/Windows read-ahead), `0`, `1`
- `sync_limit`: `auto` uses the production small-file threshold; `0` selects
  async-only extraction
- `write_workers`: extraction workers (`auto`, `0`, `2`, `4`)
- `gc_every`: full-GC interval during extraction (`0` disables)
- `extract_concurrency`: async extraction concurrency (default 64)
- `parallel_save`: parallel save fragments (`auto` or `0`)
- `tune_dirty`: `1` raises dirty writeback on a disposable runner (slower in
  the historical experiment; default 0)
- `nodiscard`: `1` remounts `/` without discard on a disposable runner
  (default 0)

Artifacts contain `results.json` and the host fingerprint. Real-service
bidirectional compatibility is verified separately by
`.github/workflows/e2e-cache.yml` and the canary workflow: they pin upstream
`actions/cache` v6.1.0, use separate save/restore jobs so the cache entry can
settle, run on Linux/macOS/Windows, and verify tree contents and cache-hit
outputs. They need access to the GitHub Actions cache service (repository
token, branch/tag ref, and cache quota) and are runnable with
`gh workflow run e2e-cache.yml --ref <branch>`.

GitHub-hosted runner I/O varies noticeably between runs (typically ±20–30%
for 300k-file extraction). The tables above are medians; compare the
`restore-ours` and `restore-tar+unzstd` rows from the same run rather than
mixing runs. A 5-run job can be requested with `runs=5`.
