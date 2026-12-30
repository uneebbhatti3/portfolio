'use client';

import { useRef } from 'react';
import { IconCloud } from '@/components/ui/icon-cloud';
import { skillGroups } from '@/lib/data';
import { usePlaying } from '@/lib/use-playing';

const icons = skillGroups.flatMap(({ items }) =>
  items.map(({ icon, mono }) => ({ src: icon, mono })),
);

export default function ToolCloud({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const playing = usePlaying(ref);

  return (
    // Decorative: the same tools are listed by name in the cards below.
    <div ref={ref} aria-hidden="true" className={className}>
      <IconCloud icons={icons} playing={playing} />
    </div>
  );
}
