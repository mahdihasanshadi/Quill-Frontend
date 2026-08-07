import type { ApiError, PublicUser, SignupInput, VerifyEmailResult } from '../domain/types';

export class AuthRequestError extends Error {
  constructor(public readonly apiError: ApiError) {
    super(apiError.message);
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  const json = await res.json();

  if (!res.ok) {
    throw new AuthRequestError(json.error as ApiError);
  }

  return json.data as T;
}

export function signupUser(input: SignupInput): Promise<PublicUser> {
  return postJson<PublicUser>('/api/auth/signup', input);
}

export function verifyEmail(token: string): Promise<VerifyEmailResult> {
  return postJson<VerifyEmailResult>('/api/auth/verify-email', { token });
}
