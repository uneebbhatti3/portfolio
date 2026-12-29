import type { ReactNode } from 'react';
import Link from 'next/link';
import AsciiShape from '@/components/AsciiShape';
import Assistant from '@/components/Assistant';
import ConsoleProvider from '@/components/Console';
import HeroTerminal from '@/components/HeroTerminal';
import SiteHeader from '@/components/SiteHeader';
import { Button } from '@/components/ui/button';
import Container from '@/components/ui/container';
import {
  contact,
  education,
  experience,
  projects,
  resumePath,
  skillGroups,
  socialLinks,
  talks,
} from '@/lib/data';

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className="border-t py-16 lg:py-24"
    >
      <Container className="grid gap-8 lg:grid-cols-[1fr_2fr]">
        <h2
          id={`${id}-title`}
          className="font-mono text-[clamp(1.625rem,3vw,2.25rem)] leading-tight font-semibold tracking-[-.04em]"
        >
          {title}
        </h2>
        <div className="max-w-[65ch] space-y-8">{children}</div>
      </Container>
    </section>
  );
}

const linkClass = 'text-brand-soft underline underline-offset-4';

export default function Home() {
  return (
    <ConsoleProvider>
      <SiteHeader />

      <main id="top" tabIndex={-1}>
        <section aria-labelledby="name" className="overflow-x-clip">
          <Container className="relative flex flex-col pt-8 pb-16 lg:min-h-[736px] lg:pt-12">
            <div className="relative z-10 lg:w-[min(47%,560px)]">
              <h1
                id="name"
                className="font-mono text-[clamp(2.56rem,11.4vw,3.875rem)] leading-[1.02] font-bold tracking-[-.055em] font-stretch-[112.5%] lg:text-[clamp(2.75rem,4.7vw,3.875rem)]"
              >
                Uneeb Bhatti
              </h1>
              <p className="mt-4 text-lg lg:text-[19px]">
                Full-stack developer in Lahore
              </p>
              <p className="mt-1.5 max-w-[33em] text-muted-foreground">
                I build web products end to end with Next.js, TypeScript and
                Node.js, from the database to the screen.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button size="lg" asChild>
                  <Link href="#work">View work</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link
                    href={resumePath}
                    prefetch={false}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Résumé
                  </Link>
                </Button>
              </div>
            </div>

            {/* Runs past the right edge of the window on wide screens. */}
            <AsciiShape className="mt-4 h-[230px] md:h-[380px] lg:absolute lg:top-0 lg:right-[calc(50%-min(62.5vw,37.5vw+320px))] lg:mt-0 lg:aspect-[860/760] lg:h-auto lg:w-[min(67vw,860px)]" />

            <div className="relative z-10 mt-2 lg:mt-6 lg:w-[min(47%,560px)]">
              <HeroTerminal />
            </div>
          </Container>
        </section>

        <Section id="work" title="Work">
          {projects.map((project) => (
            <article
              key={project.slug}
              id={`project-${project.slug}`}
              tabIndex={-1}
            >
              <h3 className="text-xl font-semibold">
                <Link
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4"
                >
                  {project.title}
                </Link>
              </h3>
              <p className="text-sm text-muted-foreground">{project.year}</p>
              <p className="mt-2 text-muted-foreground">{project.desc}</p>
            </article>
          ))}
        </Section>

        <Section id="experience" title="Experience and education">
          <ul className="space-y-4">
            {experience.map(({ role, org, when }) => (
              <li key={`${role}-${org}`}>
                {role}, {org}
                <span className="block text-sm text-muted-foreground">
                  {when}
                </span>
              </li>
            ))}
          </ul>
          <ul className="space-y-4">
            {education.map(({ degree, institution, year }) => (
              <li key={degree}>
                {degree}, {institution}
                <span className="block text-sm text-muted-foreground">
                  {year}
                </span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="talks" title="Workshop">
          {talks.map((talk) => (
            <article key={talk.title}>
              <h3 className="text-xl font-semibold">{talk.title}</h3>
              <p className="text-sm text-muted-foreground">
                {talk.format}, {talk.when}
              </p>
              <p className="mt-2 text-muted-foreground">{talk.desc}</p>
              {talk.href && (
                <Link
                  href={talk.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-2 inline-block ${linkClass}`}
                >
                  View the workshop code
                </Link>
              )}
            </article>
          ))}
        </Section>

        <Section id="skills" title="Toolkit">
          {skillGroups.map(({ name, items }) => (
            <div key={name}>
              <h3 className="text-xl font-semibold">{name}</h3>
              <p className="mt-1 text-muted-foreground">
                {items.map(({ label }) => label).join(', ')}
              </p>
            </div>
          ))}
        </Section>

        <Section id="about" title="About">
          <p>
            Once an idea gets stuck in my head, I usually end up building it.
            Some stay weekend experiments; a few turn into real products.
          </p>
          <p className="text-muted-foreground">
            I&apos;m studying for a Bachelor of Science in Information
            Technology at UMT. I enjoy the entire process: shaping the
            experience, building the backend, and learning what it takes to
            make software work beyond the happy path.
          </p>
          <p className="text-muted-foreground">
            As Web Development Lead at UMT ACM, I run workshops for students who
            want to move beyond tutorials. I&apos;ve also helped organize
            TechVerse, a 12-hour hackathon, and competed at Softcom &apos;25.
          </p>
        </Section>

        <Section id="contact" title="Contact">
          <p>
            Want to talk about a project, a developer role, or engineering work?
            Email or WhatsApp works best.
          </p>
          <ul className="space-y-2">
            {[
              { label: contact.email, href: `mailto:${contact.email}` },
              { label: 'WhatsApp', href: contact.whatsapp },
              ...socialLinks,
            ].map(({ label, href }) => (
              <li key={label}>
                <Link
                  href={href}
                  className={linkClass}
                  {...(!href.startsWith('mailto:') && {
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  })}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </main>

      <footer className="border-t py-8 text-sm text-muted-foreground">
        <Container>© {new Date().getFullYear()} Uneeb Bhatti</Container>
      </footer>

      <Assistant />
    </ConsoleProvider>
  );
}
