import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

export default function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-3xl border bg-card p-6 sm:p-8',
        className,
      )}
      {...props}
    />
  );
}
