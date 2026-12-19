// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { validateRedirectPath } from '@/lib/auth/safe-redirect';

const ORIGIN = 'https://digital-invite.vercel.app';

describe('validateRedirectPath', () => {
  it('accepts /dashboard', () => {
    expect(validateRedirectPath('/dashboard', ORIGIN)).toBe('/dashboard');
  });

  it('accepts /create', () => {
    expect(validateRedirectPath('/create', ORIGIN)).toBe('/create');
  });

  it('rejects //evil.com', () => {
    expect(validateRedirectPath('//evil.com', ORIGIN)).toBeNull();
  });

  it('rejects https://evil.com', () => {
    expect(validateRedirectPath('https://evil.com', ORIGIN)).toBeNull();
  });

  it('rejects javascript:alert(1)', () => {
    expect(validateRedirectPath('javascript:alert(1)', ORIGIN)).toBeNull();
  });

  it('rejects backslash paths', () => {
    expect(validateRedirectPath('/path\\evil', ORIGIN)).toBeNull();
  });

  it('rejects @evil.com', () => {
    expect(validateRedirectPath('/@evil.com', ORIGIN)).toBeNull();
  });

  it('rejects null', () => {
    expect(validateRedirectPath(null, ORIGIN)).toBeNull();
  });

  it('rejects empty string', () => {
    expect(validateRedirectPath('', ORIGIN)).toBeNull();
  });

  it('accepts paths with query params', () => {
    expect(validateRedirectPath('/dashboard?tab=guests', ORIGIN)).toBe('/dashboard?tab=guests');
  });
});
