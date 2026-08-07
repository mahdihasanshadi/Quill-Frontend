# Quill Frontend — Test Cases (per feature, source of truth)

Seed cases for Phase 1 — extend as later features ship, same pattern as the backend's
`test-cases.md`.

## Foundation

### 1.0 — Scaffold
- [x] Root layout renders without throwing (sanity check that the app tree mounts)
- [x] `tsc --noEmit` passes with zero errors
- [x] `next build` produces a static home route

### 1.1 — Signup
- [x] Empty-field submit is blocked client-side before hitting the network (component test)
- [x] Valid submission → `POST /api/auth/signup` → redirects to `/signup/check-email` (component
      test + manual browser verification against the live backend)
- [x] `400 VALIDATION_ERROR` renders field-level errors from `details[]` without clearing entered
      values (component test)
- [x] `409 EMAIL_ALREADY_IN_USE` shows a banner, form stays filled (component test + manual
      browser verification — reproduced against the live backend by signing up the same email
      twice)
- [x] `409 USERNAME_ALREADY_TAKEN` shows a distinct banner (component test)
- [x] Playwright `@smoke` spec written (`e2e/signup.spec.ts`, happy path + duplicate email) —
      ⚠️ **cannot execute on this host**: Playwright dropped chromium support for macOS 12/Darwin
      21.6, same limitation `Quill-Backend/PROGRESS.md` already documents. Substituted equivalent
      manual verification via the browser tool against the real running backend instead.

### 1.2 — Email verification landing screen
- [x] No token in the URL → immediate "invalid link" state, no network call (component test +
      manual browser verification)
- [x] A present token fires exactly one `POST /api/auth/verify-email` on mount, shows a
      "Verifying…" state while pending (component test) ⚠️ **write this to fail first** — the
      first implementation used TanStack Query's `useMutation` fired from a `useEffect`, and got
      permanently stuck on "Verifying…" in real browser use. Root cause: `useMutation`'s observer
      loses track of an in-flight call across React Strict Mode's dev-only
      mount→cleanup→remount cycle (Next.js has Strict Mode on by default) — reproduced live,
      confirmed by bypassing `useMutation` entirely. Fixed by using plain `useState` for this
      effect-fired, fire-once action instead; `useMutation` remains correct for click-triggered
      actions (signup's submit button works fine). The regression test renders under
      `<StrictMode>` specifically because a non-StrictMode render would not have caught this.
- [x] `INVALID_VERIFICATION_TOKEN` (covers unknown/expired/already-used, deliberately
      indistinguishable per the backend) shows a clear error with "Sign up again" / "Log in"
      fallback CTAs — not a raw error, and no fake "resend" link, since
      `Quill-Backend/PROGRESS.md` confirms no resend-verification endpoint exists yet (component
      test + manual browser verification against the live backend with a real invalid token)
- [x] `RATE_LIMITED` shows a message distinct from the invalid-token message (component test)
- [x] A real, valid token → success state + working "Log in" link (component test + **manual
      browser verification against the live backend with a real token**, read from the backend
      process's own stdout log — `MAIL_TRANSPORT=log` writes the emailed link there; found via
      `lsof -p <pid>` on the process actually bound to the backend's port, which showed its
      fd 1/2 redirected to a readable file)
- [x] A single-use token, presented twice, verifies on the first attempt and correctly shows
      "invalid or expired" (not a crash, not stuck) on reuse (manual browser verification —
      reproduced by the same real token round-tripping through two full page loads: first `200`,
      second `400 INVALID_VERIFICATION_TOKEN`)
- [ ] Playwright `@smoke` spec (`e2e/verify-email.spec.ts`) covers only the missing-token and
      invalid-token cases — a real token is single-use and short-lived, not practical to script
      generically without backend log/DB access baked into the test harness itself. Still can't
      run on this host regardless (see 1.1's note on Playwright/macOS 12).

### 1.3 — Login / session
- [x] Successful login redirects to the originally requested page (return-to param), not always
      home (component test; also guards against open redirects — an absolute-URL `returnTo` like
      `https://evil.example.com` falls back to `/`)
- [x] Successful login with no `returnTo` redirects to `/` (component test + manual browser
      verification against the live backend)
- [x] Failed login shows an inline error, doesn't clear the email field (component test + manual
      browser verification — real `401 INVALID_CREDENTIALS` from the live backend)
- [x] `429 RATE_LIMITED` shows a distinct message (component test)
- [x] Empty-field submit is blocked client-side, no network call (component test)
- [x] Session survives a page refresh — silent refresh on load rotates the cookie, then hydrates
      the user from `GET /users/me` since refresh returns only tokens (component tests incl. a
      StrictMode exactly-one-refresh-call regression test, same trap as 1.2; + manual browser
      verification: reload after login → `refresh 200` → `users/me 200` → header still shows the
      user). This also proves the BFF's cookie-Path rewrite (`Path=/auth` → `Path=/api/auth`)
      works — without it the browser would never re-send the cookie to our refresh route.
- [x] Silent refresh failing (no/invalid cookie) lands cleanly in logged-out state, no stuck
      loading UI, and never calls `/users/me` (component test + manual browser verification)
- [x] Logout clears session state (component tests + manual browser verification: header reverts,
      and a subsequent reload confirms the session is genuinely revoked server-side, not just
      cleared client-side). "Redirects off any protected route currently open" is deferred to
      1.4 — there are no protected routes in the middleware table yet for it to apply to.
- [ ] Playwright `@smoke` spec for login/logout — deferred to when Playwright can run at all on
      this host (see 1.1's note); all cases above covered by component tests + live manual runs.

### 1.4 — Route protection
- [x] Unauthenticated visit to `/my-posts` redirects to `/login?returnTo=/my-posts` (unit test on
      the pure `decideRoute` + verified over raw HTTP: `307` with
      `location: /login?returnTo=%2Fmy-posts` + full browser round-trip: bounced, logged in,
      landed back on `/my-posts`)
- [x] Authenticated visit to `/login` redirects away (unit test + raw-HTTP `307 → /` + browser)
- [x] With a session hint, protected routes pass through the middleware untouched (raw HTTP:
      `/my-posts` with hint → `404` from the not-yet-built page, no redirect — the gate landed
      ahead of the Phase 2 screen, by design)
- [x] Prefix-similar public routes (`/my-posts-are-great`, `/writeups`) are not treated as
      protected (unit test — `startsWith` alone would have gated them)
- [x] Login/refresh set the `quill_session` hint (Path=/, HttpOnly, SameSite=Lax, 7d); logout
      clears it; a **failed** refresh also clears it, so a dead session's stale hint self-heals
      instead of waving the user through the gate until expiry (verified over raw HTTP for all
      four Set-Cookie behaviors)
- [x] `/verify-email` is never bounced for a logged-in user — they may still need to verify
      (unit test)
- Middleware's session signal is the presence-only hint cookie, NOT a credential: the access
  token is memory-only and the refresh cookie is scoped to `Path=/api/auth`, so neither reaches
  middleware on a page navigation. A stale hint fails open by design (page's first API call
  401s and the client handles it).

### 1.5 — Own profile (view/edit + avatar upload)
- [x] `/settings/profile` gated by the middleware route table (`/settings` added to
      `PROTECTED_ROUTES`; unit test + live browser: unauthenticated visit bounced to
      `/login?returnTo=%2Fsettings%2Fprofile`, and login landed back on the profile screen)
- [x] Profile loads on mount from `GET /users/me` and populates display name / bio / avatar
      (component test + live against the real backend)
- [x] Save PATCHes trimmed values; an emptied bio is sent as `null` (the backend distinguishes
      "clear this field" from "leave it alone", so the form must too) (component test asserting
      the exact PATCH body + live save against the real backend)
- [x] A successful save updates the site-header greeting immediately via the session context —
      no reload needed (component test + observed live)
- [x] Saved changes persist across a full reload (live: silent refresh re-authenticated and the
      fresh `GET /users/me` returned the saved values)
- [x] Empty display name blocked client-side, no PATCH (component test)
- [x] Avatar client-side validation mirrors the backend's allowlist: SVG rejected (stored-XSS
      vector — the test bypasses the file input's advisory `accept` filter, since a real user
      can pick "All files"), >5MB rejected; neither reaches presign (component tests)
- [x] Avatar upload flow: presign via BFF → direct PUT to the bucket (the one fetch that
      deliberately bypasses the BFF — image bytes never transit either API) → `publicUrl` only
      reaches the profile on Save, never silently (component tests for success AND failed-PUT;
      the failed upload shows an error banner and a subsequent save carries no stale URL)
- [x] An expired access token mid-session: the PATCH 401s, `authedFetch` silently refreshes
      once and retries; a second failure drops the session (component test asserting exactly
      two PATCH attempts and the extra refresh call)
- [x] Presign BFF proxy verified live: `201` + signed URL for valid input, backend's
      `400 VALIDATION_ERROR` (SVG) passed through unchanged
- ⚠️ The actual byte upload to a real bucket is **not verifiable on this machine** — the local
  backend signs URLs for `s3.invalid` (its placeholder S3 endpoint), so the PUT can only fail
  here. The upload-failure UI state is what was proven; the success path is component-tested
  with a mocked PUT. Verify against a real bucket before production promotion.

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
