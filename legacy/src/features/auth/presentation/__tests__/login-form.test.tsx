import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SessionProvider } from '../../application/session-context';
import { LoginForm } from '../login-form';

const push = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

function renderForm(returnTo: string | null = null) {
  return render(
    <SessionProvider>
      <LoginForm returnTo={returnTo} />
    </SessionProvider>,
  );
}

function mockSilentRefreshFailure() {
  return {
    ok: false,
    json: async () => ({ error: { code: 'INVALID_REFRESH_TOKEN', message: 'nope' } }),
  };
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Email'), 'alice@example.com');
  await user.type(screen.getByLabelText('Password'), 'correct-horse-battery');
}

beforeEach(() => {
  push.mockClear();
  global.fetch = jest.fn().mockResolvedValueOnce(mockSilentRefreshFailure());
});

describe('LoginForm', () => {
  it('blocks submission and shows field errors when fields are empty', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Email is required.')).toBeInTheDocument();
    // Only the silent-refresh call from mount, no login POST.
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it('redirects to "/" by default on success', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          accessToken: 'tok',
          expiresIn: 900,
          user: { id: '1', email: 'alice@example.com', username: 'alice', displayName: 'Alice', emailVerifiedAt: null, createdAt: '2026-01-01' },
        },
      }),
    });

    const user = userEvent.setup();
    renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    await waitFor(() => expect(push).toHaveBeenCalledWith('/'));
  });

  it('redirects to returnTo when provided and it is a relative path', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          accessToken: 'tok',
          expiresIn: 900,
          user: { id: '1', email: 'alice@example.com', username: 'alice', displayName: 'Alice', emailVerifiedAt: null, createdAt: '2026-01-01' },
        },
      }),
    });

    const user = userEvent.setup();
    renderForm('/my-posts');
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    await waitFor(() => expect(push).toHaveBeenCalledWith('/my-posts'));
  });

  it('ignores a returnTo that is not a relative path (open-redirect guard)', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          accessToken: 'tok',
          expiresIn: 900,
          user: { id: '1', email: 'alice@example.com', username: 'alice', displayName: 'Alice', emailVerifiedAt: null, createdAt: '2026-01-01' },
        },
      }),
    });

    const user = userEvent.setup();
    renderForm('https://evil.example.com');
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    await waitFor(() => expect(push).toHaveBeenCalledWith('/'));
  });

  it('shows an inline error on invalid credentials without clearing the email field', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' },
      }),
    });

    const user = userEvent.setup();
    renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Email or password is incorrect.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveValue('alice@example.com');
  });

  it('shows a rate-limit message distinct from the invalid-credentials message', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: { code: 'RATE_LIMITED', message: 'Too many requests.' } }),
    });

    const user = userEvent.setup();
    renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(
      await screen.findByText('Too many attempts. Please wait a bit and try again.'),
    ).toBeInTheDocument();
  });
});
