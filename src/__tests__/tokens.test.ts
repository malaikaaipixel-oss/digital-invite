// @vitest-environment node
import { describe, it, expect, beforeAll } from 'vitest';

// Set a test encryption key before importing
beforeAll(() => {
  process.env.INVITATION_TOKEN_ENCRYPTION_KEY = 'a'.repeat(64);
});

describe('token utilities', () => {
  it('generateToken returns a 64-char hex string', async () => {
    const { generateToken } = await import('@/lib/tokens');
    const token = generateToken();
    expect(token).toHaveLength(64);
    expect(token).toMatch(/^[0-9a-f]+$/);
  });

  it('generateToken produces unique tokens', async () => {
    const { generateToken } = await import('@/lib/tokens');
    const tokens = new Set(Array.from({ length: 10 }, () => generateToken()));
    expect(tokens.size).toBe(10);
  });

  it('hashToken produces a 64-char hex SHA-256 hash', async () => {
    const { hashToken } = await import('@/lib/tokens');
    const hash = hashToken('test-token');
    expect(hash).toHaveLength(64);
    expect(hash).toMatch(/^[0-9a-f]+$/);
  });

  it('hashToken is deterministic', async () => {
    const { hashToken } = await import('@/lib/tokens');
    expect(hashToken('test')).toBe(hashToken('test'));
  });

  it('hashToken produces different hashes for different inputs', async () => {
    const { hashToken } = await import('@/lib/tokens');
    expect(hashToken('token-a')).not.toBe(hashToken('token-b'));
  });

  it('encryptToken and decryptToken round-trip', async () => {
    const { encryptToken, decryptToken } = await import('@/lib/tokens');
    const original = 'test-token-value-12345';
    const encrypted = encryptToken(original);
    expect(encrypted).not.toBe(original);
    const decrypted = decryptToken(encrypted);
    expect(decrypted).toBe(original);
  });

  it('encrypted output is base64url-safe', async () => {
    const { encryptToken } = await import('@/lib/tokens');
    const encrypted = encryptToken('test');
    expect(encrypted).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('decryptToken throws on tampered ciphertext', async () => {
    const { encryptToken, decryptToken } = await import('@/lib/tokens');
    const encrypted = encryptToken('test');
    const tampered = encrypted.slice(0, -2) + 'XX';
    expect(() => decryptToken(tampered)).toThrow();
  });

  it('two encryptions of the same plaintext produce different ciphertexts', async () => {
    const { encryptToken } = await import('@/lib/tokens');
    const a = encryptToken('same-input');
    const b = encryptToken('same-input');
    expect(a).not.toBe(b);
  });
});
