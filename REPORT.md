# sumitgiri.com.np — Paper & Paint + Find Mum Release Report

**Live site:** https://sumitgiri.com.np/  
**Draft Preview verified before ship:** `6b122f6ed4aa936f4b41d33c` (`https://6b122f6ed4aa936f4b41d33c--warm-mochi-10d626.netlify.app`)  
**Rollback deploy ID (prior `main`):** `6b11fd0e0492ca9408245d10`  

---

## 1. Summary of Changes (Phases 1–5)

- **Phase 1 — Awwwards Research & Taste Skill:**
  - Inspected 18 individual designer/creative portfolios plus `worksruthi.com` in headless browser (`research/awwwards/SUMMARY.md`, `research/awwwards/sites-catalog.md`).
  - Synthesized `.agent/skills/awwwards-taste/SKILL.md` (mirrored to `.agents/skills/awwwards-taste/SKILL.md`) defining 10 winning patterns, 10 AI-template anti-patterns to reject, and a mandatory pre-ship checklist.
- **Phase 2 & 3 — Paper & Paint Design System & Clean Architecture:**
  - Replaced dark templated surfaces with warm gouache-on-paper tokens in `site/styles/exhibition.css`: `--paper: #F4EEE3`, `--paper-2: #EAE2D3`, `--ink: #1A1712`, `--ink-2: #5E574C`, `--tomato: #B33217` (tuned from `#C43B1E` to reach >= 4.87:1 on `--paper-2` and >= 5.37:1 on `--paper`), `--mustard: #E9B23A`, `--sage: #7C9A7E`, `--navy: #1F2A44` (footer + fullscreen menu), plus a subtle 4% tiling `paper-grain.webp` texture.
  - Self-hosted Fontshare **Zodiak** (400/700 display, sentence-case) and **Atkinson Hyperlegible** (body & UI), keeping **Shantell Sans** strictly scoped to 1–2 `.margin-note` asides and Find Mum captions, enforcing a `>= 14px` computed type floor site-wide.
  - Added `Lenis` smooth scroll + `GSAP` / `ScrollTrigger` hero lift, subtle card scale reveal (without `< 1` opacity dimming so unscrolled cards hold full WCAG AA contrast), custom `.project-card` `"view"` cursor, and 400ms `@view-transition` wipe, all gated on `!prefers-reduced-motion`.
  - Moved `/work.html`, `/case-studies.html`, and `/photos.html` to clean directory URLs (`/work/`, `/case-studies/`, `/photos/`) with `301` redirects in `netlify.toml`, updated `sitemap.xml`, `favicon.svg`, `share.jpg`, and added `blob:` to `img-src` CSP in `netlify.toml`.
  - Hid the unprovided `[front-facing photo]` Hero slot cleanly so `hero-painted.webp` leads the Hero above the fold cleanly on desktop (`1440px`) and stacks above text on tablet/mobile (`768px`, `390px`).
- **Phase 4 — Phaser 3 Find Mum Storybook Mini-Game (`site/games/find-mum/`):**
  - Replaced the static DOM prototype with a `Phaser.CANVAS` (`1280x800`, `Phaser.Scale.FIT`, fullscreen `<= 600px`) 7-scene experience lazy-loaded strictly on Play click (`0` bytes transferred on initial homepage load).
  - Generated cohesive Nano Banana gouache artwork (`hero-painted.webp`, `paper-grain.webp`, `bg-livingroom.webp`, `tablet.webp`, `aisha-{calm,confused,happy}.webp`, `maya-call-{1,2}.webp`, Grid A/B app tiles), plus isolated homepage thumbnail `site/assets/personal/find-mum-cover.webp`.
  - Added Mission 1 `~4s` periodic grid shuffle (`250ms` ease-out glide; fade-only under `prefers-reduced-motion`), Pause/Resume button, procedural Web Audio API sound muted by default (`Sound: Off`), `Shantell Sans` typewriter captions, synchronized Arrow-key + Tab + Enter accessible rail (`Missions: 0/3` -> `3/3` in `localStorage`), and Sumit's locked insight headline: *"Predictable coordinates beat automatic updates — when icons stopped moving, people living with dementia found family in seconds."*

---

## 2. Phase 5 Verification Matrix (Draft Preview `6b122f6ed4aa936f4b41d33c`)

| # | Gate | Result | Measured Evidence |
|---|------|--------|-------------------|
| 1 | Lighthouse Mobile Performance | **PASS** | Score **100**, LCP **998 ms** (`<= 2.5 s`), CLS **0** (`/tmp/lh-preview2.json`) |
| 2 | Lighthouse Mobile A11y / BP / SEO | **PASS** | Preview **A11y 100**, **BP 100**, Preview SEO 69 strictly from Netlify draft `x-robots-tag: noindex` (`is-crawlable=0`); Local static Lighthouse **Perf 99, A11y 100, BP 100, SEO 100** |
| 3 | Asset & Transfer Budgets | **PASS** | `hero-painted.webp` = **154,316 B** (`<= 200 KB`), Find Mum assets = **449,936 B** (`<= 1.5 MB`), Homepage total transfer = **772,825 B** (`<= 2.5 MB`), **0 B** of `/games/find-mum/` or `phaser` pre-Play |
| 4 | Axe WCAG AA (`test:qa` on Preview) | **PASS** | **22/22 checks pass** across all 11 routes at mobile (`390`) & desktop (`1440`): `axe=ok`, `hscroll=false`, `console=0` |
| 5 | Cross-page Audit (`verify-exhibition.mjs`) | **PASS** | **0** console errors, **0** failed HTTP reqs, **0** overflow (`375`/`390`/`768`/`1440`), **0** sub-14px text nodes, **0** stray `TODO` strings across all 11 routes |
| 6 | Asset Integrity (`npm run check:audit`) | **PASS** | 11 pages + `works-data.js`, 34 full-res works, 165 managed assets (165 unique), **0** broken refs, **0** orphans, **0** remnants |
| 7 | Find Mum Live Preview Playthrough | **PASS** | `0` pre-play reqs, `Sound: Off -> On`, `Pause -> Resume`, keyboard + click M1–M3 completion, `#egg-counter` = `Missions: 3/3`, mobile `390x844` `sw:390/iw:390` |
| 8 | Reduced Motion (`prefers-reduced-motion: reduce`) | **PASS** | Lenis inactive (`false`), instant full-string caption rendering (`49` chars immediate), fade-only game swap |
| 9 | Visual Inspection (`390` / `768` / `1440`) | **PASS** | Inspected via `read_file` across Hero (`390/768/1440`), Projects, Contact/Navy Footer, Menu overlay, Work, Photos, Homescreen+, Drift, Find Mum M1 & mobile |
| 10 | Broken Link Crawl (`linkinator` on Preview) | **PASS** | 74 links scanned: **0** broken internal routes or assets (`200`); 1 external Figma prototype URL returned automated bot `403` |
| 11 | Security Headers & Clean-URL Redirects | **PASS** | `HTTP/2 200`, CSP (`img-src 'self' data: blob:`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`; `/work.html` returns `301 -> /work/` |
| 12 | Live Netlify Form POST + SKILL.md Audit | **PASS** | `POST /` with `form-name=contact` returned `HTTP 200`; all items in `.agent/skills/awwwards-taste/SKILL.md` verified |

---

## 3. Production Ship & Live Verification (`https://sumitgiri.com.np/`)

- **Merged branch:** `feature/paper-and-paint` -> `main` (`git merge --no-ff`)
- **Production Deploy ID:** `6b123088cbd96c4d5f363288` (`warm-mochi-10d626`)
- **Live URL:** https://sumitgiri.com.np/
- **Post-ship Lighthouse Mobile (`https://sumitgiri.com.np/`):**
  - Performance: **100** | Accessibility: **100** | Best Practices: **100** | SEO: **100**
  - LCP: **994 ms** | CLS: **0** | Total byte weight: **772,834 B** (~773 KB)
- **Live HTTP & Form Verification:**
  - `GET /`: `HTTP/2 200` with CSP (`img-src 'self' data: blob:`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and no `noindex` tag
  - `GET /work.html`: `HTTP/2 301` -> `/work/`
  - `POST /` (`form-name=contact`): `HTTP 200`

---

## 4. Visual Review Artifacts & Screenshots

- **Art contact sheet:** [`research/awwwards/art-contact-sheet.png`](file:///Users/sumitgiri/Documents/portfolio/research/awwwards/art-contact-sheet.png)
- **Desktop (`1440px`), Tablet (`768px`), & Mobile (`390px`) captures:**
  - `.taste-skill/shots/v12-home-hero-1440.png`
  - `.taste-skill/shots/v12-home-hero-768.png`
  - `.taste-skill/shots/v12-home-hero-390.png`
  - `.taste-skill/shots/v12-home-projects-1440.png`
  - `.taste-skill/shots/v12-home-projects-390.png`
  - `.taste-skill/shots/v12-home-contact-1440.png`
  - `.taste-skill/shots/v12-home-menu-1440.png`
  - `.taste-skill/shots/v12-work-1440.png`
  - `.taste-skill/shots/v12-case-studies-1440.png`
  - `.taste-skill/shots/v12-photos-1440.png`
  - `.taste-skill/shots/v12-cs-homescreen-1440.png` & `.taste-skill/shots/v12-cs-homescreen-390.png`
  - `.taste-skill/shots/v12-cs-drift-1440.png`
  - `.taste-skill/shots/v12-cs-accobus-1440.png`
  - `.taste-skill/shots/v12-findmum-intro-1440.png`, `v12-findmum-m1-1440.png`, `v12-findmum-insight-1440.png`, `v12-findmum-mobile-390.png`

---

## 5. Optional Follow-up TODOs for Sumit

1. **Add front-facing portrait photo to Hero (optional):** Whenever you shoot a clean front-facing portrait, add it alongside `hero-painted.webp` inside `.hero-stage` (`site/index.html`) — the slot stays hidden until supplied so visitors see no placeholder box.
2. **Optional Grid B custom icon regeneration:** When Nano Banana image generation quota resets (~3h window noted during Phase 4), you can optionally regenerate dedicated bespoke art for `tile-maya.webp`, `tile-music.webp`, and `tile-calendar.webp` using the prompts documented in [`site/games/find-mum/assets/PROMPTS.md`](file:///Users/sumitgiri/Documents/portfolio/site/games/find-mum/assets/PROMPTS.md).
