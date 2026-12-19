'use client';

import { useState, useEffect } from 'react';

interface LiveIndicatorProps {
  lastUpdated: Date | null;
  connected: boolean;
}

export function LiveIndicator({ lastUpdated, connected }: LiveIndicatorProps) {
  const [secondsAgo, setSecondsAgo] = useState(0);

  useEffect(() => {
    if (!lastUpdated) return;

    const update = () => {
      setSecondsAgo(Math.floor((Date.now() - lastUpdated.getTime()) / 1000));
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [lastUpdated]);

  if (!connected) {
    return (
      <div className="flex items-center gap-2 text-sm text-warning">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-warning opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-warning" />
        </span>
        Reconnecting...
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm text-muted">
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75 motion-reduce:animate-none" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
      </span>
      Live{lastUpdated ? ` · updated ${secondsAgo}s ago` : ''}
    </div>
  );
}
