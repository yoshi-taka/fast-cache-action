#!/usr/bin/env bash
# Formal checks used to supplement the executable tests.
#
# Z3:      cache-version preimage and tar padding/byte accounting
# Alloy:   symlink-ancestor and dot-dot path safety
# TLA+:    tar parser state machine and save/restore lifecycle invariants
#
# The models are bounded/compositional, not a proof of the whole program.
# Each is paired with a conformance test in test/ that runs the real code.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
cd "$here"

JAVA="${JAVA:-java}"
if ! "$JAVA" -version >/dev/null 2>&1; then
    if [ -x /opt/homebrew/opt/openjdk/bin/java ]; then
        JAVA=/opt/homebrew/opt/openjdk/bin/java
    else
        echo "java not found; install OpenJDK to run Alloy/TLA+" >&2
        exit 2
    fi
fi

if ! command -v z3 >/dev/null 2>&1; then
    echo "z3 not found; brew install z3" >&2
    exit 2
fi

mkdir -p tools
if [ ! -f tools/alloy.jar ]; then
    echo "downloading Alloy..." >&2
    curl -L --fail -o tools/alloy.jar \
        https://github.com/AlloyTools/org.alloytools.alloy/releases/download/v6.2.0/org.alloytools.alloy.dist.jar
fi
if [ ! -f tools/tla2tools.jar ]; then
    echo "downloading TLA+ tools..." >&2
    curl -L --fail -o tools/tla2tools.jar \
        https://github.com/tlaplus/tlaplus/releases/latest/download/tla2tools.jar
fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

fail=0
check_line() {
    local file="$1" expected="$2" line="$3" text="$4"
    if [ "$line" != "$expected" ]; then
        echo "FAIL: $file expected '$expected', got '$line' ($text)" >&2
        fail=1
    else
        echo "ok: $file -> $line"
    fi
}

echo "== Z3 =="
(cd z3 && z3 version.smt2) > "$tmp/version.out" || true
check_line "version.smt2 (equality)" "unsat" "$(sed -n '1p' "$tmp/version.out")" ""
check_line "version.smt2 (windows-only sensitivity)" "sat" "$(sed -n '2p' "$tmp/version.out")" ""

(cd z3 && z3 tar_padding.smt2) > "$tmp/padding.out" || true
check_line "tar_padding.smt2 (correct padding)" "unsat" "$(sed -n '1p' "$tmp/padding.out")" ""
check_line "tar_padding.smt2 (buggy padding found)" "sat" "$(sed -n '2p' "$tmp/padding.out")" ""
check_line "tar_padding.smt2 (16 MiB metadata aligned)" "unsat" "$(tail -n 1 "$tmp/padding.out")" ""

echo "== Alloy =="
rm -rf path_safety
"$JAVA" -jar tools/alloy.jar exec alloy/path_safety.als > "$tmp/alloy.out" 2>&1 || {
    cat "$tmp/alloy.out" >&2
    exit 1
}
grep -q 'check NoSymlinkEscape.*UNSAT' "$tmp/alloy.out" || {
    echo "FAIL: Alloy found a symlink escape" >&2
    fail=1
}
grep -q 'check NaiveCheckFails.*SAT' "$tmp/alloy.out" || {
    echo "FAIL: Alloy did not produce the expected naive-check counterexample" >&2
    fail=1
}
grep -q 'check PrefixRejectsDotDot.*SAT' "$tmp/alloy.out" || {
    echo "FAIL: Alloy did not produce the expected dot-dot counterexample" >&2
    fail=1
}
grep -E '^0[0-9]\.' "$tmp/alloy.out" | sed 's/^/  /'

echo "== TLA+ =="
"$JAVA" -cp tools/tla2tools.jar tlc2.TLC -config tla/TarParser.cfg tla/TarParser.tla > "$tmp/parser.out" 2>&1 || {
    cat "$tmp/parser.out" >&2
    exit 1
}
grep -q 'No error has been found' "$tmp/parser.out" || {
    echo "FAIL: TLC found a TarParser invariant violation" >&2
    fail=1
}
# The unsafe policy must produce the escape counterexample; the recheck must not.
set +e
"$JAVA" -cp tools/tla2tools.jar tlc2.TLC -config tla/ExtractLinksUnsafe.cfg tla/ExtractLinks.tla > "$tmp/links-unsafe.out" 2>&1
unsafe_code=$?
set -e
if [ "$unsafe_code" -eq 0 ] || ! grep -q 'Invariant Contained is violated' "$tmp/links-unsafe.out"; then
    echo "FAIL: ExtractLinks (unsafe) did not find the expected hardlink escape" >&2
    cat "$tmp/links-unsafe.out" >&2
    fail=1
else
    echo "  ExtractLinks (unsafe): Contained violated as expected"
fi
"$JAVA" -cp tools/tla2tools.jar tlc2.TLC -config tla/ExtractLinksSafe.cfg tla/ExtractLinks.tla > "$tmp/links-safe.out" 2>&1 || {
    cat "$tmp/links-safe.out" >&2
    exit 1
}
grep -q 'No error has been found' "$tmp/links-safe.out" || {
    echo "FAIL: TLC found an ExtractLinks invariant violation with the link-time recheck" >&2
    fail=1
}
echo "  ExtractLinks (safe): $(grep -o '[0-9]* distinct states found' "$tmp/links-safe.out" | head -1)"
"$JAVA" -cp tools/tla2tools.jar tlc2.TLC -config tla/RangeWindow.cfg tla/RangeWindow.tla > "$tmp/ranges.out" 2>&1 || {
    cat "$tmp/ranges.out" >&2
    exit 1
}
grep -q 'No error has been found' "$tmp/ranges.out" || {
    echo "FAIL: TLC found a RangeWindow invariant violation" >&2
    fail=1
}
echo "  RangeWindow: $(grep -o '[0-9]* distinct states found' "$tmp/ranges.out" | head -1)"
"$JAVA" -cp tools/tla2tools.jar tlc2.TLC -config tla/StreamOrdering.cfg tla/StreamOrdering.tla > "$tmp/ordering.out" 2>&1 || {
    cat "$tmp/ordering.out" >&2
    exit 1
}
grep -q 'No error has been found' "$tmp/ordering.out" || {
    echo "FAIL: TLC found a StreamOrdering invariant violation" >&2
    fail=1
}
echo "  StreamOrdering: $(grep -o '[0-9]* distinct states found' "$tmp/ordering.out" | head -1)"
# Skipping the drain must be caught: otherwise the invariant checks nothing.
set +e
"$JAVA" -cp tools/tla2tools.jar tlc2.TLC -config tla/StreamOrderingBuggy.cfg tla/StreamOrdering.tla > "$tmp/ordering-buggy.out" 2>&1
buggy_code=$?
set -e
if [ "$buggy_code" -eq 0 ] || ! grep -q 'Invariant DependentOrder is violated' "$tmp/ordering-buggy.out"; then
    echo "FAIL: StreamOrdering without the drain did not produce the expected counterexample" >&2
    cat "$tmp/ordering-buggy.out" >&2
    fail=1
else
    echo "  StreamOrdering (no drain): DependentOrder violated as expected"
fi
"$JAVA" -cp tools/tla2tools.jar tlc2.TLC -config tla/HardlinkScheduler.cfg tla/HardlinkScheduler.tla > "$tmp/hardlink.out" 2>&1 || {
    cat "$tmp/hardlink.out" >&2
    exit 1
}
grep -q 'No error has been found' "$tmp/hardlink.out" || {
    echo "FAIL: TLC found a HardlinkScheduler invariant violation" >&2
    fail=1
}
echo "  HardlinkScheduler: $(grep -o '[0-9]* distinct states found' "$tmp/hardlink.out" | head -1)"
# Without the retry guard an earlier duplicate target overwrites a later one.
set +e
"$JAVA" -cp tools/tla2tools.jar tlc2.TLC -config tla/HardlinkSchedulerBuggy.cfg tla/HardlinkScheduler.tla > "$tmp/hardlink-buggy.out" 2>&1
hardlink_code=$?
set -e
if [ "$hardlink_code" -eq 0 ] || ! grep -q 'Invariant TargetOrder is violated' "$tmp/hardlink-buggy.out"; then
    echo "FAIL: HardlinkScheduler without the retry guard did not overtake a later duplicate" >&2
    cat "$tmp/hardlink-buggy.out" >&2
    fail=1
else
    echo "  HardlinkScheduler (no retry guard): TargetOrder violated as expected"
fi
"$JAVA" -cp tools/tla2tools.jar tlc2.TLC -config tla/SegmentPool.cfg tla/SegmentPool.tla > "$tmp/segment.out" 2>&1 || {
    cat "$tmp/segment.out" >&2
    exit 1
}
grep -q 'No error has been found' "$tmp/segment.out" || {
    echo "FAIL: TLC found a SegmentPool invariant violation" >&2
    fail=1
}
echo "  SegmentPool: $(grep -o '[0-9]* distinct states found' "$tmp/segment.out" | head -1)"
# Without the head reservation the pool must starve the head range.
set +e
"$JAVA" -cp tools/tla2tools.jar tlc2.TLC -config tla/SegmentPoolBuggy.cfg tla/SegmentPool.tla > "$tmp/segment-buggy.out" 2>&1
segment_code=$?
set -e
if [ "$segment_code" -eq 0 ] || ! grep -q 'Invariant Balanced is violated' "$tmp/segment-buggy.out"; then
    echo "FAIL: SegmentPool without the epoch check did not double free" >&2
    fail=1
else
    echo "  SegmentPool (no epoch check): Balanced violated as expected"
fi
for cfg in CacheLifecycle.cfg CacheLifecycle.read.cfg; do
    out="$tmp/lifecycle-${cfg%.cfg}.out"
    "$JAVA" -cp tools/tla2tools.jar tlc2.TLC -config "tla/$cfg" tla/CacheLifecycle.tla > "$out" 2>&1 || {
        cat "$out" >&2
        exit 1
    }
    grep -q 'No error has been found' "$out" || {
        echo "FAIL: TLC found a lifecycle invariant violation in $cfg" >&2
        fail=1
    }
    echo "  CacheLifecycle ($cfg): $(grep -o '[0-9]* distinct states found' "$out" | head -1)"
done
echo "  TarParser: $(grep -o '[0-9]* distinct states found' "$tmp/parser.out" | head -1)"

if [ "$fail" -ne 0 ]; then
    echo "formal checks failed" >&2
    exit 1
fi
echo "all formal checks passed"
