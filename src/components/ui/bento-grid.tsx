import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import Card from '@/components/ui/card';
import { cn } from '@/lib/cn';

interface BentoGridProps extends ComponentPropsWithoutRef<'div'> {
  /** The `BentoCard` elements rendered inside the grid. */
  children: ReactNode;
  /** Additional CSS classes for the grid container. */
  className?: string;
}

interface BentoCardProps extends ComponentPropsWithoutRef<'div'> {
  /** The heading title of the card. */
  name: string;
  /** Quiet detail beside the title, such as a year. */
  meta: string;
  /** Visual rendered above the card content. */
  background: ReactNode;
  /** Supporting copy displayed below the title. */
  description: string;
  /** Makes the whole card a link. */
  href?: string;
  /** Label for the call-to-action. */
  cta?: string;
  /** Extra content below the description. */
  children?: ReactNode;
}

const BentoGrid = ({ children, className, ...props }: BentoGridProps) => {
  return (
    <div className={cn('grid w-full gap-4', className)} {...props}>
      {children}
    </div>
  );
};

const BentoCard = ({
  name,
  meta,
  className,
  background,
  description,
  href,
  cta,
  children,
  ...props
}: BentoCardProps) => (
  <Card
    className={cn(
      'group col-span-full flex scroll-mt-4 flex-col p-3 transition-[border-color] duration-200 sm:p-3',
      href && 'hover:border-input has-focus-visible:border-input',
      className,
    )}
    {...props}
  >
    {background}
    <div className="flex flex-1 flex-col gap-3 p-3 pt-5 sm:p-5">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-2xl font-semibold tracking-[-.03em]">
          {href ? (
            <Link
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              // Stretches the link over the whole card.
              className="after:absolute after:inset-0 after:rounded-3xl"
            >
              {name}
            </Link>
          ) : (
            name
          )}
        </h3>
        <p className="shrink-0 text-sm text-muted-foreground">{meta}</p>
      </div>
      <p className="text-[15px] leading-relaxed text-muted-foreground">
        {description}
      </p>
      <div className="mt-auto flex items-end justify-between gap-4 pt-2">
        {children}
        {href && cta && (
          <p
            aria-hidden="true"
            className="flex shrink-0 items-center gap-1 text-sm font-medium"
          >
            {cta}
            <ArrowUpRight className="size-4 transition-[translate] duration-200 ease-emil group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </p>
        )}
      </div>
    </div>
  </Card>
);

export { BentoCard, BentoGrid };
