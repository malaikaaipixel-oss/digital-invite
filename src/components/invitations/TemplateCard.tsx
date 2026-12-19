'use client';

import type { TemplateInfo } from './templates';

interface TemplateCardProps {
  template: TemplateInfo;
  selected: boolean;
  onSelect: (id: string) => void;
}

export function TemplateCard({ template, selected, onSelect }: TemplateCardProps) {
  const palette = template.lightPalette;
  const categoryLabel = template.category === 'birthday' ? 'Birthday' : 'Wedding';

  return (
    <button
      onClick={() => onSelect(template.id)}
      className={`group w-full overflow-hidden rounded-[20px] border-2 text-left transition-all ${
        selected
          ? 'border-accent bg-accent-soft shadow-sm'
          : 'border-line bg-surface hover:border-accent/40'
      }`}
      aria-pressed={selected}
      aria-label={`Select ${template.name} template`}
    >
      <div
        className="flex h-40 items-center justify-center p-4"
        style={{ backgroundColor: palette.bg }}
      >
        <div className="text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: palette.accent }}>
            {categoryLabel}
          </p>
          <p className="mt-1 font-display text-lg font-bold" style={{ color: palette.text }}>
            {template.name}
          </p>
          <p className="mt-0.5 text-[10px]" style={{ color: palette.muted }}>
            Template Preview
          </p>
        </div>
      </div>
      <div className="p-4">
        <p className="text-sm font-semibold text-ink">{template.name}</p>
        <p className="mt-0.5 text-xs text-muted">{template.description}</p>
      </div>
    </button>
  );
}
