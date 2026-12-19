export function validateRedirectPath(raw: string | null, origin: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  if (!raw.startsWith('/') || raw.startsWith('//')) return null;
  if (raw.includes('\\') || raw.includes('@')) return null;

  const lower = raw.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) return null;

  try {
    const parsed = new URL(raw, origin);
    if (parsed.origin !== origin) return null;
  } catch {
    return null;
  }

  return raw;
}
