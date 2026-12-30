import { Activity, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Mail, MessageCircle } from 'lucide-react';
import AsciiShape from '@/components/AsciiShape';
import Assistant from '@/components/Assistant';
import BloopCard from '@/components/BloopCard';
import ConsoleProvider from '@/components/Console';
import ContactGlobe, { LahoreTime } from '@/components/ContactGlobe';
import HeroTerminal from '@/components/HeroTerminal';
import SiteHeader from '@/components/SiteHeader';
import ToolCloud from '@/components/ToolCloud';
import WorkshopDiagram from '@/components/WorkshopDiagram';
import { AnimatedList } from '@/components/ui/animated-list';
import { BentoCard, BentoGrid } from '@/components/ui/bento-grid';
import { Button } from '@/components/ui/button';
import Card from '@/components/ui/card';
import Chip from '@/components/ui/chip';
import Container from '@/components/ui/container';
import { cn } from '@/lib/cn';
import {
  communityPhotos,
  contact,
  education,
  experience,
  projects,
  resumePath,
  skillGroups,
  socialLinks,
  talks,
} from '@/lib/data';

// Activity lets React hydrate each part on its own. Without it, a click while
// the page loads waits for the whole page.
function Section({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Activity>
      <section
        id={id}
        tabIndex={-1}
        aria-labelledby={`${id}-title`}
        className={cn('py-16 lg:py-24', className)}
      >
        <Container>{children}</Container>
      </section>
    </Activity>
  );
}

const headingClass =
  'text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02] font-semibold tracking-[-.045em]';

// Alternating wide and narrow cards; two per row on large screens.
const projectSpans = [
  'lg:col-span-7',
  'lg:col-span-5',
  'lg:col-span-5',
  'lg:col-span-7',
  'lg:col-span-7',
  'lg:col-span-5',
];

const milestones = [
  ...experience.map(({ role, org, when, logo }) => ({
    title: role,
    place: org,
    when,
    logo,
  })),
  ...education.map(({ degree, institution, year, logo }) => ({
    title: degree,
    place: institution,
    when: year,
    logo,
  })),
];

const contactLinks = [
  {
    label: 'Email',
    detail: contact.email,
    href: `mailto:${contact.email}`,
    icon: <Mail aria-hidden="true" className="size-5 shrink-0" />,
  },
  {
    label: 'WhatsApp',
    detail: 'Send me a message',
    href: contact.whatsapp,
    icon: <MessageCircle aria-hidden="true" className="size-5 shrink-0" />,
  },
  ...socialLinks.map(({ label, href }) => ({
    label,
    detail: href.replace(/\/$/, '').split('/').at(-1) ?? '',
    href,
    icon: (
      <Image
        src={`/icons/${label.toLowerCase()}.svg`}
        alt=""
        width={20}
        height={20}
        className="size-5 shrink-0 invert"
      />
    ),
  })),
];

export default function Home() {
  return (
    <ConsoleProvider>
      <SiteHeader />

      <main id="top" tabIndex={-1}>
        <section aria-labelledby="name">
          <Container className="grid gap-x-12 pt-10 pb-12 lg:min-h-[min(calc(100svh-4rem),820px)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:content-center lg:py-12">
            <div>
              <h1
                id="name"
                className="text-[clamp(3.25rem,15vw,5.25rem)] leading-[.95] font-semibold tracking-[-.055em] lg:text-[clamp(4rem,6.6vw,5.75rem)]"
              >
                Uneeb Bhatti
              </h1>
              <p className="mt-5 text-xl font-medium tracking-[-.01em]">
                Full-stack developer in Lahore
              </p>
              <p className="mt-2 max-w-[33em] text-muted-foreground">
                I build web products end to end with Next.js, TypeScript and
                Node.js, from the database to the screen.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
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

            <AsciiShape className="my-4 h-52.5 md:h-80 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:my-0 lg:aspect-square lg:h-auto lg:self-center" />

            <div className="min-w-0 lg:mt-8">
              <Activity>
                <HeroTerminal />
              </Activity>
            </div>
          </Container>
        </section>

        <Section id="work">
          <h2 id="work-title" className={cn(headingClass, 'mb-10')}>
            Work
          </h2>
          <BentoGrid className="grid-cols-1 lg:grid-cols-12">
            {projects.map((project, index) => (
              <BentoCard
                key={project.slug}
                id={`project-${project.slug}`}
                tabIndex={-1}
                name={project.title}
                meta={project.year}
                description={project.desc}
                href={project.href}
                cta="Visit site"
                className={projectSpans[index]}
                background={
                  <div className="relative h-56 overflow-hidden rounded-2xl bg-secondary sm:h-80">
                    <Image
                      src={project.image}
                      alt={`Preview of ${project.title}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 680px"
                      className={cn(
                        'transition-[scale] duration-300 ease-emil',
                        project.href && 'group-hover:scale-[1.02]',
                        project.fit === 'cutout'
                          ? 'object-contain pt-5'
                          : 'object-cover',
                        project.fit === 'screenshot' && 'object-top-left',
                      )}
                    />
                  </div>
                }
              >
                <p className="text-sm text-muted-foreground">
                  {project.tags.join(', ')}
                </p>
              </BentoCard>
            ))}
          </BentoGrid>
        </Section>

        <Section id="experience">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
            <div>
              <h2 id="experience-title" className={headingClass}>
                Experience &amp; education
              </h2>
              <p className="mt-5 max-w-sm text-muted-foreground">
                Two internships, a student community and a degree in progress.
              </p>
            </div>
            <AnimatedList delay={350} className="min-h-135 sm:min-h-123">
              {[...milestones].reverse().map(({ title, place, when, logo }) => (
                <div
                  key={`${title}-${place}`}
                  className="flex min-h-24 items-center gap-4 rounded-2xl border bg-card px-4 py-3 sm:min-h-22 sm:px-5"
                >
                  <Image
                    src={logo}
                    alt=""
                    width={48}
                    height={48}
                    className="size-12 shrink-0 rounded-xl bg-white object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="leading-snug font-medium">{title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {place}
                      <span className="sm:hidden">, {when}</span>
                    </p>
                  </div>
                  <p className="hidden shrink-0 text-sm text-muted-foreground sm:block">
                    {when}
                  </p>
                </div>
              ))}
            </AnimatedList>
          </div>
        </Section>

        <Section id="talks">
          <h2 id="talks-title" className={cn(headingClass, 'mb-10')}>
            Workshop
          </h2>
          {talks.map((talk) => (
            <Card key={talk.title} className="p-0 sm:p-0">
              <WorkshopDiagram />
              <div className="grid gap-6 border-t p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-12">
                <div>
                  <h3 className="text-2xl leading-tight font-semibold tracking-[-.03em] text-balance">
                    {talk.title}
                  </h3>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {talk.format}, {talk.when}
                  </p>
                </div>
                <div>
                  <p className="text-[15px] leading-relaxed text-muted-foreground">
                    {talk.desc}
                  </p>
                  {talk.href && (
                    <Button className="mt-5" asChild>
                      <Link
                        href={talk.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View the workshop code
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </Section>

        <Section id="skills">
          <div className="mb-10 grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <p className="mb-3 font-mono text-xs tracking-[.14em] text-muted-foreground uppercase">
                The toolkit
              </p>
              <h2 id="skills-title" className={headingClass}>
                The right
                <br />
                <span className="text-muted-foreground">tool matters.</span>
              </h2>
              <p className="mt-5 max-w-sm text-[15px] leading-7 text-muted-foreground">
                From interface details to data models and AI integrations. These
                are tools I use or am actively learning, not a list of
                everything I&apos;ve heard of.
              </p>
            </div>
            <ToolCloud className="mx-auto size-72 sm:size-96" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {skillGroups.map((group, index) => (
              <Card key={group.name}>
                <div className="mb-6 flex items-baseline justify-between gap-4">
                  <h3 className="text-2xl font-semibold tracking-[-.04em]">
                    {group.name}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs text-muted-foreground"
                  >
                    0{index + 1}
                  </span>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <li key={skill.label}>
                      <Chip icon={skill.icon} mono={skill.mono}>
                        {skill.label}
                      </Chip>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </Section>

        <Section id="about">
          <h2 id="about-title" className={cn(headingClass, 'mb-10')}>
            About
          </h2>
          <BentoGrid className="grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <Card className="min-h-105 p-0 sm:p-0 md:row-span-2">
              <Image
                src="/me.jpeg"
                alt="Portrait of Uneeb Bhatti"
                fill
                sizes="(max-width: 768px) 100vw, 380px"
                className="object-cover"
              />
            </Card>

            <Card className="flex flex-col justify-center gap-5 lg:col-span-2">
              <p className="text-xl leading-snug font-medium tracking-[-.02em] text-balance sm:text-2xl">
                Once an idea gets stuck in my head, I usually end up building
                it. Some stay weekend experiments; a few turn into real
                products.
              </p>
              <p className="max-w-[60ch] text-[15px] leading-7 text-muted-foreground sm:text-base">
                I&apos;m studying for a Bachelor of Science in Information
                Technology at UMT. I enjoy the entire process: shaping the
                experience, building the backend, and learning what it takes to
                make software work beyond the happy path.
              </p>
            </Card>

            <BloopCard />

            <Card className="flex flex-col gap-6 md:max-lg:col-span-2">
              <ul className="grid flex-1 grid-cols-2 gap-2 md:max-lg:grid-cols-3">
                {communityPhotos.map(({ src, alt }, index) => (
                  <li
                    key={src}
                    className={cn(
                      'relative min-h-28 overflow-hidden rounded-2xl',
                      index === 0 && 'col-span-2 md:max-lg:col-span-1',
                    )}
                  >
                    <Image
                      src={src}
                      alt={alt}
                      fill
                      sizes="(max-width: 1024px) 50vw, 340px"
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
              <div>
                <h3 className="text-xl font-semibold tracking-[-.03em]">
                  Community
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
                  As Web Development Lead at UMT ACM, I run workshops for
                  students who want to move beyond tutorials. I&apos;ve also
                  helped organize TechVerse, a 12-hour hackathon, and competed
                  at Softcom &apos;25.
                </p>
              </div>
            </Card>
          </BentoGrid>
        </Section>

        <Section id="contact" className="pb-10 lg:pb-14">
          <Card className="p-0 sm:p-0">
            {/* Behind the links on wide screens, cropped by the card's edge. */}
            <ContactGlobe className="mx-auto mt-6 -mb-6 w-4/5 max-w-105 lg:absolute lg:-top-10 lg:-right-24 lg:m-0 lg:w-165 lg:max-w-none" />

            {/* Lets drags reach the globe through the empty space. */}
            <div className="pointer-events-none relative flex flex-col gap-10 p-6 *:pointer-events-auto sm:p-10 lg:min-h-150 lg:justify-between lg:p-14">
              <div className="lg:w-[52%]">
                <h2
                  id="contact-title"
                  className="text-[clamp(2.75rem,7vw,5.25rem)] leading-[.95] font-semibold tracking-[-.055em]"
                >
                  Let&apos;s make it{' '}
                  <span className="text-muted-foreground">real.</span>
                </h2>
                <p className="mt-6 max-w-md text-muted-foreground">
                  Want to talk about a project, a developer role, or engineering
                  work? Email or WhatsApp works best.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Button size="lg" asChild>
                    <Link href={`mailto:${contact.email}`}>Email me</Link>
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
                  <p className="text-sm text-muted-foreground sm:ml-2">
                    It&apos;s <LahoreTime /> here in Lahore
                  </p>
                </div>
              </div>

              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {contactLinks.map(({ label, detail, href, icon }) => (
                  <li key={label} className="min-w-0">
                    <Link
                      href={href}
                      {...(!href.startsWith('mailto:') && {
                        target: '_blank',
                        rel: 'noopener noreferrer',
                      })}
                      className="flex h-full items-center gap-4 rounded-2xl border bg-secondary p-4 transition-[border-color] duration-150 hover:border-input"
                    >
                      {icon}
                      <span className="min-w-0">
                        <span className="block font-medium">{label}</span>
                        <span className="block truncate text-sm text-muted-foreground">
                          {detail}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </Section>
      </main>

      <footer className="pb-8 text-sm text-muted-foreground">
        {/* Leaves the right corner to Bloop. */}
        <Container className="pr-24 md:pr-24">
          <p className="py-1">© {new Date().getFullYear()} Uneeb Bhatti</p>
        </Container>
      </footer>

      <Activity>
        <Assistant />
      </Activity>
    </ConsoleProvider>
  );
}
