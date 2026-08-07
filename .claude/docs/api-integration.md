# API Integration — BFF Route Pattern

## Why a BFF layer, not a direct browser call

The browser never calls `api.quill.app` directly. Every backend call goes through a Next.js
route handler under `app/api/`, which forwards to the backend server-side. This keeps the
refresh-token cookie same-site off `quill.app` (never sent cross-origin to a separate API
domain from the browser) and keeps the backend's CORS allowlist to one trusted origin instead of
needing to reason about arbitrary browser origins.

## Pattern

```ts
// app/api/posts/[id]/route.ts
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const accessToken = await getServerAccessToken(req); // from the session context, not a client header
  const res = await fetch(`${process.env.BACKEND_URL}/posts/${params.id}`, {
    method: 'PATCH',
    headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' },
    body: await req.text(),
  });
  return new Response(await res.text(), { status: res.status });
}
```

Feature `infrastructure` layers call `fetch('/api/posts/...')` (same-origin, relative) — never
the backend URL directly, even from server components. That indirection is what makes the BFF
boundary real rather than nominal.

## Session / token handling

The BFF layer is where the access token lives server-side between the browser and the backend —
see `docs/ux-flows.md` and the auth feature's `application` layer for the exact session-context
shape once Foundation ships. The refresh-token cookie set by the backend is forwarded
transparently through the BFF's `Set-Cookie`/`Cookie` headers; don't try to read or parse it in
frontend code.

## Error shape passthrough

The backend's `{ error: { code, message } }` shape passes through BFF routes unchanged — don't
re-wrap or re-shape it. Feature `application` hooks switch on `error.code`, never on
`error.message`.

## Server Components fetching directly

A Server Component can call a BFF route's handler function directly (not over HTTP, just an
import) when it only needs a read and doesn't need the mutation ceremony — e.g. the timeline
page's initial server-rendered page load. Client-side pagination (infinite scroll) still goes
through the same route over `fetch` via TanStack Query. Keep both paths going through the same
underlying BFF logic rather than duplicating the backend call.
