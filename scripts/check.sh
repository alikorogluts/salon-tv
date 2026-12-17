#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
for file in app.js *.cjs scripts/*.cjs; do node --check "$file"; done
for file in *.command scripts/*.command; do zsh -n "$file"; done
node scripts/check-tv.cjs
export SALON_TEST=1 NODE_USE_ENV_PROXY=0
node server.cjs &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$pid"
node test.cjs
node scripts/offline-test.cjs
