# Git Workflow — Frontend

Same model as the backend repo — kept identical on purpose so an agent working across both
doesn't have to hold two different mental models.

## Branch model

- `main` — the single integration branch.
- `production` — deploy branch. **The agent never commits, merges, or pushes to it.**
- `feature/p<N>-<name>` / `fix/<name>` — one branch per feature/fix.

## One-time bootstrap

```
git config core.hooksPath .githooks
```

## Per-feature flow

1. `git checkout main && git pull`
2. `git checkout -b feature/p<N>-<name>`
3. Implement + test
4. `git add -A && git commit -m "..."`
5. `git checkout main && git merge --squash feature/p<N>-<name> && git commit`
6. `git push origin main`
7. `git branch -d feature/p<N>-<name>`

Automated by `/ship-feature`.

## Cross-repo coordination

This repo's features are frequently blocked on `Quill-Backend`. When starting a feature, note
in the plan (step 1 of `/ship-feature`) which backend endpoint(s) it needs and whether they're
confirmed merged. If unconfirmed, ask rather than build against an assumed contract — a screen
built against a guessed response shape is throwaway work once the real endpoint ships.

## Promotion — human-owned

Promoting `main` to `production` is a manual human action after `/qa-gate` passes.
