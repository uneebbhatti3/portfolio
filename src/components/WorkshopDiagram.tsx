'use client';

import { useRef, type ReactNode, type RefObject } from 'react';
import Image from 'next/image';
import { UserRound, Wrench } from 'lucide-react';
import { AnimatedBeam } from '@/components/ui/animated-beam';
import { cn } from '@/lib/cn';
import { usePlaying } from '@/lib/use-playing';

function Node({
  ref,
  label,
  large,
  children,
}: {
  ref: RefObject<HTMLSpanElement | null>;
  label: string;
  large?: boolean;
  children: ReactNode;
}) {
  return (
    <li className="relative z-10 flex flex-col items-center">
      <span
        ref={ref}
        className={cn(
          'grid place-items-center rounded-full border border-input bg-secondary',
          large
            ? 'size-12 sm:size-24 [&>*]:size-6 sm:[&>*]:size-11'
            : 'size-10 sm:size-16 [&>*]:size-4.5 sm:[&>*]:size-7',
        )}
      >
        {children}
      </span>
      {/* Out of the flow, so the circles line up whatever the label's size. */}
      <span className="absolute top-full mt-2 text-[10px] whitespace-nowrap text-muted-foreground sm:mt-3 sm:text-sm">
        {label}
      </span>
    </li>
  );
}

const icon = (name: string, invert?: boolean) => (
  <Image
    src={`/icons/${name}`}
    alt=""
    width={44}
    height={44}
    className={cn('object-contain', invert && 'invert')}
  />
);

export default function WorkshopDiagram() {
  const containerRef = useRef<HTMLDivElement>(null);
  const customerRef = useRef<HTMLSpanElement>(null);
  const agentRef = useRef<HTMLSpanElement>(null);
  const getCustomerRef = useRef<HTMLSpanElement>(null);
  const getOrderRef = useRef<HTMLSpanElement>(null);
  const prismaRef = useRef<HTMLSpanElement>(null);
  const databaseRef = useRef<HTMLSpanElement>(null);
  const paused = !usePlaying(containerRef);

  // The delays follow a question from the customer to the database.
  const beams = [
    { fromRef: customerRef, toRef: agentRef, delay: 0 },
    { fromRef: agentRef, toRef: getCustomerRef, delay: 0.4, curvature: 40 },
    { fromRef: getCustomerRef, toRef: prismaRef, delay: 0.8, curvature: 0 },
    { fromRef: agentRef, toRef: getOrderRef, delay: 1.2, curvature: -40 },
    { fromRef: getOrderRef, toRef: prismaRef, delay: 1.6, curvature: 0 },
    { fromRef: prismaRef, toRef: databaseRef, delay: 1.4 },
  ];

  return (
    <div ref={containerRef} className="relative px-4 py-14 sm:px-10 sm:py-20">
      <p className="sr-only">
        How the workshop agent works: the customer writes to the support agent,
        which calls get_customer and get_order. Both read PostgreSQL through
        Prisma.
      </p>
      <ul
        aria-hidden="true"
        className="flex items-center justify-between gap-2"
      >
        <Node ref={customerRef} label="Customer">
          <UserRound />
        </Node>
        <Node ref={agentRef} label="Support agent" large>
          {icon('google.svg')}
        </Node>
        <li>
          <ul className="flex flex-col gap-24 sm:gap-28">
            <Node ref={getCustomerRef} label="get_customer">
              <Wrench />
            </Node>
            <Node ref={getOrderRef} label="get_order">
              <Wrench />
            </Node>
          </ul>
        </li>
        <Node ref={prismaRef} label="Prisma">
          {icon('prisma.png', true)}
        </Node>
        <Node ref={databaseRef} label="PostgreSQL">
          {icon('postgresql.svg')}
        </Node>
      </ul>

      {beams.map((beam, index) => (
        <AnimatedBeam
          key={index}
          containerRef={containerRef}
          paused={paused}
          duration={4}
          pathOpacity={0.16}
          {...beam}
        />
      ))}
    </div>
  );
}
