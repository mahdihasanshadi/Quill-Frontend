# Quill Frontend — QA Gate (run in order)

## Stage 0 — Preconditions

- [ ] `npx tsc --noEmit` clean
- [ ] Unit tests green
- [ ] `npx playwright test` green (both frontend and backend running)
- [ ] `PROGRESS.md` matches real code — spot-check three "done" items in a real browser

## Stage 1 — Foundation

- [ ] Full signup → verify → login flow works end to end in a real browser
- [ ] Session survives a hard refresh
- [ ] Protected routes redirect logged-out visitors, with correct return-to

## Stage 2 — Blog Editor

- [ ] Autosave visibly indicates saved state and survives an abrupt navigation-away
- [ ] Publish confirmation appears on first publish only, not on every save
- [ ] Published post's URL slug matches the backend-generated one exactly

## Stage 3 — Timeline & Discovery

- [ ] Global feed loads for a logged-out visitor
- [ ] Following feed correctly gates behind login
- [ ] Infinite scroll produces no duplicate/missing posts across several pages

## Stage 4 — Engagement

- [ ] Like/unlike updates instantly and reverts correctly on a simulated failure
- [ ] Commenting while logged out shows the login prompt, not a broken form
- [ ] Share sheet's copy-link produces a URL that opens the post correctly in a fresh
      (logged-out) browser context

## Stage 5 — Pre-promotion sign-off (manual, real browser)

- [ ] Full flow by hand, one real session: signup → verify → login → write a post → publish →
      appears in global timeline → like/comment from a second real session → share link opens
      correctly logged out
- [ ] Confirm `main` is green and ready to hand to the human for promotion
