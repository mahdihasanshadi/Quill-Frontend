import { StrictMode } from 'react';
import { render, screen } from '@testing-library/react';
import { VerifyEmailScreen } from '../verify-email-screen';

// Rendered under StrictMode deliberately: it's what caught the real bug this
// screen shipped with (an effect-fired useMutation call losing track of its
// in-flight request across Strict Mode's dev-only mount->cleanup->remount
// cycle) — a non-StrictMode render wouldn't have failed.
function renderScreen(token: string | null) {
  return render(
    <StrictMode>
      <VerifyEmailScreen token={token} />
    </StrictMode>,
  );
}

beforeEach(() => {
  global.fetch = jest.fn();
});

describe('VerifyEmailScreen', () => {
  it('shows an error and makes no request when the URL has no token', () => {
    renderScreen(null);

    expect(screen.getByText('Invalid verification link')).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('fires exactly one verify request for a present token and shows success', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: { verified: true } }),
    });

    renderScreen('a-real-token');

    expect(await screen.findByText('Email verified')).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith(
      '/api/auth/verify-email',
      expect.objectContaining({ body: JSON.stringify({ token: 'a-real-token' }) }),
    );
  });

  it('shows an expired/invalid message with fallback CTAs on INVALID_VERIFICATION_TOKEN', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        error: {
          code: 'INVALID_VERIFICATION_TOKEN',
          message: 'That verification link is invalid or has expired.',
        },
      }),
    });

    renderScreen('a-bad-token');

    expect(await screen.findByText('That link is invalid or has expired')).toBeInTheDocument();
    expect(screen.getByText('Sign up again')).toBeInTheDocument();
    expect(screen.getByText('Log in')).toBeInTheDocument();
  });

  it('shows a rate-limit message distinct from the invalid-token message', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        error: { code: 'RATE_LIMITED', message: 'Too many requests.' },
      }),
    });

    renderScreen('a-token');

    expect(await screen.findByText('Too many attempts')).toBeInTheDocument();
  });

  it('shows a verifying state before the request resolves', () => {
    (global.fetch as jest.Mock).mockReturnValue(new Promise(() => {}));

    renderScreen('a-token');

    expect(screen.getByText('Verifying your email…')).toBeInTheDocument();
  });
});
