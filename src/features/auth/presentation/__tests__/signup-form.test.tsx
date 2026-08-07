import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SignupForm } from '../signup-form';

const push = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

function renderForm() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SignupForm />
    </QueryClientProvider>,
  );
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Email'), 'alice@example.com');
  await user.type(screen.getByLabelText('Username'), 'alice');
  await user.type(screen.getByLabelText('Display name'), 'Alice');
  await user.type(screen.getByLabelText('Password'), 'correct-horse-battery');
}

beforeEach(() => {
  push.mockClear();
  global.fetch = jest.fn();
});

describe('SignupForm', () => {
  it('blocks submission and shows field errors when fields are empty', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(await screen.findByText('Email is required.')).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('submits and redirects to check-email on success', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          id: '1',
          email: 'alice@example.com',
          username: 'alice',
          displayName: 'Alice',
          emailVerifiedAt: null,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      }),
    });

    const user = userEvent.setup();
    renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    await waitFor(() => expect(push).toHaveBeenCalledWith('/signup/check-email'));
  });

  it('shows field-level errors from a 400 VALIDATION_ERROR without clearing values', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details: [{ path: 'username', message: 'Username is already taken server-side.' }],
        },
      }),
    });

    const user = userEvent.setup();
    renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(
      await screen.findByText('Username is already taken server-side.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveValue('alice@example.com');
  });

  it('shows a banner for a duplicate email (409) and keeps the form filled', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        error: { code: 'EMAIL_ALREADY_IN_USE', message: 'That email address is already registered.' },
      }),
    });

    const user = userEvent.setup();
    renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(
      await screen.findByText('That email address is already registered.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toHaveValue('alice');
  });

  it('shows a distinct banner for a duplicate username (409)', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        error: { code: 'USERNAME_ALREADY_TAKEN', message: 'That username is already taken.' },
      }),
    });

    const user = userEvent.setup();
    renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(await screen.findByText('That username is already taken.')).toBeInTheDocument();
  });
});
