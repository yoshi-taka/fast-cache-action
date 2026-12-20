# Native save compression (E1–E4): ownership and reuse

Status: E1 is implemented behind `FAST_CACHE_NATIVE_COMPRESS=1`; the
real-service comparison (run 50532312666) did not give a stable save win over
the current PAX-D1 defaults, so E1 remains opt-in and is not the default.
E2 (upload buffer ownership and fixed-capacity pool) is implemented in the
upload sinks; E3–E4 are design only. Baseline is PAX-D1
(`pax-d1-baseline`).

## Goal and the structural problem

Save peak RSS is 0.65–0.80 GiB on a 2 GiB Go module cache, against
0.09–0.17 GiB for `actions/cache`. Measured on one host with
`bench/rss-tree.ts` (whole process tree, 50 ms sampling):

| configuration | tree MiB | wall |
|---|---:|---:|
| zstd child process (current) | 446 | 12.8 s |
| in-process zstd, 0 workers | 278 | 14.9 s |
| in-process zstd, 2–8 workers | 346–354 | 13.5–13.9 s |
| in-process, 0 workers + `gc(true)` every 128 MiB | 279 | 14.7 s |
| `zstd -T1` (child) | 397 | 12.6 s |

The 200 MiB target is not reachable by tuning the existing pipeline. E1 moves
compression into the native encoder so no JS zstd wrapper, no JS-side
compressed queue and no child process sit in the data path.

## Buffer roles

| Buffer | Owner | Lifetime | Contents |
|---|---|---|---|
| `out` (walkNext argument) | JS (`writer.ts`) | one `walkNext` call | segment-framed compressed bytes or fallback records; fresh per call so slices survive asynchronous compression/upload |
| `tarBuf` | native walker | whole walk | uncompressed tar stage between encoder and zstd |
| `zstdCtx` (CStream) | native walker | whole walk | zstd internal state, including a bounded window |
| JS slab | JS writer | whole save | headers and payloads for fallback entries |
| upload parts | upload sink | until the HTTP request settles | owned compressed chunks streamed directly as the request body |
| pooled upload blocks | upload sink | until the HTTP request settles | borrowed chunks copied into a fixed pool of `concurrency + 1` buffers |

Only one thread touches these in encode mode: native reader threads are
disabled when `encode` is set. There is no cross-thread sharing.

## Rules

1. **`out` is borrowed by native code for one call.** The native side never
   keeps a pointer to `out` after `walkNext` returns. JS owns it and may reuse
   it immediately.
2. **`tarBuf` is walker-owned.** Its contents survive across calls until the
   compressed output for them has been produced. It is never handed to JS.
3. **`zstdCtx` is walker-owned** and freed in `walkClose`, including after an
   error. It is never shared between walker handles.
4. **A segment is transferred, not shared.** In compress mode `walkNext`
   returns segments: tag 0 is compressed bytes, tag 1 is a fallback record.
   Each call writes into a fresh output buffer, so the yielded slices are
   owned by the save sink and are not overwritten by the next native call.
5. **Fallback input is borrowed for one call.** JS encodes a fallback entry in
   its slab and passes it to `walkCompressInput`; the native side reads it only
   during that call and retains nothing.
6. **Input reuse is independent of output delivery.** A `tarBuf` byte is
   reusable as soon as zstd has consumed it (`in.pos == in.size` for that
   call). Waiting for compressed output to drain would serialize the encoder
   behind the network for no safety benefit: zstd copies what it keeps into
   its own window.
7. **Output reuse is governed by references.** The save loop transfers
   owned chunks to the sink; `AzureBlockSink` and `ChunkUploadSink` keep the
   slices in a block and stream them as the request body, releasing them only
   after the HTTP request settles. Retries create a new stream over the same
   unmodified slices. An owned slice whose backing buffer is more than twice
   its length is compacted into its own exact-size buffer so a small slice
   cannot pin a large backing buffer. A borrowed caller's chunk is copied
   synchronously into a fixed-capacity pool block before `write()` resolves;
   those buffers return to the pool only after a successful request settles.
8. **Abnormal termination quarantines.** On error, abort or cancel, buffers
   with a live reference are dropped, never returned to a pool. A request is
   released only when its body stream has closed or been cancelled; if the
   server answers early and the runtime leaves the body stream unsettled, or
   if the request fails, the pooled block is quarantined rather than recycled.
   Repeated quarantines consume the fixed pool's capacity instead of growing
   it; once exhausted, another borrowed block acquisition fails rather than
   allocating without bound.
9. **Failure:** if zstd reports an error, the walker is marked failed; JS
   aborts the save. No partially compressed frame is uploaded as a complete
   one.

These rules exist because an earlier segment pool reused a buffer while a
writer still owned it. The invariant to test is rule 7: at most one owner per
buffer at any instant, and a generation counter on pooled buffers can assert it
in debug builds.

## Memory budget

Design allowances for a 200 MiB target, to be replaced by measurements as
each stage lands. The upload queue is the one that does not fit today.

| Component | Allowance | Current evidence |
|---|---:|---|
| Bun runtime baseline | 60 MiB | to measure with a no-op Bun process |
| walker, frames, paths | 8 MiB | bounded by depth and READ_WINDOW |
| `tarBuf` staging | 1 MiB | fixed capacity |
| zstd CStream context | 16 MiB | to measure; level 3, one thread |
| compressed output pool | 32 MiB | 8 × 4 MiB or 4 × 8 MiB |
| upload wait queue | 32 MiB | 4 MiB blocks × 8 in flight (32 MiB); was 192 MiB at 32 × 6 |
| PAX and entry metadata | 8 MiB | bounded by the pending window |
| slack | 43 MiB | |
| **total** | **200 MiB** | |

The upload sink was reduced from 32 MiB × 6 (192 MiB) to 4 MiB × 8
(32 MiB) in flight. E1 and the remaining stages still need to be measured
against this budget.

## E1 acceptance

Compare PAX-D1, E1 and `actions/cache` on etcd, terraform and prometheus:

- speed and peak tree RSS from `bench/rss-tree.ts`, same host and tree;
- compressed size and the digest of the decompressed tar;
- interoperability: the E1 archive restores with our extractor and with
  system tar;
- ownership under fault injection: delayed sink, connection reset, and
  cancellation. A buffer with a live reference must not be reused, and no
  partial frame may be committed.

E1 alone is enough if it reaches the memory target without losing save wins;
E2–E4 are only adopted for a measured gap.

Result (run 50532312666, mean of two rounds on etcd, terraform and prometheus):
PAX-D1 save 6,926 ms / restore 7,460 ms / save RSS 350 MiB; E1-fast
7,446 / 6,999 / 332 MiB; E1-balanced 7,366 / 7,888 / 279 MiB; E1-memory
11,066 / 8,087 / 238 MiB; `actions/cache` 12,650 / 14,656 / 155 MiB. E1-fast
won save only on terraform and lost overall; E1 stays opt-in.

## Integration with the framed save pipeline

This is the part that keeps E1 from being a local change. `createArchiveStream`
currently returns raw tar and the caller compresses it; the framed path
(`framed.ts`) compresses each fragment separately and writes skippable frame
headers. Native compression inside the walker produces compressed bytes, so
the layer that owns compression has to move:

- single-stream save: the writer returns compressed bytes and the caller skips
  its compressor;
- framed save: each fragment child compresses its own frame and the parent
  only concatenates frame headers and bodies.

Both are valid archives (concatenated zstd frames), but they change which
process owns compression and therefore which buffer budgets apply. E1 should
start with the single-stream path to validate the ownership model, then move
fragment compression if the memory result holds.

## Stages

- **E1**: zstd CStream in the walker, `tarBuf` staging, `walkCompressInput` for
  rare fallbacks. Measure wall and tree RSS against PAX-D1.
- **E2**: fixed-capacity upload buffer pool and owned-chunk streaming with
  explicit return after the HTTP request settles. Implemented for both upload
  sinks, independent of E1; local 256 MiB sink measurement cut median wall
  time 92 → 60 ms and max RSS 214 → 173 MiB (see `bench/README.md`).
- **E3**: the encode stream awaits the sink directly, so a stalled upload stops
  `walkNext` instead of filling a queue. This is mostly a property of E1's JS
  loop; verify it with a throttled local HTTP sink.
- **E4**: dedicated allocator for zstd context, tar stage and pooled upload
  buffers only. Adopt only if E1–E3 leave fragmentation or retention.

## Measurement

`bench/rss-tree.ts` for the whole tree, the native counters (`encodeNs`,
`readNs`, `openNs`, `fstatNs`, `pax`, `paxBytes`) for attribution, and the
archive digest after decompression to prove the output is unchanged. Every
stage compares against PAX-D1 on the same host and the same tree.
