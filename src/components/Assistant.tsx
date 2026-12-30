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
import { ArrowUp, X } from 'lucide-react';
import BloopText from '@/components/BloopText';
import {
  deriveMood,
  useHeldMood,
  type ChatStatus,
} from '@/components/bloop-mood';
import { useConsole } from '@/components/Console';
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
  const terminalRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const mood = useHeldMood(deriveMood(status, open && inputActive));
  const busy = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    terminalRef.current = document.getElementById('terminal');
  }, []);
  // On tablets Bloop would cover the terminal, where `ask` reaches it anyway.
  // On phones it would cover text everywhere, so the menu opens the chat instead.
  const terminalInView = useInView(terminalRef);

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement;
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, error]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const close = () => {
    setOpen(false);
    if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
  };

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;

    const userMessage: ChatMessage = { id: createId(), role: 'user', content };
    const replyId = createId();
    const history = [...messages, userMessage];

    setMessages(history);
    setInput('');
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

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void send(input);
  };

  const onInputKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void send(input);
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
        id="assistant-panel"
        aria-label="Chat with Bloop"
        inert={!open}
        className={cn(
          'flex h-[min(28rem,calc(100svh-12rem))] w-[min(22rem,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-lg border bg-popover',
          'transition-[opacity,transform] duration-200 ease-emil',
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-2 scale-[.97] opacity-0',
        )}
      >
        <header className="flex items-center justify-between border-b py-3 pr-2 pl-4">
          <div>
            <p className="text-sm font-semibold">Bloop</p>
            <p className="text-sm text-muted-foreground">Portfolio assistant</p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close chat"
            className="grid size-9 cursor-pointer place-items-center rounded-sm text-muted-foreground transition-[background-color,color,scale] duration-150 hover:bg-accent hover:text-foreground active:scale-[.97]"
          >
            <X className="size-4" aria-hidden />
          </button>
        </header>

        <div
          ref={listRef}
          className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          aria-live="polite"
        >
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Hi, I&apos;m Bloop. Ask me about Uneeb&apos;s projects, stack or
              experience.
            </p>
          )}
          {messages.map((message) => (
            <p
              key={message.id}
              className={cn(
                'max-w-[85%] rounded-md px-3 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap',
                message.role === 'user'
                  ? 'ml-auto bg-foreground text-background'
                  : 'bg-secondary',
              )}
            >
              {!message.content ? (
                '…'
              ) : message.role === 'assistant' ? (
                <BloopText>{message.content}</BloopText>
              ) : (
                message.content
              )}
            </p>
          ))}
          {status === 'submitted' && (
            <p className="w-fit rounded-md bg-secondary px-3 py-2 text-sm text-muted-foreground">
              Thinking…
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-muted-foreground">
              {error}
            </p>
          )}
        </div>

        <form onSubmit={onSubmit} className="flex items-end gap-2 border-t p-2">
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
            placeholder="Ask something…"
            maxLength={MAX_MESSAGE_LENGTH}
            className="max-h-28 min-h-10 flex-1 resize-none rounded-sm bg-transparent px-3 py-2.5 text-base outline-offset-0 placeholder:text-muted-foreground sm:text-sm"
          />
          <button
            type="submit"
            disabled={!input.trim() || busy}
            aria-label="Send message"
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-[opacity,scale] duration-150 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowUp className="size-4" aria-hidden />
          </button>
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
          'pointer-events-auto relative size-14 rounded-full',
          !open && 'max-md:hidden',
          terminalInView && !open && 'max-lg:invisible',
        )}
      >
        {open ? <Bloop mood={mood} /> : <StillBloop />}
      </button>
    </div>
  );
}
