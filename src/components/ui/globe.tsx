'use client';

import { useEffect, useRef } from 'react';
import type { COBEOptions } from 'cobe';
import { useMotionValue, useSpring } from 'motion/react';

import { cn } from '@/lib/cn';

const MOVEMENT_DAMPING = 1400;

const LAHORE: [number, number] = [31.5204, 74.3587];

// cobe draws on WebGL, so its colours are RGB triples and not design tokens.
const GLOBE_CONFIG: COBEOptions = {
  width: 800,
  height: 800,
  onRender: () => {},
  devicePixelRatio: 2,
  // Turns Lahore to the front.
  phi: Math.PI * 1.5 - (LAHORE[1] * Math.PI) / 180,
  theta: 0.35,
  dark: 1,
  diffuse: 1.2,
  mapSamples: 16000,
  mapBrightness: 5,
  baseColor: [0.32, 0.32, 0.33],
  markerColor: [1, 1, 1],
  glowColor: [0.13, 0.13, 0.135],
  markers: [{ location: LAHORE, size: 0.07 }],
};

export function Globe({
  className,
  config = GLOBE_CONFIG,
  playing = true,
}: {
  /** The css classes for the component. */
  className?: string;
  /** Configuration options for the globe. See the [COBE documentation](https://cobe.vercel.app). */
  config?: COBEOptions;
  /** Whether the globe sways. It can be dragged either way. */
  playing?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const swayRef = useRef(0);
  const playingRef = useRef(playing);
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);
  const widthRef = useRef(0);
  const pointerInteracting = useRef<number | null>(null);
  const pointerInteractionMovement = useRef(0);

  const r = useMotionValue(0);
  const rs = useSpring(r, {
    mass: 1,
    damping: 30,
    stiffness: 100,
  });

  const updatePointerInteraction = (value: number | null) => {
    pointerInteracting.current = value;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = value !== null ? 'grabbing' : 'grab';
    }
  };

  const updateMovement = (clientX: number) => {
    if (pointerInteracting.current !== null) {
      const delta = clientX - pointerInteracting.current;
      pointerInteractionMovement.current = delta;
      r.set(r.get() + delta / MOVEMENT_DAMPING);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onResize = () => {
      widthRef.current = canvas.offsetWidth;
    };

    window.addEventListener('resize', onResize);
    onResize();

    // Compiling the shaders blocks the page, so it waits until the globe is near.
    let globe: ReturnType<typeof import('cobe').default> | null = null;
    let near = false;
    let requested = false;
    let removed = false;
    const create = async () => {
      const { default: createGlobe } = await import('cobe');
      if (removed) return;
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      if (!gl) return;
      canvas.style.opacity = '1';
      const created = createGlobe(canvas, {
        ...config,
        width: widthRef.current * 2,
        height: widthRef.current * 2,
        onRender: (state) => {
          if (playingRef.current && !pointerInteracting.current)
            swayRef.current += 0.006;
          // Sways instead of spinning, so the marker never leaves the front.
          state.phi =
            (config.phi ?? 0) + Math.sin(swayRef.current) * 0.45 + rs.get();
          config.onRender(state);
          state.width = widthRef.current * 2;
          state.height = widthRef.current * 2;
        },
      });
      created.toggle(near);
      globe = created;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near && !requested) {
          requested = true;
          void create();
        }
        globe?.toggle(near);
      },
      { rootMargin: '300px' },
    );
    observer.observe(canvas);

    return () => {
      removed = true;
      observer.disconnect();
      globe?.destroy();
      window.removeEventListener('resize', onResize);
    };
  }, [rs, config]);

  return (
    <div className={cn('aspect-square w-full', className)}>
      <canvas
        aria-hidden="true"
        className={cn(
          'size-full cursor-grab touch-pan-y opacity-0 transition-opacity duration-500 contain-[layout_paint_size]',
        )}
        ref={canvasRef}
        onPointerDown={(e) => updatePointerInteraction(e.clientX)}
        onPointerUp={() => updatePointerInteraction(null)}
        onPointerOut={() => updatePointerInteraction(null)}
        onMouseMove={(e) => updateMovement(e.clientX)}
        onTouchMove={(e) =>
          e.touches[0] && updateMovement(e.touches[0].clientX)
        }
      />
    </div>
  );
}
