# Redesign plan

## Second round: what the site looks like now

The first hero was rejected as generic. This section wins over everything below it.

- Background is neutral near-black (`#0e0f10`). Blue is used only for buttons and the ASCII shape.
- The name and headings use Instrument Sans. Martian Mono is for the terminal, the shape and small labels.
- The knot is smaller and has no pause button. One link in the footer and the `motion` command pause every animation.
- Magic UI: Bento Grid holds Work and About, Animated List holds Experience, Animated Beam draws the workshop agent, Icon Cloud sits beside the toolkit, Orbiting Circles surround Bloop, Globe is in Contact.
- Toolkit repeats the previous site's section, icons included.
- Token Talent HR has no link: its domain now serves a gambling site.
- On phones Bloop opens from the menu, the About card or `ask`, so it never covers text.

## Decisions after review

These override anything below that differs.

- The workshop diagram shows only `get_customer` and `get_order`. The ticket tool was left as an exercise for the audience, and the workshop repository is linked.
- AlmTraders: Uneeb built the original site in 2024; someone else has since redesigned it. Its card keeps the old image.
- The other five projects get fresh screenshots from their live sites.
- Community photos use placeholder images in `public/` until real ones are supplied.
- Project GitHub repositories are not shown, so the GitHub activity feed and Animated List are dropped.
- Prisma joins Backend & Data.

The idea: the terminal drives the page. `shape torus` morphs the ASCII knot beside it, `open hazri` goes to the project. Everything else stays quiet, and the whole site works without the terminal.

## 1. Decisions needed

| # | Question | Default if you just say "approved" |
|---|---|---|
| 1 | **Workshop write tool.** The site and résumé say the agent had a write tool. The pushed repo has only `get_customer` and `get_order`, both reads. `create_support_ticket` has a description, prompt rules and a `Ticket` table, but no implementation. The repo can't show what you coded live, only what was pushed. Did it exist? | Draw the two tools in the repo and leave the write tool out of the new copy until you confirm. If you push it, I draw three. |
| 2 | Link the workshop repo from the Workshop section? You may want to tidy it first: visitors would see typos such as `"These detailes don't matchs"` and `staus: "error"`. | Yes, it is public and the copy says it was shared. |
| 3 | **Community photos.** `acm.jpg` and `techverse.jpg` are 225 px logos, not photos. There is no Softcom '25 image. | Use the two logos small, beside the text. The layout has a photo slot that stays absent until you send photos. |
| 4 | **AlmTraders:** what exactly did you do? The repo describes the site but not your part. | The cell says only what the site is. |
| 5 | **Screenshots.** The AlmTraders and Sysvelop images are monitors shot at an angle, and the larger originals in `public/` are the same shots, so no crop gives a clean screen. May I take flat screenshots of your six live sites instead? | No. I use the repo images as they are, with the treatment in the Work section. |
| 6 | Add **Prisma** to Backend & Data? Three projects use it but the skills list omits it. | Yes. |
| 7 | Delete about 74 MB of unreferenced files in `public/` (list in section 9)? | No. I leave them until you say so. |
| 8 | GitHub activity would show every public repo you touch, including ones not on this site (`notewren-app`, `atlas-ai-web`). | Show only repos belonging to projects on this site. |

## 2. Tokens

| Brief token | Value | shadcn variables it feeds |
|---|---|---|
| `background` | `#1A1D22` | `--background`, `--primary-foreground` |
| `surface` | `#22262C` | `--card`, `--popover` |
| `raised` | `#2B3038` | `--secondary`, `--muted`, `--accent` |
| `line` | `#3A414C` | `--border` |
| `control` | `#69727F` | `--input` |
| `foreground` | `#E9ECF1` | `--foreground` and the `-foreground` of card, popover, secondary, accent |
| `muted` | `#A3ABB8` | `--muted-foreground` |
| `brand` | `#4D8DFF` | `--primary`, `--ring` |
| `brand-soft` | `#7AAAFF` | custom `--brand-soft` |
| `brand-deep` | `#2F62C9` | custom `--brand-deep` |

shadcn's `muted` and `accent` are background colours, so the brief's `muted` text colour maps to `--muted-foreground`, and `--accent` is grey. Otherwise every menu hover would turn blue.

Measured contrast:

| | on `background` | on `surface` | on `raised` |
|---|---|---|---|
| `foreground` | 14.27 | 12.83 | 11.21 |
| `muted` | 7.30 | 6.57 | 5.73 |
| `brand` | 5.29 | 4.75 | **4.15** |
| `brand-soft` | 7.26 | 6.53 | 5.70 |
| `control` (needs 3.0) | 3.47 | 3.12 | **2.73** |

Two rules follow: blue text on `raised` is always `brand-soft`, and an outlined control never sits on `raised`. Text on a `brand` button is `background` (5.29); white would be 3.20.

Dark only: `<html class="dark">`, `color-scheme: dark`, and a class-based `dark:` variant. Today `dark:` follows the OS, so light-OS visitors would get Magic UI's light styles.

Radius: 4 px controls and chips, 6 px work cells, 8 px terminal, chat panel and dialogs, 0 on full-width areas.

## 3. Type

| Role | Font | Size (360 → 1280) | Setting |
|---|---|---|---|
| Name (`h1`) | Martian Mono | 41 → 62 px, line 1.02 | weight 700, width 112.5, tracking -0.055em |
| Section heading (`h2`) | Martian Mono | 26 → 36 px, line 1.15 | weight 600, width 100 |
| Item title (`h3`) | Instrument Sans | 20 → 24 px, line 1.25 | weight 600 |
| Body | Instrument Sans | 16 → 17 px, line 1.6 | weight 400, 65 characters max |
| Small | Instrument Sans | 14 px | `muted` |
| Terminal and shape | Martian Mono | 13 px terminal, 8 to 11 px shape | width 87.5 |

I rendered both fonts with the real geometry at 1280×800 and 360×800. Both work, so I propose no alternative. The terminal input is 16 px on phones, because iOS zooms the page below that.

Both are loaded as variable fonts through `next/font`, Martian Mono with its `wdth` axis.

## 4. Grid

12 columns, 1200 px maximum, 32 px side padding (20 px on phones), every section starting on the same left edge. Section spacing varies: 160 px around Workshop, 96 px around Experience.

## 5. Wireframes

### Navigation

```
1280  uneeb bhatti                     Work  Workshop  About  Contact  [Ctrl K]
 360  uneeb bhatti                                                      [Menu]
```

Plain bar on the page background, not a floating pill. It sticks and gains a `line` border after scrolling. Menu opens a Sheet with the same links, résumé and "Run a command", which opens the palette.

### Hero

```
1280 x 800
+----------------------------------+--------------------------------+
| Uneeb Bhatti                     | [Pause]    @@%#}{[             |
| Full-stack developer in Lahore   |        @%#}[><*+=--            |
| I build web products end to end… |      #}[<*=   --=+*<           |->  runs past
| [View work]  [Résumé]            |     %#{]>    @%#}[>*+=         |->  the right
| +------------------------------+ |      }[<*=-  #}[<*=-           |->  edge
| | uneeb@lahore                 | |        ]><*+=--                |
| | > shape trefoil              | |                                |
| | > _                          | |                                |
| | projects | shape torus | ... | |                        (Bloop) |
| +------------------------------+ |                                |
+----------------------------------+--------------------------------+

360
+----------------------------+
| Uneeb                      |
| Bhatti                     |
| Full-stack developer in    |
| Lahore                     |
| I build web products…      |
| [View work] [Résumé]       |
| [Pause]                    |
|      (shape, 230 px)       |
| +------------------------+ |
| | > _                    | |
| | projects | shape torus | |
| | open hazri | help      | |
| +------------------------+ |
+----------------------------+  no Bloop here
```

In the mock the terminal ends at 634 px on an 800 px viewport, so there is room to spare. On phones the shape and terminal together stay under about 520 px, so tapping `shape torus` always shows the result. The terminal has a fixed height and its output scrolls inside, so new lines never move the page or run under the chips.

### Work (`#work`)

```
1280
+------------------------+----------------+
| StartupsClub (7)       | Hazri (5)      |
| image                  | image          |
| what it is, what I did | what / I did   |
+------------------------+--+-------------+
| The Buff (8)              | Token       |
| text left, image right    | Talent (4)  |
+------------+--------------+ tall, phone |
| Alm (4)    | Sysvelop (4) | cut-out     |
+------------+--------------+-------------+

360
+--------------------------+
| [ StartupsClub image   ] |
| StartupsClub  2026–now   |
| what it is, what I did   |
| Visit startupsclub.one   |
+--------------------------+
| [ Hazri image          ] |
| same order               |
+--------------------------+
| The Buff        [image]  |
| text, link               |
+--------------------------+
| Token Talent    [phone]  |
| AlmTraders      (text)   |
| Sysvelop        (text)   |
+--------------------------+
```

Text sits in its own area, never over an image. The project link is always visible. Image treatment with the current files:

| Project | Treatment |
|---|---|
| StartupsClub, Hazri | Whole device shot, uncropped. The phone overlaps the laptop, so a screen crop would cut through it |
| The Buff | The only flat screenshot. Cropped above the statistics row, so the page shows no unexplained numbers |
| Token Talent HR | Phone cut-out standing on `surface` |
| AlmTraders, Sysvelop | Whole monitor shot, small, slightly dimmed so the black backdrops stay quiet |

"What I did" copy, only from the repo and résumé:

- **StartupsClub:** I lead the backend in a team of three: the NestJS API, Prisma, PostgreSQL, Docker and CI/CD. The public site and waitlist are live.
- **Hazri:** I'm building it with a NestJS backend that keeps each school's data separate. In development.
- **The Buff:** I built duration-based scheduling with live slot availability, and an assistant on Google ADK backed by the app's own data.
- **Token Talent HR:** During my internship I built REST APIs and JWT authentication around attendance and leave.
- **Sysvelop:** I designed and built the site with a HubSpot lead-capture flow. Dated 2024 in the repo. I drop "excellent Lighthouse performance", which nothing in the repo supports.
- **AlmTraders:** see question 4.

### Experience and education

```
1280
Experience and education
Nov 2025 – present   Web Development Lead              ACM-UMT
Aug – Sep 2024       Backend Developer Intern          Token Talent HR
Jul – Oct 2023       Front-end Developer & QA Intern   Concypt
-------------------------------------------------------------------
2023 – expected 2027 Bachelor of Science in IT (BSIT)  UMT
2020 – 2023          Intermediate                      Punjab Group of Colleges

360
+--------------------------+
| Nov 2025 – present       |
| Web Development Lead     |
| ACM-UMT                  |
|                          |
| Aug – Sep 2024           |
| Backend Developer Intern |
| Token Talent HR          |
| …                        |
| ------------------------ |
| 2023 – expected 2027     |
| BSIT, UMT                |
+--------------------------+
```

Two semantic lists separated by one rule. No cards, dots or connecting line. The page spells the degree and university out in full; they are shortened here to fit.

### Workshop (`#talks`)

```
1280  (diagram takes 8 of 12 columns and bleeds right)
Building AI Agents with      [Pause]
Google ADK for TypeScript    [Customer]
Live online, 24 Oct 2026,       \          [get_customer]
one hour                        [support_agent]     \
Short description               /          [get_order] - [Prisma] - [PostgreSQL]
View the code                [Reply] <- - - - - - - - - - - - -

360
+--------------------------+
| Building AI Agents with… |
| date, description, link  |
| [Pause]                  |
| [Customer]               |
|       [support_agent]    |
| [get_customer]           |
|            [get_order]   |
|      [Prisma]            |
|           [PostgreSQL]   |
|  [Reply] <- - - -'       |
+--------------------------+
```

Drawn from the repo's code. One caption explains a real detail: `get_order` refuses to run until `get_customer` has matched the email and the last four phone digits. Beams run as one sequence, request out then reply back, so there is one moving light at a time.

### Toolkit (`#skills`)

```
1280  (mirrors Workshop: visual left, text right)
[Pause]                    Toolkit
 (  o   Next.js  )         Frontend         React, Next.js, TypeScript, …
 ( TS  UB  Nest  )         Backend & Data   Node.js, NestJS, PostgreSQL, …
 (  o  Postgres  )         AI               Vercel AI SDK, Google ADK, …
                           Tools & Design   Git, Docker, Figma, …

360
+--------------------------+
| Toolkit                  |
| Frontend                 |
| React, Next.js, …        |
| Backend & Data           |
| Node.js, NestJS, …       |
| AI                       |
| Tools & Design           |
| [Pause]                  |
|    ( orbit, 280 px )     |
+--------------------------+
```

A definition list in plain text, first in the document so it leads for phones and screen readers. The orbit holds eight core tools and is hidden from screen readers, because the list says it all. I keep Orbiting Circles over Icon Cloud: Icon Cloud would be a third rotating 3D object.

### About (`#about`)

```
1280  (text left, portrait right, activity full width)
About                                                      +-----------+
Once an idea gets stuck in my head, I usually end up…      | portrait  |
I'm studying for a BSIT at UMT…                            | (4 cols)  |
As Web Development Lead at UMT ACM… [acm] [techverse]      +-----------+
------------------------------------------------------------------------
Recent public activity                     (absent if the request fails)
hazri-web            Merged a pull request                    3 days ago

360
+--------------------------+
| About                    |
| Once an idea gets stuck… |
| I'm studying for…        |
| [portrait]               |
| As Web Development Lead… |
| [acm] [techverse]        |
| Recent public activity   |
| hazri-web                |
| Merged a PR, 3 days ago  |
+--------------------------+
```

The portrait stays in colour. Three to five activity rows, one per repo and event type, sorted by date.

### Contact (`#contact`)

```
1280
Contact                                      .-------.
Want to talk about a project, a developer  .'  globe  '.
role or engineering work? Email or        /   * Lahore  \
WhatsApp works best.                      |             |
uneebbhatti3@gmail.com                    (cropped by the bottom edge)
WhatsApp  GitHub  LinkedIn  Résumé
It's 14:05 in Lahore.   [Pause globe]
-----------------------------------------------------------------
© 2026 Uneeb Bhatti   Back to top                         (Bloop)

360
+--------------------------+
| Contact                  |
| Want to talk about…      |
| uneebbhatti3@gmail.com   |
| WhatsApp  GitHub         |
| LinkedIn  Résumé         |
| It's 14:05 in Lahore.    |
| [Pause globe]            |
|     .-- globe --.        |
|    /   * Lahore  \       |
| © 2026    Back to top    |
|                  (Bloop) |
+--------------------------+
```

Links are text on the page, not a card. The footer is one line, since the links sit directly above it.

### Bloop

```
1280                                360 (bottom Sheet)
        +-------------------+       +--------------------------+
        | Bloop         [x] |       | page, dimmed             |
        | messages          |       +--------------------------+
        | [Ask something  ] |       | Bloop                [x] |
        +-------------------+       | messages                 |
                      (Bloop)       | [Ask something    ] [>]  |
                                    +--------------------------+
```

Bottom right, 56 px. It opens a chat panel on desktop and a bottom Sheet on phones. On phones it stays hidden while the hero terminal is on screen, since `ask` already reaches Bloop there and the avatar would cover the chips. Every pause button sits at the top or left of its visual, and the footer's links stay left, so nothing else uses that corner.

## 6. Behaviour

**One motion controller.** Knot, beams, orbit and globe share a hook that stops them when off screen, when the tab is hidden, under reduced motion, or when paused. Where two could share a viewport, only the most visible one runs.

**Bloop breaks the one-moving-thing rule today:** it is a fixed three.js loop on every screen. It becomes a still image that loads three.js on first hover, focus or open, and animates only while the chat is in use. This also takes three.js out of the initial load.

**Shape.** The figure-eight showed small gaps at 400×48 samples with 11 px cells, so I will raise the sampling (about 560×64) or fill single-cell holes, whichever is cheaper. Shadow areas flatten into one character, so I will wrap the light slightly. `touch-action: pan-y` keeps vertical scrolling. Running `shape` from the palette lower down the page scrolls to the hero first.

**Terminal.** One typed registry feeds terminal, chips and palette. In the palette, `open`, `shape` and `ask` expand into choices or a prompt.

- Tab completes only when it would change the text. With no match or an already complete command, Tab moves focus normally. Shift+Tab always does.
- The intro uses the Magic UI sequence, and any click or key skips it. Reduced motion shows the final state.
- `ask` prints the reply as it streams, but announces it once, when complete.

**`ask` and Bloop.** `/api/chat` is reusable as it is: up to 20 messages, 2,000 characters each, streamed plain text, with a fallback model and mapped errors. I move the request, streaming and error code out of `Assistant.tsx` into one helper both use. The route has no rate limit of its own, and a second entry point makes that matter more. I am not adding one without your say.

**GitHub activity** is a server `fetch` with `revalidate: 3600`, using the caching model in the installed Next 16 docs. Any error, or fewer than three rows, hides the block.

## 7. Components and sources

| Part | Source | Changes needed |
|---|---|---|
| Button, Badge, Separator, Sheet, Tooltip, Command, Dialog, ScrollArea | shadcn/ui | Tokens. Button, Badge and Separator replace existing files of the same name |
| Terminal | Magic UI | Remove red/yellow/green dots, add skip and reduced motion, live prompt inside |
| Bento Grid | Magic UI | Its link is hidden until hover on desktop: make it permanent. Replace `<a>` with `<Link>`; drop icon, arrow, inset glow and `transition-all` |
| Animated Beam | Magic UI | `brand-deep` path, `brand` to `foreground` light, pause support |
| Orbiting Circles | Magic UI | Token path colour, pause support |
| Animated List | Magic UI | Starts from `scale(0)` and before it is visible: start on view, fade only, reserve height |
| Globe | Magic UI | Keep its pinned `cobe ^0.6.4`; the current 2.x is a different major version. One marker, token colours, pause support, loaded near the viewport |
| ASCII shape, command registry, prompt, page layout | Custom | No library offers these. The repo has no ASCII component to reuse |
| GitHub and LinkedIn icons | Text links, or the existing GitHub SVG | The installed `lucide-react` has no brand icons |

Setup: `components.json` is currently a stub pointing at a placeholder registry (`@acme`). It becomes a full config with `@magicui`, and `utils` pointing at the existing `@/lib/cn`.

**Added:** `motion`, `cobe`, `cmdk`, `radix-ui`, `class-variance-authority`, `tw-animate-css`. Bento Grid also installs `@radix-ui/react-icons`, only for its arrow, so I remove it again. If the CLI adds anything else, I will tell you.
**Removed:** `gsap`, `@types/gsap`, `@types/prettier`, and `@microsoft/clarity`, which nothing imports (the site loads Clarity by script, and that stays). `three` stays, for Bloop only.
**Deleted code:** `Scene3D`, `Motion`, `marquee.css`, and the `card`, `chip`, `tag`, `section`, `section-heading`, `two-column` primitives.

## 8. Borrowed from 21st.dev

| Reference | What I took | Why |
|---|---|---|
| [Trigger.dev navigation](https://21st.dev/community/sites?site=trigger.dev&section=01-section) | Flat full-width bar, plain text links, one small action at the far right | Replaces the floating pill, a strong template signal |
| [Sourcegraph batch changes](https://21st.dev/community/sites?site=sourcegraph.com&section=11-section) | Suggestion chips inside the prompt's own frame | Makes the terminal usable without knowing commands |
| [Clerk hero](https://21st.dev/community/sites?site=clerk.com&section=01-section) | Left-aligned headline with a command line as a second way in | Same relationship as ours: normal page first |
| [Linear changelog](https://21st.dev/community/sites?site=linear.app&section=09-section) | Dates in small, quiet type | For experience rows. I left out its dotted line |
| [Feature Bento](https://21st.dev/@dharunkumar290/components/feature-bento) | Uneven spans, one idea per cell | For the work grid. I left out its icons and glow |

Structure only. No code is copied.

## 9. Self-review: the three most generic parts

1. **Work grid.** Bento is one of the most common layouts around. Changed: no icons, no hover lift, no tag rows, three different cell compositions, and each cell says what I did.
2. **Toolkit orbit.** Logos in circles are a SaaS integrations cliché. Changed: the text list leads, and the orbit is smaller, limited to eight tools and single-colour. If Phase 5 needs one decoration removed, this is my first candidate.
3. **Contact globe.** A rotating globe usually means "global scale". Changed: one marker, turned to Lahore and nearly still, cropped by the edge, next to my real local time.

Headings are plain names ("Work", "Toolkit"), with none of the current two-tone slogans.

Unreferenced files in `public/`: `alm-traders.png`, `capto-ai.png`, `codemaven-solutions.png`, `codemavensolutions.png`, `sysvelop.png`, `the-buff.jpg`, `token-talent.gif`, `yss.png`, and two fonts in `public/fonts/`.

## 10. Project rules this changes

`AGENTS.md` and `CLAUDE.md` currently require the three.js wireframe, GSAP hooks, OS-driven light and dark themes, Inter and JetBrains Mono, and no component library. Your brief replaces these. I will update both files on the `redesign` branch so later sessions don't undo the work. The `<Link>`/`<Image>`, content accuracy and voice rules stay.

`page.tsx` stays the page composition. Only the interactive parts become client components.

## 11. Kept working

- `#work`, `#talks`, `#about`, `#contact`, plus `#skills`.
- `data.ts` also feeds Bloop's prompt, `llms.txt` and the structured data. I keep all three working and in step with the edited copy.
- Metadata, sitemap, `Person` data. The Open Graph image is redrawn in the new style.
- Fixed on the way: the résumé link's 404 (Next prefetches the PDF as a page).

## 12. Checks

Hero at 360, 768, 1280 and 1536 px. A small self-check for command parsing, completion and suggestions. Then the full Phase 5 list. Lint, type-check and link checks run side by side; Lighthouse runs alone, because parallel load would distort the scores.
