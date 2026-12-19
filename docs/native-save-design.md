# Native save compression (E1–E4): ownership and reuse

Status: design, not implemented. Baseline is PAX-D1 (`pax-d1-baseline`).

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
| `out` (walkNext argument) | JS (`writer.ts`, one 1 MiB Buffer) | one `walkNext` call | segment-framed compressed bytes or fallback records |
| `tarBuf` | native walker | whole walk | uncompressed tar stage between encoder and zstd |
| `zstdCtx` (CStream) | native walker | whole walk | zstd internal state, including a bounded window |
| JS slab | JS writer | whole save | headers and payloads for fallback entries |
| upload buffers | upload sink | until the HTTP request settles | compressed bytes handed to the sink |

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
   JS owns the bytes in `out` until it copies or consumes them; the next
   `walkNext` may overwrite them.
5. **Fallback input is borrowed for one call.** JS encodes a fallback entry in
   its slab and passes it to `walkCompressInput`; the native side reads it only
   during that call and retains nothing.
6. **Reuse condition for `tarBuf`:** it is reset only when every byte has been
   consumed by zstd and all compressed output has been returned to JS.
7. **Reuse condition for any future pooled upload buffer (E2):** a buffer
   returns to the pool only after the sink's write promise has settled. A
   buffer is never in the pool and in use at the same time.
8. **Failure:** if zstd reports an error, the walker is marked failed; JS
   aborts the save. No partially compressed frame is uploaded as a complete
   one.

These rules exist because an earlier segment pool reused a buffer while a
writer still owned it. The invariant to test is rule 7: at most one owner per
buffer at any instant, and a generation counter on pooled buffers can assert it
in debug builds.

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
- **E2**: fixed-capacity upload buffer pool with explicit return after the
  sink write settles. Adopt only if E1 is already in and RSS drops.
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
