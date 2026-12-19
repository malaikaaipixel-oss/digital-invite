import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test.describe('Login page', () => {
    test('renders login form', async ({ page }) => {
      await page.goto('/login');
      await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
      await expect(page.getByLabel('Email')).toBeVisible();
      await expect(page.getByLabel('Password')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
    });

    test('does not show demo credentials', async ({ page }) => {
      await page.goto('/login');
      const body = await page.textContent('body');
      expect(body?.toLowerCase()).not.toContain('demo credentials');
      expect(body?.toLowerCase()).not.toContain('demo1234');
    });

    test('shows validation error for empty email', async ({ page }) => {
      await page.goto('/login');
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page.getByRole('alert').first()).toContainText('Email is required');
    });

    test('shows validation error for short password', async ({ page }) => {
      await page.goto('/login');
      await page.getByLabel('Email').fill('test@example.com');
      await page.getByLabel('Password').fill('short');
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page.getByRole('alert').first()).toContainText('Password must be at least 6 characters');
    });

    test('has link to registration', async ({ page }) => {
      await page.goto('/login');
      const link = page.getByRole('link', { name: 'Sign up' });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', '/register');
    });
  });

  test.describe('Registration page', () => {
    test('renders registration form', async ({ page }) => {
      await page.goto('/register');
      await expect(page.getByRole('heading', { name: 'Create an account' })).toBeVisible();
      await expect(page.getByLabel('Full name')).toBeVisible();
      await expect(page.getByLabel('Email')).toBeVisible();
      await expect(page.getByLabel('Password')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Create account' })).toBeVisible();
    });

    test('shows validation error for empty name', async ({ page }) => {
      await page.goto('/register');
      await page.getByRole('button', { name: 'Create account' }).click();
      await expect(page.getByRole('alert').first()).toContainText('Full name is required');
    });

    test('has link back to login', async ({ page }) => {
      await page.goto('/register');
      const link = page.getByRole('link', { name: 'Sign in' });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', '/login');
    });

    test('enforces max name length of 40 characters', async ({ page }) => {
      await page.goto('/register');
      const nameInput = page.getByLabel('Full name');
      await expect(nameInput).toHaveAttribute('maxlength', '40');
    });
  });

  test.describe('Protected routes', () => {
    test('redirects /dashboard to /login when unauthenticated', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForURL('**/login**', { timeout: 10000 });
      expect(page.url()).toContain('/login');
    });

    test('redirects /create to /login when unauthenticated', async ({ page }) => {
      await page.goto('/create');
      await page.waitForURL('**/login**', { timeout: 10000 });
      expect(page.url()).toContain('/login');
    });
  });
});
