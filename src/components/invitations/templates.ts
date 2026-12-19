export interface TemplateInfo {
  id: string;
  name: string;
  category: 'birthday' | 'wedding';
  description: string;
  fonts: { heading: string; body: string };
  lightPalette: { bg: string; text: string; accent: string; muted: string };
  darkPalette: { bg: string; text: string; accent: string; muted: string };
}

export const TEMPLATES: TemplateInfo[] = [
  {
    id: 'birthday-confetti',
    name: 'Confetti',
    category: 'birthday',
    description: 'Festive and fun with colorful confetti accents',
    fonts: { heading: 'font-display', body: 'font-sans' },
    lightPalette: { bg: '#FFF9F0', text: '#1a1a2e', accent: '#E8584F', muted: '#7D7068' },
    darkPalette: { bg: '#1a1a2e', text: '#FFF9F0', accent: '#FF7B73', muted: '#A09890' },
  },
  {
    id: 'birthday-minimal',
    name: 'Minimal',
    category: 'birthday',
    description: 'Clean and modern with understated elegance',
    fonts: { heading: 'font-display', body: 'font-sans' },
    lightPalette: { bg: '#FFFFFF', text: '#0E0F12', accent: '#5B7CFA', muted: '#6B7280' },
    darkPalette: { bg: '#111118', text: '#F0F0F5', accent: '#7B9CFF', muted: '#8B8E96' },
  },
  {
    id: 'birthday-retro',
    name: 'Retro',
    category: 'birthday',
    description: 'Vibrant retro vibes with bold shapes and warm tones',
    fonts: { heading: 'font-display', body: 'font-sans' },
    lightPalette: { bg: '#FEF3E2', text: '#2D1810', accent: '#D97706', muted: '#92705A' },
    darkPalette: { bg: '#2D1810', text: '#FEF3E2', accent: '#FBBF24', muted: '#B8A090' },
  },
  {
    id: 'wedding-elegant',
    name: 'Elegant',
    category: 'wedding',
    description: 'Timeless sophistication with classic serif details',
    fonts: { heading: 'font-display', body: 'font-sans' },
    lightPalette: { bg: '#FDFBF7', text: '#1C1917', accent: '#8B6914', muted: '#78716C' },
    darkPalette: { bg: '#1C1917', text: '#FDFBF7', accent: '#D4A843', muted: '#A8A29E' },
  },
  {
    id: 'wedding-garden',
    name: 'Garden',
    category: 'wedding',
    description: 'Soft and romantic with botanical inspiration',
    fonts: { heading: 'font-display', body: 'font-sans' },
    lightPalette: { bg: '#F7FAF5', text: '#1A2E1A', accent: '#4E8B3C', muted: '#6B8068' },
    darkPalette: { bg: '#1A2E1A', text: '#F7FAF5', accent: '#7DC06A', muted: '#90A888' },
  },
  {
    id: 'wedding-modern',
    name: 'Modern',
    category: 'wedding',
    description: 'Bold and contemporary with geometric lines',
    fonts: { heading: 'font-display', body: 'font-sans' },
    lightPalette: { bg: '#F8F8FA', text: '#18181B', accent: '#7C3AED', muted: '#71717A' },
    darkPalette: { bg: '#18181B', text: '#F8F8FA', accent: '#A78BFA', muted: '#A1A1AA' },
  },
];

export function getTemplate(id: string): TemplateInfo | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

export function getTemplatesByCategory(category: 'birthday' | 'wedding'): TemplateInfo[] {
  return TEMPLATES.filter((t) => t.category === category);
}
