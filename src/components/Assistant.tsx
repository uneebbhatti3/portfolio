'use client';

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import {
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  RotateCcw,
  Square,
  X,
} from 'lucide-react';
import BloopText from '@/components/BloopText';
import {
  deriveMood,
  useHeldMood,
  type ChatStatus,
  type Mood,
} from '@/components/bloop-mood';
import { useConsole } from '@/components/Console';
import { Button } from '@/components/ui/button';
import { askBloop, describeError, MAX_MESSAGE_LENGTH } from '@/lib/ask-bloop';
import { cn } from '@/lib/cn';
import { useInView } from '@/lib/use-in-view';

const StillBloop = () => (
  <Image
    src="/bloop-hoodie.webp"
    alt=""
    width={56}
    height={56}
    className="size-full"
  />
);

// Loads three.js, so it waits until someone reaches for Bloop.
const loadBloop = () => import('@/components/Bloop');
const Bloop = dynamic(loadBloop, { ssr: false, loading: StillBloop });

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

/** Starter questions. Those not asked yet follow each reply. */
const questions = [
  'What is his best project?',
  'What does he build with?',
  'Is he open to work?',
  'What does he do with AI agents?',
  'How do I get in touch?',
];

const moodLabels: Record<Mood, string> = {
  idle: 'Portfolio guide',
  listening: 'Listening',
  thinking: 'Looking that up…',
  speaking: 'Answering…',
};

const createId = () => Math.random().toString(36).slice(2);

export default function Assistant() {
  const { chatOpen: open, setChatOpen: setOpen } = useConsole();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<ChatStatus>('ready');
  const [error, setError] = useState<string | null>(null);
  const [inputActive, setInputActive] = useState(false);

  // Whatever opened the chat gets focus back when it closes.
  const openerRef = useRef<Element | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const terminalRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const mood = useHeldMood(deriveMood(status, open && inputActive));
  const busy = status === 'submitted' || status === 'streaming';
  const asked = new Set(messages.map((message) => message.content));
  const followUps = questions.filter((question) => !asked.has(question));

  useEffect(() => {
    terminalRef.current = document.getElementById('terminal');
  }, []);
  // On tablets Bloop would cover the terminal, where `ask` reaches it anyway.
  // On phones it would cover text everywhere, so the menu opens the chat instead.
  const terminalInView = useInView(terminalRef);

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement;
    // On touch screens the keyboard would cover the starter questions.
    const target = window.matchMedia('(pointer: fine)').matches
      ? inputRef.current
      : panelRef.current;
    target?.focus();
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, status]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const close = () => {
    setOpen(false);
    if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
  };

  const request = async (history: ChatMessage[]) => {
    const replyId = createId();
    setMessages(history);
    setError(null);
    setStatus('submitted');

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await askBloop(history, controller.signal, (reply) => {
        setStatus('streaming');
        setMessages([
          ...history,
          { id: replyId, role: 'assistant', content: reply },
        ]);
      });
      setStatus('ready');
    } catch (caught) {
      if (controller.signal.aborted) return;
      setError(describeError(caught));
      setStatus('error');
    }
  };

  const send = (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    setInput('');
    void request([...messages, { id: createId(), role: 'user', content }]);
  };

  /** A suggestion disappears once it is asked, so focus moves on first. */
  const pick = (question: string) => {
    panelRef.current?.focus();
    send(question);
  };

  /** Asks the last question again, without any half-finished reply. */
  const retry = () => {
    panelRef.current?.focus();
    const last = messages.findLastIndex((message) => message.role === 'user');
    void request(messages.slice(0, last + 1));
  };

  const stop = () => {
    abortRef.current?.abort();
    setStatus('ready');
    inputRef.current?.focus();
  };

  const restart = () => {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
    setStatus('ready');
    panelRef.current?.focus();
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(input);
  };

  const onInputKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send(input);
    }
  };

  return (
    <div
      className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom,0px)+16px)] z-40 flex pointer-events-none flex-col items-end gap-2"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) close();
      }}
    >
      <section
        ref={panelRef}
        id="assistant-panel"
        aria-label="Chat with Bloop"
        tabIndex={-1}
        inert={!open}
        className={cn(
          'flex h-[min(36rem,calc(100svh-6.5rem))] w-[min(25rem,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl border bg-popover outline-none md:h-[min(36rem,calc(100svh-11rem))]',
          'transition-[opacity,transform] duration-200 ease-emil',
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-2 scale-[.97] opacity-0',
        )}
      >
        <header className="flex items-end gap-3 border-b bg-secondary pr-3 pl-4">
          {/* His shoulders rest on the header's edge. */}
          <div className="-mb-px size-24 flex-none">
            {open ? <Bloop mood={mood} /> : <StillBloop />}
          </div>
          <div className="min-w-0 flex-1 self-center">
            <p className="text-lg font-semibold tracking-[-.02em]">Bloop</p>
            <p className="text-sm text-muted-foreground">{moodLabels[mood]}</p>
          </div>
          <div className="flex self-start pt-3">
            {messages.length > 0 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={restart}
                aria-label="Start a new chat"
              >
                <RotateCcw aria-hidden />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={close}
              aria-label="Close chat"
            >
              <X aria-hidden />
            </Button>
          </div>
        </header>

        <div ref={listRef} className="flex-1 overflow-y-auto p-4">
          {messages.length === 0 && (
            <>
              <p className="text-xl leading-snug font-semibold tracking-[-.02em]">
                I know Uneeb&apos;s work.
                <br />
                <span className="text-muted-foreground">
                  What do you want to know?
                </span>
              </p>
              <ul className="mt-5 space-y-2">
                {questions.map((question) => (
                  <li key={question}>
                    <button
                      type="button"
                      onClick={() => pick(question)}
                      className="group flex w-full items-center justify-between gap-3 rounded-xl border bg-secondary px-4 py-2.5 text-left text-[15px] transition-[background-color,border-color,scale] duration-150 hover:border-input hover:bg-accent active:scale-[.98]"
                    >
                      {question}
                      <ArrowUpRight
                        className="size-4 flex-none text-muted-foreground transition-colors duration-150 group-hover:text-foreground"
                        aria-hidden
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          <div className="space-y-3" aria-live="polite" aria-busy={busy}>
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'w-fit max-w-[88%] animate-in rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap duration-200 ease-emil fade-in-0 slide-in-from-bottom-2',
                  message.role === 'user'
                    ? 'ml-auto rounded-br-sm bg-foreground text-background'
                    : 'rounded-bl-sm bg-secondary',
                )}
              >
                {message.role === 'assistant' ? (
                  <BloopText>{message.content}</BloopText>
                ) : (
                  message.content
                )}
              </div>
            ))}
            {status === 'submitted' && (
              <div className="flex w-fit animate-in gap-1.5 rounded-2xl rounded-bl-sm bg-secondary px-4 py-4 duration-200 ease-emil fade-in-0 slide-in-from-bottom-2">
                <span className="sr-only">Bloop is thinking</span>
                {['', '[animation-delay:200ms]', '[animation-delay:400ms]'].map(
                  (delay) => (
                    <span
                      key={delay}
                      className={cn(
                        'size-1.5 animate-pulse rounded-full bg-muted-foreground',
                        delay,
                      )}
                    />
                  ),
                )}
              </div>
            )}
            {error && (
              <div role="alert" className="text-sm text-muted-foreground">
                <p>{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={retry}
                  className="mt-2"
                >
                  <RotateCcw aria-hidden />
                  Try again
                </Button>
              </div>
            )}
          </div>

          {status === 'ready' && messages.length > 0 && (
            <div className="mt-4 flex animate-in flex-wrap gap-2 duration-200 ease-emil fade-in-0">
              {followUps.slice(0, 2).map((question) => (
                <Button
                  key={question}
                  variant="outline"
                  size="sm"
                  onClick={() => pick(question)}
                  className="text-sm"
                >
                  {question}
                </Button>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={onSubmit} className="p-3 pt-0">
          <div className="flex items-end gap-2 rounded-3xl border border-input bg-background p-1.5 transition-colors duration-150 focus-within:border-ring">
            <label htmlFor="assistant-input" className="sr-only">
              Message
            </label>
            <textarea
              id="assistant-input"
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onInputKey}
              onFocus={() => setInputActive(true)}
              onBlur={() => setInputActive(false)}
              placeholder="Ask about Uneeb…"
              maxLength={MAX_MESSAGE_LENGTH}
              className="field-sizing-content max-h-28 min-h-9 flex-1 resize-none bg-transparent px-3 py-1.5 text-base outline-none placeholder:text-muted-foreground"
            />
            {busy ? (
              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={stop}
                aria-label="Stop answering"
              >
                <Square className="size-3 fill-current" aria-hidden />
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim()}
                aria-label="Send message"
              >
                <ArrowUp aria-hidden />
              </Button>
            )}
          </div>
        </form>
      </section>

      <button
        type="button"
        aria-expanded={open}
        aria-controls="assistant-panel"
        aria-label={
          open ? 'Close the chat with Bloop' : 'Chat with Bloop, my assistant'
        }
        onPointerEnter={() => void loadBloop()}
        onFocus={() => void loadBloop()}
        onClick={() => (open ? close() : setOpen(true))}
        className={cn(
          'pointer-events-auto grid size-14 place-items-center rounded-full transition-[scale] duration-150 active:scale-[.97] max-md:hidden',
          open && 'border bg-secondary',
          terminalInView && !open && 'max-lg:invisible',
        )}
      >
        {open ? <ChevronDown className="size-5" aria-hidden /> : <StillBloop />}
      </button>
    </div>
  );
}
