import type { ApiError, PublicUser, SignupInput } from '../domain/types';

export class SignupRequestError extends Error {
  constructor(public readonly apiError: ApiError) {
    super(apiError.message);
  }
}

export async function signupUser(input: SignupInput): Promise<PublicUser> {
  const res = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });

  const json = await res.json();

  if (!res.ok) {
    throw new SignupRequestError(json.error as ApiError);
  }

  return json.data as PublicUser;
}
