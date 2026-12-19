import { test, expect } from '@playwright/test';

test.describe('Landing page', () => {
  test('loads the homepage with correct title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Digital Invite/i);
  });

  test('displays the correct headline', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /beautiful invitations/i })).toBeVisible();
  });

  test('mentions birthday and wedding', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(/birthday/i)).toBeVisible();
    await expect(page.getByText(/wedding/i)).toBeVisible();
  });

  test('does not mention competition', async ({ page }) => {
    await page.goto('/');
    const body = await page.textContent('body');
    expect(body?.toLowerCase()).not.toContain('competition');
  });

  test('has navigation links to login and register', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /sign in/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /get started/i })).toBeVisible();
  });

  test('displays the brand logo', async ({ page }) => {
    await page.goto('/');
    const logo = page.locator('a').filter({ hasText: /Digital/ }).filter({ hasText: /Invite/ }).first();
    await expect(logo).toBeVisible();
  });
});
