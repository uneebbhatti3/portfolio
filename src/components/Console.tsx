'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { askBloop, describeError, type ChatTurn } from '@/lib/ask-bloop';
import { runCommand, type OutputLine } from '@/lib/commands';
import type { ShapeName } from '@/lib/shapes';
import { useReducedMotion } from '@/lib/use-media-query';

export interface ConsoleLine extends OutputLine {
  id: number;
  /** Bloop's replies may contain Markdown links. */
  fromBloop?: boolean;
}

interface ConsoleValue {
  lines: ConsoleLine[];
  shape: ShapeName;
  /** True while Bloop is replying. */
  busy: boolean;
  run: (input: string) => void;
  /** Whether looping animations may run. */
  motion: boolean;
  toggleMotion: () => boolean;
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
}

/** What the terminal's intro types out, kept as its first lines of output. */
export const introLines: ConsoleLine[] = [
  { id: -3, text: 'shape trefoil', input: true },
  { id: -2, text: 'That knot is live. Drag it, or change it from here.' },
  { id: -1, text: 'Type "help", or tap a command below.' },
];

const MAX_LINES = 200;

const ConsoleContext = createContext<ConsoleValue | null>(null);

export function useConsole(): ConsoleValue {
  const value = useContext(ConsoleContext);
  if (!value) throw new Error('useConsole needs a ConsoleProvider above it.');
  return value;
}

function openLink(href: string) {
  if (href.startsWith('mailto:')) window.location.href = href;
  else window.open(href, '_blank', 'noopener,noreferrer');
}

export function goTo(id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  // Focus follows, so keyboard and screen reader users arrive there too.
  element.focus({ preventScroll: true });
  element.scrollIntoView();
}

/** Shares one command session between the terminal, the palette and the shape. */
export default function ConsoleProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<ConsoleLine[]>(introLines);
  const [shape, setShape] = useState<ShapeName>('trefoil');
  const [busy, setBusy] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  // Null until the visitor chooses, so the system preference decides first.
  const [motionChoice, setMotionChoice] = useState<boolean | null>(null);
  const motion = motionChoice ?? !reducedMotion;
  const nextId = useRef(0);
  const turns = useRef<ChatTurn[]>([]);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  const append = (added: Omit<ConsoleLine, 'id'>[]) => {
    const withIds = added.map((line) => ({ ...line, id: nextId.current++ }));
    setLines((current) => [...current, ...withIds].slice(-MAX_LINES));
    return withIds;
  };

  const ask = async (question: string) => {
    if (request.current) {
      append([{ text: 'Bloop is still answering your last question.' }]);
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    const [replyLine] = append([{ text: 'Thinking…', fromBloop: true }]);
    const update = (text: string) =>
      setLines((current) =>
        current.map((line) =>
          line.id === replyLine.id ? { ...line, text } : line,
        ),
      );

    const history: ChatTurn[] = [
      ...turns.current,
      { role: 'user', content: question },
    ];
    await askBloop(history, controller.signal, update)
      .then((reply) => {
        if (!reply) throw new Error('empty reply');
        turns.current = [...history, { role: 'assistant', content: reply }];
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) update(describeError(error));
      });
    // `clear` may already have replaced this request.
    if (request.current === controller) {
      request.current = null;
      setBusy(false);
    }
  };

  const clear = () => {
    request.current?.abort();
    request.current = null;
    turns.current = [];
    setBusy(false);
    setLines([]);
  };

  const toggleMotion = () => {
    setMotionChoice(!motion);
    return !motion;
  };

  const run = (input: string) =>
    runCommand(input, {
      print: (...added) => append(added),
      clear,
      setShape,
      toggleMotion,
      goTo,
      openLink,
      ask: (question) => void ask(question),
    });

  return (
    <ConsoleContext
      value={{
        lines,
        shape,
        busy,
        run,
        motion,
        toggleMotion,
        chatOpen,
        setChatOpen,
      }}
    >
      {children}
    </ConsoleContext>
  );
}
