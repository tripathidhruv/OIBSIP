# Personal Portfolio: Dhruv Tripathi

**Oasis Infobyte SIP · Web Development & Designing · Level 1, Task 2**<br>
**Built by:** Dhruv Tripathi

My personal portfolio and digital résumé: who I am, what I build, the projects I've shipped, and how to reach me.

**Live site:** [dhruvprotfolio.vercel.app](https://dhruvprotfolio.vercel.app/)

## Tech stack

The task lists HTML5 and CSS3 with optional JavaScript for enhancements. I built this version as a **React + TypeScript** single-page app (bundled with Vite) so I could add the interactive and 3D touches below. The output is still plain HTML, CSS and JavaScript that runs in any browser.

| Layer | Tools |
|---|---|
| Markup & UI | React 19, TypeScript, HTML5 |
| Styling | Hand-written CSS3 (`src/index.css`), custom properties, Grid and Flexbox, `clamp()` fluid type |
| Motion | Motion (React animation), Lenis smooth scroll |
| 3D | Three.js (floating chrome objects lit in the brand colours) |
| Build & deploy | Vite, Vercel |

## Screenshots

_Add `screenshots/desktop.png` and `screenshots/mobile.png` here._

## Feature checklist

| Requirement | Where it is |
|---|---|
| Hero with name, role title and photo | `#home`: "Hello, I'm Dhruv", the role line *Software Developer building web, mobile & AI applications*, and my photo (`public/avatar.webp`) |
| About Me, 2–3 sentences | `#about`: current internship, B.Tech IT at K K Wagh Institute, Nashik, and the stack I build with; plus a résumé download |
| Skills as a visual grid/list | Numbered skills list: Web Development, Mobile Apps, AI Applications, Backend & Data, UI Design, plus a scrolling tech strip |
| At least 2 project cards (title, description, GitHub link) | `#work`: 6 project cards (AgentMart, Vigil, Anveshak, MindSense AI, GoCampus, Mafia.gg), each with a description, tech stack and a live or code link |
| Contact section with email + LinkedIn/GitHub | `#contact`: an "Email Me" button (`mailto:`) and LinkedIn / GitHub links |
| Smooth scroll navigation | Nav links jump to `#home`, `#work`, `#about` and `#contact`, with [Lenis](https://github.com/darkroomengineering/lenis) handling smooth anchor scrolling (switched off for users who prefer reduced motion) |
| Consistent branding | One set of CSS variables: Kanit typeface, `#0a0a0f` background, violet `rgb(124,74,235)` and blue `#4d8dff` accents, used across every section |
| Fully responsive | Fluid type and layout with breakpoints; on phones the nav becomes a menu button and sections stack. Checked at 375px wide with no sideways scrolling |

## Highlights

- **Scroll-driven hero:** the hero text and photo react as you scroll, with a brush-stroke effect drawn on a canvas (`src/Brush.tsx`, `src/brushPath.ts`)
- **3D floaters:** custom Three.js objects with iridescent materials (`src/Floaters.tsx`)
- **Single frame loop:** Lenis and every canvas share one `requestAnimationFrame` loop, so scrolling and drawing stay in sync (`src/frame.ts`)
- **Accessibility:** visible focus outlines, `prefers-reduced-motion` support, and semantic sections
- **All content in one file:** projects, skills and links live in `src/data.ts`, so updating the site doesn't mean touching layout code

## Run locally

Requires Node.js 22 or later.

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check and build to dist/
npm run preview  # serve the production build
```

A small check for the brush path maths lives in `scripts/brushPath.check.ts`.

## Folder structure

```
WebDev-L1-Portfolio/
├── public/              # photo, résumé PDF, project images, favicon
├── scripts/
│   └── brushPath.check.ts
├── src/
│   ├── App.tsx          # page sections
│   ├── Brush.tsx        # scroll brush effect
│   ├── brushPath.ts
│   ├── Floaters.tsx     # Three.js objects
│   ├── frame.ts         # Lenis + shared frame loop
│   ├── fx.tsx           # small motion helpers
│   ├── data.ts          # all site content
│   ├── index.css        # all styles
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```
