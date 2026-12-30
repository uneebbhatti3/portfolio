# Uneeb Bhatti — Portfolio

Personal portfolio for **Uneeb Bhatti**, a full-stack developer based in Lahore, Pakistan.

A single page with one signature interaction: a live ASCII shape beside a working terminal that drives the page. Type `shape torus` to change the shape, or `open hazri` to jump to a project. Everything around them stays quiet, and the page works fully without the terminal.

Live at [uneebbhatti.vercel.app](https://uneebbhatti.vercel.app).

## Stack

- **Next.js 16** (App Router) and **React 19**
- **TypeScript** in strict mode
- **Tailwind CSS v4**, with design tokens in `src/app/globals.css`
- **shadcn/ui** and **Magic UI** components, restyled with those tokens
- **2D canvas** for the ASCII shape
- **three.js** for the Bloop avatar, loaded only when someone reaches for it
- **Google ADK** for the Bloop assistant, on OpenRouter's free models with Gemini as the fallback
- **Instrument Sans** and **Martian Mono** via `next/font`

The only backend is `/api/chat`, for Bloop. There is no database or authentication.

## Local development

Requires Node.js 22.18 or newer (the tests run TypeScript directly) and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Checks:

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

Measure performance on a production build (`npm run build`, then `npm run start`). The dev server is much slower.

## Environment variables

The site runs without any. The Bloop chat needs at least `GEMINI_API_KEY`.

| Variable                               | Purpose                                                                                   |
| -------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OPENROUTER_API_KEY`                   | Free models that answer first. Without it, Gemini answers everything.                     |
| `GEMINI_API_KEY`                       | The fallback when OpenRouter fails, is slow or reaches its daily limit.                   |
| `NEXT_PUBLIC_SITE_URL`                 | Site URL when a custom domain is connected. Defaults to `https://uneebbhatti.vercel.app`. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console token.                                                              |
| `NEXT_PUBLIC_CLARITY_PROJECT_ID`       | Microsoft Clarity project. The script loads only when this is set.                        |

The two API keys are server-only. Never prefix them with `NEXT_PUBLIC_`.

## Where things live

```text
src/
├── app/
│   ├── page.tsx             # page composition, hero and About copy
│   ├── globals.css          # design tokens
│   ├── agents/              # Bloop's prompt and the OpenRouter model
│   └── api/chat/route.ts    # Bloop's endpoint
├── components/              # terminal, shape, command palette, chat
│   └── ui/                  # shadcn/ui and Magic UI components
└── lib/
    ├── data.ts              # projects, experience, skills, links
    ├── commands.ts          # commands shared by the terminal and the palette
    ├── ascii-renderer.ts    # draws the shape
    └── shapes.ts            # the shape's curves
```

Bloop's prompt and `/llms.txt` read `data.ts` too, so a content change there updates all three.

## Deployment

The project deploys to Vercel with the default Next.js settings. Add the environment variables above in the Vercel project.

## Guidance for coding agents

Read [`AGENTS.md`](./AGENTS.md) before making changes. It holds the architecture, design and content rules. Claude Code also reads [`CLAUDE.md`](./CLAUDE.md).
