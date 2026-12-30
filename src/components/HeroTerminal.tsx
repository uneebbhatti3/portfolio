'use client';

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import Link from 'next/link';
import BloopText from '@/components/BloopText';
import { introLines, useConsole, type ConsoleLine } from '@/components/Console';
import { Button } from '@/components/ui/button';
import {
  AnimatedSpan,
  Terminal,
  TypingAnimation,
} from '@/components/ui/terminal';
import { MAX_MESSAGE_LENGTH } from '@/lib/ask-bloop';
import { completeInput } from '@/lib/commands';
import { shapeNames } from '@/lib/shapes';
import { useReducedMotion } from '@/lib/use-media-query';

const Prompt = () => (
  <span aria-hidden="true" className="mr-2 text-muted-foreground select-none">
    &gt;
  </span>
);

function Line({ line }: { line: ConsoleLine }) {
  if (line.input) {
    return (
      <p className="mt-2 break-words first:mt-0">
        <Prompt />
        {line.text}
      </p>
    );
  }
  if (line.href) {
    const external = !/^(#|mailto:)/.test(line.href);
    return (
      <p>
        <Link
          href={line.href}
          prefetch={false}
          className="text-foreground underline underline-offset-4"
          {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
        >
          {line.text}
        </Link>
      </p>
    );
  }
  return (
    <p className="break-words whitespace-pre-wrap text-muted-foreground">
      {line.fromBloop ? <BloopText>{line.text}</BloopText> : line.text}
    </p>
  );
}

export default function HeroTerminal() {
  const { lines, shape, busy, run } = useConsole();
  const reducedMotion = useReducedMotion();
  const [skipped, setSkipped] = useState(false);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  // Equal to history.length when no earlier command is being shown.
  const [historyIndex, setHistoryIndex] = useState(0);
  const outputRef = useRef<HTMLDivElement>(null);

  // Any new output, including from the palette, ends the intro.
  const introPlaying = !skipped && !reducedMotion && lines === introLines;

  useEffect(() => {
    if (!introPlaying) return;
    const skip = () => setSkipped(true);
    window.addEventListener('keydown', skip);
    return () => window.removeEventListener('keydown', skip);
  }, [introPlaying]);

  useEffect(() => {
    const output = outputRef.current;
    if (output && lines !== introLines) output.scrollTop = output.scrollHeight;
  }, [lines]);

  const submit = (input: string) => {
    if (!input.trim()) return;
    const next = [...history, input.trim()];
    setHistory(next);
    setHistoryIndex(next.length);
    setValue('');
    run(input);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit(value);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Tab' && !event.shiftKey) {
      const completed = completeInput(value);
      if (completed === null) return;
      event.preventDefault();
      setValue(completed);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const step = event.key === 'ArrowUp' ? -1 : 1;
      const index = Math.max(0, Math.min(history.length, historyIndex + step));
      setHistoryIndex(index);
      setValue(history[index] ?? '');
    }
  };

  const nextShape =
    shapeNames[(shapeNames.indexOf(shape) + 1) % shapeNames.length];
  const chips = [
    `shape ${nextShape}`,
    'projects',
    'open hazri',
    'resume',
    'help',
  ];

  return (
    <div id="terminal" onPointerDown={() => setSkipped(true)}>
      <Terminal
        title="uneeb@terminal"
        sequence={introPlaying}
        onSequenceEnd={() => setSkipped(true)}
        output={{
          ref: outputRef,
          role: 'log',
          className: '-outline-offset-2',
          tabIndex: 0,
          'aria-label': 'Terminal output',
          // Announce whole results, not each typed or streamed character.
          'aria-live': introPlaying ? 'off' : 'polite',
          'aria-busy': busy,
        }}
        footer={
          <div className="border-t">
            <form
              onSubmit={onSubmit}
              className="flex items-center px-4 -outline-offset-2 outline-ring has-focus-visible:outline-2"
            >
              <label htmlFor="terminal-input" className="sr-only">
                Terminal command. Type help to list commands.
              </label>
              <Prompt />
              <input
                id="terminal-input"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={onKeyDown}
                maxLength={MAX_MESSAGE_LENGTH}
                placeholder="Type a command"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                className="h-11 min-w-0 flex-1 bg-transparent text-base caret-foreground outline-none placeholder:text-muted-foreground md:text-[13px]"
              />
            </form>
            <ul
              aria-label="Example commands"
              className="flex flex-wrap gap-2 px-4 pb-4"
            >
              {chips.map((chip) => (
                <li key={chip}>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="font-mono text-xs font-normal"
                    onClick={() => submit(chip)}
                  >
                    {chip}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        }
      >
        {introPlaying
          ? introLines.map((line) =>
              line.input ? (
                <p key={line.id}>
                  <Prompt />
                  <TypingAnimation>{line.text}</TypingAnimation>
                </p>
              ) : (
                <AnimatedSpan key={line.id} className="text-muted-foreground">
                  {line.text}
                </AnimatedSpan>
              ),
            )
          : lines.map((line) => <Line key={line.id} line={line} />)}
      </Terminal>
    </div>
  );
}
