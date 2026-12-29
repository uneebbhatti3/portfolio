import Image from 'next/image';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface ChipProps {
  children: ReactNode;
  icon: string;
  /** Black icons are inverted so they show on the dark background. */
  mono?: boolean;
}

export default function Chip({ children, icon, mono }: ChipProps) {
  return (
    <span className="inline-flex items-center gap-2.25 rounded-full border bg-secondary px-3.5 py-2 text-sm">
      <Image
        src={icon}
        alt=""
        width={16}
        height={16}
        className={cn('size-4 flex-none object-contain', mono && 'invert')}
      />
      {children}
    </span>
  );
}
