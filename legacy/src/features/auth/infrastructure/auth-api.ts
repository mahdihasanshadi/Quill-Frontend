import type {
  ApiError,
  LoginInput,
  LoginResult,
  PrivateProfile,
  PublicUser,
  RefreshResult,
  SignupInput,
  VerifyEmailResult,
} from '../domain/types';

export class AuthRequestError extends Error {
  constructor(public readonly apiError: ApiError) {
    super(apiError.message);
  }
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const json = await res.json();

  if (!res.ok) {
    throw new AuthRequestError(json.error as ApiError);
  }

  return json.data as T;
}

function postJson<T>(url: string, body: unknown): Promise<T> {
  return fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }).then(parseJsonResponse<T>);
}

export function signupUser(input: SignupInput): Promise<PublicUser> {
  return postJson<PublicUser>('/api/auth/signup', input);
}

export function verifyEmail(token: string): Promise<VerifyEmailResult> {
  return postJson<VerifyEmailResult>('/api/auth/verify-email', { token });
}

export function loginUser(input: LoginInput): Promise<LoginResult> {
  return postJson<LoginResult>('/api/auth/login', input);
}

export function refreshSession(): Promise<RefreshResult> {
  return fetch('/api/auth/refresh', { method: 'POST' }).then(parseJsonResponse<RefreshResult>);
}

export async function logoutSession(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST' });
}

export function fetchCurrentUser(accessToken: string): Promise<PrivateProfile> {
  return fetch('/api/users/me', {
    headers: { authorization: `Bearer ${accessToken}` },
  }).then(parseJsonResponse<PrivateProfile>);
}
