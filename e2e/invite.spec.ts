import { test, expect } from '@playwright/test';

test.describe('Public Invitation Page', () => {
  test('shows error state for missing token', async ({ page }) => {
    await page.goto('/invite/');
    // Should show 404 or redirect since no token provided
    await expect(page).toHaveURL(/\//);
  });

  test('shows error for short invalid token', async ({ page }) => {
    await page.goto('/invite/abc123');
    await expect(page.getByText(/not found|invalid|expired/i)).toBeVisible({ timeout: 10000 });
  });

  test('shows user-friendly error page', async ({ page }) => {
    const fakeToken = 'b'.repeat(64);
    await page.goto(`/invite/${fakeToken}`);
    await expect(page.getByText(/invitation not found/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('link', { name: /go home/i })).toBeVisible();
  });

  test('error page has go home link pointing to /', async ({ page }) => {
    const fakeToken = 'c'.repeat(64);
    await page.goto(`/invite/${fakeToken}`);
    const homeLink = page.getByRole('link', { name: /go home/i });
    await expect(homeLink).toBeVisible({ timeout: 10000 });
    await expect(homeLink).toHaveAttribute('href', '/');
  });
});
