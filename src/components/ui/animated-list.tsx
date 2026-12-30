'use client';

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from 'react';
import { AnimatePresence, motion, type MotionProps } from 'motion/react';

import { cn } from '@/lib/cn';

export function AnimatedListItem({
  children,
}: {
  /** Content to animate when the item enters or leaves the list. */
  children: React.ReactNode;
}) {
  const animations: MotionProps = {
    initial: { scale: 0.9, opacity: 0 },
    animate: { scale: 1, opacity: 1, originY: 0 },
    exit: { opacity: 0, transition: { duration: 0 } },
    transition: { type: 'spring', stiffness: 350, damping: 40 },
  };

  return (
    <motion.div {...animations} layout className="mx-auto w-full">
      {children}
    </motion.div>
  );
}

export interface AnimatedListProps extends ComponentPropsWithoutRef<'div'> {
  /** Items to reveal in sequence. */
  children: React.ReactNode;
  /** The delay between each item in ms. */
  delay?: number;
}

export const AnimatedList = React.memo(
  ({ children, className, delay = 1000, ...props }: AnimatedListProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const childrenArray = useMemo(
      () => React.Children.toArray(children),
      [children],
    );
    const total = childrenArray.length;
    // Everything is in the server HTML. The list empties while it is still off
    // screen, then fills up once when it scrolls into view.
    const [count, setCount] = useState(total);

    useEffect(() => {
      const container = containerRef.current;
      if (
        !container ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return;
      let interval: ReturnType<typeof setInterval> | undefined;
      let emptied = false;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) {
            if (!emptied) setCount(0);
            emptied = true;
            return;
          }
          observer.disconnect();
          if (!emptied) return;
          let shown = 0;
          interval = setInterval(() => {
            shown += 1;
            setCount(shown);
            if (shown >= total) clearInterval(interval);
          }, delay);
        },
        { rootMargin: '0px 0px -20% 0px' },
      );
      observer.observe(container);
      return () => {
        observer.disconnect();
        clearInterval(interval);
      };
    }, [delay, total]);

    const itemsToShow = useMemo(
      () => childrenArray.slice(0, count).reverse(),
      [count, childrenArray],
    );

    return (
      <div
        ref={containerRef}
        className={cn(`flex flex-col items-center gap-3`, className)}
        {...props}
      >
        <AnimatePresence initial={false}>
          {itemsToShow.map((item) => (
            <AnimatedListItem key={(item as React.ReactElement).key}>
              {item}
            </AnimatedListItem>
          ))}
        </AnimatePresence>
      </div>
    );
  },
);

AnimatedList.displayName = 'AnimatedList';
