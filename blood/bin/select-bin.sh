#!/usr/bin/env bash
# Prints the release binary for this platform, or explains why it is unsupported.
# Blood builds for macOS arm64 and Linux x86_64/arm64 (Windows is experimental).
set -euo pipefail
os=$(uname -s)
arch=$(uname -m)
case "$os-$arch" in
    Darwin-arm64) echo "fast-cache-macos-arm64" ;;
    Linux-x86_64) echo "fast-cache-linux-x86_64" ;;
    Linux-aarch64) echo "fast-cache-linux-arm64" ;;
    *)
        echo "unsupported platform: $os-$arch (supported: macOS arm64, Linux x86_64/arm64)" >&2
        exit 1
        ;;
esac
