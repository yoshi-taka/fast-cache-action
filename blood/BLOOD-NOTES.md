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
- `extract_tar_parallel` batches file jobs (up to 16 MiB) and writes each
  batch with `par_for`. Correctness is covered by a test.
- It does not pay: on a 200 MiB restore the streaming sequential path took a
  0.65 s median and the buffered parallel-write path 0.62 s (release build,
  local mock). zstd decode and tar parsing are sequential and dominate; the
  file writes are not the bottleneck. Real gains need fragment-level workers
  (what the original does with child processes) or a decode -> worker
  pipeline, not parallel writes.
- `blood test --release` runs the tests at -O3, but `dbg` is stripped in
  release builds - use asserts with value diffs for measurement output.

## Verification workflow

- Inner loop: `blood test`. Finish gate: `blood check` + `blood lint`
  (+ `blood build` for the entry point).
- `blood test --fuzz 5s` fuzzes seeded property tests; `--seeds` sweeps them.
- CI matrix (`.github/workflows/blood.yml`): install Blood, start the local
  cache/TLS mock (`bench/mock-server.ts`), then test/check/lint/build on
  Ubuntu and macOS, plus a composite-action job and a non-blocking Windows
  probe. Windows has no Blood release archive today.
