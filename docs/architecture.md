# fast-cache-action architecture

A from-scratch, Bun-native replacement for `actions/cache`. It keeps the
GitHub Actions Cache Service (v1 and v2), cache keys, versions, state and
outputs, but replaces the archive pipeline with a streaming implementation.

## Reading restore metrics

With `FAST_CACHE_METRICS_FILE` enabled, `restore.lookup` measures the
cache service key lookup, including misses. `restore.connect` includes the
first chunk. `bodyWaitMs` sums waits for subsequent chunks and EOF;
`bodyLastMs` measures from connection start until the consumer observes
the final chunk. `finishAfterBodyMs` runs from EOF through finalization.
The compatibility field `downloadMs` includes downstream backpressure
and processing after the first chunk. These times overlap: do not add
them or treat them as isolated network measurements. `bytes.download`
counts archive bytes actually consumed, including the first chunk.

## Data paths

### Restore

With Bun, HTTP byte ranges for HTTPS `*.blob.core.windows.net` cache URLs
are on by default on GitHub-hosted runners: a 16-request window on Linux and
8 requests on macOS and Windows. `FAST_CACHE_DOWNLOAD_CONCURRENCY=1`
disables ranges and an explicit value from 1 to 32 overrides the window;
other settings and hosts use one GET. Blocks are 8 MiB for windows of 8 or
more and 4 MiB for smaller windows; for archives with fewer full blocks than
the window allows, the remaining bytes are split into smaller ranges so the
window can still fill. The window byte budget is capped at 256 MiB of archive
payload, not a limit on process RSS. The window adapts between 2 and the
configured size unless `FAST_CACHE_ADAPTIVE_DOWNLOAD=0`. The first block
streams immediately.
The first `Content-Range` supplies the size without a separate HEAD.
Later ranges use `If-Match` and are consumed in order. Each must have the
same ETag and total size and match its requested interval and byte count.
An initial 200 streams directly; a rejected initial range or missing
strong validator allows a normal GET before extraction. Once extraction
starts, an inconsistent response fails the restore rather than splicing
different archives. Metrics include `downloadMode` and the effective
window `downloadConcurrency`.

For an explicit eight-request window on Linux x64 Bun, the decoder uses
512 KiB output chunks, a 512 KiB readable threshold and a 4 MiB writable
threshold if the archive is framed zstd, its compressed size is 16–64 MiB,
and the first chunk arrived within 100 ms. This lets the downloader
start another range while decoding the previous one. `pipelinedZstd`
records the decision. The thresholds are empirical; see the
[paired Go measurements](../bench/README.md#distance-to-a-same-vm-reference-time).

Restore streams end-to-end:

```
fetch ─► magic sniff ─► libzstd/gzip ─► streaming tar parser ─► write pool
```

For archives written by this version on a large tree, each tar fragment is a
separate zstd frame preceded by a skippable byte-length header. Bun on Linux
decodes the concatenated frames in one pass; macOS and Node split at those
headers and use one decompressor per frame (Node's zstd decoder stops after the
first concatenated frame, and macOS pipelines better this way). Single-stream
zstd archives start with an eight-byte skippable marker instead; restore
recognizes it as our format, strips it before decompression so Node sees the
single data frame directly, and enables the fast tar parser. Skippable frames
are ignored by normal zstd decoders, so the same bytes remain a valid
`cache.tzst` for GNU tar and upstream `actions/cache`.

We also measured one child process per frame on the 300k-file Linux fixture:
12.75 s versus 12.99 s for streaming, while tar took 11.13 s. It was not a
win, so parallel restore is not part of the implementation. An earlier
entry-aligned byte-range experiment was also removed (36.2 s versus 9.8 s).

### Inode table prefetch

Inode prefetch runs by default on GitHub-hosted Linux x64 runners with Bun
(`FAST_CACHE_INODE_PREFETCH=0` disables it; `1` bypasses the 16 MiB threshold
on supported hosted hosts). It targets
first-time creation of large trees on the root ext4 filesystem. The helper
starts only once the archive size is known and is at least 16 MiB (or for a
chunked response of unknown size): tearing it down cost hundreds of
milliseconds on tiny restores. A lookup-only hit or miss never starts the
helper. It is independent of `FAST_CACHE_NOATIME`.

The extractor reports newly created literal cache roots and immediate
subdirectories. The unprivileged process checks the device and sends
only decimal inode numbers over stdin. The fixed helper is embedded in
the bundle, runs from `/` via non-interactive sudo and isolated system
Python, and uses system `dumpe2fs` to locate the inode tables. It does
not run workspace scripts or receive the cache URL, paths or tokens.
It opens the root device read-only, issuing `POSIX_FADV_WILLNEED`
for up to 112 MiB of deduplicated inode table ranges, which can increase disk
traffic and page-cache use. It does not change mounts or kernel settings.
The restore closes the pipe on success or failure.
If prerequisites are missing, extraction continues without the hint.

`meta.inodePrefetchBytes` counts bytes advised, not physical device
reads or resident memory. The [benchmark](../bench/README.md#bounded-inode-table-advice-on-fresh-runners)
used a prototype that polled for directories; the packaged version uses
directory creation notifications instead.

### Save

```
glob resolution (Bun.Glob)
        │
        ▼
  top-level children split into contiguous groups
        │
        ├─ child 0: walk/read/encode ─► zstd frame 0
        ├─ child 1: walk/read/encode ─► zstd frame 1
        └─ child 2: walk/read/encode ─► zstd frame 2
        │
  parent: marker, root frame, fragment frames, links frame, tail, end marker
        │
        ▼
  v2 Azure block upload (block list) or v1 PATCH chunks
        │
        ▼
  FinalizeCacheEntryUpload (v2) / commit (v1)
```

Each frame is preceded by a skippable byte-length header so restore can split
the stream without scanning a decompressed tar. On Linux the leaf walk fills a
256 KiB slab: zero padding is shared, a ustar header is encoded in place with
`encodeHeaderInto`, and small files are read directly into the slab with
`open`/`readSync` (`O_NOFOLLOW`). Entries that need PAX records use the general
encoder. On Linux x64 and arm64 with Bun the directory walk itself is native
(`walk-native.c`): one descriptor per open level, directory entries resolved
with `openat`, metadata taken from the opened descriptor (`fstat`) or
`fstatat` for links, and packed records handed to JS in 256 KiB batches.
Children are sorted by JS UTF-16 string order so the archive is identical to
the JS walk, which remains the fallback on other hosts and when
`FAST_CACHE_NATIVE_WALK=0` is set. On Linux x64 and arm64 the directory reader
uses direct `getdents64` syscalls (`linux_dirent64` is shared by both ABIs);
other POSIX hosts use `readdir`. The native encoder can also write the
ustar header, PAX paths/linkpaths, hardlink entries and stream the payload
straight into the output buffer, tracking inode identity per encoder stream;
fragment children with deferred hardlinks still hand those entries back to
the JS sidecar so the parent links frame stays complete, and both kinds are
interleaved in archive order. The portable tar-header checksum uses
a 64-bit SWAR byte sum rather than a scalar byte loop, which matters under
TinyCC on arm64 where the encoder itself runs unoptimised. On macOS and Windows a single root
without fragment planning uses async read-ahead (`fs/promises` `readFile` on
macOS, `Bun.file` on Windows by default) instead of synchronous slab reads;
macOS trees of at most 1024 entries keep the synchronous slab path after a
bounded directory scan so promise setup cannot dominate a tiny save. Fragment
children follow the same read policy.

Multiply-linked files are not resolved by a pre-walk. Each fragment records
their paths in a sidecar, and the parent emits one links frame, before the
tail, that contains every shared inode's data once; the tail carries the
end-of-archive blocks. The links frame also re-emits affected parent directory
headers so directory mtimes match GNU tar.

Compression and upload overlap. The v2 reservation starts before archive
production and is awaited only when the first compressed chunk is ready, so
walking, reading and compressor startup overlap the CreateCacheEntry round
trip. For single-stream zstd archives the 8-byte skippable marker is yielded
after pulling the first compressed chunk, so producing the archive cannot
serialize behind the reservation. The parallel-fragment plan is computed once
per save and shared by the framed and single-stream paths. If the uncompressed
source ends within the first 3 MiB, the archive is compressed in-process in
one call instead of spawning a zstd child; larger archives hand the buffered
bytes to the streaming compressor. The external zstd child defaults to one
fewer than the available CPU count when at least three CPUs are present
(`-T0` auto remains available through `FAST_CACHE_ZSTD_THREADS=0`) so the
producer keeps a core; higher levels on tiny archives did not improve real
service saves. Where Bun provides `fetch.preconnect`, the cache-service URL is
warmed as the bundle evaluates and the signed upload URL is warmed when the
upload sink is constructed; `FAST_CACHE_PRECONNECT=0` disables connection
warm-up. Save-side speculative upload preconnect is opt-in and armed only for
v2 saves whose roots pass a cheap bounded metadata estimate
(`estimateArchiveWithinLimit`) as a likely single-block archive: at most 90% of
the effective upload block size, counting 1 KiB of tar overhead per entry.
Large and multi-block saves therefore open no probe or speculative sockets. A
TCP probe to the cache-service URL measures link latency after that estimate. When the probe exceeds
`FAST_CACHE_PRECONNECT_THRESHOLD_MS` (default 50 ms) or has not completed by
then, TLS connections are opened to the configured set of known result-storage
shard hosts while `CreateCacheEntry` is in flight. `FAST_CACHE_PRECONNECT_COUNT`
selects 0–23 hosts in order of observed frequency. With the default `0`, no
probe or speculative connections are opened, and `fetch.preconnect` warm-up
still runs. When enabled, candidates launch in staggered batches (4 hosts
every 10 ms by default) and unlaunched candidates are dropped if the reservation
resolves first. Each connection verifies the server certificate and hostname
and negotiates HTTP/1.1 ALPN. Once the signed URL resolves it names one shard
host: that socket is kept, all others are closed immediately, and a
single-block Put Blob uses it through a small `https.Agent` adapter with
response completeness and idle-timeout checks. If the chosen socket is not
ready within `FAST_CACHE_PRECONNECT_WAIT_MS` (default 120 ms), it is destroyed
and the normal Bun fetch retry path is used; the speculative and normal paths
never send concurrent PUTs. Unknown hosts always fall back to the normal path.
Multi-block uploads drop the speculative sockets on the first block flush.
The probe runs only on Bun, outside Windows and explicit proxies; a tiny
archive whose whole body fits in one blob block is sent as one contiguous Put
Blob body. v2 uploads 4 MiB blocks by default while frames are still being
generated, with up to eight blocks in flight by default. v1 uses ranged PATCH
requests with 32 MiB chunks by default. The archive size is not needed until
finalize/commit.

## Compatibility

| Contract          | Behaviour                                                                                                                                                                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inputs            | `path`, `key`, `restore-keys`, `upload-chunk-size`, `enableCrossOsArchive`, `fail-on-cache-miss`, `lookup-only`, `save-always` (accepted)                                                                                                             |
| Outputs           | `cache-hit`, `cache-primary-key`, `cache-matched-key`                                                                                                                                                                                                 |
| State             | `CACHE_KEY`, `CACHE_RESULT`                                                                                                                                                                                                                           |
| Service           | v2 Twirp (`GetCacheEntryDownloadURL`, `CreateCacheEntry`, `FinalizeCacheEntryUpload`) and v1 `_apis/artifactcache` on GHES                                                                                                                            |
| Version hash      | identical component order: paths, compression method, `windows-only`, salt `1.0`                                                                                                                                                                      |
| Compression       | zstd (default when upstream would choose it) and gzip; archive format is sniffed on restore                                                                                                                                                           |
| Archive format    | POSIX ustar + PAX, GNU longname/longlink; reads upstream GNU tar `--posix` archives and writes archives GNU/BSD tar can read. Large zstd archives are concatenated frames with skippable frame headers and an end marker, which `unzstd`/`tar` ignore |
| Restore lifecycle | primary key, ordered restore keys, exact-match output, lookup-only, fail-on-cache-miss                                                                                                                                                                |
| Save lifecycle    | post step skips an exact primary hit; reservation/finalize failures are non-fatal                                                                                                                                                                     |
| Cache mode        | `ACTIONS_CACHE_MODE` read/write gating                                                                                                                                                                                                                |
| User agent        | `@actions/cache-6.2.0`                                                                                                                                                                                                                                |

### Archive details

- Regular files, directories, symlinks, hardlinks.
- Permission bits, including executable and setuid/sticky bits.
- mtimes (seconds), including symlink mtimes via `lutimes`.
- Paths longer than 100 bytes use PAX `path`; long link targets use
  `linkpath`; large sizes/ids/times use PAX overrides.
- Hardlinks are tracked per `dev:ino` within a fragment. In fragment mode,
  multiply-linked files are emitted once in a links frame after all fragments,
  so tar never sees a forward reference; the extractor also defers unresolved
  links until the target appears and applies directory metadata after linking.
  A queued link is dropped when a later entry writes the same target, and
  duplicate targets keep archive order across retries. Because links resolve
  after the data stream, a later rewrite of a link's source path changes the
  content the link captures; save-produced archives contain each path once.
- Files outside `GITHUB_WORKSPACE` are stored as absolute names (upstream
  stores relative `../..` names; both are accepted on restore).
- Archives written by this action (framed or single-stream, identified by
  their skippable marker) use a fast parser: the 512-byte checksum loop and
  GNU-only `longname`/`globalPax`/sparse branches are skipped, while PAX
  `path`/`linkpath` and the normal entry types are still handled. Upstream
  archives use the full parser.
- Sparse tar entries are rejected explicitly rather than silently corrupted.

### Metadata policy

File mtimes are restored because make/ninja, Cargo fingerprints, Python
`.pyc` headers, TypeScript incremental builds and persistent bundler caches use
them. A conditional fast mode may skip file mtime only for caches known to be
content-addressed; it should not be the default. Directory and symlink mtimes
are low-risk to skip, but their saving is small compared with open/write/close.

### Security

- Entry targets must be inside `GITHUB_WORKSPACE` or a literal prefix of the
  action's `path` inputs. Canonical POSIX descendants are joined directly;
  absolute, `..`, repeated-slash and other non-canonical names still go through
  `path.resolve` and the full check. This still allows caches such as
  `~/.cargo` or `/opt/toolcache`.
- Archive-created symlinks are recorded, and every directory check consults
  the symlink set for the target and all ancestors. A replacement invalidates
  cached safe-directory state at and below that path, and symlink handling
  drains in-flight async/worker writes before changing the path. An archive
  symlink cannot replace the workspace, an allowed cache root, or an ancestor
  of one, so a later restore cannot inherit an archive-created trust boundary
  to the outside. This blocks both the fresh and cached forms of
  `symlink -> /etc; symlink/passwd` as well as archive-order races with
  earlier file writes.
- Existing directory symlinks below a trust boundary are resolved and checked
  against the canonical allowed roots. Their metadata is never modified
  through the symlink itself.
- File creation uses `O_NOFOLLOW` / `O_EXCL`; replacing a pre-existing name
  unlinks it first and creates a fresh inode, so restoring over a pre-existing
  hardlink cannot truncate or rewrite an inode linked outside the roots.
- Hardlink sources are revalidated when resolved: they must resolve inside the
  allowed roots, must be regular files (not symlinks), and the created name's
  `(dev, ino)` must still match the validated source. Hardlinks never replace
  directories.
- Directory metadata is applied with `fchmod`/`futimens` on a descriptor
  opened with `O_DIRECTORY|O_NOFOLLOW`; metadata is never applied by path
  after a symlink replacement.
- Absolute paths, `..` paths and Windows drive/UNC paths are accepted only when
  the resolved target is inside an allowed root. On Windows, trailing
  dot/space components, alternate-data-stream colons, device paths and
  reserved device names (`CON`, `NUL`, `COM1`, …) are rejected before lexical
  resolution.
- Save glob expansion does not recurse through symlinked directories; a
  symlink is archived as a symlink. File reads on save open with `O_NOFOLLOW`
  (small files via descriptor reads and large files via a no-follow stream).
- Device nodes, FIFOs and sockets are skipped.
- **Residual TOCTOU:** the portable Node filesystem API is path-based, so a
  concurrent process running as the same user can still swap a parent
  component between validation and an individual syscall. The extractor
  closes all deterministic archive-local races and narrows check/use windows,
  but it assumes a trusted runner without an untrusted concurrent process
  sharing the workspace. A future native dirfd/`openat2` backend could remove
  the remaining external race without changing the policy above.

## Concurrency and memory

- Save uses a thresholded strategy. If the root has fewer than
  `FAST_CACHE_PARALLEL_MIN_CHILDREN` (default 64) top-level entries, it uses
  one pass with synchronous small-file reads on Linux and descriptor read-ahead
  elsewhere; all file opens use `O_NOFOLLOW` so a swapped final symlink is not
  followed. Above the threshold, top-level children are split into contiguous groups; child
  processes write independently compressed zstd frames and report
  multiply-linked paths in a sidecar. The parent emits one links frame for
  those inodes before the tail. `FAST_CACHE_PARALLEL_SAVE=0` disables fragment
  mode.
- Frame mode keeps only compressed fragments under `TMPDIR` (not the
  uncompressed tar). Trees with very large files usually have few top-level
  children and stay on the single-pass path.
- Restore is streaming on every platform. Frame-aware splitting is used on
  macOS (better pipelining) and on Node (its zstd decoder cannot follow
  concatenated frames); Linux uses one concatenated decoder. The zstd decoder
  emits 128 KiB chunks.
- Streaming extraction: the parser validates entries and keeps 64 async file
  handles in flight. Files up to 256 KiB are eligible for a write pool: on
  Linux x64 under Bun, 4 workers for a known framed archive of at least 4 MiB
  when at least 4 CPUs are available, otherwise 2; 4 on macOS and Windows.
  An explicit `FAST_CACHE_WRITE_WORKERS` wins.
  On Intel Linux x64 under Bun, framed archives with a known compressed size
  of 1 byte through 1 MiB can instead use the same native writer directly
  from the parser. This avoids worker startup and message transfers. The
  parser buffers at most 128 jobs or 4 MiB of payload and flushes before
  entries that need the general parser, including links. It switches back to
  the pool after 40,000 inline files or uses the pool from the start if native
  compilation is unavailable. `inlineNativeFiles` counts successful native
  inline writes in restore metrics.
  Other framed archives start the pool on the first eligible file. Unframed archives
  write up to 64 small files inline, switching earlier if more than 64 KiB
  follows the current padded entry in the input chunk. This avoids worker
  startup on short restores without pre-scanning the archive. A small entry
  that is fully contained in the current chunk and has no PAX records can
  bypass the general entry/job path. Only a full queue suspends the parser;
  jobs are packed, metadata and payload together, into one transferable
  buffer per batch (at most 1 MiB; on Linux the batch boundary moves so two
  workers do not create files in the same directory at once). On Linux x64 the
  worker makes one native FFI call for the whole batch. Each 16-byte record
  carries a 32-bit path offset and size, 16-bit mode and flags, and 32-bit
  unsigned mtime seconds. Other timestamps use an offset to a separate
  double and the JS writer. This layout is internal; archive timestamps
  and native pointers are not narrowed. The adopted lean pool
  caps pending jobs at 1024 and payload at 64 MiB; the per-batch payload
  remains capped at 1 MiB. Failures are reported by batch index.
  Directory modes and times are finalized synchronously, children first, on
  descriptors opened with `O_DIRECTORY|O_NOFOLLOW` (pre-existing symlink
  targets are skipped). Repeated headers for the same resolved directory
  (including those emitted after hardlinks) use the last mode and mtime in a
  single finalization pass. Workers create files exclusively and unlink any
  existing non-directory first, so they never truncate a pre-existing
  hardlink. On Linux x64 Bun they use a small C writer compiled in memory by
  Bun's bundled TCC: exclusive open with `O_NOFOLLOW`, write loop, `fchmod`
  only for special bits, `futimens` and close, with the JS `writeFileSync`
  path as fallback. Workers keep the descriptor open for `fchmod`/`futimens`
  on every platform; no metadata call is made by path after close. Larger
  files use async handles and are flushed every 4 MiB. A global 128 MiB budget
  applies backpressure to the decompressor.
  `FAST_CACHE_WRITE_WORKERS` overrides the count. Before creating or replacing
  a symlink, the parser drains in-flight inline, async and worker file jobs so
  archive order is preserved.
- Linux: on GitHub-hosted runners no-atime marking is on by default
  (`FAST_CACHE_NOATIME=0` disables it, `1` forces it elsewhere) to reduce
  metadata updates when the next step reads many small files. After creating a new
  directory matching a literal cache path, the extractor tries
  `/usr/bin/chattr +A` before populating it (up to eight calls per restore).
  It skips pre-existing directories, glob prefixes, the workspace itself
  and filesystem roots. No mount or elevated privileges are required.
  Unsupported filesystems or a missing tool fall back to ordinary restore.
  `noatimeRoots` counts successful calls. On ext4 the flag persists and
  children, including future files, inherit it. Reads no longer refresh
  access times; omit this option if eviction uses atime. Modification
  times used by incremental builds are preserved. [Go 1.25.5](https://github.com/golang/go/blob/go1.25.5/src/cmd/go/internal/cache/cache.go)
  tracks build cache use via mtime, and [npm's cacache verification](https://github.com/npm/cacache/blob/main/lib/verify.js)
  checks index references to identify live content. For these workloads,
  check whether the cache directory exists before restore and measure
  the install or build itself: a cache hit need not read every entry.
- Save uses a bounded size-weighted sample of 128 KiB slices (largest files
  plus an even spread over a bounded metadata scan) to compare zstd level 1
  and 3 by estimated streaming completion `max(compress, upload)`; callers
  can override level/threads explicitly or disable sampling with
  `FAST_CACHE_ADAPTIVE_COMPRESSION=0`. The zstd CLI is used when available
  (level 3; macOS uses automatic threads `-T0` and Linux leaves one core for
  the producer; large-file-dominated samples may use all cores), with Bun's
  `node:zlib` zstd stream as fallback. At levels 1–3 the CLI uses 1 MiB
  compression jobs to reduce per-worker buffers. `FAST_CACHE_ZSTD_JOB_SIZE`
  overrides the job size in bytes; `0` lets zstd choose automatically.
  Higher levels keep zstd's automatic job size by default.
  Restore uses Bun's libzstd streaming
  decoder. Hardlinks are resolved after the data stream in independent batches,
  with a default concurrency of 32 (`FAST_CACHE_HARDLINK_CONCURRENCY=1`
  disables parallel resolution). Duplicate targets and dependent links stay
  ordered, and path boundary checks still apply.
- A full GC every 10,000 extracted files keeps RSS bounded on million-file
  trees; set `FAST_CACHE_GC_EVERY=0` to disable.
- Optional sync paths:
  - `FAST_CACHE_SYNC_READ=1` (default on Linux) uses `readFileSync` for small
    files; Linux syscalls are cheaper than promise allocation.
  - `FAST_CACHE_NATIVE_WALK=0` disables the native Linux x64/arm64 directory
    walk on save and keeps the JS fallback.
  - `FAST_CACHE_NATIVE_ENCODE=0` keeps JS tar encoding on save even when the
    native walker is available.
  - `FAST_CACHE_SYNC_EXTRACT_LIMIT=<bytes>` controls the small-file threshold
    for the write pool (256 KiB by default when workers are enabled).
  - `FAST_CACHE_NATIVE_WRITE=1` opts the macOS write workers into their native
    batch writer; other values keep the JS worker path.
- Multi-GB archives are never materialised. Peak RSS is driven by the
  concurrency budgets and the 8 MiB compressed-backlog cap per pipeline,
  not archive size.

## Runtime settings

Set overrides via `env` on the cache step. The links below describe the
defaults and when each setting applies.

| Setting                                                                                              | Effect                                                                                                                             |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `FAST_CACHE_DOWNLOAD_CONCURRENCY`, `FAST_CACHE_ADAPTIVE_DOWNLOAD`                                    | Control the [HTTP range window](#restore).                                                                                         |
| `FAST_CACHE_NOATIME`                                                                                 | Control [access-time updates](#concurrency-and-memory) for newly created literal cache directories on Linux.                       |
| `FAST_CACHE_INODE_PREFETCH`                                                                          | Control [inode table prefetch](#inode-table-prefetch) on GitHub-hosted Linux x64 runners with Bun.                                 |
| `FAST_CACHE_METRICS_FILE`                                                                            | Write [phase metrics](#reading-restore-metrics) to a file. `FAST_CACHE_METRICS=1` or `RUNNER_DEBUG=1` also enables metrics output. |
| `FAST_CACHE_PRECONNECT`                                                                              | Set to `0` to disable [connection warm-up](#save), including speculative upload preconnect.                                        |
| `FAST_CACHE_PRECONNECT_COUNT`, `FAST_CACHE_PRECONNECT_THRESHOLD_MS`, `FAST_CACHE_PRECONNECT_WAIT_MS` | Control the [speculative upload sockets](#save), when to open them, and how long to wait for one.                                  |
| `FAST_CACHE_PRECONNECT_BATCH`, `FAST_CACHE_PRECONNECT_STAGGER_MS`                                    | Set the speculative launch batch size and delay between batches (defaults: `4` hosts and `10` ms).                                 |

Lower-level tuning:

- **Restore:** `FAST_CACHE_WRITE_WORKERS`, `FAST_CACHE_GC_EVERY`,
  `FAST_CACHE_NATIVE_WRITE`, `FAST_CACHE_SYNC_EXTRACT_LIMIT`,
  `FAST_CACHE_FAST_TAR`, `FAST_CACHE_EXTRACT_CONCURRENCY`,
  `FAST_CACHE_MAX_BUFFERED_BYTES`, `FAST_CACHE_HARDLINK_CONCURRENCY`,
  `FAST_CACHE_RANGE_BLOCK_BYTES`, `FAST_CACHE_RANGE_WINDOW_BYTES`.
- **Save:** `FAST_CACHE_PARALLEL_SAVE`, `FAST_CACHE_PARALLEL_MIN_CHILDREN`,
  `FAST_CACHE_SYNC_READ`, `FAST_CACHE_NATIVE_WALK`, `FAST_CACHE_NATIVE_ENCODE`,
  `FAST_CACHE_ZSTD_WORKERS`, `FAST_CACHE_ZSTD_LEVEL`, `FAST_CACHE_ZSTD_JOB_SIZE`,
  `FAST_CACHE_ZSTD_THREADS`, `FAST_CACHE_ADAPTIVE_COMPRESSION`,
  `FAST_CACHE_ADAPTIVE_SCAN_LIMIT`, `FAST_CACHE_ADAPTIVE_SAMPLE_FILES`,
  `FAST_CACHE_ADAPTIVE_SAMPLE_BYTES`, `FAST_CACHE_ADAPTIVE_UPLOAD_MBPS`,
  `FAST_CACHE_UPLOAD_BLOCK_SIZE`, `CACHE_UPLOAD_CHUNK_SIZE`,
  `CACHE_UPLOAD_CONCURRENCY`.
- **Network:** `FAST_CACHE_SOCKET_TIMEOUT_MS`.

Internal and benchmark-only switches include `FAST_CACHE_STARTUP_TRACE`,
`FAST_CACHE_WRITE_DIAG`, `FAST_CACHE_COMPRESSION`, `FAST_CACHE_FRAGMENT_*`,
`FAST_CACHE_DEFERRED_HARDLINKS`, `FAST_CACHE_ZSTD_PROCESS`, `FAST_CACHE_PREFETCH`,
`FAST_CACHE_SAVE_GC`, `FAST_CACHE_PARALLEL_WORKERS`,
`FAST_CACHE_FIRST_FRAME_FRACTION` and `FAST_CACHE_PARALLEL_BALANCE`.

## Distribution

`action.yml` uses a tiny CommonJS Node bootstrap (`dist/<mode>/index.js`, with
a tracked local `package.json` marking that wrapper directory as CommonJS).
It selects an available runtime without installing one, in this order:

1. `bin/<platform>-<arch>/fast-cache` — standalone `bun build --compile` binary
2. `dist/bun/{save,restore}.js` — per-mode Bun bundle
3. `dist/node/{save,restore}.js` — Node 24 fallback using the same streaming code

On POSIX the bootstrap replaces itself with the selected runtime through
`process.execve` when available (falling back to `spawn`) and resolves `bun`
from `PATH` without spawning a probe process. Save and restore have separate
tree-shaken bundles so a save does not load the restore parser/download graph
and vice versa; `dist/bun/index.js` and `dist/node/index.js` remain the full
CLI bundles used by direct entry points, benchmarks and the native binary
build. The bootstraps, per-mode bundles and `package.json` files under `dist/`
are committed on release refs; `bun run verify:dist` rebuilds them and rejects
any diff under `dist/`.

`bun run build` creates the bundles and bootstraps. `bun run build:native`
adds a binary for the host; `bun run scripts/build.ts --native --all`
cross-compiles Linux x64/arm64, macOS x64/arm64 and Windows x64. `/bin/` is
gitignored: release consumers get binaries from the GitHub Release assets (or
build them locally), while a plain repository checkout falls back to `dist/`.

On Bun 1.5-dev/main, `--aot` compiles the CLI ahead of time. The canary
workflow uses it (`bun run build:native -- --aot`); on the local 50k-file test
the AOT binary was 61 MiB vs 134 MiB for the JIT build and restored about 10%
faster. AOT is not enabled for the pinned 1.5.0 artifacts.

## Verification

- `bun test`: unit, lifecycle, protocol (mock v2/v1 service), compatibility
  with system tar, randomized round-trips, security and typecheck.
- `bun run formal`: Z3 cache-version/padding proofs, Alloy symlink/dot-dot
  counterexamples, TLA+ tar-parser/lifecycle/ownership model checking. These
  are bounded models of policy, not a proof of the Node filesystem calls; see
  [formal/README.md](../formal/README.md) for scope.
- `.github/workflows/ci.yml`: typecheck, tests, build freshness guard, smoke
  tests of committed action entry points and binaries on pushes and pull
  requests; the L1/L2 benchmarks and 1M/3M extraction matrices are
  `workflow_dispatch` only.
- `.github/workflows/e2e-cache.yml`: real cache service, both directions,
  upstream `actions/cache` ↔ this action on Ubuntu, macOS and Windows, plus
  package/block/large-upload round trips. It runs on push to `main` and
  on-demand; it is not triggered on pull requests.
- `.github/workflows/canary.yml`: same bidirectional real-service check on Bun
  canary.
- `.github/workflows/benchmark.yml`: real GitHub-hosted runners, 300k Linux /
  100k macOS fixtures, on demand; see [bench/README.md](../bench/README.md).
- `.github/workflows/release.yml`: tag-triggered release gate (tag/version
  check, typecheck, tests, formal, build freshness, all-platform binaries,
  checksums and assets). See [docs/release.md](release.md).

Rejected experiments (native streaming extractor, native reader threads,
native in-process save compression E1, native HTTP client, download-only
mode, E1C spool scheduling and benchmark sweep workflows) are kept on
`experiment/unadopted-pre-beta` and `e1c-spool-scheduling`, not in the release
path.

The release no longer reads `FAST_CACHE_NATIVE_READERS`,
`FAST_CACHE_NATIVE_COMPRESS`, `FAST_CACHE_NATIVE_STREAM*`,
`FAST_CACHE_HTTP_CLIENT`, `FAST_CACHE_DOWNLOAD_ONLY`,
`FAST_CACHE_DOWNLOAD_ONLY_HASH`, `FAST_CACHE_FRAME_STREAM` or
`FAST_CACHE_BUN_READ`.

## Known limitations

- Sparse-file tar entries are not reconstructed.
- In a [pre-release benchmark on three Linux Go module caches](../bench/README.md#real-service-final-comparison),
  peak save RSS was 349.5 MiB for the PAX-D1 baseline and 154.7 MiB for
  `actions/cache`. The final v0.3.0 performance evaluation did not report
  RSS. [Smaller zstd jobs and an 8 MiB compressed-backlog cap](../bench/README.md#save-memory-with-smaller-zstd-jobs)
  lowered peak memory in local tests; they have not been compared against
  `actions/cache` on hosted Linux.
- Linux, macOS and Windows are validated against the real cache service in
  both directions (upstream save → this restore, this save → upstream restore).
- On Linux x64 and arm64 Bun hosts, save's directory walk and plain/PAX tar
  encoding are native; compression uses the external zstd child (the rejected
  E1 in-process compression is on `experiment/unadopted-pre-beta`).
  Real-service arm64 saves of large Go module
  caches are often upload-bound: the shared cache-service request path plus
  upload bandwidth dominate wall time once the native producer and zstd are
  overlapped. Extraction uses parallel workers and a smaller archive, but raw
  syscall throughput is close to GNU tar on ext4/overlayfs.
- The archive size is smaller than upstream because upstream emits a PAX header
  per entry; this is valid but not byte-identical.
