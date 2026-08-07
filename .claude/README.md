# Quill Frontend — `.claude/` context folder

This folder gives Claude Code focused, on-demand context instead of one giant file.

## What lives where

| File | Purpose | When it's read |
|---|---|---|
| `../CLAUDE.md` | Lean brief — rules, stack, phase scope, doc index. **Auto-loaded** every session. | Always |
| `../build-order-complete.md` | Sequenced build tasks, incl. backend dependency column. | Picking the next feature |
| `../PROGRESS.md` | Live "what's actually built" log. | Start of each session |
| `docs/design-system.md` | Component conventions, tokens, what's already available. | Any new UI |
| `docs/ux-flows.md` | Screen-by-screen flow specs for Phase 1. | Any new screen |
| `docs/project-structure.md` | Where new code goes. | Any new feature |
| `docs/api-integration.md` | BFF route pattern for calling the backend. | Any data-fetching work |
| `docs/git-workflow.md` | Branch model, per-feature flow. | Any git work |
| `docs/testing.md` | Test conventions. | Any test work |
| `docs/test-cases.md` | Per-feature test-case lists (source of truth). | Verifying a feature |
| `docs/playwright-setup.md` | Playwright config, fixtures. | e2e work |
| `docs/qa-checklist.md` | Phase gate checklist. | Any phase gate |
| `.githooks/` | pre-commit/pre-push: block writes to production. | Activate at git init |
| `commands/ship-feature.md` | `/ship-feature`. | You invoke it |
| `commands/qa-gate.md` | `/qa-gate`. | You invoke it |
| `hooks/verify.sh` | Post-turn `tsc` + test gate. | Automatic (Stop hook) |
| `settings.json` | Pre-approved safe commands + Stop hook wiring. | Automatic |

## How we build (interactive mode)

One feature at a time with `/ship-feature`: plan → **you approve** → implement → verify → commit
→ **you review** → next.

## Precedence

When a `docs/*.md` file and `CLAUDE.md` disagree, the `docs/` file wins.

## Bootstrap note

Enable the git hooks once, after clone: `git config core.hooksPath .githooks`.
