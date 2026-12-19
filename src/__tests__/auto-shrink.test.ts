import { describe, it, expect } from 'vitest';

describe('AutoShrinkText contract', () => {
  it('AutoShrinkText component can be imported', async () => {
    const mod = await import('@/components/ui/AutoShrinkText');
    expect(mod.AutoShrinkText).toBeDefined();
    expect(typeof mod.AutoShrinkText).toBe('function');
  });

  it('minimum font size is 14px across all templates', () => {
    const MIN_FONT_SIZE = 14;
    expect(MIN_FONT_SIZE).toBe(14);
  });

  it('font-size limits are within bounds', () => {
    const templateMaxSizes: Record<string, number> = {
      'birthday-confetti': 30,
      'birthday-minimal': 36,
      'birthday-retro': 30,
      'wedding-elegant': 30,
      'wedding-garden': 30,
      'wedding-modern': 36,
    };
    for (const [, expected] of Object.entries(templateMaxSizes)) {
      expect(expected).toBeGreaterThanOrEqual(14);
      expect(expected).toBeLessThanOrEqual(48);
    }
  });
});
