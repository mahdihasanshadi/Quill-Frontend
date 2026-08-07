import { backendFetch } from '@/src/shared/infrastructure/api/backend-fetch';

function authHeader(req: Request): HeadersInit {
  const authorization = req.headers.get('authorization');
  return authorization ? { authorization } : {};
}

export async function GET(req: Request) {
  const backendRes = await backendFetch('/users/me', { headers: authHeader(req) });

  return new Response(await backendRes.text(), {
    status: backendRes.status,
    headers: { 'content-type': 'application/json' },
  });
}

export async function PATCH(req: Request) {
  const backendRes = await backendFetch('/users/me', {
    method: 'PATCH',
    headers: { ...authHeader(req), 'content-type': 'application/json' },
    body: await req.text(),
  });

  return new Response(await backendRes.text(), {
    status: backendRes.status,
    headers: { 'content-type': 'application/json' },
  });
}
