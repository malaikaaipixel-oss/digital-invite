'use client';

import { useEffect, useRef } from 'react';
import type { InvitationCardProps } from './CardProps';
import { getTemplate } from './templates';
import { AutoShrinkText } from '@/components/ui';

function truncateText(text: string, maxLen: number): { text: string; truncated: boolean } {
  if (text.length <= maxLen) return { text, truncated: false };
  return { text: text.slice(0, maxLen - 1) + '\u2026', truncated: true };
}

export function InvitationCard(props: InvitationCardProps) {
  const title = truncateText(props.title, 50);
  const message = truncateText(props.message, 280);
  const venue = truncateText(props.venue, 80);

  const onTruncationRef = useRef(props.onTruncation);
  onTruncationRef.current = props.onTruncation;

  useEffect(() => {
    const truncated: string[] = [];
    if (title.truncated) truncated.push('title');
    if (message.truncated) truncated.push('message');
    if (venue.truncated) truncated.push('venue');
    onTruncationRef.current?.(truncated);
  }, [title.truncated, message.truncated, venue.truncated]);

  const template = getTemplate(props.templateId);
  if (!template) return <div className="card p-8 text-center text-muted">Template not found</div>;

  const palette = props.palette === 'dark' ? template.darkPalette : template.lightPalette;
  const baseStyle = { backgroundColor: palette.bg, color: palette.text };
  const inner = {
    title, message, venue, palette, baseStyle,
    date: props.date, time: props.time,
    hostName: props.hostName,
    subEvents: props.subEvents,
    eventType: props.eventType,
  };

  switch (props.templateId) {
    case 'birthday-confetti': return <ConfettiCard {...inner} />;
    case 'birthday-minimal': return <MinimalCard {...inner} />;
    case 'birthday-retro': return <RetroCard {...inner} />;
    case 'wedding-elegant': return <ElegantCard {...inner} />;
    case 'wedding-garden': return <GardenCard {...inner} />;
    case 'wedding-modern': return <ModernCard {...inner} />;
    default: return <MinimalCard {...inner} />;
  }
}

interface Txt { text: string; truncated: boolean }
interface CardInnerProps {
  palette: { bg: string; text: string; accent: string; muted: string };
  title: Txt;
  message: Txt;
  venue: Txt;
  date: string;
  time: string;
  baseStyle: React.CSSProperties;
  hostName?: string;
  eventType: 'birthday' | 'wedding';
  subEvents?: { title: string; date: string; time: string; venue: string }[];
}

function ConfettiCard({ palette, title, message, venue, date, time, baseStyle }: CardInnerProps) {
  return (
    <div className="relative overflow-hidden rounded-[20px] p-8 sm:p-12" style={baseStyle}>
      <div className="absolute top-6 left-8 h-3 w-3 rotate-12 rounded-sm" style={{ backgroundColor: palette.accent, opacity: 0.5 }} />
      <div className="absolute top-10 right-12 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: '#FBBF24', opacity: 0.6 }} />
      <div className="absolute top-20 left-20 h-2 w-4 rotate-45 rounded-full" style={{ backgroundColor: '#34D399', opacity: 0.4 }} />
      <div className="absolute bottom-16 right-16 h-3 w-3 -rotate-12" style={{ backgroundColor: palette.accent, opacity: 0.4 }} />
      <div className="absolute bottom-10 left-12 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: '#A78BFA', opacity: 0.5 }} />

      <div className="relative text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
          You&apos;re Invited
        </p>
        <AutoShrinkText text={title.text} maxFontSize={30} as="h1" className="mt-4 font-display font-bold" />
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed" style={{ color: palette.muted }}>
          {message.text}
        </p>
        <div className="mx-auto my-6 h-px w-16" style={{ backgroundColor: palette.accent, opacity: 0.3 }} />
        <div className="space-y-1 text-sm" style={{ color: palette.muted }}>
          <p className="font-medium" style={{ color: palette.text }}>{date} &middot; {time}</p>
          <p>{venue.text}</p>
        </div>
      </div>
    </div>
  );
}

function MinimalCard({ palette, title, message, venue, date, time, baseStyle }: CardInnerProps) {
  return (
    <div className="rounded-[20px] p-8 sm:p-12" style={baseStyle}>
      <div className="text-center">
        <div className="mx-auto mb-6 h-1 w-12 rounded-full" style={{ backgroundColor: palette.accent }} />
        <AutoShrinkText text={title.text} maxFontSize={36} as="h1" className="font-display font-bold" />
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed" style={{ color: palette.muted }}>
          {message.text}
        </p>
        <div className="mt-6 inline-flex items-center gap-3 rounded-xl px-6 py-3" style={{ backgroundColor: palette.accent + '10' }}>
          <span className="text-sm font-semibold" style={{ color: palette.accent }}>{date}</span>
          <span className="h-1 w-1 rounded-full" style={{ backgroundColor: palette.accent }} />
          <span className="text-sm font-semibold" style={{ color: palette.accent }}>{time}</span>
        </div>
        <p className="mt-3 text-sm" style={{ color: palette.muted }}>{venue.text}</p>
      </div>
    </div>
  );
}

function RetroCard({ palette, title, message, venue, date, time, baseStyle }: CardInnerProps) {
  return (
    <div className="relative overflow-hidden rounded-[20px] p-8 sm:p-12" style={baseStyle}>
      <div className="absolute inset-4 rounded-2xl border-2 border-dashed" style={{ borderColor: palette.accent + '30' }} />
      <div className="relative text-center">
        <div className="mx-auto mb-4 flex items-center justify-center gap-2">
          <div className="h-2 w-8 rounded-full" style={{ backgroundColor: palette.accent }} />
          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: palette.accent, opacity: 0.5 }} />
          <div className="h-2 w-8 rounded-full" style={{ backgroundColor: palette.accent }} />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.25em]" style={{ color: palette.accent }}>
          Let&apos;s Celebrate
        </p>
        <AutoShrinkText text={title.text} maxFontSize={30} as="h1" className="mt-3 font-display font-bold" />
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed" style={{ color: palette.muted }}>
          {message.text}
        </p>
        <div className="mt-6 rounded-xl p-4" style={{ backgroundColor: palette.accent + '10' }}>
          <p className="text-sm font-bold" style={{ color: palette.accent }}>{date}</p>
          <p className="text-sm font-medium" style={{ color: palette.text }}>{time} &middot; {venue.text}</p>
        </div>
      </div>
    </div>
  );
}

function ElegantCard({ palette, title, message, venue, date, time, baseStyle, subEvents }: CardInnerProps) {
  return (
    <div className="rounded-[20px] p-8 sm:p-12" style={baseStyle}>
      <div className="text-center">
        <p className="text-xs uppercase tracking-[0.3em]" style={{ color: palette.accent }}>
          Together With Their Families
        </p>
        <div className="mx-auto my-5 flex items-center justify-center gap-3">
          <div className="h-px w-12" style={{ backgroundColor: palette.accent + '40' }} />
          <div className="h-2 w-2 rotate-45" style={{ backgroundColor: palette.accent }} />
          <div className="h-px w-12" style={{ backgroundColor: palette.accent + '40' }} />
        </div>
        <AutoShrinkText text={title.text} maxFontSize={30} as="h1" className="font-display font-bold" />
        <p className="mx-auto mt-4 max-w-md text-sm italic leading-relaxed" style={{ color: palette.muted }}>
          {message.text}
        </p>
        {subEvents && subEvents.length > 0 ? (
          <div className="mt-8 space-y-3">
            {subEvents.map((se, i) => (
              <div key={i} className="rounded-xl p-4" style={{ backgroundColor: palette.accent + '08' }}>
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: palette.accent }}>{se.title}</p>
                <p className="mt-1 text-sm font-medium">{se.date} &middot; {se.time}</p>
                <p className="text-xs" style={{ color: palette.muted }}>{se.venue}</p>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="mx-auto my-5 flex items-center justify-center gap-3">
              <div className="h-px w-8" style={{ backgroundColor: palette.accent + '30' }} />
              <div className="h-1.5 w-1.5 rotate-45" style={{ backgroundColor: palette.accent + '60' }} />
              <div className="h-px w-8" style={{ backgroundColor: palette.accent + '30' }} />
            </div>
            <div className="text-sm" style={{ color: palette.muted }}>
              <p className="font-medium" style={{ color: palette.text }}>{date} &middot; {time}</p>
              <p className="mt-1">{venue.text}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function GardenCard({ palette, title, message, venue, date, time, baseStyle, subEvents }: CardInnerProps) {
  return (
    <div className="relative overflow-hidden rounded-[20px] p-8 sm:p-12" style={baseStyle}>
      <div className="absolute top-4 right-6 text-2xl opacity-20" style={{ color: palette.accent }}>&#127807;</div>
      <div className="absolute bottom-6 left-8 text-xl opacity-15" style={{ color: palette.accent }}>&#127811;</div>

      <div className="relative text-center">
        <p className="text-xs font-medium uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
          Request the Pleasure of Your Company
        </p>
        <AutoShrinkText text={title.text} maxFontSize={30} as="h1" className="mt-4 font-display font-bold" />
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed" style={{ color: palette.muted }}>
          {message.text}
        </p>
        {subEvents && subEvents.length > 0 ? (
          <div className="mt-8 space-y-3">
            {subEvents.map((se, i) => (
              <div key={i} className="rounded-xl border p-4" style={{ borderColor: palette.accent + '20', backgroundColor: palette.accent + '05' }}>
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: palette.accent }}>{se.title}</p>
                <p className="mt-1 text-sm font-medium">{se.date} &middot; {se.time}</p>
                <p className="text-xs" style={{ color: palette.muted }}>{se.venue}</p>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="mx-auto my-6 flex items-center justify-center gap-2">
              <div className="h-px w-10" style={{ backgroundColor: palette.accent + '30' }} />
              <div className="h-2 w-2 rounded-full" style={{ backgroundColor: palette.accent, opacity: 0.4 }} />
              <div className="h-px w-10" style={{ backgroundColor: palette.accent + '30' }} />
            </div>
            <div className="text-sm" style={{ color: palette.muted }}>
              <p className="font-medium" style={{ color: palette.text }}>{date} &middot; {time}</p>
              <p className="mt-1">{venue.text}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ModernCard({ palette, title, message, venue, date, time, baseStyle, subEvents }: CardInnerProps) {
  return (
    <div className="rounded-[20px] p-8 sm:p-12" style={baseStyle}>
      <div className="text-center">
        <div className="mx-auto mb-6 flex items-center justify-center gap-2">
          <div className="h-8 w-px" style={{ backgroundColor: palette.accent }} />
          <div className="h-px w-8" style={{ backgroundColor: palette.accent }} />
        </div>
        <AutoShrinkText text={title.text} maxFontSize={36} as="h1" className="font-display font-bold" />
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed" style={{ color: palette.muted }}>
          {message.text}
        </p>
        {subEvents && subEvents.length > 0 ? (
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {subEvents.map((se, i) => (
              <div key={i} className="rounded-xl p-4 text-left" style={{ backgroundColor: palette.accent + '08' }}>
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: palette.accent }}>{se.title}</p>
                <p className="mt-1 text-sm font-medium">{se.date} &middot; {se.time}</p>
                <p className="text-xs" style={{ color: palette.muted }}>{se.venue}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center gap-1">
            <div className="rounded-xl px-6 py-3" style={{ backgroundColor: palette.accent + '10' }}>
              <p className="text-sm font-semibold" style={{ color: palette.accent }}>{date} &middot; {time}</p>
            </div>
            <p className="mt-2 text-sm" style={{ color: palette.muted }}>{venue.text}</p>
          </div>
        )}
        <div className="mx-auto mt-8 flex items-center justify-center gap-2">
          <div className="h-px w-8" style={{ backgroundColor: palette.accent }} />
          <div className="h-8 w-px" style={{ backgroundColor: palette.accent }} />
        </div>
      </div>
    </div>
  );
}
