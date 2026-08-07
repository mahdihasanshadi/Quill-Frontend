# Quill Frontend — Build Progress

> Single source of truth for what's actually built, updated after every feature ships.
> `[ ]` = not started · `[~]` = in progress · `[x]` = done & verified against real code.

Last updated: scaffold creation — greenfield project, nothing built yet.

---

## Phase 1 — Foundation

- [ ] Project scaffold: Next.js App Router + TypeScript + Tailwind + shadcn/ui base primitives
- [ ] `middleware.ts` auth-gating skeleton + route table (empty, ready for protected routes)
- [ ] Signup screen → BFF route → backend `/auth/signup`
- [ ] Email verification landing screen
- [ ] Login screen, session stored in memory (TanStack Query + a small auth context, not a cookie
      the JS can read)
- [ ] Silent refresh on app load / access-token expiry
- [ ] Logout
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
