# Project Structure

```
app/                              # Next.js App Router — one folder per route
├── (auth)/signup/ verify/ login/
├── write/[[...id]]/               # editor — optional catch-all for new vs existing draft
├── my-posts/
├── [username]/                    # public author profile
│   └── [slug]/                    # public post read screen
├── timeline/  (or app/page.tsx if timeline is the landing page)
├── tags/[tag]/
└── api/                           # BFF routes → Quill-Backend
    ├── auth/{signup,login,refresh,logout}/route.ts
    ├── posts/[...]/route.ts
    ├── timeline/route.ts
    └── ...
middleware.ts                      # auth-gating: redirects unauthenticated visitors off
                                    # protected routes (my-posts, write, following-tab param)
src/
├── features/
│   ├── auth/{domain,application,infrastructure,presentation}/
│   ├── posts/{domain,application,infrastructure,presentation}/
│   ├── timeline/{domain,application,infrastructure,presentation}/
│   └── engagement/{domain,application,infrastructure,presentation}/   # likes, comments, follow, share
└── shared/
    ├── domain/                    # cross-feature types (e.g. PublicAuthor)
    ├── application/               # cross-feature hooks (e.g. useSession)
    ├── infrastructure/api/        # shared fetch wrapper used by BFF routes
    └── presentation/
        ├── components/ui/         # shadcn primitives
        └── layout/                 # header, footer, shell
```

## Where a new piece of work goes

- A new screen → `app/<route>/page.tsx`, thin — delegates to a feature's `presentation`
  component for the actual UI.
- A new backend call → a BFF route under `app/api/`, which the feature's `infrastructure` layer
  calls via `fetch('/api/...')` — never a feature's client component calling `api.quill.app`
  directly (see `api-integration.md`).
- New shared UI primitive → `src/shared/presentation/components/ui/`, only after confirming it
  doesn't already exist.
- Feature-specific component (post card, comment thread item) → that feature's own
  `presentation/` folder, not `shared/`, unless a second, unrelated feature needs it too.

## Rule

A feature's `domain`/`application` layers should be framework-agnostic enough that swapping
Next.js for another React framework wouldn't touch them — if a `application` hook imports
`next/navigation`, that's a sign the boundary slipped.
