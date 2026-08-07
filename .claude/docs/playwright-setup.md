# Quill Frontend — Playwright Setup

## Install

```
npm install -D @playwright/test
npx playwright install --with-deps chromium
```

## `playwright.config.ts`

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  retries: 0,
  use: { baseURL: process.env.APP_BASE_URL ?? 'http://localhost:3000' },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

This needs `Quill-Backend` running against its test database at the URL configured in
`BACKEND_URL` — the frontend's BFF routes call a real backend, there's no mock server. Start
both before running the e2e suite.

## Seeding

Rely on the backend's `e2e/fixtures/seed.ts` (seeded users `alice`/`bob`) so both repos' specs
share fixture data and don't drift into two different "test users."

## `@smoke` tags

Same convention as `testing.md` — critical-path specs tagged `@smoke`.

## Mocking failure paths

For the optimistic-rollback cases (like, follow, comment), intercept the relevant BFF route with
`page.route()` and force a 500, rather than trying to make the real backend fail — that keeps
these tests fast and independent of backend state.

## Not in the Stop hook

Same reasoning as the backend: needs a running app (and a running backend). Runs in
`/ship-feature`'s verify step and `/qa-gate`.
