import { backendFetch } from '@/src/shared/infrastructure/api/backend-fetch';

export async function POST(req: Request) {
  const res = await backendFetch('/auth/verify-email', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: await req.text(),
  });

  return new Response(await res.text(), {
    status: res.status,
    headers: { 'content-type': 'application/json' },
  });
}
