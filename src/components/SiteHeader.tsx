'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Menu } from 'lucide-react';
import { goTo, useConsole } from '@/components/Console';
import { Button } from '@/components/ui/button';
import Container from '@/components/ui/container';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { afterPaint } from '@/lib/after-paint';
import { navLinks, resumePath } from '@/lib/data';

const CommandPalette = dynamic(() => import('@/components/CommandPalette'), {
  ssr: false,
});

export default function SiteHeader() {
  const { setChatOpen } = useConsole();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // The palette's code loads the first time someone reaches for it.
  const [paletteUsed, setPaletteUsed] = useState(false);

  // The open menu locks scrolling, so the jump waits until it has closed.
  const menuTarget = useRef<string | null>(null);
  const chatRequested = useRef(false);

  const openPalette = () => {
    setPaletteUsed(true);
    afterPaint(() => {
      setMenuOpen(false);
      setPaletteOpen(true);
    });
  };

  const onMenuOpenChange = (open: boolean) => {
    if (open) afterPaint(() => setMenuOpen(true));
    else setMenuOpen(false);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey))
        return;
      event.preventDefault();
      setPaletteUsed(true);
      afterPaint(() => {
        setMenuOpen(false);
        setPaletteOpen((open) => !open);
      });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b bg-background pt-[env(safe-area-inset-top,0px)]">
      <Container className="flex h-16 items-center justify-between">
        <Link
          href="#top"
          className="font-mono text-sm font-semibold"
          aria-label="uneeb.bhatti, back to top"
        >
          uneeb<span className="text-primary">.</span>bhatti
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Button key={link.href} variant="ghost" asChild>
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}
          <Button
            variant="outline"
            onPointerEnter={() => setPaletteUsed(true)}
            onFocus={() => setPaletteUsed(true)}
            onClick={openPalette}
            aria-keyshortcuts="Control+K Meta+K"
            className="ml-3 font-mono text-xs"
          >
            <span className="sr-only">Run a command</span>
            <span aria-hidden="true">Ctrl K</span>
          </Button>
        </nav>

        <Sheet open={menuOpen} onOpenChange={onMenuOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline" className="md:hidden">
              <Menu aria-hidden="true" />
              Menu
            </Button>
          </SheetTrigger>
          <SheetContent
            onCloseAutoFocus={(event) => {
              if (chatRequested.current) {
                chatRequested.current = false;
                setChatOpen(true);
                return;
              }
              if (!menuTarget.current) return;
              event.preventDefault();
              goTo(menuTarget.current);
              menuTarget.current = null;
            }}
          >
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
              <SheetDescription className="sr-only">
                Sections of this page, my résumé and the command palette.
              </SheetDescription>
            </SheetHeader>
            <nav aria-label="Mobile" className="flex flex-col px-4 text-lg">
              {navLinks.map((link) => (
                <SheetClose key={link.href} asChild>
                  <Link
                    href={link.href}
                    className="border-b py-3"
                    onClick={() => {
                      menuTarget.current = link.href.slice(1);
                    }}
                  >
                    {link.label}
                  </Link>
                </SheetClose>
              ))}
              <SheetClose asChild>
                <Link
                  href={resumePath}
                  prefetch={false}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-b py-3"
                >
                  Résumé
                </Link>
              </SheetClose>
              <Button size="lg" className="mt-6" onClick={openPalette}>
                Run a command
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="mt-3"
                onClick={() => {
                  chatRequested.current = true;
                  setMenuOpen(false);
                }}
              >
                Ask Bloop
              </Button>
            </nav>
          </SheetContent>
        </Sheet>
      </Container>

      {paletteUsed && (
        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      )}
    </header>
  );
}
