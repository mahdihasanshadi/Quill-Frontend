import { test, expect } from '@playwright/test';

// Starting Playwright spec for the blog editor's autosave + publish flow (tasks 2.1, 2.2).
// Requires Quill-Backend running against its test DB. See .claude/docs/playwright-setup.md
// and .claude/docs/test-cases.md ("2.1 — Autosave", "2.2 — Publish").

test.describe('@smoke blog editor', () => {
  test.beforeEach(async ({ page }) => {
    // Assumes a seeded verified user and a login helper once Foundation ships.
    await page.goto('/login');
    await page.getByLabel('Email').fill('alice@example.com');
    await page.getByLabel('Password').fill('correct-horse-battery');
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.waitForURL('/');
  });

  test('typing autosaves the draft and reopening shows the saved content', async ({ page }) => {
    await page.goto('/write');
    await page.getByLabel('Title').fill('My First Post');
    await page.getByLabel('Body').fill('Hello, world.');

    await expect(page.getByText('Saved')).toBeVisible({ timeout: 5000 });

    const url = page.url();
    await page.goto('/write'); // navigate away
    await page.goto(url); // and back

    await expect(page.getByLabel('Title')).toHaveValue('My First Post');
    await expect(page.getByLabel('Body')).toHaveValue('Hello, world.');
  });

  test('publish shows a confirmation and the resulting URL uses the backend-issued slug', async ({ page }) => {
    await page.goto('/write');
    await page.getByLabel('Title').fill('A Publishable Post');
    await page.getByLabel('Body').fill('Some real content here.');
    await expect(page.getByText('Saved')).toBeVisible({ timeout: 5000 });

    await page.getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByText(/publish this post/i)).toBeVisible();
    await page.getByRole('button', { name: 'Confirm' }).click();

    await page.waitForURL(/\/alice\/a-publishable-post/);
  });
});
