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
