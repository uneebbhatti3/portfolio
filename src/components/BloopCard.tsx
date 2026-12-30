'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { useConsole } from '@/components/Console';
import { Button } from '@/components/ui/button';
import Card from '@/components/ui/card';
import { OrbitingCircles } from '@/components/ui/orbiting-circles';
import { cn } from '@/lib/cn';
import { usePlaying } from '@/lib/use-playing';

/** What Bloop itself is built with. */
const inner = [{ src: '/icons/google.svg' }, { src: '/icons/typescript.svg' }];
const outer = [
  { src: '/icons/nextjs.svg', mono: true },
  { src: '/icons/react.svg' },
  { src: '/icons/tailwindcss.svg' },
];

const orbitIcon = ({ src, mono }: { src: string; mono?: boolean }) => (
  <Image
    key={src}
    src={src}
    alt=""
    width={30}
    height={30}
    className={cn('size-full', mono && 'invert')}
  />
);

export default function BloopCard({ className }: { className?: string }) {
  const orbitRef = useRef<HTMLDivElement>(null);
  const paused = !usePlaying(orbitRef);
  const { setChatOpen } = useConsole();

  return (
    <Card className={cn('flex flex-col gap-4', className)}>
      <div
        ref={orbitRef}
        aria-hidden="true"
        className="relative -mt-2 flex h-64 items-center justify-center"
      >
        <Image src="/bloop-hoodie.webp" alt="" width={84} height={84} />
        <OrbitingCircles
          radius={72}
          iconSize={26}
          duration={24}
          paused={paused}
        >
          {inner.map(orbitIcon)}
        </OrbitingCircles>
        <OrbitingCircles
          radius={118}
          iconSize={30}
          duration={36}
          reverse
          paused={paused}
        >
          {outer.map(orbitIcon)}
        </OrbitingCircles>
      </div>
      <div className="mt-auto">
        <h3 className="text-xl font-semibold tracking-[-.03em]">Meet Bloop</h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
          The assistant I built for this site with Google ADK. It answers
          questions about my work.
        </p>
        <Button className="mt-4" onClick={() => setChatOpen(true)}>
          Ask Bloop
        </Button>
      </div>
    </Card>
  );
}
