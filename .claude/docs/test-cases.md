# Quill Frontend — Test Cases (per feature, source of truth)

Seed cases for Phase 1 — extend as later features ship, same pattern as the backend's
`test-cases.md`.

## Foundation

### 1.0 — Scaffold
- [ ] Root layout renders without throwing (sanity check that the app tree mounts)
- [ ] `tsc --noEmit` passes with zero errors
- [ ] `next build` produces a static home route

### 1.3 — Login / session
- [ ] Successful login redirects to the originally requested page (return-to param), not always home
- [ ] Failed login shows an inline error, doesn't clear the email field
- [ ] Session survives a page refresh (silent refresh runs on load)
- [ ] Logout clears session state and redirects off any protected route currently open

### 1.4 — Route protection
- [ ] Unauthenticated visit to `/my-posts` redirects to `/login?returnTo=/my-posts`
- [ ] Authenticated visit to `/login` redirects away (already logged in)

## Blog Editor

### 2.1 — Autosave
- [ ] Typing triggers a debounced save, visible "Saving…" → "Saved" indicator
- [ ] Navigating away immediately after typing still persists the last change ⚠️ **write this to fail first**
- [ ] Reopening a draft loads the last-saved content, not stale/blank

### 2.2 — Publish
- [ ] First publish shows a confirmation before proceeding
- [ ] Published post's slug in the URL matches what the backend returned, never client-guessed

## Timeline & Discovery

### 3.0 — Feed
- [ ] Following tab for a logged-out visitor redirects to login, not an empty state
- [ ] Infinite scroll loading a new page doesn't duplicate an already-rendered post
- [ ] Scroll-triggered fetch is throttled (doesn't fire multiple times per scroll gesture)

## Engagement

### 4.0 — Like rollback
- [ ] A failed like request (mocked network error) reverts the button/count to pre-click state ⚠️ **write this to fail first**
- [ ] Rapid double-click doesn't send two conflicting requests (debounced or disabled mid-flight)

### 4.1 — Comments
- [ ] Posting a comment while logged out shows the login prompt instead of a form
- [ ] A reply nests exactly one level visually, matching the backend's cap
