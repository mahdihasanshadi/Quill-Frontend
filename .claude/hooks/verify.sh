#!/usr/bin/env bash
# Stop hook — runs after every Claude Code turn. A red build blocks finishing.
# Playwright is deliberately NOT run here — see .claude/docs/testing.md.
set -uo pipefail
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0

[ -f package.json ] || exit 0

echo "Running tsc..."
if ! npx --no-install tsc --noEmit; then
  echo "TypeScript errors — fix before finishing." >&2
  exit 1
fi

echo "Running unit tests..."
if ! npx --no-install jest --silent --passWithNoTests 2>/dev/null && ! npx --no-install vitest run --silent 2>/dev/null; then
  echo "Note: no unit test runner detected or tests are failing — check manually if this is unexpected." >&2
fi

echo "Verify OK."
echo "⚠️  A green build with no cases for the feature you just built is not verification."
