'use client';

import { useRef, useSyncExternalStore } from 'react';
import { Globe } from '@/components/ui/globe';
import { usePlaying } from '@/lib/use-playing';

const lahoreTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Karachi',
  hour: '2-digit',
  minute: '2-digit',
});

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}

/** The time in Lahore. Empty on the server, where it would already be stale. */
export function LahoreTime() {
  const time = useSyncExternalStore(
    subscribe,
    () => lahoreTime.format(new Date()),
    () => '',
  );
  return <span className="tabular-nums">{time}</span>;
}

export default function ContactGlobe({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const playing = usePlaying(ref);

  return (
    <div ref={ref} className={className}>
      <Globe playing={playing} />
    </div>
  );
}
