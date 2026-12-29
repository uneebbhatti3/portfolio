'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

/** Units the cloud is laid out in; the canvas scales them to its size. */
const VIEW = 270;
const PIXELS = 768;
const ICON_PIXELS = 96;

interface Icon {
  x: number;
  y: number;
  z: number;
  scale: number;
  opacity: number;
  id: number;
}

interface IconCloudProps {
  /** Images to render in the cloud. Mono icons are drawn in white. */
  icons: { src: string; mono?: boolean }[];
  /** Whether the cloud turns. It can be dragged either way. */
  playing: boolean;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function IconCloud({ icons, playing }: IconCloudProps) {
  const isPaused = !playing;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [targetRotation, setTargetRotation] = useState<{
    x: number;
    y: number;
    startX: number;
    startY: number;
    distance: number;
    startTime: number;
    duration: number;
  } | null>(null);
  const requestDrawRef = useRef<(() => void) | null>(null);
  const rotationRef = useRef({ x: 0, y: 0 });
  const iconCanvasesRef = useRef<HTMLCanvasElement[]>([]);

  // Draw every icon once onto its own canvas
  useEffect(() => {
    const canvases: HTMLCanvasElement[] = [];
    iconCanvasesRef.current = canvases;

    const pending = icons.map(({ src, mono }, index) => {
      const img = new Image();
      img.onload = () => {
        const offscreen = document.createElement('canvas');
        offscreen.width = ICON_PIXELS;
        offscreen.height = ICON_PIXELS;
        const offCtx = offscreen.getContext('2d');
        if (!offCtx) return;
        const fit = ICON_PIXELS / Math.max(img.width, img.height);
        const width = img.width * fit;
        const height = img.height * fit;
        offCtx.drawImage(
          img,
          (ICON_PIXELS - width) / 2,
          (ICON_PIXELS - height) / 2,
          width,
          height,
        );
        if (mono) {
          offCtx.globalCompositeOperation = 'source-in';
          offCtx.fillStyle = 'white';
          offCtx.fillRect(0, 0, ICON_PIXELS, ICON_PIXELS);
        }
        canvases[index] = offscreen;
        requestDrawRef.current?.();
      };
      img.src = src;
      return img;
    });

    return () => {
      for (const img of pending) img.onload = null;
    };
  }, [icons]);

  // Generate initial icon positions on a sphere
  const iconPositions = useMemo(() => {
    const newIcons: Icon[] = [];
    const numIcons = icons.length;

    // Fibonacci sphere parameters
    const offset = 2 / numIcons;
    const increment = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < numIcons; i++) {
      const y = i * offset - 1 + offset / 2;
      const r = Math.sqrt(1 - y * y);
      const phi = i * increment;

      const x = Math.cos(phi) * r;
      const z = Math.sin(phi) * r;

      newIcons.push({
        x: x * 100,
        y: y * 100,
        z: z * 100,
        scale: 1,
        opacity: 1,
        id: i,
      });
    }
    return newIcons;
  }, [icons]);

  // Handle mouse events
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || !canvasRef.current) return;

    const x = ((e.clientX - rect.left) / rect.width) * VIEW;
    const y = ((e.clientY - rect.top) / rect.height) * VIEW;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    iconPositions.forEach((icon) => {
      const cosX = Math.cos(rotationRef.current.x);
      const sinX = Math.sin(rotationRef.current.x);
      const cosY = Math.cos(rotationRef.current.y);
      const sinY = Math.sin(rotationRef.current.y);

      const rotatedX = icon.x * cosY - icon.z * sinY;
      const rotatedZ = icon.x * sinY + icon.z * cosY;
      const rotatedY = icon.y * cosX + rotatedZ * sinX;

      const screenX = VIEW / 2 + rotatedX;
      const screenY = VIEW / 2 + rotatedY;

      const scale = (rotatedZ + 200) / 300;
      const radius = 20 * scale;
      const dx = x - screenX;
      const dy = y - screenY;

      if (dx * dx + dy * dy < radius * radius) {
        const targetX = -Math.atan2(
          icon.y,
          Math.sqrt(icon.x * icon.x + icon.z * icon.z),
        );
        const targetY = Math.atan2(icon.x, icon.z);

        const currentX = rotationRef.current.x;
        const currentY = rotationRef.current.y;
        const distance = Math.sqrt(
          Math.pow(targetX - currentX, 2) + Math.pow(targetY - currentY, 2),
        );

        const duration = Math.min(2000, Math.max(800, distance * 1000));

        setTargetRotation({
          x: targetX,
          y: targetY,
          startX: currentX,
          startY: currentY,
          distance,
          startTime: performance.now(),
          duration,
        });
        return;
      }
    });

    setIsDragging(true);
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const x = ((e.clientX - rect.left) / rect.width) * VIEW;
      const y = ((e.clientY - rect.top) / rect.height) * VIEW;
      setMousePos({ x, y });
    }

    if (isDragging) {
      const deltaX = e.clientX - lastMousePos.x;
      const deltaY = e.clientY - lastMousePos.y;

      rotationRef.current = {
        x: rotationRef.current.x + deltaY * 0.002,
        y: rotationRef.current.y + deltaX * 0.002,
      };

      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Animation and rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      let frame: number | null = null;
      const requestDraw = () => {
        if (frame === null) frame = requestAnimationFrame(animate);
      };
      const animate = () => {
        frame = null;
        ctx.setTransform(PIXELS / VIEW, 0, 0, PIXELS / VIEW, 0, 0);
        ctx.clearRect(0, 0, VIEW, VIEW);

        const centerX = VIEW / 2;
        const centerY = VIEW / 2;
        const maxDistance = Math.sqrt(centerX * centerX + centerY * centerY);
        const dx = mousePos.x - centerX;
        const dy = mousePos.y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const speed = 0.003 + (distance / maxDistance) * 0.01;

        if (targetRotation) {
          const elapsed = performance.now() - targetRotation.startTime;
          const progress = Math.min(1, elapsed / targetRotation.duration);
          const easedProgress = easeOutCubic(progress);

          rotationRef.current = {
            x:
              targetRotation.startX +
              (targetRotation.x - targetRotation.startX) * easedProgress,
            y:
              targetRotation.startY +
              (targetRotation.y - targetRotation.startY) * easedProgress,
          };

          if (progress >= 1) {
            setTargetRotation(null);
          }
        } else if (!isDragging && !isPaused) {
          rotationRef.current = {
            x: rotationRef.current.x + (dy / VIEW) * speed,
            y: rotationRef.current.y + (dx / VIEW) * speed,
          };
        }

        iconPositions.forEach((icon, index) => {
          const cosX = Math.cos(rotationRef.current.x);
          const sinX = Math.sin(rotationRef.current.x);
          const cosY = Math.cos(rotationRef.current.y);
          const sinY = Math.sin(rotationRef.current.y);

          const rotatedX = icon.x * cosY - icon.z * sinY;
          const rotatedZ = icon.x * sinY + icon.z * cosY;
          const rotatedY = icon.y * cosX + rotatedZ * sinX;

          const scale = (rotatedZ + 200) / 300;
          const opacity = Math.max(0.2, Math.min(1, (rotatedZ + 150) / 200));

          ctx.save();
          ctx.translate(VIEW / 2 + rotatedX, VIEW / 2 + rotatedY);
          ctx.scale(scale, scale);
          ctx.globalAlpha = opacity;

          const image = iconCanvasesRef.current[index];
          if (image) ctx.drawImage(image, -14, -14, 28, 28);

          ctx.restore();
        });

        if (!isPaused || targetRotation) requestDraw();
      };

      requestDrawRef.current = requestDraw;
      animate();
      return () => {
        requestDrawRef.current = null;
        if (frame !== null) cancelAnimationFrame(frame);
      };
    }
  }, [icons, iconPositions, isDragging, isPaused, mousePos, targetRotation]);

  return (
    <canvas
      ref={canvasRef}
      width={PIXELS}
      height={PIXELS}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className="size-full cursor-grab active:cursor-grabbing"
    />
  );
}
