import { test, expect } from '@playwright/test';

// Requires Quill-Backend running against its test DB. See .claude/docs/playwright-setup.md.

test.describe('@smoke signup', () => {
  test('a new visitor can sign up and lands on the check-your-email screen', async ({ page }) => {
    const unique = Date.now();

    await page.goto('/signup');
    await page.getByLabel('Email').fill(`e2e-signup-${unique}@example.com`);
    await page.getByLabel('Username').fill(`e2esignup${unique}`);
    await page.getByLabel('Display name').fill('E2E Signup');
    await page.getByLabel('Password').fill('correct-horse-battery-staple');

    await page.getByRole('button', { name: 'Sign up' }).click();

    await page.waitForURL('/signup/check-email');
    await expect(page.getByText('Check your email')).toBeVisible();
  });

  test('a duplicate email shows an inline error and keeps the form filled', async ({ page }) => {
    const unique = Date.now();
    const email = `e2e-dup-${unique}@example.com`;

    await page.goto('/signup');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Username').fill(`e2edupfirst${unique}`);
    await page.getByLabel('Display name').fill('E2E Dup');
    await page.getByLabel('Password').fill('correct-horse-battery-staple');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await page.waitForURL('/signup/check-email');

    await page.goto('/signup');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Username').fill(`e2edupsecond${unique}`);
    await page.getByLabel('Display name').fill('E2E Dup Again');
    await page.getByLabel('Password').fill('correct-horse-battery-staple');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText('That email address is already registered.')).toBeVisible();
    await expect(page.getByLabel('Username')).toHaveValue(`e2edupsecond${unique}`);
  });
});
