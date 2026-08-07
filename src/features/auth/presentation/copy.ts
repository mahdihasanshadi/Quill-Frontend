export const authCopy = {
  signup: {
    heading: 'Create your account',
    fields: {
      email: { label: 'Email', placeholder: 'you@example.com' },
      username: { label: 'Username', placeholder: 'yourname' },
      password: { label: 'Password', placeholder: '••••••••' },
      displayName: { label: 'Display name', placeholder: 'Your Name' },
    },
    submit: 'Sign up',
    submitting: 'Signing up…',
    errors: {
      emailRequired: 'Email is required.',
      emailInvalid: 'Enter a valid email address.',
      usernameRequired: 'Username is required.',
      usernameInvalid:
        'Username must be 3-30 characters, using only letters, numbers, hyphens and underscores.',
      passwordRequired: 'Password is required.',
      passwordTooShort: 'Password must be at least 8 characters.',
      displayNameRequired: 'Display name is required.',
      emailAlreadyInUse: 'That email address is already registered.',
      usernameAlreadyTaken: 'That username is already taken.',
      rateLimited: 'Too many attempts. Please wait a bit and try again.',
      unknown: 'Something went wrong. Please try again.',
    },
  },
  checkEmail: {
    heading: 'Check your email',
    body: "We've sent a verification link to your inbox. Click it to activate your account.",
    loginCta: 'Back to login',
  },
  verifyEmail: {
    verifying: {
      heading: 'Verifying your email…',
      body: 'Hang tight, this only takes a moment.',
    },
    success: {
      heading: 'Email verified',
      body: 'Your account is active. You can now log in.',
      loginCta: 'Log in',
    },
    missingToken: {
      heading: 'Invalid verification link',
      body: "This link is missing its verification code. Check that you copied the full link from your email, or sign up again.",
      signupCta: 'Sign up again',
    },
    error: {
      heading: 'That link is invalid or has expired',
      body: 'Verification links expire after 24 hours or after first use. Sign up again to get a new one, or log in if you already verified.',
      signupCta: 'Sign up again',
      loginCta: 'Log in',
    },
    rateLimited: {
      heading: 'Too many attempts',
      body: 'Please wait a bit and try again.',
    },
  },
} as const;
