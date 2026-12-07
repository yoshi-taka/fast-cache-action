#!/usr/bin/env bash
# Tune Linux dirty writeback for disposable benchmark containers.
#
# This does NOT make writes durable faster. It keeps the pages dirty so the
# kernel does not start background writeback while a large tree is being
# extracted. Only use it for benchmarks or for ephemeral CI workspaces where
# the files are consumed by later steps in the same container.
set -euo pipefail

if [ "$(uname -s)" != "Linux" ]; then
    echo "tune-linux.sh: not Linux, skipping" >&2
    exit 0
fi

DEFAULT_CENTISECS="${FAST_CACHE_DIRTY_EXPIRE_CENTISECS:-60000}"
WRITEBACK_CENTISECS="${FAST_CACHE_DIRTY_WRITEBACK_CENTISECS:-0}"
DIRTY_BACKGROUND_BYTES="${FAST_CACHE_DIRTY_BACKGROUND_BYTES:-2147483648}"
DIRTY_BYTES="${FAST_CACHE_DIRTY_BYTES:-4294967296}"

echo "before:"
sysctl vm.dirty_expire_centisecs vm.dirty_writeback_centisecs \
    vm.dirty_background_bytes vm.dirty_bytes 2>/dev/null || true

sudo sysctl -w "vm.dirty_expire_centisecs=${DEFAULT_CENTISECS}" >/dev/null
sudo sysctl -w "vm.dirty_writeback_centisecs=${WRITEBACK_CENTISECS}" >/dev/null
# Bytes take precedence over the ratio knobs when non-zero.
sudo sysctl -w "vm.dirty_background_bytes=${DIRTY_BACKGROUND_BYTES}" >/dev/null
sudo sysctl -w "vm.dirty_bytes=${DIRTY_BYTES}" >/dev/null
ulimit -n 65536 || true

echo "after:"
sysctl vm.dirty_expire_centisecs vm.dirty_writeback_centisecs \
    vm.dirty_background_bytes vm.dirty_bytes
