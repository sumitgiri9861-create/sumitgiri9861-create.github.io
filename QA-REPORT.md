# QA Report: Dark Sky + Sun Redesign (`feature/dark-sky-sun`, 3 Dec 2026)

Draft build of **sumitgiri.com.np** on branch `feature/dark-sky-sun`, tested locally on `:5321` before Netlify Draft Preview deployment. Production (`main`) remains untouched until Sumit replies `"ship it"`.

---

## 1. Summary of Changes (`feature/dark-sky-sun`)
- **Theme & Design System (`site/styles/exhibition.css`, `site/favicon.svg`, `site/share.jpg`):**
  - Replaced light/pastel styling with exact dark tokens: `--bg: #0E0F12`, `--bg-2: #16181D`, `--ink: #F2F1EC`, `--ink-2: #A9ADB6`, `--sky: #6CC4FF`, `--sun: #FFD23F`, `--line: #2A2D34`.
  - Self-hosted strictly 4 font families (`Anton`, `Atkinson Hyperlegible`, `IBM Plex Mono`, `Shantell Sans`), removed unused Bricolage fonts, added 4–6% card-only tiling grain texture (`site/assets/personal/grain.png`), dark OG card (`site/share.jpg`), and dark Favicon (`site/favicon.svg`).
  - Consolidated responsive rules strictly to 3 breakpoints (`1200px`, `900px`, `600px`).
- **Home Page (`site/index.html`, all 11 sections):**
  - **0. Intro curtain:** 0.5s sky-blue line reveal on `#0E0F12` once per `sessionStorage`, skipped automatically under `prefers-reduced-motion` / `Motion: Reduced`, dismissible by click/key.
  - **1. Top bar:** Hand-drawn mark, nav links, `Motion` toggle, `⌘K` command palette trigger, and `Menu` trigger.
  - **2. Hero:** Split `Anton` display words (`HELLO / I'M` + `SUMIT`) flanking the portrait in a Figma-style redline frame (`24px · spacing approved`), sky-blue hand-drawn squiggles, and sun-yellow availability pill (`Available Jan 2027 · 20-week placement`).
  - **3. Handwritten quote band:** Marked-up honest `[TODO]` quote + SVG draw-on underline.
  - **4. Split manifesto + skills wall:** Sticky manifesto + `[ PUT ME TO WORK ↓ ]` paired with scroll-focused skills (`blur(4px)` + `0.45` contrast-safe opacity on inactive items, `#FFD23F` sharp focus in viewport centre on desktop `full` motion; static & readable on mobile and `reduce`).
  - **5. Work collage:** 6 tilted cards (`Homescreen+`, `Drift`, `MSc Dissertation`, `AccoBus`, `Navigating the City`, `Visual work`) with greyscale-on-rest media + single accent borders + cheeky monospace strikethrough jokes.
  - **6. Games strip:** Lazy-loaded `Play Find Mum ▸` (`Missions: X/3` tracker) + 3 honest `[More games coming]` placeholder slots.
  - **7. About spread:** Plain BSc (Hons) + MSc UX bio, studio/phone photo strip link, honest personal note `[TODO]` markers.
  - **8. Handwritten CTA band:** Repeated low-contrast handwritten rows + high-contrast `LET'S TALK` display headline + action pills.
  - **9. Contact & Floating Envelope:** Netlify Form (`name`, `email`, `subject`, `topic`, `timeline`, `message`, honeypot, `/thanks/`, exact inline error fallback `"Couldn't send. Email me directly at sumit.giri9861@gmail.com."`) + fixed bottom-right sun-yellow SVG envelope jump button.
  - **10. Full-screen dark menu overlay:** Giant stepped links, active `--sun` dot, desktop hover/focus B&W image preview swap, focus trap, Escape close, inert background management.
  - **11. Unified Footer:** Numbered 2-column navigation (`01`–`08`), social links, `"handmade in Bristol with ☕ and Figma"`, `[ BACK TO TOP ↑ ]`, and outlined mirrored `FIND THEIR WAY` watermark.
- **10 Subpages Aligned:** `case-studies.html`, `work.html`, `photos.html`, `thanks/index.html`, `404.html`, and all 5 `case-studies/*/index.html` updated to dark `#0E0F12` chrome, `anton` preload, `#fullscreen-menu`, `#floating-envelope`, and numbered footer while keeping case-study reading calm and structured. Reserved empty heights on `#stories-featured` / `#stories-secondary` (`case-studies.html` CLS `0.434 -> 0.004`).
- **Lazy-Loaded `Find Mum` Module (`site/games/find-mum/`):** 3 interactive missions (`Sunday call`, `Where are the photos?`, `Home again`) + Closing comparison card (`Missions 1–2` vs `Mission 3`), `<dialog>` focus trap, arrow + Enter keys, Pause/Resume button, Skip to insight, `aria-live` announcements, `44px` hit targets, and placeholder `ASSETS.md` spec.

---

## 2. Verified Checks & Test Output (After Final Edit `fc6722f`)

| Suite / Check | Result | Scope & Exact Output |
|---|---|---|
| `node` CSS brace check | **PASS** | `{ d: 0, m: 0 }` on `site/styles/exhibition.css` |
| `npm run check:audit` | **PASS** | `11 pages + works-data.js, 34 full-res works, 165 total managed assets referenced (165 unique), 0 broken refs, 0 orphans, 0 remnants, 0 PII/forbidden hits` |
| `npm run check:verify` | **PASS** | `0 console errors, 0 failed requests, 0 overflow` across `1440`, `768`, `390`, `375`, `320` + Form POST, Motion toggle, Menu, Find Mum, AccoBus switcher + `0 axe WCAG violations` |
| `npm run test:qa` | **PASS (22/22)** | `ok` on all 11 routes at both `390x844` (mobile) and `1440x900` (desktop): `status=200` (except `/404.html`), `hscroll=false`, `console=0`, **`axe=ok`** |
| `npm run test:games` | **PASS** | `motion full -> reduce reload: reduce`; all 5 case-study games (`find-mum`, `which-way`, `stop-scrolling`, `catch-126`, `too-much-talking`) opened cleanly via keyboard `Enter`; `errors []` |
| Interactive Reduced Motion + Menu + `⌘K` + Find Mum Missions 1–3 | **PASS** | Reduced-motion `/` axe serious/critical: `[]`; Menu open/Esc: `true/true`; `⌘K` open/Esc: `true/true`; Mission 1 Pause (`"Paused — take your time."`), ArrowRight (`"Clock"`), Mission 2 warm hint (`"Maya: “It’s okay Mum, try the blue button.”"`), Mission 3 locked grid -> Closing insight -> `#egg-counter` shows **`Missions: 3/3`**, `errs: []` |

### Gzipped Asset Budgets
- **`find-mum` bundle** (`site/games/find-mum/index.js` + `find-mum.css`): **`6,367 B` (`6.2 KB`)** gzipped — well under the `30 KB` budget.
- **Initial Home JS** (`site/scripts/exhibition.js` + `gsap.min.js` + `ScrollTrigger.min.js`): **`62,306 B` (`60.8 KB`)** gzipped — well under the `150 KB` budget.

### Lighthouse Benchmarks (`npm run test:lh` against uncompressed local `python3 -m http.server`)
*Note: Local Python HTTP server serves uncompressed CSS/JS over simulated Slow 4G throttling; Netlify Draft Preview serves compressed Brotli/gzip responses over CDN.*

| Route | Form Factor | Perf | A11y | Best | SEO | LCP | TBT | CLS | Transfer |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | Desktop | 99 | 100 | 100 | 100 | 824 ms | 0 ms | 0.000 | 551 KB |
| `/` | Mobile (Slow 4G) | 81 | 100 | 100 | 100 | 4284 ms | 0 ms | 0.000 | 551 KB |
| `/case-studies.html` | Desktop | 100 | 100 | 100 | 100 | 664 ms | 0 ms | 0.000 | 454 KB |
| `/case-studies.html` | Mobile (Slow 4G) | 86 | 100 | 100 | 100 | 3678 ms | 0 ms | 0.004 | 513 KB |
| `/work.html` | Desktop | 100 | 100 | 96 | 100 | 524 ms | 0 ms | 0.001 | 828 KB |
| `/work.html` | Mobile (Slow 4G) | 93 | 100 | 100 | 100 | 2553 ms | 0 ms | 0.001 | 601 KB |
| `/case-studies/homescreen/` | Desktop | 100 | 100 | 100 | 100 | 607 ms | 0 ms | 0.000 | 483 KB |
| `/case-studies/homescreen/` | Mobile (Slow 4G) | 90 | 100 | 100 | 100 | 2858 ms | 0 ms | 0.001 | 483 KB |

- **Known open perf note:** Simulated mobile LCP on `/` (`4.28 s` under Lighthouse Slow 4G + uncompressed local HTTP + `#intro-curtain` overlay occlusion during initial visit) and `/case-studies.html` (`3.68 s` due to deferred JS card population) exceeds `2.5 s` under local Slow 4G simulation, though Desktop LCP is `524–824 ms`, TBT is `0 ms`, CLS is `0.000–0.004`, and initial transfer is `454–828 KB` (`< 1.5 MB`). Pre-rendering static HTML for the first case-study card in `/case-studies.html` or skipping `#intro-curtain` on mobile portrait are clean follow-up optimizations if desired.

---

## 3. `[TODO]` Checklist & Placeholder Inventory (Needs Sumit Before `--prod`)

No invented facts, quotes, or personal claims were shipped — every missing/placeholder item is visibly marked `[TODO]` on the site or noted below:

1. **Transparent Hero Cut-Out PNG (`site/assets/personal/portrait-sumit.webp` fallback):** Replace the dusk rectangle portrait inside the Hero Figma frame with a transparent background-removed PNG/WebP cut-out of Sumit.
2. **Sumit's Handwriting Font File (`Shantell Sans` active fallback):** Supply your own Calligraphr/scanned handwriting WOFF2 file if you want genuine handwriting in place of `Shantell Sans`.
3. **Real Quote + Permission (`[TODO: real quote from someone I have worked with]`):** Currently displays the honest placeholder quote/source (`Sumit's real design belief until real quote lands`). Supply a real colleague/tutor quote + written permission, or keep your verified design statement cleanly without `[TODO]`.
4. **Web-Safe CV PDF (`site/assets/cv/Sumit-Raj-Giri-CV.pdf`):** `Sumit-Raj-Giri-CV-web.pdf` was not present in the workspace; existing `Sumit-Raj-Giri-CV.pdf` was retained. Export a web-safe PDF without a personal phone number and swap it in.
5. **Handwritten CTA Copy & More Games (`let's make it findable` + `Games Strip`):** Confirm you like the repeated `"let's make it findable"` CTA line and whether to keep `[More games coming]` or hide future game slots until built.
6. **Direct Email Address Check:** Confirm `sumit.giri9861@gmail.com` is the exact inbox you want public across the footer, menu overlay, and form error fallback.
7. **Painted `Find Mum` Art (`site/games/find-mum/ASSETS.md`):** Currently uses crisp vector SVG sky/hills + character avatars (`< 7 KB` gz total). Replace with painted raster/SVG art sized per `ASSETS.md` whenever ready.
8. **URL Extension Canonical Note (`netlify.toml` & `sitemap.xml`):** `netlify.toml` still redirects `/work -> /work.html` and `/case-studies -> /case-studies.html` matching `sitemap.xml` and canonical tags (which also keeps local `python3 -m http.server` parity). Confirm whether to keep `.html` canonicals or rewrite clean URLs via Netlify before `--prod`.
9. **Netlify Forms Notification & Live Inbox Test:** Enable Gmail notifications for the `contact` form inside the Netlify UI, run one live submission on the Draft Preview URL, and delete test entries afterwards.
10. **Other Existing `[Verify]` Copy Items:** Confirm external photography/brand attribution permissions (`site/photos.html` + `site/work.html`), Rello & Bigham citation formatting on AccoBus, and manual testing on real iOS VoiceOver / Android TalkBack + Safari/Firefox at `200%`–`400%` browser zoom.
