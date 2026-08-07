# Quill Frontend — CLAUDE.md

> **This file is the always-loaded brief.** Detail lives in `.claude/docs/*`, read on demand —
> pointer index at the bottom. When a doc and this file disagree, the doc wins.

## Start here — every session, in this order

1. **Read `PROGRESS.md`** — what's actually built. Never assume from memory of a previous session.
2. **Check the branch:** `git status`. Work happens on `feature/*` off `main`.
3. **Pick work from `build-order-complete.md`**, respecting its dependency order — and **confirm
   the backend dependency is actually merged**, not just planned. This repo can't build ahead of
   the API it calls.
4. **Read the doc for the area you're touching** (index at the bottom) *before* writing code.

**Verify in a browser, not in your head.** Auth redirects, optimistic like/comment UI, and
infinite-scroll pagination are exactly the class of bug a type check won't catch.

## What this is

The Next.js public frontend for **Quill**, a blogging platform, live at **quill.app**. Repo:
`Quill-Frontend`. Signup/login, a rich-text blog editor with draft/publish, a personal timeline
of followed authors plus a global discovery feed, and social features — likes, threaded
comments, follow/unfollow, share.

**Two repos, two domains:**

| Repo | Domain | What it is |
|---|---|---|
| `Quill-Frontend` | `quill.app` | This repo — public site |
| `Quill-Backend` | `api.quill.app` | NestJS API |

This repo calls the backend **server-side**, through its own `app/api/*` BFF routes — the
browser never talks to `api.quill.app` directly. That's what keeps the refresh-token cookie
same-site off `quill.app` and keeps the backend's CORS allowlist to a single trusted origin. Do
not add a client-side `fetch()` straight to `api.quill.app` for anything — route it through a
BFF route, even if it feels like overhead for a simple GET.

## Non-negotiable rules

1. **Feature-based clean architecture**, mirrored per feature:
   `src/features/<feature>/{domain,application,infrastructure,presentation}/`. Shared UI
   primitives, layout, and cross-cutting concerns live in `src/shared/{...}` with the same
   four-layer split. See `.claude/docs/project-structure.md`.
2. **Auth-gating happens in `middleware.ts`**, not scattered per-page redirect checks. Add new
   protected routes to its matcher/route table — a page that individually checks
   `useSession()` and redirects is a maintenance trap once there are a dozen protected routes.
3. **Server Components by default; `"use client"` only where interactivity requires it**
   (editor, like button, comment form, infinite-scroll feed). Don't reach for client components
   out of habit.
4. **Optimistic UI for like/comment/follow, with real rollback on failure** — these are the
   highest-frequency interactions on the whole site; a full page reload on every like is a bad
   product, but a like that silently doesn't persist because the rollback path was never built
   is worse. Every optimistic update needs its failure path built in the same feature, not
   deferred.
5. **The blog editor autosaves drafts** (debounced, to the backend's `PATCH /posts/:id`) — never
   rely on the user remembering to click Save on a long-form writing surface.
6. **No hardcoded copy strings duplicated across components** — centralize UI text per feature
   even without full i18n infrastructure (out of scope for this build, see `CLAUDE.md`
   footnote), so adding i18n later is a mechanical extraction, not a rewrite.
7. **Stop and ask rather than guess.** An ambiguous UX decision, a backend contract that doesn't
   match `api-conventions.md`, or ambiguity about what "done" looks like for a screen — these are
   signals to stop, not to invent an answer.

## Commands

| Task | Command |
|---|---|
| Dev server | `npm run dev` |
| Type check | `npx tsc --noEmit` |
| Unit / component tests | `npm test` |
| Browser-real tests | `npx playwright test` |
| Lint / format | `npm run lint` · `npm run format` |
| Build | `npm run build` |

**Never run against production.** `git push origin production` is denied for the agent —
deployment is human-owned.

## Build discipline

- **Build strictly in phase order. Never jump ahead**, and never build a screen whose backend
  endpoint hasn't shipped — check `Quill-Backend`'s `PROGRESS.md` if you have access to it, or
  ask.
- **Test + commit after every feature.** Playwright for user-facing flows (auth redirect,
  publish flow, like/comment optimistic update + rollback), component tests for isolated logic.
- **Update `PROGRESS.md`** whenever a feature ships.

**How we build:** one feature = one branch off `main`, via **`/ship-feature`**: plan → you
approve → branch `feature/pN-<name>` → implement → enumerate + write this feature's cases in
`test-cases.md` → verify (`tsc` + tests + Playwright) → squash-merge into `main` → tick
`PROGRESS.md` → delete branch. Phase gate via **`/qa-gate`**.
A Stop hook runs `tsc` + unit tests after every turn — a red build blocks finishing.

**Git rule:** work only on `feature/*` / `fix/*` off `main`. **NEVER commit/merge/push to
`production`.** Full flow → `.claude/docs/git-workflow.md`.

## Tech stack

Next.js (App Router) · TypeScript strict · Tailwind CSS + shadcn/ui (Radix primitives) ·
TanStack Query for server-state (feed pagination, mutations with optimistic updates) · a
markdown editor for posts (e.g. a `contentEditable`-based or textarea+preview split — pick one
and be consistent, see `design-system.md`) · Playwright for e2e · deployed as a standard Next.js
build behind the same reverse proxy as the backend.

## Build phases (mirrors the backend's phases — don't get ahead of it)

Foundation (auth screens, session handling, profile) → Blog Editor (create/edit/publish, drafts
list) → Timeline & Discovery (global + following feeds, author profile pages, tag pages) →
Engagement (like button, comment thread, follow button, share sheet). Full breakdown →
`build-order-complete.md`. Live status → `PROGRESS.md`.

**Not in scope for the initial build:** i18n, admin/moderation UI, real-time updates (feed and
comments are refresh/refetch-based, not websocket-pushed).

---

## Doc index — read on demand

| When you're working on… | Read |
|---|---|
| Any new UI component | `.claude/docs/design-system.md` |
| Any new screen or user flow | `.claude/docs/ux-flows.md` |
| Where new code goes | `.claude/docs/project-structure.md` |
| Calling the backend, BFF route pattern | `.claude/docs/api-integration.md` |
| Branches, per-feature git flow | `.claude/docs/git-workflow.md` |
| Testing approach | `.claude/docs/testing.md` |
| Per-feature test-case lists (source of truth) | `.claude/docs/test-cases.md` |
| Playwright config, fixtures | `.claude/docs/playwright-setup.md` |
| A phase QA gate | `.claude/docs/qa-checklist.md` |
| What's built / what's next | `PROGRESS.md` |
| The exact per-feature build steps | `build-order-complete.md` |
