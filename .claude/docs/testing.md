# Quill Frontend — Testing Approach

## Tooling

- **Component/unit tests** (Vitest or Jest + React Testing Library — pick one at project init
  and stay consistent) for isolated logic: hooks, formatters, the optimistic-update reducer
  logic for likes/comments.
- **Playwright** for real user flows: signup→verify→login, the editor's autosave-then-publish
  path, the following-tab auth redirect, like/comment with a simulated failed request to prove
  the rollback actually reverts the UI, not just the mutation.

## Per-feature expectation

Same as the backend: enumerate concrete cases in `test-cases.md` before/while building, write
specs that implement exactly those cases, tick them as they pass.

### Cases that should be written before assuming they work

- **Optimistic rollback**: mock a failing like/follow/comment request and assert the UI reverts
  to its pre-optimistic state, not just that the request was attempted.
- **Auth redirect with return-to**: an unauthenticated visit to a protected route redirects to
  login and, after successful login, lands back on the originally requested page — not always
  the homepage.
- **Autosave race**: rapid typing followed by immediate navigation away doesn't lose the last
  keystrokes (debounce fires on unmount/navigation, not only on the timer).

## `@smoke` tag convention

Tag the critical path (signup→login, publish a post, like a post, post a comment) `@smoke` for a
fast subset run.

## Notes

A green `tsc` + unit-test run from the Stop hook doesn't prove a screen actually renders
correctly or that an optimistic update rolls back — those need the Playwright pass in
`/ship-feature`'s verify step, not just the fast hook.
