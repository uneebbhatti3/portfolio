'use client';

import { useEffect, useRef } from 'react';
import { useConsole } from '@/components/Console';
import { createAsciiRenderer, type AsciiRenderer } from '@/lib/ascii-renderer';
import { cn } from '@/lib/cn';
import { usePlaying } from '@/lib/use-playing';

export default function AsciiShape({ className }: { className?: string }) {
  const { shape } = useConsole();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<AsciiRenderer | null>(null);
  const playing = usePlaying(canvasRef);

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
    </div>
  );
}
