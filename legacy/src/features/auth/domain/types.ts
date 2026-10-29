export interface SignupInput {
  email: string;
  username: string;
  password: string;
  displayName: string;
}

export interface PublicUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  emailVerifiedAt: string | null;
  createdAt: string;
}

export type SignupErrorCode =
  | 'VALIDATION_ERROR'
  | 'EMAIL_ALREADY_IN_USE'
  | 'USERNAME_ALREADY_TAKEN'
  | 'RATE_LIMITED'
  | 'UNKNOWN';

export interface ApiFieldError {
  path: string;
  message: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: ApiFieldError[];
}

export interface VerifyEmailResult {
  verified: true;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResult {
  accessToken: string;
  expiresIn: number;
  user: PublicUser;
}

export interface RefreshResult {
  accessToken: string;
  expiresIn: number;
}

export interface PrivateProfile {
  id: string;
  email: string;
  username: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  emailVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
