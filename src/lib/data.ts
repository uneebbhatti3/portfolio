export interface NavLink {
  label: string;
  href: string;
}

export interface Project {
  /** Used by the terminal (`open <slug>`) and the section anchor. */
  slug: string;
  title: string;
  year: string;
  href: string;
  desc: string;
  tags: string[];
  image?: string;
  /** Transparent cut-out image: shown whole instead of cropped to the frame. */
  cutout?: boolean;
}

export interface ExperienceEntry {
  role: string;
  org: string;
  when: string;
  logo?: string;
}

export interface Skill {
  label: string;
  icon: string;
  mono?: boolean;
}

export interface SkillGroup {
  name: string;
  items: Skill[];
}

export interface Education {
  degree: string;
  institution: string;
  year: string;
  logo?: string;
}

export interface Talk {
  title: string;
  /** Format of the session, e.g. "Live online workshop". */
  format: string;
  when: string;
  duration?: string;
  audience?: string;
  desc: string;
  tags: string[];
  /** Recording, slides or repository, once you are ready to make it public. */
  href?: string;
}

// Trailing slashes are stripped so paths can be appended without producing "//".
// A custom domain only needs NEXT_PUBLIC_SITE_URL set in Vercel.
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://uneebbhatti.vercel.app'
).replace(/\/+$/, '');

/** ISO date of the last meaningful content update; used by JSON-LD and the sitemap. */
export const lastUpdated = '2026-12-30';

export const siteDescription =
  'Uneeb Bhatti is a full-stack developer in Lahore, Pakistan, building web products and AI agents with Next.js, TypeScript, Node.js and PostgreSQL.';

export const resumePath = '/Uneeb-Bhatti-Resume.pdf';

export const navLinks: NavLink[] = [
  { label: 'Work', href: '#work' },
  { label: 'Workshop', href: '#talks' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export const socialLinks: NavLink[] = [
  { label: 'GitHub', href: 'https://github.com/uneebbhatti3' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/uneeb-bhatti/' },
  // { label: "Blog", href: "https://uneebbhatti.vercel.app/blog" },
];

export const contact = {
  email: 'uneebbhatti3@gmail.com',
  whatsapp: 'https://wa.me/923364769000',
};

export const projects: Project[] = [
  {
    slug: 'startupsclub',
    title: 'StartupsClub',
    year: '2026 - Present',
    href: 'https://www.startupsclub.one/',
    image: '/work/startupsclub.png',
    desc: 'Accountability platform for founders and developers: a daily standup, ship logs from GitHub commits, small clubs and six-week seasons. Built as my Final Year Project in a team of three, where I lead the backend (NestJS API, Prisma, PostgreSQL, Docker, CI/CD). The public site and waitlist are live.',
    tags: ['Next.js', 'NestJS', 'TypeScript', 'Prisma', 'PostgreSQL', 'Docker'],
  },
  {
    slug: 'hazri',
    title: 'Hazri',
    year: '2026 - Present',
    href: 'https://hazri.io/',
    image: '/work/hazri.png',
    desc: 'Multi-tenant school management SaaS for Pakistani schools, in English and Urdu. Covers attendance, fees, exams, timetables and notices, with separate access for owners, teachers, accounts staff and parents. Currently in development.',
    tags: ['Next.js', 'NestJS', 'TypeScript', 'Prisma', 'PostgreSQL', 'Docker'],
  },
  {
    slug: 'the-buff',
    title: 'The Buff',
    year: '2026 - Present',
    href: 'https://thebuffdetailing.vercel.app/',
    image: '/work/the-buff.webp',
    desc: 'Booking and operations system for a detailing studio in Lahore, with duration-based scheduling, owner-managed services, live slot availability and a Google ADK assistant backed by application data.',
    tags: ['Next.js', 'TypeScript', 'Prisma', 'shadcn/ui', 'Google ADK'],
  },
  {
    slug: 'almtraders',
    title: 'AlmTraders',
    year: '2024',
    href: 'https://www.almtraders.org/',
    image: '/work/almtraders.webp',
    desc: 'B2B website for an IT hardware wholesaler. I built the original site in 2024; it has since been redesigned by someone else.',
    tags: ['Next.js', 'TypeScript', 'Tailwind'],
  },
  {
    slug: 'sysvelop',
    title: 'Sysvelop',
    year: '2024',
    href: 'https://www.sysvelop.com/',
    image: '/work/sysvelop.webp',
    desc: 'Website for a software house company, designed and built with a HubSpot lead-capture flow.',
    tags: ['Next.js', 'shadcn/ui', 'HubSpot'],
  },
  {
    slug: 'token-talent-hr',
    title: 'Token Talent HR',
    year: '2024',
    href: 'https://tokentalent.co/',
    image: '/work/token-talent.webp',
    cutout: true,
    desc: 'Worked on the backend of a mobile-first HR platform during my internship, building REST APIs and JWT authentication around attendance and leave workflows.',
    tags: ['Node.js', 'Express', 'MongoDB', 'JWT'],
  },
];

export const talks: Talk[] = [
  {
    title: 'Building AI Agents with Google ADK for TypeScript',
    format: 'Live online workshop',
    when: '24 Oct 2026',
    duration: '1 hour',
    audience: 'Open to everyone, technical and non-technical',
    desc: 'A live, hands-on session on building AI agents, pitched at a mixed technical and non-technical audience. We live-coded a customer support agent in TypeScript with Google ADK on Node.js, backed by a PostgreSQL database through Prisma. The agent verifies a customer, then looks up their orders. Adding a tool that opens support tickets was left as an exercise for the audience, and the repository is public.',
    tags: ['Google ADK', 'TypeScript', 'Node.js', 'Prisma', 'PostgreSQL'],
    href: 'https://github.com/uneebbhatti3/customer-support-agent',
  },
];

export const experience: ExperienceEntry[] = [
  { role: 'Web Development Lead', org: 'ACM-UMT', when: 'Nov 2025 - Present' },
  // { role: "Founder", org: "Codemaven Solutions", when: "Jul 2024 – May 2026" },
  {
    role: 'Backend Developer Intern',
    org: 'Token Talent HR',
    when: 'Aug - Sep 2024',
    logo: '/token.png',
  },
  {
    role: 'Front-end Developer & QA Intern',
    org: 'Concypt',
    when: 'Jul - Oct 2023',
    logo: '/concypt.jpg',
  },
];

export const education: Education[] = [
  {
    degree: 'Bachelor of Science in Information Technology (BSIT)',
    institution: 'University of Management and Technology (UMT)',
    year: '2023 - Expected 2027',
    logo: '/umt.png',
  },
  {
    degree: 'Intermediate',
    institution: 'Punjab Group of Colleges',
    year: '2020 - 2023',
    logo: '/pgc.png',
  },
];

export const skillGroups: SkillGroup[] = [
  {
    name: 'Frontend',
    items: [
      { label: 'React', icon: 'react' },
      { label: 'Next.js', icon: 'nextjs', mono: true },
      { label: 'TypeScript', icon: 'typescript' },
      { label: 'JavaScript', icon: 'javascript' },
      { label: 'HTML', icon: 'html' },
      { label: 'CSS', icon: 'css' },
      { label: 'Tailwind CSS', icon: 'tailwindcss' },
      { label: 'shadcn/ui', icon: 'shadcn', mono: true },
    ],
  },
  {
    name: 'Backend & Data',
    items: [
      { label: 'Node.js', icon: 'nodejs' },
      { label: 'Express', icon: 'expressjs', mono: true },
      { label: 'PostgreSQL', icon: 'postgresql' },
      { label: 'Prisma', icon: 'prisma', mono: true },
      { label: 'MongoDB', icon: 'mongodb' },
      { label: 'NestJS', icon: 'nestjs' },
    ],
  },
  {
    name: 'AI',
    items: [
      { label: 'Vercel AI SDK', icon: 'vercel', mono: true },
      { label: 'Google ADK', icon: 'google' },
      { label: 'Generative AI', icon: 'sparkle' },
    ],
  },
  {
    name: 'Tools & Design',
    items: [
      { label: 'Git', icon: 'git' },
      { label: 'Docker', icon: 'docker' },
      { label: 'GitHub', icon: 'github', mono: true },
      { label: 'Postman', icon: 'postman' },
      { label: 'Figma', icon: 'figma' },
      { label: 'Illustrator', icon: 'ai' },
      { label: 'Photoshop', icon: 'ps' },
    ],
  },
];
