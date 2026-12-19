'use client';

import { useRef, useEffect, useState } from 'react';

interface AutoShrinkTextProps {
  text: string;
  maxFontSize: number;
  minFontSize?: number;
  className?: string;
  style?: React.CSSProperties;
  as?: 'h1' | 'p' | 'span';
  maxHeight?: number;
  onOverflow?: (truncated: boolean) => void;
}

export function AutoShrinkText({
  text,
  maxFontSize,
  minFontSize = 14,
  className,
  style,
  as: Tag = 'span',
  maxHeight,
  onOverflow,
}: AutoShrinkTextProps) {
  const ref = useRef<HTMLElement>(null);
  const [fontSize, setFontSize] = useState(maxFontSize);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const container = el.parentElement;
    const limit = maxHeight ?? container?.clientHeight ?? Infinity;

    let size = maxFontSize;
    el.style.fontSize = `${size}px`;
    el.style.textOverflow = 'clip';
    el.style.webkitLineClamp = 'unset';

    while (el.scrollHeight > limit + 1 && size > minFontSize) {
      size = Math.max(size - 1, minFontSize);
      el.style.fontSize = `${size}px`;
    }

    const isOverflowing = el.scrollHeight > limit + 1;
    setFontSize(size);
    setTruncated(isOverflowing);
    onOverflow?.(isOverflowing);
  }, [text, maxFontSize, minFontSize, maxHeight, onOverflow]);

  return (
    <Tag
      ref={ref as never}
      className={className}
      style={{
        ...style,
        fontSize: `${fontSize}px`,
        overflow: 'hidden',
        textOverflow: truncated ? 'ellipsis' : undefined,
        display: truncated ? '-webkit-box' : undefined,
        WebkitLineClamp: truncated ? 2 : undefined,
        WebkitBoxOrient: truncated ? ('vertical' as const) : undefined,
      }}
    >
      {text}
    </Tag>
  );
}
