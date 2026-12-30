'use client';

import { useRef, useSyncExternalStore } from 'react';
import { Globe, type GlobePin } from '@/components/ui/globe';
import { usePlaying } from '@/lib/use-playing';

const lahore: GlobePin = { location: [31.5204, 74.3587], label: 'Lahore' };

// Pakistan is UTC+5 all year. Intl would load time zone data while the page
// starts, which blocks slow phones for about 100 ms.
const lahoreTime = () =>
  new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString().slice(11, 16);

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}

/** The time in Lahore. Empty on the server, where it would already be stale. */
export function LahoreTime() {
  const time = useSyncExternalStore(subscribe, lahoreTime, () => '');
  return <span className="tabular-nums">{time}</span>;
}

export default function ContactGlobe({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const playing = usePlaying(ref);

  return (
    <div ref={ref} className={className}>
      <Globe playing={playing} pin={lahore} />
    </div>
  );
}
