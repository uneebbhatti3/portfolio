import {
  contact,
  experience,
  projects,
  resumePath,
  skillGroups,
  socialLinks,
} from './data.ts';
import { shapeLabels, shapeNames, type ShapeName } from './shapes.ts';

export interface OutputLine {
  text: string;
  /** Turns the line into a link: "#id", a site path, or a full URL. */
  href?: string;
  /** Marks a line the visitor typed. */
  input?: boolean;
}

export interface CommandContext {
  print: (...lines: OutputLine[]) => void;
  clear: () => void;
  setShape: (name: ShapeName) => void;
  /** Pauses or resumes every animation; returns whether motion is now on. */
  toggleMotion: () => boolean;
  goTo: (id: string) => void;
  openLink: (href: string) => void;
  ask: (question: string) => void;
}

export interface CommandOption {
  value: string;
  label: string;
}

export interface Command {
  name: string;
  description: string;
  /** Placeholder shown in help, e.g. "<project>". */
  argument?: string;
  /** Fixed choices for the argument; used by Tab and by the palette. */
  options?: CommandOption[];
  /** The result appears in the hero, so the palette scrolls there first. */
  showsInHero?: boolean;
  run: (argument: string, context: CommandContext) => void;
}

const simplify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

function findProject(query: string) {
  const wanted = simplify(query);
  if (!wanted) return undefined;
  return (
    projects.find((project) => simplify(project.slug) === wanted) ??
    projects.find((project) => simplify(project.title).includes(wanted))
  );
}

function linkCommand(name: string, description: string, href: string): Command {
  return {
    name,
    description,
    run: (_, { print, openLink }) => {
      print({
        text: `Opening ${href.replace(/^(mailto:|https:\/\/)/, '')}`,
        href,
      });
      openLink(href);
    },
  };
}

const socialCommands = socialLinks.map((link) =>
  linkCommand(link.label.toLowerCase(), `Open my ${link.label}`, link.href),
);

export const commands: Command[] = [
  {
    name: 'help',
    description: 'List every command',
    showsInHero: true,
    run: (_, { print }) =>
      print(
        ...commands.map(({ name, argument, description }) => ({
          text: `${[name, argument].filter(Boolean).join(' ').padEnd(17)} ${description}`,
        })),
      ),
  },
  {
    name: 'about',
    description: 'Who I am',
    showsInHero: true,
    run: (_, { print }) =>
      print(
        {
          text: "I'm a full-stack developer in Lahore, studying IT at UMT. I enjoy the entire process, from shaping the experience to building the backend.",
        },
        { text: 'Read more about me', href: '#about' },
      ),
  },
  {
    name: 'experience',
    description: 'Where I have worked',
    showsInHero: true,
    run: (_, { print }) =>
      print(
        ...experience.map(({ role, org, when }) => ({
          text: `${role}, ${org} (${when})`,
        })),
        { text: 'See experience and education', href: '#experience' },
      ),
  },
  {
    name: 'skills',
    description: 'What I work with',
    showsInHero: true,
    run: (_, { print }) =>
      print(
        ...skillGroups.map(({ name, items }) => ({
          text: `${name}: ${items.map((item) => item.label).join(', ')}`,
        })),
        { text: 'See the toolkit', href: '#skills' },
      ),
  },
  {
    name: 'projects',
    description: 'List my projects',
    showsInHero: true,
    run: (_, { print }) =>
      print(
        ...projects.map(({ slug, title }) => ({
          text: title,
          href: `#project-${slug}`,
        })),
        { text: 'Type "open hazri" to jump to one.' },
      ),
  },
  {
    name: 'open',
    argument: '<project>',
    description: 'Go to a project',
    options: projects.map(({ slug, title }) => ({ value: slug, label: title })),
    run: (argument, { print, goTo }) => {
      const project = findProject(argument);
      if (!project) {
        print({
          text: `${argument ? `No project called "${argument}".` : 'Which project?'} Try: ${projects.map(({ slug }) => slug).join(', ')}`,
        });
        return;
      }
      print({
        text: project.href
          ? `${project.title}: ${project.href.replace(/^https:\/\/|\/$/g, '')}`
          : project.title,
        href: project.href,
      });
      goTo(`project-${project.slug}`);
    },
  },
  {
    name: 'shape',
    argument: '<name>',
    description: `Show ${shapeNames.join(', ')}`,
    options: shapeNames.map((name) => ({
      value: name,
      label: shapeLabels[name],
    })),
    showsInHero: true,
    run: (argument, { print, setShape }) => {
      const name = shapeNames.find((shape) => shape === argument.toLowerCase());
      if (!name) {
        print({
          text: `${argument ? `I can't draw "${argument}".` : 'Which shape?'} Try: ${shapeNames.join(', ')}`,
        });
        return;
      }
      setShape(name);
      print({ text: `Now showing the ${shapeLabels[name]}. Drag to spin it.` });
    },
  },
  {
    name: 'motion',
    description: 'Pause or play animations',
    run: (_, { print, toggleMotion }) =>
      print({ text: `Animations ${toggleMotion() ? 'on' : 'paused'}.` }),
  },
  {
    name: 'ask',
    argument: '<question>',
    description: 'Ask Bloop, my assistant',
    showsInHero: true,
    run: (argument, { print, ask }) => {
      if (!argument) {
        print({ text: 'Try: ask what is Uneeb building right now?' });
        return;
      }
      ask(argument);
    },
  },
  linkCommand('resume', 'Open my résumé', resumePath),
  ...socialCommands,
  linkCommand('email', 'Write me an email', `mailto:${contact.email}`),
  {
    name: 'clear',
    description: 'Clear the output',
    showsInHero: true,
    run: (_, { clear }) => clear(),
  },
];

function parse(input: string) {
  const trimmed = input.trim();
  const space = trimmed.search(/\s/);
  if (space === -1) return { name: trimmed.toLowerCase(), argument: '' };
  return {
    name: trimmed.slice(0, space).toLowerCase(),
    argument: trimmed.slice(space).trim(),
  };
}

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

/** The command most like a mistyped name, if any is reasonably close. */
export function closestCommand(name: string): string | undefined {
  // Long pasted text is never a typo, so skip the comparison.
  if (name.length > 20) return undefined;
  const [best] = commands
    .map((command) => ({
      name: command.name,
      distance: command.name.startsWith(name)
        ? 0
        : editDistance(name, command.name),
    }))
    .sort((a, b) => a.distance - b.distance);
  return best.distance <= Math.max(1, Math.floor(name.length / 2))
    ? best.name
    : undefined;
}

export function runCommand(input: string, context: CommandContext): void {
  const { name, argument } = parse(input);
  if (!name) return;
  context.print({ text: input.trim(), input: true });

  const command = commands.find((candidate) => candidate.name === name);
  if (command) {
    command.run(argument, context);
    return;
  }
  const suggestion = closestCommand(name);
  context.print({
    text: suggestion
      ? `I don't know "${name}". Did you mean "${suggestion}"?`
      : `I don't know "${name}". Type "help" to see what I can do.`,
  });
}

function commonPrefix(words: string[]): string {
  let prefix = words[0] ?? '';
  for (const word of words) {
    while (!word.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

/**
 * The input after Tab, or null when Tab would change nothing. Null lets the
 * browser move focus as usual, so the terminal never traps the keyboard.
 */
export function completeInput(input: string): string | null {
  const typed = input.trimStart().toLowerCase();
  if (!typed) return null;

  const space = typed.indexOf(' ');
  let completed: string;
  if (space === -1) {
    const matches = commands.filter(({ name }) => name.startsWith(typed));
    completed = commonPrefix(matches.map(({ name }) => name));
    if (matches.length === 1 && matches[0].argument) completed += ' ';
  } else {
    const name = typed.slice(0, space);
    const partial = typed.slice(space).trimStart();
    const options =
      commands.find((command) => command.name === name)?.options ?? [];
    const matches = options
      .map(({ value }) => value)
      .filter((value) => value.startsWith(partial));
    if (matches.length === 0) return null;
    completed = `${name} ${commonPrefix(matches)}`;
  }
  return completed.length > typed.length ? completed : null;
}
