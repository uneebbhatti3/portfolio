'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useConsole } from '@/components/Console';
import { Button } from '@/components/ui/button';
import { createAsciiRenderer, type AsciiRenderer } from '@/lib/ascii-renderer';
import { cn } from '@/lib/cn';
import { useInView } from '@/lib/use-in-view';
import { useReducedMotion } from '@/lib/use-media-query';

export default function AsciiShape({ className }: { className?: string }) {
  const { shape } = useConsole();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<AsciiRenderer | null>(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(canvasRef);
  // Null until the visitor chooses, so the system preference decides first.
  const [choice, setChoice] = useState<'play' | 'pause' | null>(null);
  const wantsMotion = choice ? choice === 'play' : !reducedMotion;
  const playing = wantsMotion && inView;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = createAsciiRenderer(canvas, 'trefoil');
    if (!renderer) return;
    rendererRef.current = renderer;

    const observer = new ResizeObserver(renderer.resize);
    observer.observe(canvas);
    // The atlas is drawn once, so redraw it when the real font arrives.
    let active = true;
    void document.fonts
      .load(`600 semi-condensed 11px ${getComputedStyle(canvas).fontFamily}`)
      .then(() => active && renderer.resize());

    return () => {
      active = false;
      observer.disconnect();
      renderer.destroy();
      rendererRef.current = null;
    };
  }, []);

  useEffect(() => rendererRef.current?.setPlaying(playing), [playing]);
  useEffect(() => rendererRef.current?.setShape(shape), [shape]);

  return (
    <div className={cn('relative', className)}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 size-full cursor-grab touch-pan-y font-mono active:cursor-grabbing"
      />
      <Button
        variant="ghost"
        size="sm"
        className="absolute top-0 -left-2.5 text-muted-foreground lg:top-4 lg:left-[14%]"
        onClick={() => setChoice(wantsMotion ? 'pause' : 'play')}
      >
        {wantsMotion ? (
          <Pause aria-hidden="true" />
        ) : (
          <Play aria-hidden="true" />
        )}
        {wantsMotion ? 'Pause' : 'Play'}
        <span className="sr-only">the rotating shape</span>
      </Button>
    </div>
  );
}
