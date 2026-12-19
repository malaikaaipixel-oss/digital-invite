'use client';

import Link from 'next/link';

export function Logo({ size = 'default' }: { size?: 'small' | 'default' }) {
  const textClass = size === 'small' ? 'text-xl' : 'text-2xl';
  return (
    <Link href="/" className={`${textClass} font-display font-bold tracking-tight`}>
      <span className="text-accent">Digital</span>
      <span className="text-ink">Invite</span>
    </Link>
  );
}
