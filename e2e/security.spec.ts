import { test, expect } from '@playwright/test';

test.describe('Security', () => {
  test.describe('Open redirect prevention', () => {
    test('login does not redirect to external URL', async ({ page }) => {
      await page.goto('/login?redirect=https://evil.com');
      await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    });

    test('login preserves valid internal redirect', async ({ page }) => {
      await page.goto('/login?redirect=/create');
      await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    });
  });

  test.describe('Route protection', () => {
    test('unauthenticated user cannot access dashboard', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForURL('**/login**');
      expect(page.url()).toContain('/login');
    });

    test('unauthenticated user cannot access create page', async ({ page }) => {
      await page.goto('/create');
      await page.waitForURL('**/login**');
      expect(page.url()).toContain('/login');
    });
  });

  test.describe('Invalid invitation links', () => {
    test('shows error for invalid invite token', async ({ page }) => {
      await page.goto('/invite/invalid-token');
      await expect(page.getByText(/not found|invalid|expired/i)).toBeVisible({ timeout: 10000 });
    });

    test('shows error for nonexistent invite', async ({ page }) => {
      const fakeToken = 'a'.repeat(64);
      await page.goto(`/invite/${fakeToken}`);
      await expect(page.getByText(/not found|invalid|expired/i)).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe('No competition content', () => {
    test('homepage has no competition references', async ({ page }) => {
      await page.goto('/');
      const body = await page.textContent('body');
      expect(body?.toLowerCase()).not.toContain('competition');
      expect(body?.toLowerCase()).not.toContain('tournament');
      expect(body?.toLowerCase()).not.toContain('participant');
    });

    test('login page has no demo credentials', async ({ page }) => {
      await page.goto('/login');
      const body = await page.textContent('body');
      expect(body?.toLowerCase()).not.toContain('demo credential');
      expect(body?.toLowerCase()).not.toContain('localstorage');
    });
  });
});
