import { test, expect } from '@playwright/test';

test.describe('Responsive layout', () => {
  test.describe('Desktop (1280x720)', () => {
    test.use({ viewport: { width: 1280, height: 720 } });

    test('login page renders correctly', async ({ page }) => {
      await page.goto('/login');
      await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    });

    test('homepage renders correctly', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { name: /beautiful invitations/i })).toBeVisible();
    });
  });

  test.describe('Tablet (768x1024)', () => {
    test.use({ viewport: { width: 768, height: 1024 } });

    test('login page renders correctly', async ({ page }) => {
      await page.goto('/login');
      await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    });

    test('registration page renders correctly', async ({ page }) => {
      await page.goto('/register');
      await expect(page.getByRole('heading', { name: 'Create an account' })).toBeVisible();
    });
  });

  test.describe('Mobile (375x667)', () => {
    test.use({ viewport: { width: 375, height: 667 } });

    test('login page renders with full-width button', async ({ page }) => {
      await page.goto('/login');
      await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
      const button = page.getByRole('button', { name: 'Sign in' });
      await expect(button).toBeVisible();
      const box = await button.boundingBox();
      expect(box).toBeTruthy();
      expect(box!.width).toBeGreaterThanOrEqual(200);
    });

    test('registration page renders correctly', async ({ page }) => {
      await page.goto('/register');
      await expect(page.getByRole('heading', { name: 'Create an account' })).toBeVisible();
    });

    test('homepage renders correctly on mobile', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { name: /beautiful invitations/i })).toBeVisible();
    });
  });
});

test.describe('Accessibility', () => {
  test('login form has proper labels', async ({ page }) => {
    await page.goto('/login');
    const emailInput = page.getByLabel('Email');
    await expect(emailInput).toBeVisible();
    await expect(emailInput).toHaveAttribute('type', 'email');
    await expect(emailInput).toHaveAttribute('autocomplete', 'email');

    const passwordInput = page.getByLabel('Password');
    await expect(passwordInput).toBeVisible();
    await expect(passwordInput).toHaveAttribute('type', 'password');
    await expect(passwordInput).toHaveAttribute('autocomplete', 'current-password');
  });

  test('register form has proper labels and autocomplete', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByLabel('Full name')).toHaveAttribute('autocomplete', 'name');
    await expect(page.getByLabel('Email')).toHaveAttribute('autocomplete', 'email');
    await expect(page.getByLabel('Password')).toHaveAttribute('autocomplete', 'new-password');
  });

  test('error messages use alert role', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Sign in' }).click();
    const alert = page.getByRole('alert').first();
    await expect(alert).toBeVisible();
  });
});
