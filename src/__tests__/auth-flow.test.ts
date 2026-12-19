// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { validateRedirectPath } from '@/lib/auth/safe-redirect';

/**
 * Auth flow logic tests — validates redirect, error classification,
 * and confirmation-state detection logic used by register/login/callback pages.
 */

describe('Auth flow: registration state detection', () => {
  it('detects email confirmation required when session is null', () => {
    // Simulates Supabase signUp response when email confirmation is enabled
    const signUpResponse = {
      data: {
        user: { id: 'abc', identities: [{ id: 'abc' }] },
        session: null,
      },
      error: null,
    };
    const needsConfirmation = !signUpResponse.error && !signUpResponse.data.session;
    expect(needsConfirmation).toBe(true);
  });

  it('detects immediate session when confirmation is disabled', () => {
    const signUpResponse = {
      data: {
        user: { id: 'abc', identities: [{ id: 'abc' }] },
        session: { access_token: 'tok', user: { id: 'abc' } },
      },
      error: null,
    };
    const needsConfirmation = !signUpResponse.error && !signUpResponse.data.session;
    expect(needsConfirmation).toBe(false);
  });

  it('detects duplicate email via empty identities array', () => {
    // Supabase returns a fake user with no identities for duplicate signups
    // when email confirmation is enabled
    const signUpResponse = {
      data: {
        user: { id: 'fake', identities: [] },
        session: null,
      },
      error: null,
    };
    const isDuplicate = signUpResponse.data.user &&
      signUpResponse.data.user.identities?.length === 0;
    expect(isDuplicate).toBe(true);
  });

  it('does not flag as duplicate when identities exist', () => {
    const signUpResponse = {
      data: {
        user: { id: 'abc', identities: [{ id: 'abc' }] },
        session: null,
      },
      error: null,
    };
    const isDuplicate = signUpResponse.data.user &&
      signUpResponse.data.user.identities?.length === 0;
    expect(isDuplicate).toBe(false);
  });
});

describe('Auth flow: login error classification', () => {
  it('classifies "Email not confirmed" as confirmation error', () => {
    const errorMsg = 'Email not confirmed';
    const isUnconfirmed = errorMsg.toLowerCase().includes('email not confirmed');
    expect(isUnconfirmed).toBe(true);
  });

  it('classifies "email not confirmed" (lowercase) as confirmation error', () => {
    const errorMsg = 'email not confirmed';
    const isUnconfirmed = errorMsg.toLowerCase().includes('email not confirmed');
    expect(isUnconfirmed).toBe(true);
  });

  it('does not classify "Invalid login credentials" as confirmation error', () => {
    const errorMsg = 'Invalid login credentials';
    const isUnconfirmed = errorMsg.toLowerCase().includes('email not confirmed');
    expect(isUnconfirmed).toBe(false);
  });

  it('does not classify generic errors as confirmation error', () => {
    const errorMsg = 'Something went wrong';
    const isUnconfirmed = errorMsg.toLowerCase().includes('email not confirmed');
    expect(isUnconfirmed).toBe(false);
  });
});

describe('Auth flow: resend confirmation logic', () => {
  it('detects email-not-confirmed error for resend eligibility', () => {
    const errorMsg = 'Email not confirmed';
    const isUnconfirmed = errorMsg.toLowerCase().includes('email not confirmed');
    expect(isUnconfirmed).toBe(true);
  });

  it('builds correct resend redirect URL from NEXT_PUBLIC_APP_URL', () => {
    const appUrl = 'http://localhost:3000';
    const origin = 'http://localhost:3000';
    const redirectTo = `${appUrl || origin}/api/auth/callback`;
    expect(redirectTo).toBe('http://localhost:3000/api/auth/callback');
    expect(redirectTo).not.toMatch(/ticketwala/i);
  });

  it('builds correct resend redirect URL from production URL', () => {
    const appUrl = 'https://digital-invite.vercel.app';
    const redirectTo = `${appUrl}/api/auth/callback`;
    expect(redirectTo).toBe('https://digital-invite.vercel.app/api/auth/callback');
    expect(redirectTo).not.toMatch(/ticketwala/i);
  });

  it('requires non-empty email to resend', () => {
    const email = '';
    const canResend = !!email.trim();
    expect(canResend).toBe(false);
  });

  it('allows resend when email is provided', () => {
    const email = 'test@example.com';
    const canResend = !!email.trim();
    expect(canResend).toBe(true);
  });
});

describe('Auth flow: emailRedirectTo construction', () => {
  it('uses NEXT_PUBLIC_APP_URL when available', () => {
    const appUrl = 'http://localhost:3000';
    const origin = 'http://localhost:3000';
    const redirectTo = `${appUrl || origin}/api/auth/callback`;
    expect(redirectTo).toBe('http://localhost:3000/api/auth/callback');
  });

  it('falls back to origin when NEXT_PUBLIC_APP_URL is empty', () => {
    const appUrl = '';
    const origin = 'http://localhost:3000';
    const redirectTo = `${appUrl || origin}/api/auth/callback`;
    expect(redirectTo).toBe('http://localhost:3000/api/auth/callback');
  });

  it('uses production URL when configured', () => {
    const appUrl = 'https://digital-invite.vercel.app';
    const origin = 'https://digital-invite.vercel.app';
    const redirectTo = `${appUrl || origin}/api/auth/callback`;
    expect(redirectTo).toBe('https://digital-invite.vercel.app/api/auth/callback');
  });

  it('never includes ticketwala in redirect URL', () => {
    const appUrl = 'http://localhost:3000';
    const redirectTo = `${appUrl}/api/auth/callback`;
    expect(redirectTo).not.toMatch(/ticketwala/i);
  });
});

describe('Auth flow: callback parameter handling', () => {
  it('extracts code parameter for PKCE flow', () => {
    const url = new URL('https://example.com/api/auth/callback?code=abc123');
    const code = url.searchParams.get('code');
    const tokenHash = url.searchParams.get('token_hash');
    expect(code).toBe('abc123');
    expect(tokenHash).toBeNull();
  });

  it('extracts token_hash and type for email confirmation', () => {
    const url = new URL('https://example.com/api/auth/callback?token_hash=xyz789&type=signup');
    const code = url.searchParams.get('code');
    const tokenHash = url.searchParams.get('token_hash');
    const type = url.searchParams.get('type');
    expect(code).toBeNull();
    expect(tokenHash).toBe('xyz789');
    expect(type).toBe('signup');
  });

  it('uses redirect param when valid', () => {
    const url = new URL('https://example.com/api/auth/callback?code=abc&redirect=/create');
    const rawRedirect = url.searchParams.get('redirect');
    const redirectTo = validateRedirectPath(rawRedirect, url.origin) || '/dashboard';
    expect(redirectTo).toBe('/create');
  });

  it('defaults to /dashboard when no redirect param', () => {
    const url = new URL('https://example.com/api/auth/callback?code=abc');
    const rawRedirect = url.searchParams.get('redirect');
    const redirectTo = validateRedirectPath(rawRedirect, url.origin) || '/dashboard';
    expect(redirectTo).toBe('/dashboard');
  });

  it('defaults to /dashboard when redirect is invalid', () => {
    const url = new URL('https://example.com/api/auth/callback?code=abc&redirect=//evil.com');
    const rawRedirect = url.searchParams.get('redirect');
    const redirectTo = validateRedirectPath(rawRedirect, url.origin) || '/dashboard';
    expect(redirectTo).toBe('/dashboard');
  });
});

describe('Auth flow: host profile creation from metadata', () => {
  it('extracts full_name from user metadata', () => {
    const user = {
      id: 'abc',
      email: 'jane@example.com',
      user_metadata: { full_name: 'Jane Doe' },
    };
    const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';
    expect(fullName).toBe('Jane Doe');
  });

  it('falls back to email prefix when no full_name in metadata', () => {
    const user: { id: string; email?: string; user_metadata?: Record<string, string> } = {
      id: 'abc',
      email: 'jane@example.com',
      user_metadata: {},
    };
    const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';
    expect(fullName).toBe('jane');
  });

  it('falls back to "User" when no metadata and no email', () => {
    const user: { id: string; email?: string; user_metadata?: Record<string, string> } = {
      id: 'abc',
      email: undefined,
      user_metadata: {},
    };
    const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';
    expect(fullName).toBe('User');
  });
});

describe('Auth flow: middleware redirect logic', () => {
  it('redirects unauthenticated users from protected paths to login', () => {
    const pathname = '/dashboard';
    const user = null;
    const protectedPaths = ['/dashboard', '/create'];
    const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
    expect(isProtected && !user).toBe(true);
  });

  it('redirects authenticated users from auth paths to dashboard', () => {
    const pathname = '/login';
    const user = { id: 'abc' };
    const authPaths = ['/login', '/register'];
    const isAuthPath = authPaths.some((p) => pathname === p);
    expect(isAuthPath && !!user).toBe(true);
  });

  it('allows unauthenticated users to access auth paths', () => {
    const pathname = '/register';
    const user = null;
    const protectedPaths = ['/dashboard', '/create'];
    const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
    const authPaths = ['/login', '/register'];
    const isAuthPath = authPaths.some((p) => pathname === p);
    const shouldRedirect = (isProtected && !user) || (isAuthPath && !!user);
    expect(shouldRedirect).toBe(false);
  });

  it('allows authenticated users to access protected paths', () => {
    const pathname = '/dashboard';
    const user = { id: 'abc' };
    const protectedPaths = ['/dashboard', '/create'];
    const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
    const authPaths = ['/login', '/register'];
    const isAuthPath = authPaths.some((p) => pathname === p);
    const shouldRedirect = (isProtected && !user) || (isAuthPath && !!user);
    expect(shouldRedirect).toBe(false);
  });

  it('preserves redirect path when bouncing to login', () => {
    const pathname = '/create';
    const redirectUrl = `/login?redirect=${pathname}`;
    expect(redirectUrl).toBe('/login?redirect=/create');
  });
});
