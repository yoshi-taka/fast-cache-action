#!/usr/bin/env bash
# Prepare, warm, reset, measure and verify one ecosystem cache for the
# release performance evaluation. Runs inside a disposable GitHub-hosted runner
# with bash (Git Bash on Windows). The exact action entry points are invoked by
# run.ts; this helper only manages the target repository and its toolchain.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
ECOSYSTEM="${ECOSYSTEM:?ECOSYSTEM is required}"
PLATFORM="${PLATFORM:-unknown}"

RUNNER_TEMP_RAW="${RUNNER_TEMP:-${TMPDIR:-/tmp}}"
if command -v cygpath >/dev/null 2>&1; then
  WORK="$(cygpath -u "$RUNNER_TEMP_RAW")"
else
  WORK="$RUNNER_TEMP_RAW"
fi

RUN_ROOT="${EVAL_RUN_DIR:-$WORK}"
CACHE="$RUN_ROOT/cache"
BUILD="$RUN_ROOT/build"
SETUP="$WORK/setup"
REPO="$WORK/work/repo"
RES="$RUN_ROOT/results"
METRICS_DIR="$RUN_ROOT/metrics"
LOGS="$RUN_ROOT/logs"
mkdir -p "$RES" "$METRICS_DIR" "$LOGS" "$WORK/work" "$RUN_ROOT"

native() {
  if command -v cygpath >/dev/null 2>&1; then
    cygpath -w "$1"
  else
    printf '%s' "$1"
  fi
}

NATIVE_WORK="$(native "$WORK")"
NATIVE_CACHE="$(native "$CACHE")"
NATIVE_BUILD="$(native "$BUILD")"
NATIVE_SETUP="$(native "$SETUP")"
NATIVE_REPO="$(native "$REPO")"

case "$ECOSYSTEM" in
  go)
    REPO_SLUG="grpc/grpc-go"
    REPO_SHA="80aaccd1c86767b29ba11a7a2486a4c6a5fba51b"
    ;;
  npm)
    REPO_SLUG="axios/axios"
    REPO_SHA="d0b4227ce75fd93ff069aecda4b45361db4371cb"
    ;;
  pnpm)
    REPO_SLUG="vitejs/vite"
    REPO_SHA="e89f649086e1fe3b5a8fa73185bffafdae01ed41"
    ;;
  rust)
    REPO_SLUG="BurntSushi/ripgrep"
    REPO_SHA="3e85c6c148fdce38a99ceeb9d2780dc7b03b4a4f"
    ;;
  python)
    REPO_SLUG="psf/requests"
    REPO_SHA="76dfda3dbbe33933fa68700320ad889a3b97aa6a"
    ;;
  java)
    REPO_SLUG="spring-projects/spring-petclinic"
    REPO_SHA="3be767b4d6ebde5e331302c546d31a3e6884737c"
    ;;
  ruby)
    REPO_SLUG="fastlane/fastlane"
    REPO_SHA="143e37767b309ab187358a8690f640c3c1d1b329"
    ;;
  c)
    REPO_SLUG="facebook/zstd"
    REPO_SHA="6b69fd7c7df1e3568d25217e1f1ca14e128c5718"
    ;;
  playwright)
    REPO_SLUG="playwright-chromium-smoke"
    REPO_SHA="@playwright/test@1.66.1"
    ;;
  *)
    echo "unknown ecosystem: $ECOSYSTEM" >&2
    exit 2
    ;;
esac

# Re-export tool cache locations per ecosystem. Only the target cache lives
# under $CACHE; build outputs and unrelated package caches stay in $BUILD or
# $SETUP so the saved archive contains exactly the cache target under test.
export_env() {
  export NPM_CONFIG_AUDIT=false
  export NPM_CONFIG_FUND=false
  export NPM_CONFIG_UPDATE_NOTIFIER=false

  case "$ECOSYSTEM" in
    go)
      export GOMODCACHE="$(native "$CACHE/go-mod")"
      export GOCACHE="$(native "$BUILD/go-build")"
      export GOPATH="$(native "$BUILD/gopath")"
      ;;
    npm)
      export NPM_CONFIG_CACHE="$(native "$CACHE/npm")"
      ;;
    pnpm)
      export PNPM_STORE_DIR="$(native "$CACHE/pnpm-store")"
      export npm_config_store_dir="$(native "$CACHE/pnpm-store")"
      export PNPM_HOME="$(native "$BUILD/pnpm-home")"
      ;;
    rust)
      export CARGO_HOME="$(native "$CACHE/cargo")"
      export CARGO_TARGET_DIR="$(native "$CACHE/target")"
      ;;
    python)
      export UV_CACHE_DIR="$(native "$CACHE/uv")"
      export UV_PROJECT_ENVIRONMENT="$(native "$BUILD/venv")"
      ;;
    java)
      export GRADLE_USER_HOME="$(native "$CACHE/gradle")"
      ;;
    ruby)
      export BUNDLE_PATH="$(native "$CACHE/bundle")"
      export BUNDLE_APP_CONFIG="$(native "$BUILD/bundle-config")"
      export BUNDLE_USER_HOME="$(native "$BUILD/bundle-home")"
      export BUNDLE_WITHOUT="openssl_pin"
      export BUNDLE_JOBS=4
      ;;
    c)
      export CCACHE_DIR="$(native "$CACHE/ccache")"
      export CCACHE_MAXSIZE="4G"
      export CCACHE_NOHASHDIR=1
      export CCACHE_BASEDIR="$(native "$WORK")"
      ;;
    playwright)
      export PLAYWRIGHT_BROWSERS_PATH="$(native "$CACHE/ms-playwright")"
      export NPM_CONFIG_CACHE="$(native "$SETUP/npm-cache")"
      ;;
  esac
}

remove_path() {
  local target="$1"
  [ -e "$target" ] || [ -L "$target" ] || return 0
  if ! bun "$ROOT/bench/release-eval/remove.ts" "$target" 2>/dev/null; then
    chmod -R u+w "$target" 2>/dev/null || true
    rm -rf "$target"
  fi
}

run_logged() {
  local name="$1"
  shift
  local log="$LOGS/$name.log"
  echo "+ $*" >"$log"
  local step_start=""
  if [ "${EVAL_DETAILED:-0}" = "1" ] && [ -n "${EVAL_MEASURE_LABEL:-}" ]; then
    step_start="$(timer_ms)"
  fi
  if ! "$@" >>"$log" 2>&1; then
    echo "command failed: $*" >&2
    tail -n 200 "$log" >&2 || true
    return 1
  fi
  if [ -n "$step_start" ]; then
    local step_end step_ms
    step_end="$(timer_ms)"
    step_ms=$((step_end - step_start))
    printf '{"name":"%s","ms":%s}\n' "$name" "$step_ms" >>"$RES/steps-$EVAL_MEASURE_LABEL.jsonl"
  fi
  echo "ok: $name"
}

setup_playwright_project() {
  mkdir -p "$REPO/tests"
  cat >"$REPO/package.json" <<'JSON'
{
  "name": "fast-cache-playwright-eval",
  "private": true,
  "type": "module",
  "dependencies": {
    "@playwright/test": "1.66.1"
  }
}
JSON
  cat >"$REPO/playwright.config.ts" <<'TS'
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: 'line',
  use: { headless: true },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }]
});
TS
  cat >"$REPO/tests/smoke.spec.ts" <<'TS'
import { test, expect } from '@playwright/test';

test('chromium launches and renders', async ({ page }) => {
  await page.setContent('<main><h1>fast-cache</h1></main>');
  await expect(page.locator('h1')).toHaveText('fast-cache');
});
TS
}

setup_repo() {
  remove_path "$REPO"
  mkdir -p "$REPO"
  if [ "$ECOSYSTEM" = "playwright" ]; then
    setup_playwright_project
    return
  fi
  (
    cd "$REPO"
    git init -q
    git remote add origin "https://github.com/${REPO_SLUG}.git"
    git fetch -q --depth 1 origin "$REPO_SHA"
    git checkout -q FETCH_HEAD
  )
}

install_build() {
  local mode="$1"
  cd "$REPO"
  case "$ECOSYSTEM" in
    go)
      run_logged "install-$mode" go mod download
      run_logged "build-$mode" go build ./...
      ;;
    npm)
      if [ "$mode" = "warm" ]; then
        run_logged "install-$mode" npm ci --prefer-offline --no-audit --no-fund
      else
        run_logged "install-$mode" npm ci --offline --no-audit --no-fund
      fi
      run_logged "build-$mode" npm run build
      ;;
    pnpm)
      local store="$(native "$CACHE/pnpm-store")"
      local import_opt=""
      if [ -n "${PNPM_PACKAGE_IMPORT_METHOD:-}" ]; then
        import_opt="--package-import-method=${PNPM_PACKAGE_IMPORT_METHOD}"
      fi
      if [ "$mode" = "warm" ]; then
        run_logged "install-$mode" pnpm install --frozen-lockfile --store-dir "$store" $import_opt
      else
        run_logged "install-$mode" pnpm install --frozen-lockfile --offline --store-dir "$store" $import_opt
      fi
      run_logged "build-$mode" pnpm build
      ;;
    rust)
      if [ "$mode" = "warm" ]; then
        run_logged "install-$mode" cargo fetch --locked
        run_logged "build-$mode" cargo build --locked --workspace
      else
        run_logged "install-$mode" cargo fetch --locked --offline
        run_logged "build-$mode" cargo build --locked --workspace --offline
      fi
      ;;
    python)
      local venv="$BUILD/venv"
      local venv_native="$(native "$venv")"
      remove_path "$venv"
      run_logged "venv-$mode" uv venv --python python "$venv_native"
      local py="$venv/bin/python"
      if [ -x "$venv/Scripts/python.exe" ]; then
        py="$venv/Scripts/python.exe"
      fi
      local py_native="$(native "$py")"
      if [ "$mode" = "warm" ]; then
        run_logged "install-$mode" uv pip install --python "$py_native" -r requirements-dev.txt
      else
        run_logged "install-$mode" uv pip install --offline --python "$py_native" -r requirements-dev.txt
      fi
      run_logged "build-$mode" "$py" -c "import requests; print(requests.__version__)"
      ;;
    java)
      chmod +x ./gradlew
      if [ "$mode" = "warm" ]; then
        run_logged "build-$mode" ./gradlew --no-daemon --console=plain testClasses
      else
        run_logged "build-$mode" ./gradlew --no-daemon --console=plain --offline testClasses
      fi
      ;;
    ruby)
      if [ "$mode" = "warm" ]; then
        run_logged "install-$mode" bundle install --jobs 4
      else
        run_logged "install-$mode" bundle install --local --jobs 4
      fi
      run_logged "build-$mode" bundle exec ruby -e "require 'fastlane'; puts Fastlane::VERSION"
      ;;
    c)
      local build_dir="$REPO/build"
      if [ "$RUNNER_OS" = "Windows" ]; then
        local compiler=""
        if command -v clang >/dev/null 2>&1; then
          compiler="$(native "$(command -v clang)")"
        elif command -v gcc >/dev/null 2>&1; then
          compiler="$(native "$(command -v gcc)")"
        elif [ -x "/c/Program Files/LLVM/bin/clang.exe" ]; then
          compiler="$(native "/c/Program Files/LLVM/bin/clang.exe")"
        elif [ -x "/c/msys64/ucrt64/bin/gcc.exe" ]; then
          compiler="$(native "/c/msys64/ucrt64/bin/gcc.exe")"
        elif [ -x "/c/msys64/mingw64/bin/gcc.exe" ]; then
          compiler="$(native "/c/msys64/mingw64/bin/gcc.exe")"
        fi
        if [ -z "$compiler" ]; then
          echo "no usable Windows C compiler found; PATH=$PATH" >&2
          command -v clang gcc cl cmake ninja ccache || true
          return 1
        fi
        echo "Windows C compiler: $compiler" >&2
        run_logged "configure-$mode" cmake -S . -B build -G Ninja \
          -DCMAKE_C_COMPILER="$compiler" \
          -DCMAKE_BUILD_TYPE=Release \
          -DZSTD_BUILD_TESTS=OFF -DZSTD_BUILD_PROGRAMS=ON -DZSTD_BUILD_SHARED=OFF \
          -DCMAKE_C_COMPILER_LAUNCHER=ccache
        run_logged "build-$mode" cmake --build "$build_dir" --target zstd --parallel 4
      else
        run_logged "configure-$mode" cmake -S . -B build -G Ninja \
          -DCMAKE_BUILD_TYPE=Release \
          -DZSTD_BUILD_TESTS=OFF -DZSTD_BUILD_PROGRAMS=ON -DZSTD_BUILD_SHARED=OFF \
          -DCMAKE_C_COMPILER_LAUNCHER=ccache
        run_logged "build-$mode" cmake --build "$build_dir" --target zstd --parallel
      fi
      ccache -s >"$METRICS_DIR/ccache-$mode.txt" 2>&1 || true
      ;;
    playwright)
      if [ "$mode" = "warm" ]; then
        run_logged "install-$mode" npm install --no-audit --no-fund
        if [ "$RUNNER_OS" = "Linux" ]; then
          run_logged "browsers-$mode" npx playwright install --with-deps chromium
        else
          run_logged "browsers-$mode" npx playwright install chromium
        fi
      else
        run_logged "install-$mode" npm ci --offline --no-audit --no-fund
        run_logged "browsers-$mode" npx playwright install chromium
      fi
      ;;
  esac
}

test_cache() {
  local mode="$1"
  cd "$REPO"
  case "$ECOSYSTEM" in
    go)
      run_logged "test-$mode" go test -count=1 ./health ./status
      ;;
    npm)
      run_logged "test-$mode" npx vitest run --project unit tests/unit/api.test.js
      ;;
    pnpm)
      run_logged "test-$mode" pnpm exec vitest run packages/vite/src/node/__tests__/env.spec.ts
      ;;
    rust)
      if [ "$mode" = "warm" ]; then
        run_logged "test-$mode" cargo test --workspace --lib --locked
      else
        run_logged "test-$mode" cargo test --workspace --lib --locked --offline
      fi
      ;;
    python)
      local py="$BUILD/venv/bin/python"
      if [ -x "$BUILD/venv/Scripts/python.exe" ]; then
        py="$BUILD/venv/Scripts/python.exe"
      fi
      run_logged "test-$mode" "$py" -m pytest tests/test_requests.py -q
      ;;
    java)
      if [ "$mode" = "warm" ]; then
        run_logged "test-$mode" ./gradlew --no-daemon --console=plain test \
          --tests 'org.springframework.samples.petclinic.owner.OwnerTests'
      else
        run_logged "test-$mode" ./gradlew --no-daemon --console=plain --offline test \
          --tests 'org.springframework.samples.petclinic.owner.OwnerTests'
      fi
      ;;
    ruby)
      run_logged "test-$mode" bundle exec rspec fastlane/spec/env_spec.rb
      ;;
    c)
      local zstd_bin
      zstd_bin="$(find "$REPO/build" -maxdepth 4 -type f \( -name zstd -o -name zstd.exe \) | head -n 1)"
      if [ -z "$zstd_bin" ]; then
        echo "zstd binary not found" >&2
        return 1
      fi
      local tmp="$WORK/c-zstd-test"
      remove_path "$tmp"
      mkdir -p "$tmp"
      head -c 262144 /dev/urandom >"$tmp/input.bin"
      (
        cd "$tmp"
        "$zstd_bin" -q -f input.bin -o input.zst
        "$zstd_bin" -q -d -f input.zst -o output.bin
        cmp input.bin output.bin
      )
      echo "ok: test-$mode ($zstd_bin)" >"$LOGS/test-$mode.log"
      ;;
    playwright)
      run_logged "test-$mode" npx playwright test
      ;;
  esac
}

timer_ms() {
  bun -e 'console.log(Date.now())'
}

cmd="${1:-}"
shift || true

case "$cmd" in
  warm)
    setup_repo
    export_env
    install_build warm
    test_cache warm
    node "$ROOT/bench/race/host.cjs" --dir "$RUN_ROOT" --out "$RES/host.json" >/dev/null 2>&1 || true
    if [ "$ECOSYSTEM" = "playwright" ]; then
      local_head="generated"
    else
      local_head="$(git -C "$REPO" rev-parse HEAD)"
    fi
    printf '%s\n' "$REPO_SLUG" >"$RES/repo.txt"
    printf '%s\n' "$REPO_SHA" >"$RES/pinned-sha.txt"
    printf '%s\n' "$local_head" >"$RES/head-sha.txt"
    bun "$ROOT/bench/release-eval/stats.ts" "$NATIVE_CACHE" --out "$RES/expected.json" --label expected
    : >"$WORK/timings.jsonl"
    ;;
  reset-build)
    remove_path "$BUILD"
    if [ "$ECOSYSTEM" = "playwright" ]; then
      remove_path "$REPO/node_modules"
      remove_path "$REPO/test-results"
      remove_path "$REPO/playwright-report"
      remove_path "$REPO/blob-report"
    else
      (
        cd "$REPO"
        git reset --hard -q
        if [ "$ECOSYSTEM" = "npm" ] || [ "$ECOSYSTEM" = "pnpm" ]; then
          bun "$ROOT/bench/release-eval/remove.ts" --find "$NATIVE_REPO" node_modules
        fi
        git clean -fdxq
      )
    fi
    ;;
  reset)
    remove_path "$CACHE"
    remove_path "$BUILD"
    if [ "$ECOSYSTEM" = "playwright" ]; then
      remove_path "$REPO/node_modules"
      remove_path "$REPO/test-results"
      remove_path "$REPO/playwright-report"
      remove_path "$REPO/blob-report"
    else
      (
        cd "$REPO"
        git reset --hard -q
        if [ "$ECOSYSTEM" = "npm" ] || [ "$ECOSYSTEM" = "pnpm" ]; then
          bun "$ROOT/bench/release-eval/remove.ts" --find "$NATIVE_REPO" node_modules
        fi
        git clean -fdxq
      )
    fi
    ;;
  measure)
    label="${1:?measure label required}"
    export_env
    export EVAL_MEASURE_LABEL="$label"
    if [ "${EVAL_DETAILED:-0}" = "1" ]; then
      rm -f "$RES/steps-$label.jsonl" "$RES/internal-$label.json"
    fi
    start="$(timer_ms)"
    install_build measure
    end="$(timer_ms)"
    ms=$((end - start))
    printf '{"label":"%s","ms":%s,"ok":true}\n' "$label" "$ms" >>"$RES/builds.jsonl"
    if [ "${EVAL_DETAILED:-0}" = "1" ]; then
      bun "$ROOT/bench/release-eval/internal.ts" "$label"
    fi
    unset EVAL_MEASURE_LABEL
    echo "measured build $label ${ms}ms"
    ;;
  test)
    label="${1:?test label required}"
    export_env
    start="$(timer_ms)"
    test_cache measure
    end="$(timer_ms)"
    ms=$((end - start))
    printf '{"label":"%s","ms":%s,"ok":true}\n' "$label" "$ms" >>"$RES/tests.jsonl"
    echo "test passed $label ${ms}ms"
    ;;
  stats-check)
    label="${1:?stats label required}"
    expected="$RES/snapshot-$label.json"
    if [ ! -f "$expected" ]; then
      expected="$RES/expected.json"
    fi
    bun "$ROOT/bench/release-eval/stats.ts" "$NATIVE_CACHE" \
      --expected "$expected" \
      --out "$RES/restored-$label.json" \
      --check
    ;;
  snapshot)
    label="${1:?snapshot label required}"
    bun "$ROOT/bench/release-eval/stats.ts" "$NATIVE_CACHE" \
      --out "$RES/snapshot-$label.json" \
      --label "snapshot-$label"
    ;;
  *)
    echo "usage: eval.sh warm|reset|reset-build|measure <label>|test <label>|stats-check <label>|snapshot <label>" >&2
    exit 2
    ;;
esac
