import type { RefObject } from 'react';
import { useConsole } from '@/components/Console';
import { useInView } from '@/lib/use-in-view';

/** Whether a looping animation should run: on screen, and motion is on. */
export function usePlaying(ref: RefObject<Element | null>): boolean {
  const { motion } = useConsole();
  return useInView(ref) && motion;
}
