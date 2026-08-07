import { backendFetch } from '@/src/shared/infrastructure/api/backend-fetch';

export async function GET(req: Request) {
  const authorization = req.headers.get('authorization');

  const backendRes = await backendFetch('/users/me', {
    headers: authorization ? { authorization } : {},
  });

  return new Response(await backendRes.text(), {
    status: backendRes.status,
    headers: { 'content-type': 'application/json' },
  });
}
