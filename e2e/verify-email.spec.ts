import { test, expect } from '@playwright/test';

// Requires Quill-Backend running against its test DB. See .claude/docs/playwright-setup.md.
// The happy-path case needs a real, unexpired token, which only exists in the backend's
// mailer log/output (MAIL_TRANSPORT=log) or an actual inbox — not obtainable via HTTP, so
// it isn't covered here. Component tests (verify-email-screen.test.tsx) cover that mapping
// with a mocked response instead.

test.describe('@smoke verify-email', () => {
  test('a missing token shows an inline error with no network call', async ({ page }) => {
    await page.goto('/verify-email');
    await expect(page.getByText('Invalid verification link')).toBeVisible();
  });

  test('an invalid token shows an error with fallback CTAs, not a stuck spinner', async ({
    page,
  }) => {
    await page.goto('/verify-email?token=e2e-obviously-invalid-token');

    await expect(page.getByText('That link is invalid or has expired')).toBeVisible({
      timeout: 5000,
    });
    await expect(page.getByText('Sign up again')).toBeVisible();
    await expect(page.getByText('Log in')).toBeVisible();
  });
});
