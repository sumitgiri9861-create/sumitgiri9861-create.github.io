# Portfolio Engineering Guide (`sumitgiri.com.np`)

> **Who this guide is for:** Sumit — written as a practical, line-by-line handbook for a UX designer building real production frontend intuition.  
> **What it covers:** Every architectural choice, file-by-file and line-by-line walkthroughs of the actual code running on `feature/round-2`, why each decision won over alternatives, every real bug we hit and fixed, and the repeatable workflow for editing and shipping safely.

---

## 1. The Big Picture: Architecture & Why Zero-Build?

Most modern tutorials immediately reach for React, Next.js, Tailwind, and a bundler (Vite/Webpack). We intentionally built `sumitgiri.com.np` as a **zero-build static ES-module site**: plain HTML, one structured CSS file, native browser ES modules (`<script type="module">`), and static WebP/WOFF2 assets published directly from `site/`.

### Why this architecture beat a framework here
1. **Performance out of the box:** No 90–200 KB JS framework hydration bundle before the page becomes interactive. On cold mobile load, Home transfers ~209 KB total across ~10 requests with ~28 KB of JS.
2. **Longevity & zero dependency rot:** Nothing to upgrade every 6 months. Three years from now, `site/index.html` will still open and run identically in any browser.
3. **Strict security (`Content-Security-Policy`):** Without bundler runtime evals or inline hydration scripts, we can enforce `script-src 'self'` and `font-src 'self'` cleanly.
4. **Code-splitting still works natively:** Modern browsers support `import('./games/find-mum.js')` natively — so all 6 mini-games cost **0 bytes** until a visitor clicks Play.

### Repository Map

```text
portfolio/
├── netlify.toml                  # Hosting rules: publish dir, 301 redirects, CSP, cache headers
├── package.json                  # Local dev server + audit, verify, Playwright & Lighthouse scripts
├── site/                         # Everything inside here is published verbatim to Netlify
│   ├── index.html                # Home page (Hero, Case studies, Toys, Studio Desk, About, Contact)
│   ├── case-studies.html         # All 5 MSc UX case studies index
│   ├── work.html                 # 34-piece Brand/Personal/Print visual archive
│   ├── photos.html               # "Clicked on my phone" 12-photo gallery
│   ├── thanks/index.html         # No-JS fallback thank-you page for Netlify Forms
│   ├── 404.html                  # Branded not-found page
│   ├── robots.txt & sitemap.xml  # Search engine crawl & indexing metadata
│   ├── share.jpg                 # 1200×630 JPEG Open Graph preview card (kept JPEG for social parsers)
│   ├── case-studies/*/index.html # 5 individual case-study pages
│   ├── styles/exhibition.css     # Single design-token + layout + motion + game stylesheet
│   ├── scripts/
│   │   ├── motion-init.js        # 9-line blocking head script: sets motion preference before paint
│   │   ├── works-data.js         # Single source of truth for studio bio, 34 works, 12 photos, stories
│   │   ├── exhibition.js         # Modular page controllers (init* functions)
│   │   └── games/                # Lazy-loaded 2D storybook mini-games (0 KB until clicked)
│   │       ├── game-host.js      # Shared <dialog> modal engine, SVG scenery, parallax, progress save
│   │       └── *.js              # 6 self-contained game definitions (find-mum, which-way, etc.)
│   └── assets/                   # Self-hosted WOFF2 fonts, EXIF-stripped WebP images, CV PDF
├── scripts/
│   ├── audit-site.mjs            # Static audit: broken links, orphan assets, privacy blocklist, fonts
│   ├── build-images.py           # Image resize & optimization pipeline
│   └── verify-exhibition.mjs     # Headless Chrome CDP + axe-core + interactive + form POST verifier
└── tests/
    ├── qa.mjs                    # Playwright 11-page × 2-viewport smoke & axe-core runner
    ├── games.mjs                 # Keyboard game-launch smoke test
    └── lh.mjs                    # Lighthouse mobile & desktop performance audit
```

### Data & Execution Flow

```text
Browser requests /
  │
  ├─ 1. Netlify applies netlify.toml headers (CSP, HSTS, Cache-Control)
  ├─ 2. <head> preloads critical WOFF2 fonts + modulepreloads works-data.js
  ├─ 3. <script src="scripts/motion-init.js"> runs BEFORE CSS paints
  │     └─ sets <html data-motion="full|reduce" class="js">
  ├─ 4. styles/exhibition.css paints static HTML (zero layout flash)
  ├─ 5. <script type="module" src="scripts/exhibition.js"> boots after DOMContentLoaded
  │     ├─ imports works-data.js (already preloaded)
  │     └─ calls each init*() function safely (guards if element isn't on current page)
  └─ 6. User clicks "Play" on a mini-game
        └─ Promise.all([import('./games/game-host.js'), import('./games/<id>.js')])
```

---

## 2. File-by-File, Line-by-Line Walkthrough & Decisions

### A. `netlify.toml` — Hosting, Redirects, Security Headers & Caching

File: [`netlify.toml`](file:///Users/sumitgiri/Documents/portfolio/netlify.toml)

```toml
[build]
  publish = "site"
```
- **What it does:** Tells Netlify to deploy *only* the `site/` folder. Everything outside `site/` (`scripts/`, `tests/`, `node_modules/`, `.agents/`, `QA-REPORT.md`, `source-media/`) is never exposed to the public internet.
- **Decision:** Separating `site/` from repo tooling prevents source scripts, raw uploads, or test files from ever leaking as public URLs.

```toml
[[redirects]]
  from = "https://www.sumitgiri.com.np/*"
  to = "https://sumitgiri.com.np/:splat"
  status = 301
  force = true
```
- **Line-by-line:**
  - `from` / `to` with `/*` and `:splat`: preserves the full path (e.g., `www.sumitgiri.com.np/work.html` → `sumitgiri.com.np/work.html`).
  - `status = 301`: permanent redirect so search engines consolidate ranking onto one canonical origin (`https://sumitgiri.com.np`).
  - `force = true`: enforces the redirect even if a matching file exists.

```toml
[[headers]]
  for = "/*"
  [headers.values]
    Strict-Transport-Security = "max-age=31536000; includeSubDomains"
    Content-Security-Policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests"
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Permissions-Policy = "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()"
    Cross-Origin-Opener-Policy = "same-origin"
    Cross-Origin-Resource-Policy = "same-origin"
```
- **Why each directive matters:**
  - `Strict-Transport-Security` (HSTS): tells browsers to remember HTTPS-only for 1 year (`31536000` seconds).
  - `script-src 'self'`: **blocks all inline `<script>` tags and third-party JS**. Even if an attacker injected `<script>alert(1)</script>`, the browser refuses to run it. This is *why* `motion-init.js` is an external file instead of an inline `<script>` block.
  - `font-src 'self'`: blocks external Google Fonts CDNs. This is *why* we self-hosted Atkinson Hyperlegible, Bricolage Grotesque, Shantell Sans, and IBM Plex Mono inside `site/assets/fonts/` — faster (no extra DNS/TLS handshake), zero Google tracking, and CSP-compliant.
  - `frame-ancestors 'none'` + `X-Frame-Options = "DENY"`: prevents clickjacking (nobody can embed your site in a hidden `<iframe>`).
  - `X-Content-Type-Options = "nosniff"`: stops browsers from guessing file types.
  - `Permissions-Policy`: explicitly disables hardware APIs your portfolio doesn't use (`camera`, `microphone`, `geolocation`, etc.).

```toml
[[headers]]
  for = "/assets/fonts/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/assets/cv/*"
  [headers.values]
    Cache-Control = "public, max-age=2592000, stale-while-revalidate=86400"
```
- **Decision:** Fonts and finished artwork filenames don't change often, so `max-age=31536000, immutable` lets returning visitors load them straight from disk cache with zero network checks. Your CV PDF and personal photos use a shorter cache (`30 days` + `stale-while-revalidate=86400`) so updates propagate cleanly without breaking returning visitors.

---

### B. `site/scripts/motion-init.js` — Preventing Animation Flash Under Strict CSP

File: [`site/scripts/motion-init.js`](file:///Users/sumitgiri/Documents/portfolio/site/scripts/motion-init.js)

```js
1: (function () {
2:   var saved = null;
3:   try {
4:     saved = localStorage.getItem('motion');
5:   } catch (e) {}
6:   var osReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
7:   document.documentElement.dataset.motion = saved === 'full' || saved === 'reduce' ? saved : osReduce ? 'reduce' : 'full';
8:   document.documentElement.classList.add('js');
9: })();
```

**Line-by-line breakdown:**
- **Line 1 & 9 `(function () { ... })();`**: An IIFE (Immediately Invoked Function Expression). Because this script is *not* `type="module"`, any top-level `var` would leak onto `window`. Wrapping it keeps `saved` and `osReduce` completely private.
- **Lines 3–5 `try { saved = localStorage.getItem('motion'); } catch (e) {}`**: **Defensive storage read.** In strict privacy modes (or blocked third-party contexts), accessing `localStorage` throws a `SecurityError`. Without `try/catch`, the whole script would crash before setting `data-motion`.
- **Line 6 `window.matchMedia(...)`**: Checks whether the user's operating system (macOS/iOS/Windows "Reduce Motion") requests reduced motion.
- **Line 7 `document.documentElement.dataset.motion = ...`**:
  - Sets `data-motion="full"` or `data-motion="reduce"` directly on `<html>`.
  - **Priority rule:** Explicit user choice saved in our site toggle (`saved === 'full' || saved === 'reduce'`) wins over OS default; otherwise follow OS (`osReduce ? 'reduce' : 'full'`).
  - Notice the strict allowlist check (`saved === 'full' || saved === 'reduce'`) — if someone has corrupted data in `localStorage`, it safely falls back instead of putting junk into the DOM.
- **Line 8 `document.documentElement.classList.add('js')`**: Marks that JavaScript is active, so CSS can hide `.reveal` elements *only* when JS is guaranteed to reveal them (progressive enhancement: if JS fails or is disabled, all content stays visible!).
- **Why it is in `<head>` WITHOUT `defer`/`async` and BEFORE `<link rel="stylesheet">`:** It is only 342 bytes. Running synchronously before CSS paints guarantees a user with Reduced Motion never sees a 1-frame flash of bouncing animations or invisible `.reveal` blocks.

---

### C. `site/index.html` — Critical `<head>`, Semantics, & Netlify Form Contract

File: [`site/index.html`](file:///Users/sumitgiri/Documents/portfolio/site/index.html)

#### 1. The `<head>` loading waterfall (lines 1–36)
```html
<html lang="en-GB">
...
<link rel="canonical" href="https://sumitgiri.com.np/">
<link rel="preload" href="assets/fonts/atkinson-hyperlegible-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/bricolage-grotesque-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="modulepreload" href="scripts/works-data.js">
<script src="scripts/motion-init.js"></script>
<script type="application/ld+json"> ... </script>
<link rel="stylesheet" href="styles/exhibition.css">
```
- **`lang="en-GB"`**: Screen readers select the right British English pronunciation voice, and search engines understand the regional spelling.
- **`rel="preload" as="font" crossorigin`**: Normally, a browser doesn't discover `@font-face` files until it finishes downloading and parsing `exhibition.css`. Preloading the two above-the-fold fonts (body regular + display headline bold) starts fetching them immediately in parallel with CSS, cutting LCP and layout shift (`CLS`). *Note:* `crossorigin` is mandatory on font preloads even for same-origin fonts, otherwise Chrome downloads the font **twice**!
- **`rel="modulepreload" href="scripts/works-data.js"`**: Normally `exhibition.js` has to download and parse before the browser discovers `import ... from './works-data.js'` (a 2-step waterfall). `modulepreload` flattens that into 1 parallel roundtrip.
- **`<script type="application/ld+json">`**: Structured Schema.org `Person` metadata for Google search cards. Because `application/ld+json` is non-executable data, browsers allow it even under `script-src 'self'`.

#### 2. Skip link & keyboard accessibility (lines 38–59)
```html
<a class="skip-link" href="#main-content">Skip to main content</a>
...
<button class="pill-btn pill-btn--ghost mono" id="motion-toggle" data-motion-toggle type="button" aria-pressed="false">
  Motion: <span data-motion-label>On</span>
</button>
```
- **`.skip-link`**: Positioned offscreen (`top: -80px`) until keyboard `Tab` focuses it (`top: 12px`), letting keyboard and screen-reader users bypass the top nav in one keypress.
- **`type="button"`**: Always explicit on non-submit buttons so they never accidentally submit an enclosing form.
- **`aria-pressed="false"`**: Announces the toggle state ("pressed" / "not pressed") to screen readers.

#### 3. The Netlify Forms Static-HTML Contract (lines 385–419)
```html
<form class="brief-form" id="brief-form" name="contact" method="POST"
      data-netlify="true" netlify-honeypot="bot-field" action="/thanks/">
  <input type="hidden" name="form-name" value="contact">
  <input type="hidden" name="subject" value="New portfolio inquiry · sumitgiri.com.np">
  <p hidden><label>Do not fill this out: <input name="bot-field"></label></p>
  ...
  <input id="bf-name" name="name" type="text" required>
  <input id="bf-email" name="email" type="email" required>
  <select id="bf-scope" name="topic">...</select>
  <input id="bf-timeline" name="timeline" type="text">
  <textarea id="bf-notes" name="message" rows="4" required></textarea>
  ...
  <p class="brief-status" id="brief-status" role="status" aria-live="polite"></p>
```
- **How Netlify Forms actually works:** When you run `netlify deploy`, Netlify's build bots parse your static `.html` files looking for `data-netlify="true"` and register the exact `name="..."` attributes (`name`, `email`, `subject`, `topic`, `timeline`, `message`) on their backend.
- **Why `action="/thanks/"` exists even though JS intercepts `submit`:** Progressive enhancement! If JS is disabled or slow to load, the browser submits normally and lands on a real `site/thanks/index.html` confirmation page instead of reloading a blank form.
- **Why `netlify-honeypot="bot-field"`:** Spam bots blindly fill every input they see, including hidden ones. If `bot-field` has a value, Netlify silently drops the spam without forcing real humans through an annoying CAPTCHA.
- **Why `role="status" aria-live="polite"` on `#brief-status`:** When JS updates the status text to `"Sent — thank you..."`, screen readers announce it automatically without stealing keyboard focus.

---

### D. `site/styles/exhibition.css` — Tokens, Contrast, Motion Gating & CLS Safety

File: [`site/styles/exhibition.css`](file:///Users/sumitgiri/Documents/portfolio/site/styles/exhibition.css)

#### 1. Design Tokens & The Two-Vermilion Contrast Trick (lines 78–111)
```css
:root {
  --bg: #ffffff;
  --ink: #121212;
  --muted: #4a4a52;
  --accent: #ff4b1f;      /* Bright vermilion for fills, underlines, badges */
  --accent-ink: #c2300e;  /* Darker vermilion for text on #FFFFFF (passes WCAG AA 4.5:1+) */
  --pop: #ffc21a;         /* Marigold — ALWAYS paired with --ink (#121212), never white text */
  --cool: #1e6b5c;
  --cool-ink: #134a3f;
  --font-sans: 'Atkinson Hyperlegible', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-display: 'Bricolage Grotesque', 'Space Grotesk', system-ui, sans-serif;
  --font-hand: 'Shantell Sans', cursive, sans-serif;
  --font-mono: 'IBM Plex Mono', ui-monospace, monospace;
}
```
- **Decision (WCAG contrast):** Pure bright vermilion (`#FF4B1F`) looks vibrant as a solid sticker fill or thick underline, but on white (`#FFFFFF`) its contrast ratio is only ~3.3:1 — which **fails** WCAG AA (4.5:1) for small body/label text! Splitting `--accent` (decorative fills) from `--accent-ink` (`#C2300E`, ~5.7:1 on white) keeps the exact visual personality while passing axe-core with zero contrast violations.
- **Typography stack decision:**
  - **Atkinson Hyperlegible** for body copy: created by the Braille Institute with unambiguous letterforms (`I`, `l`, `1`, `0`, `O`) — a real UX accessibility statement, not just decoration.
  - **Bricolage Grotesque** (`700`/`800`) for display headlines: expressive, quirky personality without hurting scannability.
  - **Shantell Sans** for handwritten highlights and margin notes: hand-drawn energy built specifically for legibility.

#### 2. Motion Gating — Opt-In, Not Opt-Out (lines 123–125 & 2756–2912)
```css
html[data-motion="full"] {
  scroll-behavior: smooth;
}
...
@view-transition { navigation: auto; }
::view-transition-group(root) { animation-duration: 250ms; }
html[data-motion="full"] .vt-homescreen { view-transition-name: cs-homescreen; }
...
html[data-motion="full"] .game-char-bob {
  animation: char-bob 3.2s ease-in-out infinite;
}
```
- **Decision (WCAG 2.3.3 — Animation from Interactions):** Instead of writing animations everywhere and trying to cancel every single one inside `@media (prefers-reduced-motion: reduce)`, we **scope** animations behind `html[data-motion="full"]`. When `motion-init.js` or the `#motion-toggle` button sets `data-motion="reduce"`, *every* smooth scroll, morphing view transition, hover bounce, and character bob shuts off automatically and cleanly.

#### 3. Rendering Performance (`content-visibility` & Zero `backdrop-filter`)
```css
/* lines 1725–1730 */
#playground,
#human-story,
#contact {
  content-visibility: auto;
  contain-intrinsic-size: auto 700px;
}
```
- **What it does:** Tells the browser to skip layout and paint work for below-the-fold sections until the user scrolls near them, while `contain-intrinsic-size: auto 700px` gives the scrollbar a realistic height estimate so it doesn't jump wildly.
- **Why we removed `backdrop-filter: blur(12px)` from `.site-header` and `.floating-dock`:** Real-time backdrop blur forces the GPU to re-composite everything behind a sticky bar on every single scroll frame, causing jank on mid-range phones. Switching to `background: rgba(255, 255, 255, 0.98)` looks nearly identical and stays locked at 60 fps.

#### 4. Preventing Cumulative Layout Shift (CLS) on JS-Rendered Grids (lines 2956–2962)
```css
#stories-featured:empty { min-height: 640px; }
#stories-secondary:empty { min-height: 960px; }
@media (max-width: 900px) {
  #stories-featured:empty { min-height: 1100px; }
  #stories-secondary:empty { min-height: 1800px; }
}
```
- **What it does:** Because `#stories-featured` and `#stories-secondary` are populated by `exhibition.js`, before JS finishes executing those `<div>`s are `:empty` (height `0px`), so the footer initially sits near the top and then violently jumps downward (causing mobile `CLS = 0.385`). Reserving height with `:empty` dropped `/case-studies.html` mobile CLS from **`0.385` → `0.000`**!

---

### E. `site/scripts/works-data.js` — Single Source of Truth

File: [`site/scripts/works-data.js`](file:///Users/sumitgiri/Documents/portfolio/site/scripts/works-data.js)

```js
{
  "folio": "01",
  "group": "brand",
  "isPrint": true,
  "id": "tattva-jaggery-packaging",
  "title": "Tattva Farms: Jaggery Packaging System",
  "w": 1600,
  "h": 864,
  "full": "assets/work/tattva-jaggery-packaging.webp",
  "thumb": "assets/work/s/tattva-jaggery-packaging-560.webp",
  "sm": "assets/work/s/tattva-jaggery-packaging-320.webp",
  "spotHex": "#158080",
  ...
}
```
- **Why separate data from HTML/JS?**
  - Updating one title, caption, or image path in `works-data.js` automatically updates Home's Studio Desk, the Visual Work catalog (`/work.html`), the Lightbox viewer, and hash deep links (`#tattva-jaggery-packaging`).
  - Storing explicit `w` and `h` lets every generated `<img>` include `width="${w.w}" height="${w.h}"`, so the browser reserves the exact aspect ratio before a single image byte downloads (zero CLS).
  - Storing multi-resolution WebP paths (`sm` 320w for small desk cards, `thumb` 560w for catalog grids, `full` for the lightbox/loupe) keeps mobile bandwidth tiny without making desktop zoom blurry.

---

### F. `site/scripts/exhibition.js` — Modular Controllers & Key Patterns

File: [`site/scripts/exhibition.js`](file:///Users/sumitgiri/Documents/portfolio/site/scripts/exhibition.js)

#### 1. Making one JS file work at any folder depth (lines 19 & 58–67)
```js
const ROOT = document.documentElement.dataset.root || '';
const assetUrl = (p) => {
  if (!p) return '';
  if (p.startsWith('http') || p.startsWith('data:') || p.startsWith('/')) return p;
  return `${ROOT}${p}`;
};
```
- **Why:** On `site/index.html`, `assets/work/...` resolves directly (`ROOT = ''`). Inside `site/case-studies/homescreen/index.html`, we put `data-root="../../"` on `<html>`, so `assetUrl('assets/work/...')` automatically resolves to `../../assets/work/...`. One codebase serves all 11 pages cleanly, even when opened from a subdirectory or preview URL.

#### 2. The Studio Desk Drag & Lazy Optical Loupe (lines 483–552)
```js
// Line 500–501:
<img src="${assetUrl(w.sm)}" alt="${w.title}" width="${w.w}" height="${w.h}" loading="lazy" decoding="async">
<div class="desk-loupe" data-loupe-src="${assetUrl(w.full)}" style="background-size:220%;" aria-hidden="true"></div>
```
```js
// Lines 531–541:
if (loupe && box && stage.classList.contains('is-loupe')) {
  if (!loupe.style.backgroundImage && loupe.dataset.loupeSrc) {
    loupe.style.backgroundImage = `url('${loupe.dataset.loupeSrc}')`;
  }
  const r = box.getBoundingClientRect();
  const rx = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
  const ry = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
  loupe.style.left = `${e.clientX - r.left}px`;
  loupe.style.top = `${e.clientY - r.top}px`;
  loupe.style.backgroundPosition = `${Math.max(0, Math.min(100, rx))}% ${Math.max(0, Math.min(100, ry))}%`;
}
```
- **Why this pattern is gold:**
  - Initially we put `style="background-image:url('${assetUrl(w.full)}')"` directly in the HTML template. Even though `.desk-loupe` was hidden until the user clicked the Loupe toggle, **browsers eagerly download CSS `background-image` URLs anyway!** That caused 10 full-resolution posters to download on initial page load and wrecked cold LCP (8.3s).
  - Moving the URL into `data-loupe-src` and assigning `loupe.style.backgroundImage` only inside `pointermove` when `stage.classList.contains('is-loupe')` dropped cold-load transfer dramatically while keeping the 2.2x magnifying loupe instant on hover.
  - Also notice `card.setPointerCapture?.(e.pointerId)` on `pointerdown` (line 520): if you drag fast and your cursor leaves the card's bounding box, pointer capture keeps sending move/up events to the card so dragging never "drops" mid-gesture.

#### 3. Event Delegation & Zero-XSS Form Submission (lines 878–949)
```js
// Event delegation on /work.html (lines 878–881):
wrap.addEventListener('click', (e) => {
  const card = e.target.closest('.cat-card');
  if (card) viewer?.openWork(card.dataset.catId, card);
});
```
- **Decision:** Instead of attaching 34 separate click listeners every time the user switches filter tabs (which leaks memory or gets wiped on `wrap.innerHTML = ...`), we attach **one** listener to the parent container `wrap` and look up `e.target.closest('.cat-card')`.

```js
// Contact form submission (lines 921–948):
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  ...
  const res = await fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fd).toString(),
  });
  if (res.ok) {
    form.reset();
    if (statusEl) statusEl.textContent = `Sent — thank you, ${name}. Sumit will reply to ${email || 'your email'}.`;
  }
```
- **Line-by-line decisions:**
  - `new FormData(form)` automatically reads every named input, *including* `<input type="hidden" name="form-name" value="contact">` and the honeypot.
  - `Content-Type: application/x-www-form-urlencoded` + `new URLSearchParams(fd).toString()` is the exact encoding Netlify Forms requires for AJAX submissions.
  - **`statusEl.textContent = ...` (never `innerHTML`)**: Because `name` and `email` come from untrusted user input, using `.textContent` guarantees zero DOM XSS injection.
  - `try / catch / finally`: `submitBtn.disabled = false` runs in `finally` so even if the network drops offline, the button never gets permanently stuck disabled.

#### 4. One-Shot Reveals, Throttled Magnetic CTA & Parallel Lazy Mini-Games (lines 985–1036)
```js
// Reveal observer (lines 992–999):
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add('in-view');
      io.unobserve(en.target); // Fire once, then free browser resources
    }
  });
}, { rootMargin: '0px 0px -8% 0px' });
```
- Calling `io.unobserve(en.target)` means each element animates in *once* and never re-hides when scrolling back up (a classic UX annoyance) while reducing ongoing scroll work.

```js
// Parallel dynamic import for mini-games (lines 1023–1036):
function initMiniGames() {
  const valid = new Set(['find-mum', 'which-way', 'stop-scrolling', 'catch-126', 'too-much-talking', 'match-palette']);
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-game-launch]');
    if (!btn) return;
    const gameId = btn.dataset.gameLaunch;
    if (!gameId || !valid.has(gameId)) return;
    const [hostMod, gameMod] = await Promise.all([
      import('./games/game-host.js'),
      import(`./games/${gameId}.js`),
    ]);
    hostMod.launchGame(gameId, btn, ROOT, gameMod.default);
  });
}
```
- **Security + Performance together:**
  - `valid.has(gameId)` allowlists exact filenames before interpolating `` `./games/${gameId}.js` `` (preventing unexpected module paths).
  - `Promise.all([...])` downloads `game-host.js` and the chosen game file **simultaneously** in 1 network roundtrip instead of 2 sequential awaits!

---

### G. `site/scripts/games/game-host.js` & `find-mum.js` — Accessible Lazy Mini-Games

Files: [`site/scripts/games/game-host.js`](file:///Users/sumitgiri/Documents/portfolio/site/scripts/games/game-host.js) & [`site/scripts/games/find-mum.js`](file:///Users/sumitgiri/Documents/portfolio/site/scripts/games/find-mum.js)

Key engineering choices in the mini-game architecture:
1. **Native `<dialog>` element (`dlg.showModal()`):** Gives us built-in top-layer rendering, inert background, `::backdrop`, and native `Escape` key cancellation without a 30 KB modal library.
2. **Focus Restoration (lines 111–116):**
   ```js
   const closeModal = () => {
     if (dlg.open) dlg.close();
     if (triggerEl && typeof triggerEl.focus === 'function') {
       triggerEl.focus({ preventScroll: true });
     }
   };
   ```
   When a keyboard user closes the game, focus returns to the exact button that opened it (WCAG 2.4.3 Focus Order) without jerking scroll position (`preventScroll: true`).
3. **"Skip to insight" button (line 120):** Recruiters in a hurry (or assistive tech users) should never be trapped behind a game to read your UX finding — one click jumps straight to the research takeaway.
4. **Decoupled Progress Sync via `CustomEvent` (line 18):**
   ```js
   window.dispatchEvent(new CustomEvent('portfolio-mission-update'));
   ```
   `game-host.js` doesn't need to know anything about the footer counter DOM; it emits an event, and `createEggTracker()` in `exhibition.js` listens and updates `Found: X/3 · Missions: Y/18`.
5. **Motion-Safe Game Loops (`find-mum.js`, lines 52–56):**
   ```js
   const reduced = document.documentElement.dataset.motion === 'reduce';
   const timer = !reduced ? setInterval(() => {
     items = [...items.slice(1), items[0]];
     renderGrid();
   }, 2200) : null;
   ```
   In Reduced Motion mode, the tiles stop auto-reshuffling so users with vestibular or motor sensitivities can still complete every mission comfortably.

---

### H. `scripts/audit-site.mjs`, `scripts/verify-exhibition.mjs`, & `tests/qa.mjs` — Automated QA

Files:
- [`scripts/audit-site.mjs`](file:///Users/sumitgiri/Documents/portfolio/scripts/audit-site.mjs)
- [`scripts/verify-exhibition.mjs`](file:///Users/sumitgiri/Documents/portfolio/scripts/verify-exhibition.mjs)
- [`tests/qa.mjs`](file:///Users/sumitgiri/Documents/portfolio/tests/qa.mjs)

Why we built **three complementary layers** of automated verification:
1. **Static Integrity & Privacy Gate (`npm run check:audit`):**
   - Scans every file in `site/` against `FORBIDDEN_PATTERNS` (personal phone numbers, student IDs, dropped client names, leaked template files).
   - Verifies every local `href`/`src` resolves to a real file on disk.
   - Ensures **zero** third-party `fonts.googleapis.com` links slip back in.
   - Detects **orphaned assets** (e.g., if you remove a font or poster from HTML/JS, it reminds you to delete the unused file from `site/assets/`).
2. **Real Browser CDP + CSP + Accessibility + Interaction Gate (`npm run check:verify`):**
   - Spins up a local Node HTTP server that injects the **exact same `SECURITY_HEADERS` / CSP** as `netlify.toml` (so CSP bugs get caught locally before deploy!).
   - Drives headless Google Chrome across desktop (`1440px`), tablet (`768px`), and mobile (`390px`/`375px`), checking `0` console/HTTP errors, `0` horizontal overflow (`scrollWidth <= innerWidth`), `0` axe-core WCAG violations, interactive toys (WCAG zoom slider, Drift toggles, Studio Desk, Motion toggle), and captures the actual `POST` body from the contact form.
3. **Playwright & Lighthouse Suites (`npm run test:qa`, `npm run test:games`, `npm run test:lh`):**
   - Runs `@axe-core/playwright` across all 11 pages × 2 viewports, tests keyboard-only `Enter` launching of every mini-game, and measures simulated Slow 4G mobile LCP/CLS/Performance scores.

---

## 3. Real Bugs We Hit & What Each Taught Us (Postmortems)

Every single one of these happened during this project. Studying real bugs teaches more than any textbook:

| # | Bug Symptom | Root Cause | Fix & Takeaway |
|---|---|---|---|
| **1** | All 10 Studio Desk poster cards escaped their container and floated on top of the Hero section — *even though JS, HTML, and axe-core all passed with 0 errors!* | Four leftover lines in `exhibition.css` created a **stray closing brace `}`**, causing the CSS parser to discard the next rule: `.light-table-stage { position: relative; }`. Without `position: relative`, `position: absolute` cards positioned themselves relative to the whole page! | Removed the 4 stray lines + added a CSS brace-balance check. **Lesson:** Automated accessibility/JS checks do *not* catch visual layout regressions — always inspect screenshots at `1440px` and `375px`. |
| **2** | Cold mobile LCP hit **8.3 seconds** on Home. | `.desk-loupe` had inline `style="background-image:url('${assetUrl(w.full)}')"` for 10 posters, forcing the browser to eagerly download 10 full-resolution images on initial load even while the loupe was hidden. | Stored URL in `data-loupe-src` and loaded it only on `is-loupe` hover + converted 149 JPGs to EXIF-stripped WebP. Cold Home dropped to **209 KB / 10 requests**. **Lesson:** Never put full-res assets into eager CSS `background-image` for hidden interactive UI. |
| **3** | Netlify contact form submissions arrived with **blank Topic and Message fields**. | Static HTML had `name="scope"` and `name="notes"`, while expected/tested submission names were `topic` and `message`. Netlify registers fields strictly from static HTML at deploy time. | Aligned HTML `name` attributes verbatim (`name`, `email`, `subject`, `topic`, `timeline`, `message`) + added `action="/thanks/"` + verified a live HTTP 200 POST on a Draft Preview. |
| **4** | Axe-core flagged `label-content-name-mismatch` (WCAG 2.5.3) on case-study links. | Visible link text was `Read case study →`, while `aria-label` was `"Read Homescreen+"` (missing the visible phrase `"case study"`). Voice-control users saying "Click Read case study" couldn't activate it! | Changed to `aria-label="Read case study: ${s.title}"`. **Lesson:** Accessible names (`aria-label`) must contain the exact visible text verbatim. |
| **5** | Mobile `/case-studies.html` had high layout shift (`CLS = 0.385`). | JS-rendered card grids started at `0px` height while `exhibition.js` loaded, pushing the footer down after paint. | Added `#stories-featured:empty { min-height: ... }` in CSS, dropping mobile CLS from `0.385` → `0.000`. |
| **6** | First click on a mini-game on live Preview took >3 seconds to open. | `exhibition.js` awaited `import('./games/game-host.js')`, and *then* `game-host.js` awaited `import('./find-mum.js')` — two sequential HTTPS roundtrips. | Changed to `Promise.all([import('./games/game-host.js'), import(\`./games/${gameId}.js\`)])` and passed `preloadedGame` into `launchGame()`. |
| **7** | `audit-site.mjs` failed after font swap and palette refresh. | Removing `@font-face` rules without deleting `space-grotesk.woff2` left an orphaned file; old `#2563eb` tokens survived in two secondary places. | Deleted unused font files and ran a repo-wide grep for retired hex codes. **Lesson:** Make your audit script catch orphans and retired tokens automatically. |
| **8** | `audit-site.mjs` flagged a forbidden word (`"containment"`) inside `case-studies/drift/index.html`. | The copy itself had referenced cutting an internal word by name! | Reworded the sentence cleanly. **Lesson:** Privacy/copy blocklists should run on every HTML page before every commit. |
| **9** | In `verify-exhibition.mjs`, the WCAG zoom slider test appeared broken. | The test script set `#wcag-zoom-range` to `'1.5'` instead of `'150'`, which HTML clamped to `min="100"`. | Passed `'150'`. **Lesson:** When an automated test fails, inspect both the app *and* the test input assumptions. |

---

## 4. Your Repeatable Workflow for Future Updates

Whenever you add a new case study, swap an image, or tweak copy:

1. **Work on a branch, never directly on `main`:**
   ```bash
   git checkout -b feature/my-update
   ```
2. **Keep images lean and EXIF-free:**
   - Convert new photos/posters to WebP (keep `site/share.jpg` as `1200×630` JPEG), strip GPS/EXIF metadata, and target `<= 140 KB` for full-size and `<= 45 KB` for thumbnails.
   - Update `site/scripts/works-data.js` with exact `w` and `h` dimensions.
3. **Run the local verification gates:**
   ```bash
   npm run check:audit
   npm run check:verify
   npm run test:qa
   npm run test:games
   ```
4. **Visually inspect desktop (`1440px`) and mobile (`375px`/`390px`):**
   - Run `npm run dev` and open `http://127.0.0.1:5321` (or review screenshots in `.taste-skill/shots/`).
   - Toggle `Motion: On / Reduced`, test keyboard `Tab` + `Enter` + `Escape`, and check that nothing overflows horizontally.
5. **Deploy to a Netlify Draft Preview first (never straight to `--prod`):**
   ```bash
   netlify deploy --dir=site
   ```
   - Verify the preview URL's security headers (`curl -sI <preview-url>`), test the contact form live, and check that `/.git/config` or `/package.json` return `404`.
6. **Promote only when green (and note your rollback ID):**
   - Merge your branch into `main` and deploy (`netlify deploy --prod --dir=site`), keeping the previous production deploy ID handy in case you ever want an instant 1-click rollback in Netlify.
