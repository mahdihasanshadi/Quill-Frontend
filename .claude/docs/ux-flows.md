# UX Flows — Phase 1 Screens

## 1. Signup → verify → login

Signup collects email, username, password, display name. On success, redirect to a "check your
email" screen — don't log the user in immediately, since publishing requires a verified email
anyway (see backend `auth-and-security.md`). The verification link lands on a screen that
confirms success and offers a login CTA; an expired/already-used token shows a clear "request a
new link" path, not a raw error.

Acceptance: a new visitor can go from landing page to a verified, logged-in session with no
dead ends.

## 2. Blog editor (create → autosave → publish)

`/write` (new) and `/write/:id` (edit existing draft). Title + markdown body + tag input +
optional cover image. Autosave fires on a debounce (~2s after the last keystroke) against
`PATCH /posts/:id` — a first save creates the draft (`POST /posts`) and the URL updates to
`/write/:id` without a full navigation. A small persistent "Saved" / "Saving…" indicator, not a
toast that disappears and leaves the user unsure.

Publish is a deliberate, separate action (button, with a short confirmation for the first
publish since it's a one-way slug freeze) — never implicit from autosave.

Acceptance: closing the tab mid-draft and reopening `/write/:id` shows the last autosaved
content, not a blank editor.

## 3. Timeline (global + following)

`/` (or `/timeline`) with two tabs. Global tab needs no auth; Following tab redirects
logged-out visitors to login (with a return-to param) rather than showing an empty state that
implies "no one you follow has posted." Infinite scroll loads the next cursor page on
approaching the bottom of the list, not on every scroll event — throttle it.

Acceptance: scrolling through 5+ pages of a fast-growing feed never shows a duplicate or missing
post, matching the backend's cursor-pagination guarantee.

## 4. Author profile

`/@username` — bio, avatar, follower/following counts, a grid/list of their published posts
(drafts never appear here, even to the author themself; drafts live only in "My drafts"). Follow
button reflects live state and updates optimistically on click.

## 5. Post read screen + engagement

`/@username/:slug` — rendered post, like button with live count, comment thread below (post +
one-level replies), share sheet. Comment box for logged-out visitors is replaced with a
"log in to comment" prompt, not hidden entirely — showing existing comments to everyone is part
of the product's openness.

Acceptance: liking, commenting, and sharing all update their respective counts without a full
page reload, and a failed like (network error) visibly reverts rather than leaving a stale
"liked" state.

## 6. My drafts / my posts

`/write` list view (or a dedicated `/my-posts`) — tabs for Drafts vs Published, each row links
into the editor or the public read screen respectively. This is the only place a draft is
visible in the UI at all.
