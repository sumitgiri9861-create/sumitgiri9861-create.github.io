# Claude Code Handover — `sumitgiri.com.np` Concept Pass ("See It Their Way" / Press-Proof Portfolio)

**Repo:** `/Users/sumitgiri/Documents/portfolio`  
**Branch / Committed HEAD:** `main` at `c89dd43` (`learn: add storytelling, press-proof concept, and scoped-lens rules to awwwards-taste`)  
**Git Remotes:**
- `backup` -> `https://github.com/sumitgiri9861-create/portfolio-backup.git`
- `origin` -> `https://github.com/sumitgiri9861-create/sumitgiri9861-create.github.io.git`  
*(Workspace rule in `.agent/rules/push-after-live-deploy.md`: commit release metadata on `main` and run non-force `git push backup main && git push origin main` after every live production deploy.)*

**Hosting (Netlify):**
- Site: `warm-mochi-10d626` (`https://sumitgiri.com.np/`)
- Current live deploy: `6b123708c3df44af8a6c5f25` (from `5ff02b8` + earlier `Paper & Paint` release; warm-CDN Lighthouse Mobile: Perf **98**, A11y **100**, BP **100**, SEO **100**, LCP **2380 ms**, CLS **0**)
- Rollback baseline deploy ID (pre-rebuild): `6b11fd0e0492ca9408245d10`

---

## 1. Current Baseline & Uncommitted WIP on Disk

Before handing off, the previous rebuild (`Paper & Paint` palette + typography + Phaser 3 **Find Mum** mini-game + GSD/Ralph/CodeRabbit/Unslop fixes + `awwwards-taste` skill update) was shipped live and pushed to both Git remotes (`c89dd43`). A partial Teamwork run was cleanly stopped during Step 1/asset prep, leaving these uncommitted WIP files on disk for you to inspect/use or refine:

- `M scripts/audit-site.mjs`
- `M site/assets/ux/accobus-tablet.webp` (`75K`)
- `M site/favicon.svg` (`719B` — started red-marker mark work)
- `?? site/assets/personal/hero-portrait-placeholder.svg` (`4.2K`)
- `?? site/assets/ux/dissertation-hero-clean.webp` (`63K`)
- `?? site/assets/audio/street-ambient.wav` (`94K`)
- `?? site/assets/audio/street-filtered-alert.wav` (`137K`)
- `?? PORTFOLIO_ENGINEERING_GUIDE.md` (pre-existing untracked guide)

---

## 2. Existing Design System, Rules & Skills (Preserve Unless Explicitly Changed)

- **Taste & Checklist Skill:** Read `.agent/skills/awwwards-taste/SKILL.md` (mirrored to `.agents/skills/awwwards-taste/SKILL.md`, 71 lines) before designing or shipping.
- **Paper & Paint Tokens (`site/styles/exhibition.css`):**
  - `--paper: #F4EEE3`, `--paper-2: #EAE2D3`, `--ink: #1A1712`, `--ink-2: #5E574C`, `--tomato: #B33217` (tuned from `#C43B1E` so all body/UI contrast passes WCAG AA `>= 4.5:1`), `--tomato-dark: #8F2610`, `--mustard: #E9B23A`, `--sage: #7C9A7E`, `--navy: #1F2A44`.
- **Fonts:** Self-hosted `Zodiak` (400/700 display, sentence case) + `Atkinson Hyperlegible` (body/UI, min computed size `>= 14px` everywhere) + `Shantell Sans` restricted to margin notes & Find Mum.
- **Find Mum (`site/games/find-mum/`):** Lazy-loaded Phaser 3 `Phaser.CANVAS` (`0 B` fetched on initial homepage load before Play click), muted by default (`Sound: Off`), `Pause`/`Resume`, synchronized `#fm-a11y-rail` keyboard controls, and locked insight headline.
- **Installed Tooling Available Locally:**
  - GSD Core (`~/.gemini/antigravity/gsd-core/` & `~/.gemini/config/skills/gsd-*`)
  - Ralph Loop (`~/.gemini/config/skills/{prd,ralph}/` + existing `.ralph/prd.json` pattern in repo)
  - Unslop (`~/.gemini/config/skills/unslop/`)

---

## 3. Research & LLM Council Synthesis (Read This First!)

### Awwwards UX Portfolio Research (`tubaozkan.com`, `nathantrost.com`, `andrewreff.com`, `amoscimpean.com`, `amuleeuw.com`)
- Individual winners carry **one personal world + clear craft origin**:
  - `tubaozkan.com`: ties her architecture degree to a `2D/3D` wireframe bento toggle, `"currently:"` status, and live coded Image Studio demo.
  - `andrewreff.com`: uses golf discipline (`Problem -> What I did -> Decision -> Outcome`, 4 habits).
  - `amuleeuw.com`: builds the whole UX from his South African roots (POS terminal + Corner Spaza store).
  - `worksruthi.com` & `kyh.io`: serve as the direct side-by-side comparison benchmarks for `REPORT.md`.

### LLM Council Verdict on the Concept Pass ("The Press-Proof Portfolio")
1. **Unify Sumit's origin story ("what I do, why I'm different, how I came up with the idea") with Paper & Paint:** Sumit's differentiator against 200 MSc grads is **4 years of commercial print & packaging design (Nepal & Singapore) fused with coded, Birmingham street-tested inclusive UX**—in packaging you mark up press proofs in red ink because cardboard cannot be patched after shipping; in UX, that habit drives real HTML/JS/Phaser prototyping.
2. **Hero & Portrait (`R2` vs Council refinement — pick carefully):**
   - Delete `hero-painted.webp` (plants/window illustration) from the Hero (keep painted art strictly for Find Mum / covers).
   - Over the hero visual frame, render **self-drawing SVG red-marker critique paths** (`#B33217`, `900 ms`, `stroke-dashoffset`, instant under `prefers-reduced-motion`).
   - *Important Council warning:* Pure blank silhouettes weaken first-5-second recruiter trust; ensure `hero-portrait-placeholder.svg` inside the `#B33217` print-registration crop marks looks unmistakably intentional (framing the real portrait drop-in slot cleanly with zero `TODO` strings) alongside **Download CV**, **UK right-to-work / Jan 2027 20-week placement clarity**, and a **top jump index (`01–05`)**.
3. **Lens Switcher (`R3` + Accessibility Gate):**
   - Original brief asks for fixed bottom-center pill `Normal · Aisha's tablet · Low vision · Street noise`:
     - **Aisha's tablet:** 3s gentle reorder of nav/items -> handwritten note `"This is why I lock layouts."` -> `"Fix it"` snap-back.
     - **Low vision:** blur + contrast-loss preview -> `"Fix it"` switches to AAA contrast/larger type + note `"WCAG 2.2 AAA is my baseline, not a bonus."`
     - **Street noise:** click-triggered only (uses `site/assets/audio/street-ambient.wav` + `street-filtered-alert.wav`), smoothly scrolls to `05` (`Spoken street alerts`), note `"I filter alerts so the urgent one gets through."`
   - **Critical accessibility constraint (Council + `test:qa`):** Keep `Normal` as the hard default, explain plain human context (don't assume a cold reader already knows who Aisha is), ensure `Esc` resets immediately, never trap focus or fail `@axe-core/playwright` (`npm run test:qa`), and under `prefers-reduced-motion: reduce` show a static before/after comparison instead of motion. *Scope/design cleanly so both interactivity and WCAG AA gates pass 100%.*

---

## 4. Remaining Concept Pass Scope (`R1–R6`) to Build & Ship

1. **R1 — Zero empty image areas & zero card-in-card nesting:** Inspect every homepage project asset (especially **AccoBus** `accobus-tablet.webp`, **Navigating the City** `nav-hero.webp`, **Spoken street alerts** `dissertation-hero-clean.webp`) so `naturalWidth > 0` and no image renders blank or trapped in card-inside-card boxes.
2. **R2 — Hero:** Remove the plants/window illustration, mount the `#B33217` crop-mark portrait frame (`hero-portrait-placeholder.svg`) with self-drawing SVG red-marker critique paths (`900 ms`, reduced-motion safe), headline `"Accessible interfaces for older adults, blind walkers and shared family tablets."`, plain-English Nepal/Singapore print -> Birmingham coded UX thesis + UK placement/CV/jump index, and `"Try seeing this site the way my users do ↓"`.
3. **R3 — "See it their way" lens switcher:** Implement fixed bottom-center pill (`Normal · Aisha's tablet · Low vision · Street noise`) with `Esc` reset, reduced-motion static before/after fallback, plain-English context, and passing `test:qa` (`@axe-core/playwright`) with `0` violations.
4. **R4 — Layout rhythm:**
   - Replace project grid with alternating full-width rows **`01–05`** (`Homescreen+`, `AccoBus`, `Navigating the City`, `Drift`, `Spoken street alerts`), separated by thin rules + display index `01–05`, structured clearly (`Human Problem -> Decision -> Prototype (solo attribution) -> Field Outcome` + 1-line *"Origin spark"*), 1 desktop viewport height per row, clean vertical stack on `390px` mobile.
   - Replace Visual Work grid with a horizontal drag/scroll strip (`"Proofs Before Pixels"`) linking to `/work/`.
   - Replace the Find Mum section with **one wide cinematic card** (full-width painted living room + Play button + non-gamer outcome summary), remove the 2 blank `"Coming soon"` cards, and replace them with one line: `"Next: Which way? and Catch the 126. In production."`
5. **R5 — Micro-details:** Nav current-section hand-drawn underline; footer Bristol local time + `"currently: testing spoken alerts with 12 participants"`; small red-marker circle cursor with handwritten `"view"` on project images; 400 ms red-marker line page transition; matching red-marker `favicon.svg` + `share.jpg` OG image.
6. **R6 — QA, Benchmarks, Ship & Push:**
   - Run all repo gates against local & **Netlify Draft Preview** (`npx --yes netlify-cli deploy --dir=site --json`):
     - `npm run check:audit`
     - `node scripts/verify-exhibition.mjs`
     - `BASE=<url> npm run test:qa` (`22/22` routes x mobile/desktop `axe=ok`, `0` overflow, `0` console errors)
     - Lighthouse mobile (`Perf >= 85`, `A11y >= 95`, `BP >= 95`, `SEO >= 95` locally & `--prod`, `LCP <= 2.5s`)
     - `npx --yes linkinator <url> --recurse --skip "linkedin\.com|behance\.net|instagram\.com"`
     - Live Netlify Form POST (`form-name=contact` -> `200`)
   - Capture `1440px` and `390px` screenshots, evaluate side-by-side against **`worksruthi.com`** and **`kyh.io`** in `REPORT.md`, and explicitly answer: **"Would a stranger know who Sumit is and what he cares about within 5 seconds?"**
   - Once all gates pass, commit cleanly on `main`, run `npx --yes netlify-cli deploy --dir=site --prod --json`, re-verify `https://sumitgiri.com.np/` (`HTTP/2 200` + Lighthouse + form POST), update `REPORT.md`, and push per `.agent/rules/push-after-live-deploy.md`:
     ```bash
     git push backup main && git push origin main
     ```
