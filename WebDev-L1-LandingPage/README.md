# GoCampus: Landing Page

**Oasis Infobyte SIP · Web Development & Designing · Level 1, Task 1**<br>
**Built by:** Dhruv Tripathi

A static landing page for **GoCampus**, the real-time college bus tracking app I built as my diploma final-year project. The visual language (Kanit typography, dark `#0a0a0f` canvas, violet glow blobs, outline text, blue pill buttons with a shine sweep) matches my portfolio at [dhruvprotfolio.vercel.app](https://dhruvprotfolio.vercel.app/), so it reads as part of the same brand.

**Tech stack:** HTML5 and CSS3 only. No JavaScript, no frameworks.

## Live demo

_Add your deployed link here (GitHub Pages / Vercel / Netlify)._

## Screenshots

_Add `screenshots/desktop.png` and `screenshots/mobile.png` here._

## Feature checklist

| Requirement | How it's done |
|---|---|
| Fixed/sticky nav with 3+ links | `position: sticky` header with 4 links (Features, How it works, Dashboards, Contact), a frosted-glass `backdrop-filter`, and animated underline on hover |
| Hero with headline, subheadline, CTA | "Never chase the college bus again." headline, supporting line, and a **Track my bus** button |
| At least 2 content sections | Features, How it works, Dashboards, Behind the build, Download CTA |
| Footer with contact/social links | Placeholder email, phone, GitHub, LinkedIn, Instagram, plus a portfolio link |
| Consistent colour palette | All colours come from CSS custom properties in `:root` |
| Responsive (Flexbox / Grid) | CSS Grid for hero, cards, steps, dashboards and footer; breakpoints at 1080px, 860px and 640px |
| No element overlap | Global `box-sizing: border-box`, explicit padding/margins, no fixed heights on content |
| 2+ font sizes | Fluid `clamp()` scale from 11px labels to ~118px hero heading |

## Animation, all in CSS

- **Masked line reveal** on the hero headline (`overflow: hidden` + `translateY` keyframes, staggered with a `--d` delay variable)
- **Floating glow blobs** behind the hero (same `blobA` / `blobB` motion as the portfolio)
- **Animated phone mockup:** a bus drives along an SVG route using SVG `animateMotion` (declarative, no script)
- **Outline-text marquee** strip, infinite `translateX` loop
- **Scroll-driven reveals** with `animation-timeline: view()`, wrapped in `@supports` so browsers without it simply show the content
- **Button shine sweep** and lift on hover; cards glow and rise on hover
- Native **smooth scrolling** via `scroll-behavior: smooth` (no JS needed)
- Everything is switched off under `prefers-reduced-motion: reduce`

## Run locally

Open `index.html` in a browser. No build step needed.

## Folder structure

```
WebDev-L1-LandingPage/
├── index.html
├── style.css
└── README.md
```
