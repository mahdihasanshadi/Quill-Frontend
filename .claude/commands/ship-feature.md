---
description: Build the next feature on its own branch — plan → approve → branch → implement → verify → self-merge to main.
---

# /ship-feature — interactive, one feature at a time

Ship exactly **one** feature from the current phase, on its own branch off `main`, with the
user approving the plan before any code is written. Never build more than one feature per run.
Full git rules → `.claude/docs/git-workflow.md`.

If the user named a feature in the arguments, build that one. Otherwise read `PROGRESS.md` and
pick the **next unchecked item in the lowest incomplete phase**, respecting
`build-order-complete.md`'s dependency order — including its backend-dependency column. If the
backend endpoint it needs isn't confirmed merged, stop and ask before building against it.

## Steps — follow in order, do not skip

1. **Plan (gate).** Read the relevant docs (index in `CLAUDE.md`). Present a short plan: which
   screen/component, which files, which backend endpoints it calls, and this feature's concrete
   test cases (including the optimistic-update rollback case, if this feature has one). **Stop
   and wait for approval.** No code until approved.

2. **Branch.** `git checkout main && git pull`, then `git checkout -b feature/p<N>-<name>`.

3. **Implement.** Follow `project-structure.md`'s layering and `design-system.md`'s component
   conventions. Server Components by default; `"use client"` only where needed.

4. **Verify.**
   a. **Enumerate this feature's own concrete test cases into `.claude/docs/test-cases.md`**,
      then write them.
   b. Run `npx tsc --noEmit` and unit tests — green. Run `npx playwright test` for anything
      that's a full user flow (auth redirect, publish, like/comment/follow with rollback).
   c. **Manually exercise the flow in a browser** — an optimistic UI bug (stuck spinner, no
      rollback on a failed like) is exactly the kind of thing that passes a shallow test and
      looks broken to a real user.

5. **Self-merge.** `git checkout main`, `git merge --squash feature/p<N>-<name> && git commit`,
   `git push origin main`.

6. **Record.** Tick `PROGRESS.md`. Log anything out-of-scope noticed under "Noticed" instead of
   fixing it now.

7. **Clean up + hand back.** `git branch -d feature/p<N>-<name>`. Summarize what shipped, ask
   for review. **Wait for "next."**

## Guardrails
- **Never commit/merge/push to `production`.**
- Don't build a screen against a backend endpoint that isn't confirmed shipped — ask first.
- If a UX decision is genuinely ambiguous (not covered by `ux-flows.md`), stop and ask rather
  than inventing behavior.
