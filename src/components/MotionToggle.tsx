'use client';

import { useConsole } from '@/components/Console';

export default function MotionToggle() {
  const { motion, toggleMotion } = useConsole();
  return (
    <button
      type="button"
      onClick={toggleMotion}
      className="py-1 transition-colors duration-150 hover:text-foreground"
    >
      {motion ? 'Pause animations' : 'Play animations'}
    </button>
  );
}
