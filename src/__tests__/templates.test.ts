// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { TEMPLATES, getTemplate, getTemplatesByCategory } from '@/components/invitations/templates';

describe('template registry', () => {
  it('has exactly 6 invitation templates', () => {
    expect(TEMPLATES).toHaveLength(6);
  });

  it('has 3 birthday templates', () => {
    expect(getTemplatesByCategory('birthday')).toHaveLength(3);
  });

  it('has 3 wedding templates', () => {
    expect(getTemplatesByCategory('wedding')).toHaveLength(3);
  });

  it('each template has unique id', () => {
    const ids = TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('birthday templates start with birthday-', () => {
    for (const t of getTemplatesByCategory('birthday')) {
      expect(t.id).toMatch(/^birthday-/);
    }
  });

  it('wedding templates start with wedding-', () => {
    for (const t of getTemplatesByCategory('wedding')) {
      expect(t.id).toMatch(/^wedding-/);
    }
  });

  it('no competition templates exist', () => {
    for (const t of TEMPLATES) {
      expect(t.id).not.toMatch(/^comp-/);
    }
  });

  it('getTemplate returns correct template', () => {
    const t = getTemplate('birthday-confetti');
    expect(t).toBeDefined();
    expect(t!.name).toBe('Confetti');
    expect(t!.category).toBe('birthday');
  });

  it('getTemplate returns undefined for unknown id', () => {
    expect(getTemplate('unknown-template')).toBeUndefined();
  });

  it('each template has light and dark palettes', () => {
    for (const t of TEMPLATES) {
      expect(t.lightPalette.bg).toBeTruthy();
      expect(t.lightPalette.text).toBeTruthy();
      expect(t.lightPalette.accent).toBeTruthy();
      expect(t.lightPalette.muted).toBeTruthy();
      expect(t.darkPalette.bg).toBeTruthy();
      expect(t.darkPalette.text).toBeTruthy();
      expect(t.darkPalette.accent).toBeTruthy();
      expect(t.darkPalette.muted).toBeTruthy();
    }
  });

  it('light and dark palettes are different', () => {
    for (const t of TEMPLATES) {
      expect(t.lightPalette.bg).not.toBe(t.darkPalette.bg);
    }
  });

  it('each template has non-empty name and description', () => {
    for (const t of TEMPLATES) {
      expect(t.name.length).toBeGreaterThan(0);
      expect(t.description.length).toBeGreaterThan(0);
    }
  });

  it('expected template names exist', () => {
    const names = TEMPLATES.map((t) => t.name);
    expect(names).toContain('Confetti');
    expect(names).toContain('Minimal');
    expect(names).toContain('Retro');
    expect(names).toContain('Elegant');
    expect(names).toContain('Garden');
    expect(names).toContain('Modern');
  });
});
