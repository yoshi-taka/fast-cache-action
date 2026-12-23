# Blood notes

What we learned porting fast-cache-action to Blood 0.0.19. Errors are the
compiler's own wording where quoted.

## Project setup

- `blood new app --lib` makes `package.blood` + `lib.blood`. A manifest needs
  only `name`; `entry: "pkg.fn"` is what `blood run` / `blood build` execute.
- `blood pkg add tar http` prints the exact `Dep` lines and any `Grant`s to
  paste into `package.blood`; then `blood pkg lock`. On a clean checkout
  (CI) you also need `blood pkg fetch` before `blood test`/`build`.
- `test_deps` are not visible to the entry point, and `*_tests.blood` files
  are excluded from builds: helpers used by both must live in a normal file.
- `blood-lint.json` at the manifest root: `{"allow": ["unwired_export", "silent_catch"]}`
  (rule codes from the finding, e.g. `unwired_export`). Unknown codes are a
  hard config error.
- The store lives in `.blood/` (gitignored by `blood new`). A fresh store
  run (`blood --db "$(mktemp -d)/store" test`) is a good check that nothing
  depends on cached results.

## Language gotchas

- Generics use angle brackets: `Option<str>`, `Vec<u8>` - `Option[str]` is a
  parse error. `Option`/`Vec`/`Map`/`Set`/`Ordering`/`NotFound` resolve bare.
- `let` is mutable by default; there is no `let mut`. `mut` appears only on
  parameters and at call sites, and a dot call supplies the receiver's `mut`
  itself (`v.push(x)`).
- Parameters are read borrows. Returning a read parameter or a payload of one
  needs `.clone()`; returning a slice view of a local is `view_escapes`.
- A `move` parameter at a call site: write `move` explicitly (`t.close(move t)`).
  `mut` is automatic in dot calls but `mut` arguments still need `mut arg` in
  the call.
- `defer f(move x)` registers cleanup: `x` stays usable until scope exit (this
  is how `Call.execute` closes a `BodyHandle` after reading it).
- Linear values (`std.os.Fd`, `BodyHandle`) must be consumed on every exit
  path, including `?`: use `defer close_quiet(move fd)` right after opening.
- A failing tail expression needs `?` to propagate; without it the failure is
  "not handled here" even when the `fails` row lists it.
- `catch` must cover every failure or end with `_ => ?`; each arm must produce
  the expression's type; enum errors cannot be matched with `{ .. }` (name a
  variant, bind, or use `_`).
- `requires`/`ensures` clauses must be pure and total. `r.len()` and
  `r.starts_with(..)` work; `contains`/`count` are rejected as
  `totality_violation`.
- `try` in a `match` scrutinee is a syntax error: `let r = try f()` first.
- Match guards, `for ... else`, and `break value` work as expected.
- Strings have no `+`: use interpolation (`"$a/$b"`, `"${x + 1}"`) or
  `push`. `$name` reads the longest identifier; `$e.value` interpolates `e`
  then literal `.value` - write `${e.value}`.
- Action input env names keep dashes: `INPUT_RESTORE-KEYS`,
  `INPUT_FAIL-ON-CACHE-MISS`, while `enableCrossOsArchive` becomes
  `INPUT_ENABLECROSSOSARCHIVE` (only spaces become underscores).
- `std.os.args()` does not include the program name: `args()[0]` is the first
  action argument.
- A missing return type defaults to `()` - the symptom is a later
  "expected `[u8]`, found `()`" in the caller. Read `--all-errors` output
  first to find the real cause.

## std and packages

- **Fs**: `read`, `read_text`, `write`, `list`, `stat`, `lstat`, `exists`,
  `make_dir_all`, `remove_tree`, `open`/`open_os`, `open_mode_os`,
  `read_exact_at`, `write_all`, `close`, `close_quiet`, `read_link`, `link_os`,
  `symlink`, `set_times[_nofollow|_fd]`, `create_dir_mode[_os]`, `copy_file`.
  `std.sys.Stat` exposes `kind`, `len`, `modified.ns`, `inode`, `dev`,
  `mode`; `DirEntry` exposes `name`, `kind`, `hidden`.
- **Files**: `std.os.read_file` and `Fd.read` need `std.os.Libc`, which a
  package can only provide with an FFI capability. `read_exact_at` is on the
  Fs service and needs no Libc - prefer it for chunked reads.
- **tar**: writer lifecycle `begin_entry` → `write_data`/`write_entry` →
  `end_entry` → `finish`; appending file bytes to the output buffer by hand is
  an `EntryUnderrun`. Reader: `push` chunks, `finish`, then `next()` yields
  `Entry`/`Data`/`EntryEnd`/`End`/`NeedMore`.
- **zstd**: `Encoder.push` never fails; `finish` flushes. `Decoder` defaults
  to `max_out = 64 MiB` (`DEFAULT_MAX_OUT`) - pass
  `DecodeOptions { max_out: ... }` for big archives. `push_bounded` may
  consume only part of its input: keep the remainder for the next call.
- **gzip**: one-shot `compress` / `decompress(input, max_out)`.
- **http**: `ClientRequest.get/post/...` builders with `with_header`,
  `with_bearer`, `with_json_body`, `with_bytes_body`, `with_max_response_bytes`
  (default 8 MiB!). `Call.execute` buffers; `Call.open` + `Call.read_body`
  streams. `Client.Reactor(config)` with `allow_http` / `allow_private_ips`,
  `Client.Redirects(config)` to follow redirects (the results service 307s),
  `HostLookup` as `LiteralLookup` or `DnsLookup`, and `Call.Loopback` for
  zero-socket tests against an `App` layer.
- **TLS**: `std.sys.Host` includes `TlsRoots.Live`; a local self-signed test
  root goes in with `provide { std.sys.TlsRoots.Test }` and
  `TlsRoots.Test.set_pem(pem)`.
- **test**: `std.r#test.TempDir` (raw identifier because `test` is a keyword)
  needs `Env` + `Fs`; `provide { std.sys.MemFs }` gives an in-memory Fs.
- **json**: `std.json.Cursor` walks camelCase fields without a struct;
  `@derive(std.Json)` maps exact field names.
- **enc**: `std.enc.base64_str(bytes, .Standard)`, `Bytes.push_hex`,
  `std.enc.Case.Lower`.
- **verify**: implement `verify.Model<S, A>` (`init`, `actions`, `step`,
  `check`), then `verify.spec<M, S, A>(m).try_explore(.{ name: "..." })` and
  match on `Proof.Proved/Violated/Bounded/Sampled/Unknown`. Property tests:
  `verify.property(seed:, trials:) { mut t => ... }` or a `test "..." (seed: u64, mut random: std.Tape)`.
- **perf**: `std.perf.Bencher` with `while b.step() {}` in `pub fn bench_*`;
  `blood bench --samples 7 --warmup-ms 200 --min-ms 100`.

## GitHub Actions specifics

- `ACTIONS_RESULTS_URL`, `ACTIONS_RUNTIME_TOKEN`, `ACTIONS_CACHE_URL` and
  friends are injected into **JS actions**, not into shell steps. A thin
  `node24` shim that spawns the binary is the way to get both the service
  environment and a post step.
- Composite actions cannot have post steps: saving has to be its own step.
- The cache service expects `Authorization: Bearer <runtime token>` on
  Twirp/v1 calls; the signed blob URLs are unauthenticated.
- The v2 service answers Twirp calls with a 307 first: follow redirects.
- `package.lock` in a fresh checkout needs `blood pkg fetch`.

## Parallelism experiment

- `std.tasks.par_for(items, f)` / `par_map` need `std.tasks.Tasks`; the
  closure has no `fails` row, so a worker must handle errors itself (return a
  value, or swallow with a named catch). Workers reach only `shareable`
  services: `std.sys.Fs` is shareable, `std.os.Libc` is not.
- **`std.sys.Fs.write` has a big per-call cost on the real filesystem.**
  Writing 100 4 KiB files took 1122 ms with `Fs.write`, but 31 ms with
  `open_mode_os` + `write_all` + `close` and 31 ms with `write_atomic`.
  Prefer `write_atomic` for whole-file writes and a held fd for streaming or
  batched writes. Extracting 4096 files (200 MiB) dropped from 48 s to 1.4 s
  by switching.
- Restore breakdown on a 200 MiB entry (release, local mock): download
  ~180 ms, zstd decode ~170 ms, tar parse ~20 ms, extraction ~430 ms
  sequential / ~340 ms with parallel batch writes.
- `extract_tar_parallel` batches file jobs (16 MiB) and writes them with
  `par_for`. It wins ~20% on extraction alone, but end-to-end through the CLI
  it is a wash (0.90 s vs 0.87 s median restore): the writes are no longer the
  bottleneck once `Fs.write` is avoided.
- **Overlapped uploads (adopted).** `save_stream_overlapped_v1` compresses in
  the main task and sends `UploadPart { offset, data }` over a bounded
  `std.sync.Channel` to forked uploaders; parts are keyed by offset so the
  uploaders can run out of order. Each fork bridges the non-shareable `Call`
  with `provide { http.Call.FromClient }` (needs the shareable `Client`).
  With 10 ms of simulated latency per upload, an 8 MiB tree took 508 ms
  sequentially and 141 ms with 4 workers (3.6x). The CLI's v1 save uses it.
- Channel ownership: `Channel` is linear. Keep it in the enclosing function,
  pass it to forks by read borrow, join every task inside a `scope`, then
  `Channel.release(move ch)` after the scope - releasing while a fork's
  borrow is live is `live_view`.
- **Framed parallel restore** (`src/framed.blood`): the tar stream is cut at
  entry boundaries into independent zstd frames, each preceded by a zstd
  skippable frame carrying its compressed length (standard decoders skip it).
  `restore_framed_v1` parses frames from the body stream and extracts them in
  `workers` forked tasks. It is correct but in-process workers show no
  speedup (64 MiB: 345 ms with one worker, 332 ms with four): `std.sys.Fs`
  writes serialize within one process. A frame can only split between
  entries, so one huge file stays one frame.
- **Child processes** are possible from app code: build
  `std.sys.Command { program, args, cwd, stdout: .Null, stderr: .Null, timeout_ns: 0 }`
  and call `std.sys.Process.run` (shareable, in `Host`). For long-lived
  workers, `std.sys.spawn_io(cmd, std.sys.SpawnOptions.piped())` returns an
  `IoChild` with `write_all`/`read_stdout_some`/`close_stdin`/`wait`, and
  `std.sys.Process.self_path()` is the running binary.
- **Persistent worker processes** (`restore_framed_workers`): one
  `self extract-frames <root>` child per worker, fed length-prefixed frames
  over stdin and acked over stdout - the original's worker shape without its
  ring buffer. It is still slower here: 64 MiB restore 0.07 s in-process vs
  0.20 s with 4 workers; 128 MiB 0.14 s vs 0.39 s. Child startup and pipe
  round-trips outweigh the extraction, and `Fs` already serializes writes.
  Process parallelism only pays for archives far larger than this disk can
  hold; the 2x gap to Bun is the native zstd decoder and its async I/O, not
  process count.
- **Overlapped restore pipeline** (`restore_stream_pipelined`, adopted for
  the v2 CLI restore with depth 2): the main task downloads and decodes while
  a forked task parses the tar and writes, connected by a bounded channel.
  1000 small files: 128 ms sequential vs 112 ms pipelined; at ~27 MiB,
  171 ms vs 142 ms (~17%). A fork closure cannot capture a live extractor
  (`worker_violation`: parallel callbacks can only read captures), so the
  worker creates its own state inside the fork.
- `blood test --release` runs the tests at -O3, but `dbg` is stripped in
  release builds - use asserts with value diffs or `std.sys.Stdio.eprintln`
  for measurement output.

## FFI and native libraries

- Declare it in the manifest: `ffi: Ffi { symbols: ["ZSTD_*"], macos: Link { c_sources: [...], include_dirs: [...], c_flags: [...] }, linux: Link { ... } }`.
  `lib_dirs` must stay inside the package, but C sources can be vendored:
  `blood/vendor/zstd` holds the decompress-only zstd sources (common +
  decompress + headers from the 1.6.0 release tarball), built by Blood's own
  clang invocation, so there is no system libzstd dependency. Include the
  `zstd.h`/`zstd_errors.h` from the library root too: `error_private.h`
  includes `../zstd_errors.h`.
- Declare the C functions as an `extern service` and provide it at a root:
  `extern service NativeZstd { fn decompress(mut dst: [u8], src: [u8]) -> u64
  = "ZSTD_decompress" }` then `provide { NativeZstd } { .. }` in a test or
  `main`. `[T]` passes `(ptr, size_t)`; `mut [u8]` is the writable buffer.
- `std.Vec.zeroed_u8(n)` makes a sized destination buffer.
- Measured: decoding is only ~1.1-1.5x faster than std's decoder on mixed
  content (10 decodes of 32 MiB: 63 ms vs 68 ms), so the native decoder is
  not where the 2x gap to Bun comes from.

## Upstream issues

What this port ran into, and what was filed on `anomalyco/blood`:

- **Filed**: #2192 - a test propagating an error from a two-error union prints
  `unknown (tag 1)` instead of the error's name.
- **Filed**: #2196 - `std.sys.Fs.write` is durable (`fsync`) but undocumented.
  Measured per 100 4 KiB files: `write` 1045 ms, `write_durable(.Stable)`
  1066 ms, `write_durable(.Ordered)` 653 ms, `write_atomic` 49 ms,
  `open` + `write_all` + `close` 35 ms. The name that sounds safest
  (`write_atomic`) is the fast one, and `write` is the durable one - atomic
  and durable are different things.
- **Already upstream** (not filed again): #1171 (`match try f() { .. }` is a
  syntax error) and #1744 (`blood test --release` strips `dbg` without the
  warning).
- **Filed**: #2211 - `ensures` rejects `contains`/`count` with
  `totality_violation` while `len`/`starts_with` are accepted, although
  `contains` is a public total fn (no `fails` row).
- **Filed**: #2213 - `blood run FILE.blood` ignores the enclosing package's
  dependencies (the file is compiled as a standalone `main.blood` that sees
  only `std`).
- **Filed**: #2218 - `catch` cannot match an enum error type as a whole
  (`Parse { .. }` is `unsupported_pattern` for enums, unlike struct errors),
  so callers must enumerate every variant or fall back to `_`.
- **Filed**: #2221 - large downloads/decodes fail on hidden defaults
  (`http max_response_bytes` 8 MiB, zstd `max_out` 64 MiB) with a generic
  error that does not name the limit or the option.
- **Filed**: #2257 - `unwired_export` fires on every public fn of a library;
  the global allow also silences it for the entry (feature request).
- **Drafted, not filed**: `push_bounded` may leave input unconsumed and the
  tuple is easy to discard. `std.hash` has no SHA-256 but `std.crypto.sha256`
  covers it - not worth an issue.

## Verification workflow

- Inner loop: `blood test`. Finish gate: `blood check` + `blood lint`
  (+ `blood build` for the entry point).
- `blood test --fuzz 5s` fuzzes seeded property tests; `--seeds` sweeps them.
- CI matrix (`.github/workflows/blood.yml`): install Blood, start the local
  cache/TLS mock (`bench/mock-server.ts`), then test/check/lint/build on
  Ubuntu and macOS, plus a composite-action job and a non-blocking Windows
  probe. Windows has no Blood release archive today.
