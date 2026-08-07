# Build Order — Complete (Phase 1)

Sequenced, dependency-ordered task list. `/ship-feature` picks the next unchecked item in the
lowest incomplete phase. Every row here also depends on its backend counterpart being merged —
check `Quill-Backend`'s `build-order-complete.md` numbering, which mirrors this one phase-for-
phase.

## Phase 1 — Foundation

| # | Task | Depends on | Backend dependency |
|---|---|---|---|
| 1.0 | Repo scaffold: Next.js + Tailwind + shadcn base, empty `middleware.ts` | — | — |
| 1.1 | Signup screen + BFF route | 1.0 | backend 1.2 |
| 1.2 | Email verification landing screen | 1.1 | backend 1.2 |
| 1.3 | Login screen, session state, silent refresh, logout | 1.1 | backend 1.3 |
| 1.4 | `middleware.ts` route table populated for the first protected route | 1.3 | — |
| 1.5 | Own-profile view/edit incl. avatar upload | 1.3 | backend 1.4, 1.5 |

## Phase 2 — Blog Editor

| # | Task | Depends on | Backend dependency |
|---|---|---|---|
| 2.0 | Editor screen (title, markdown body, tags, cover image) | 1.3 | backend 2.1, 1.5 |
| 2.1 | Autosave | 2.0 | backend 2.2 |
| 2.2 | Publish / unpublish action | 2.1 | backend 2.4 |
| 2.3 | My drafts / my posts list | 2.0 | backend 2.6 |
| 2.4 | Public post-read screen | 2.2 | backend 2.5 |

## Phase 3 — Timeline & Discovery

| # | Task | Depends on | Backend dependency |
|---|---|---|---|
| 3.0 | Timeline screen (global + following, infinite scroll) | 2.4 | backend 3.2, 3.3 |
| 3.1 | Author public profile screen | 3.0 | backend 3.4 |
| 3.2 | Follow / unfollow button (optimistic) | 3.1 | backend 3.1 |
| 3.3 | Tag browse screen | 3.0 | backend 3.5 |

## Phase 4 — Engagement

| # | Task | Depends on | Backend dependency |
|---|---|---|---|
| 4.0 | Like button (optimistic + rollback) | 2.4 | backend 4.1 |
| 4.1 | Comment thread (post, one-level reply, edit/delete own) | 2.4 | backend 4.3 |
| 4.2 | Share sheet | 2.4 | backend 4.4 |
| 4.3 | Loading/empty/error states pass across feed, comments, drafts | 3.0, 4.1, 2.3 | — |
| 4.4 | **Phase 1 QA gate** | all of 1–4 | backend Phase 1 QA gate |

## Notes

Don't start a task whose "Backend dependency" column isn't merged on `main` in `Quill-Backend`
— building against an endpoint that doesn't exist yet produces throwaway mock-fitted code. If
you don't have visibility into the backend repo's state, ask rather than assume it's ready.
