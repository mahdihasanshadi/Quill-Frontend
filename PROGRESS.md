# Quill Frontend — Build Progress

> Single source of truth for what's actually built, updated after every feature ships.
> `[ ]` = not started · `[~]` = in progress · `[x]` = done & verified against real code.

Last updated: 2026-08-07 — task 1.4 (middleware route table + session-hint gating) shipped.

---

## Phase 1 — Foundation

- [x] Project scaffold: Next.js App Router + TypeScript + Tailwind + shadcn/ui base primitives
- [x] `middleware.ts` auth-gating skeleton + route table — populated in 1.4: `/my-posts` +
      `/write` gated via a presence-only `quill_session` hint cookie (set/cleared by the BFF
      auth routes; the real credentials are invisible to middleware), logged-in users bounced
      off `/login`/`/signup`. Route table lives in `src/shared/application/route-guard.ts`.
- [x] Signup screen → BFF route → backend `/auth/signup`
- [x] Email verification landing screen
- [x] Login screen, session stored in memory (auth context; access token never in a JS-readable
      cookie)
- [x] Silent refresh on app load (access-token-expiry-triggered re-refresh lands with the first
      feature that makes authenticated calls mid-session — profile edit, 1.5)
- [x] Logout (site header added as its minimal UI trigger — small scope addition, flagged in the
      1.3 plan)
- [ ] Own-profile screen: view + edit display name, bio, avatar (uses backend's presigned upload)

## Phase 2 — Blog Editor

- [ ] Editor screen: title + markdown body + tag input + cover image upload
- [ ] Autosave (debounced `PATCH`) with a visible "saved" state
- [ ] Publish / unpublish action with confirmation
- [ ] "My drafts" / "My posts" list screen
- [ ] Public post-read screen (rendered markdown, author byline, publish date)

## Phase 3 — Timeline & Discovery

- [ ] Timeline screen: global tab + following tab, infinite scroll (cursor-based)
- [ ] Author public profile screen: bio, post grid, follow button, follower/following counts
- [ ] Follow / unfollow button (optimistic)
- [ ] Tag browse screen

## Phase 4 — Engagement

- [ ] Like button (optimistic, with rollback on failure)
- [ ] Comment thread: post a comment, one level of replies, edit/delete own comment
- [ ] Share sheet (copy link + social share links) wired to backend's share-tracking endpoint
- [ ] Empty/error/loading states for every list screen above (feed, comments, drafts) — not an
      afterthought bolted on at QA time

- [ ] **Phase 1 QA gate passed** (`.claude/docs/qa-checklist.md`) ✅

---

## Noticed (out of current scope — logged, not acted on)

_Use this section during `/ship-feature` runs to log anything spotted but not fixed._

- **Playwright cannot install a browser binary on this host** — macOS 12 (Darwin 21.6), and
  Playwright dropped chromium support for it. Same limitation `Quill-Backend/PROGRESS.md`
  documents for its own host. `e2e/signup.spec.ts` (1.1) is written but unverified by an actual
  run here; substituted manual browser-tool verification of the same scenarios against the live
  backend. Every future feature's Playwright specs will hit the same wall on this machine —
  worth a fix (newer host, or a CI runner) before Phase 1 QA gate, since `qa-checklist.md` likely
  expects a real Playwright run.
- **Frontend/backend dev ports have flipped twice already this build** (backend :3000→:3001,
  frontend :3001→:3000, mid-session). Neither `.env.example` nor `package.json`'s `dev` script is
  the actual source of truth if this keeps moving — worth both repos agreeing on a fixed
  convention (or reading the port from the same shared env value) rather than hardcoding literals
  on each side that can silently drift out of sync.
- **`useMutation` fired from a `useEffect` (auto-on-mount actions) is fragile under React Strict
  Mode** — see 1.2's test-cases.md entry for the full writeup. Fixed locally in
  `use-verify-email.ts` with plain `useState`, but if a later feature needs another auto-fire-on-
  mount request (not click-triggered), the same trap is waiting. Worth a shared
  `useFireOnceOnMount`-style helper, or just remembering plain `useState` is the right tool here,
  not `useMutation`.
- **No resend-verification endpoint on the backend** (`Quill-Backend/PROGRESS.md` confirms this
  is a known, deliberate gap, not an oversight). `ux-flows.md` calls for a "request a new link"
  path on an expired token; the verify-email error screen instead offers "Sign up again" / "Log
  in" since there's nothing to link a resend CTA to. Revisit the copy/CTA once that endpoint
  ships.
- ~~**The success path of email verification is unverified against the live backend.**~~
  Resolved: the backend process's stdout/stderr turned out to be redirected to a readable file
  (found via `lsof -p <pid>` on whichever pid actually owns the listening port —
  `lsof -nP -iTCP:<port> -sTCP:LISTEN`), and `MAIL_TRANSPORT=log` writes the emailed verification
  link there. Signed up a throwaway user via `curl` directly against the backend, read the real
  token out of that log, and confirmed the success screen renders correctly on a live token —
  and that reusing a consumed token correctly falls through to the invalid/expired state rather
  than crashing or hanging. No backend or DB changes needed; the raw token is never stored
  (only its hash), so DB access alone would not have been enough.
