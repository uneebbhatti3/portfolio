'use client';

import { useState } from 'react';
import { goTo, useConsole } from '@/components/Console';
import {
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { commands } from '@/lib/commands';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface PaletteItem {
  input: string;
  description: string;
  showsInHero?: boolean;
}

// Commands with fixed choices become one item per choice. `ask` takes free
// text, so it gets its own item built from whatever has been typed.
const items: PaletteItem[] = commands
  .filter(({ name }) => name !== 'ask')
  .flatMap(({ name, description, options, showsInHero }) =>
    options
      ? options.map(({ value, label }) => ({
          input: `${name} ${value}`,
          description: label,
          showsInHero,
        }))
      : [{ input: name, description, showsInHero }],
  );

export default function CommandPalette({
  open,
  onOpenChange,
}: CommandPaletteProps) {
  const { run } = useConsole();
  const [query, setQuery] = useState('');
  const question = query.replace(/^\s*ask\s+/i, '').trim();

  const select = (input: string, showsInHero?: boolean) => {
    onOpenChange(false);
    setQuery('');
    // The dialog locks scrolling until it has closed.
    window.setTimeout(() => {
      if (showsInHero) goTo('top');
      run(input);
    }, 0);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Run a command"
      description="Search the same commands the terminal understands."
      showCloseButton={false}
    >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="Type a command or a question"
      />
      <CommandList>
        <CommandGroup>
          {items.map((item) => (
            <CommandItem
              key={item.input}
              value={`${item.input} ${item.description}`}
              onSelect={() => select(item.input, item.showsInHero)}
            >
              <span className="font-mono text-[13px]">{item.input}</span>
              <span className="ml-auto text-muted-foreground">
                {item.description}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
        {question && (
          <CommandGroup forceMount>
            <CommandItem
              forceMount
              value="ask bloop"
              onSelect={() => select(`ask ${question}`, true)}
            >
              <span className="font-mono text-[13px]">ask</span>
              <span className="truncate">{question}</span>
            </CommandItem>
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
