# Formal compatibility and safety checks

These models are deliberately small and are paired with executable tests. They
answer different questions from the unit/integration suite.

| Tool  | Model                         | Question                                                                                                                                                                                                         | Why it matters here                                                                                                                                      |
| ----- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Z3    | `z3/version.smt2`             | Is the cache-version component sequence identical to upstream for every path list, compression method and platform?                                                                                              | A one-component difference is a silent cache miss. The model also shows the Windows `windows-only` component is observable.                              |
| Z3    | `z3/tar_padding.smt2`         | Is tar padding in `[0, 511]` and block aligned? Does a `size % 512` bug get detected?                                                                                                                            | Off-by-one padding would turn data into a header.                                                                                                        |
| Alloy | `alloy/path_safety.als`       | Can an archive-created symlink be used as a parent to write outside an allowed root? Does a lexical prefix check alone stop `..`?                                                                                | Bounded model of the lexical/symlink-ancestor policy; it does not model pre-existing symlinks, hardlinks, cache invalidation, metadata writes or TOCTOU. |
| TLA+  | `tla/TarParser.tla`           | Does the parser consume header/data/padding exactly once and never start a header mid-entry?                                                                                                                     | Streaming state machines are where truncation and desync bugs live.                                                                                      |
| TLA+  | `tla/CacheLifecycle.tla`      | Are `CACHE_KEY`, `cache-hit`, save-on-exact-hit, lookup-only and fail-on-cache-miss invariants preserved?                                                                                                        | These are the observable `actions/cache` lifecycle semantics.                                                                                            |
| TLA+  | `tla/ExtractLinks.tla`        | Can a hardlink source resolve through a symlink to an inode outside the allowed roots? The unsafe config checks only when the entry is parsed; the safe one rechecks at link time and still allows inside links. | Tar hardlinks are created at the end, after every symlink entry.                                                                                         |
| TLA+  | `tla/StreamOrdering.tla`      | Do dependent extraction operations execute in archive order, are independent ones order-insensitive, is a segment never reused while in flight, and can backpressure deadlock before completion?                 | The batched streaming engine overlaps writes with synchronous mkdir/symlink/link operations.                                                             |
| TLA+  | `tla/HardlinkScheduler.tla`   | Can a retried earlier hardlink overwrite a target already written by a later duplicate, and are conflicting hardlinks ever resolved concurrently?                                                                | Deferred hardlinks resolve at the end, and a missing source pushes an entry to the next pass; archive order must still decide duplicate targets.         |
| TLA+  | `tla/SegmentPool.tla`         | Are segment ownership, double free, the memory budget, head-range progress, reclamation on failure and deadlock freedom all maintained while ranges are received and consumed?                                   | The HTTP segment pool hands memory between network and extractor.                                                                                        |
| TLA+  | `tla/SegmentPoolBuggy.cfg`    | Does the same model without a head reservation starve the head range?                                                                                                                                            | Shows `HeadProgress` is not vacuous.                                                                                                                     |
| TLA+  | `tla/StreamOrderingBuggy.cfg` | Does the same model with the stripe drain removed produce a counterexample?                                                                                                                                      | Shows the ordering invariants are not vacuous.                                                                                                           |
| TLA+  | `tla/RangeWindow.tla`         | With a bounded window, out-of-order responses and a blob that changes between requests, are blocks delivered in order and never mixed from two versions? Does a mismatch fail closed?                            | `ranges.ts` relies on `If-Match` plus ordered delivery for correctness.                                                                                  |

Run:

```sh
bun run formal
```

The tools are downloaded into `formal/tools/` (ignored by git) and need
OpenJDK plus `z3` on `PATH`.

## Scope

- The Z3 version proof assumes SHA-256 is collision resistant and that equal
  component strings produce equal digests. It proves the preimage equality.
- Alloy searches a bounded universe of 3 paths/components. It can find security
  counterexamples, but "no counterexample" is not an unbounded proof.
- TLC explores the complete state graph for the configured small constants.
  `TarParser` uses entries up to 7 bytes; the 512-byte alignment law is checked
  separately with Z3 and by compatibility tests against GNU/BSD tar.
- TLA+ lifecycle constants model one primary key and one restore key; the real
  action additionally limits the key count to 10 and validates length/commas,
  which is covered by unit tests.
- `ExtractLinks` abstracts two hardlink sources `s/f` through one component
  that can be a real directory or a symlink pointing inside or outside.
  `ExtractLinksUnsafe` is expected to violate `Contained` (TLC reports it),
  while `ExtractLinksSafe` must not. It models the hardlink-source policy, not
  the filesystem. The extractor additionally requires a regular-file source
  (rejecting symlink/hardlink-relocation tricks), verifies `(dev, ino)` after
  linking, and has executable regressions in `test/security.test.ts`.
  Concurrent path-component swaps during path-based Node syscalls remain a
  documented trusted-runner limitation (§Security in
  `docs/architecture.md`); the model does not prove their absence.
- `RangeWindow` models at most four blocks and a window of two. It checks
  delivery order, version consistency and fail-closed behavior, not HTTP
  retries or timeouts, which are covered by `test/ranges.test.ts`.
- `HardlinkScheduler` models four hardlink entries with abstract
  one-component paths, a concurrency bound of two, and source presence only.
  It checks that conflicting entries never resolve concurrently and that each
  target ends up owned by the highest archive rank. It does not model inode
  contents, symlink resolution, link errors, or the filesystem; the regression
  tests in `test/hardlink.test.ts` cover the implementation.

## How StreamOrdering maps to the implementation

| Model            | Code                                                                                                                                                                                                                                                                                                                             |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NoReuse`        | `release_segment` returns a segment only when its refcount reaches zero; parser and batch each hold a reference.                                                                                                                                                                                                                 |
| `DependentOrder` | `order_enter`/`order_leave` around batched writes, `order_drain` before symlink creation and on repeated paths, and hardlink resolution after every writer joins. The production JS extractor implements the equivalent drain in `reader.ts` (`drainPendingFiles` before symlink replacement, hardlinks resolved after writers). |
| `Finished`       | Directory metadata is applied last-wins after the join, mirroring the sequential archive semantics.                                                                                                                                                                                                                              |
| Deadlock check   | The bounded batch ring plus the segment pool is exactly the backpressure the model exercises.                                                                                                                                                                                                                                    |

`DrainStripe = FALSE` in `StreamOrderingBuggy.cfg` is the negative control.

## Bugs these models/tests found during development

- The PAX extended header was emitted with type `0` instead of `x`, so system
  tar treated `PaxHeaders/...` as a regular file. Caught by the system-tar
  compatibility test; the parser model explains why the following header must
  be interpreted as metadata first.
- Symlink mtimes were not restored, because `symlink()` does not apply times.
  Caught by the randomized round-trip test; fixed with `lutimes`.
- A per-file promise chain allowed a file handle to be closed while another
  chunk was still being written (EBADF). Replaced with a per-job write chain
  and a fixed read-ahead queue.
- The parser copied every decompressed chunk when a header straddled a chunk
  boundary. Now only the 512-byte header is stitched, which removed the
  multi-hundred-MB allocator spike.
- `AzureBlockSink` uploaded the whole 4 MiB block buffer for the final partial
  block, appending uninitialised bytes and making the finalized size disagree
  with the archive. Caught by the block-upload test; fixed by slicing to the
  used length.
- Every zstd backpressure wait added a `once("error")` listener that was never
  removed. The real-service 6 MiB e2e produced `MaxListenersExceededWarning`;
  fixed with an explicit drain/error cleanup helper.
- The drain wait could miss a `drain` event emitted before the listener was
  attached. Exposed by the worker-thread write pool; fixed by checking
  `writableNeedDrain` at attach time and after the current turn.
- Deferred hardlink replay could undo later archive entries: a retried
  hardlink whose source appeared later overwrote a duplicate target already
  written by a later entry, and a queued hardlink overwrote a later regular
  file at the same target. Found while building the `HardlinkScheduler` model;
  fixed by ranking duplicate targets across passes and superseding queued
  links when a later entry writes the target, with regression tests.
- Security regressions were found by direct executable tests rather than the
  bounded models: a cached inside symlink replaced by an archive symlink could
  bypass `symlinkParents`; directory metadata followed a replaced symlink;
  pre-existing hardlinks were truncated in place; and hardlink sources that
  were symlinks could relocate on creation. These now have deterministic
  regression tests in `test/security.test.ts`; external concurrent TOCTOU
  remains a documented limitation of path-based Node syscalls.
