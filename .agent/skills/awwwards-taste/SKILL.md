---
name: awwwards-taste
description: Synthesized Awwwards portfolio patterns, anti-patterns, and pre-ship review checklist derived from 18 inspected Awwwards SOTD, HM, and Nominee portfolios. Load before designing or building any portfolio page or interactive piece.
---

# Awwwards Taste Skill

Derived from direct inspection of 18 individual portfolios (`worksruthi.com`, `arcmarumo.com`, `artemiilebedev.com`, `carterogunsola.com`, `guillaumecolombel.fr`, `brandonyasin.com`, `huyml.co`, `nickho-motorsports.nl`, `mariavasilyeva.com`, `temrysh.com`, `kyh.io`, `iamconorrafferty.com`, `elsalaz.xyz`, `andrewreff.com`, `tubaozkan.com`, `dylanbrouwer.com`, `nathantrost.com`, `leandropuca.it`).

---

## 10 Winning Patterns (with Examples)

1. **Tinted Paper / Tactile Surface Palette Instead of Sterile `#FFF` or `#000`**
   - *Examples:* `worksruthi.com` (`#F3F3E9` warm cream), `nathantrost.com` (`#F3F1EC` sand bone), `mariavasilyeva.com` (`#F9F9F9` off-white paper).
2. **One Real World / Personal Metaphor Organizing Copy & Visuals**
   - *Examples:* `andrewreff.com` (golf course Holes 1–9 + interactive caddie), `mariavasilyeva.com` (ruled notebook with handwritten annotations & musical taxonomy).
3. **Asymmetric / Immediate Proof in the Hero Above the Fold**
   - *Examples:* `leandropuca.it` (`20 years + builds in real code` next to portrait), `tubaozkan.com` (concise bio immediately linking to interactive Image Studio work).
4. **One Distinct Display Voice + One Readable Body Face (Strict 2-Family Limit Global)**
   - *Examples:* `andrewreff.com` (`Big Shoulders Display` + `Söhne`), `temrysh.com` (`Hanken` + `IBM Plex Mono`).
5. **Minimal Edge Navigation + Calm Footer Architecture**
   - *Examples:* `brandonyasin.com` (quiet `Menu` opening 3-column visual overlay), `dylanbrouwer.com` (clean horizontal top links + bottom anchor grid).
6. **Rich Content Carries Color Inside Calm Chrome**
   - *Examples:* `iamconorrafferty.com` (quiet monochrome Swiss list letting project video color pop), `huyml.co` (warm grey `#ECECEC` framing vibrant project cards & illustrated character).
7. **Interactive Product Proof Inside the Portfolio**
   - *Examples:* `tubaozkan.com` (real interactive AI Image Studio prototype), `carterogunsola.com` (linked orbital project wheels + `Cmd+K` index).
8. **Human Margin Notes & Candid Self-Aware Copy**
   - *Examples:* `mariavasilyeva.com` (toggleable handwritten ink annotations `"More details"`), `kyh.io` (`"call me Kai"`, holiday lights, candid intro).
9. **Tabular Index Numbers (`01`, `02`, `01 / 06`) + Hairline Dividers**
   - *Examples:* `leandropuca.it` (`01 / 10`), `brandonyasin.com` (`01.ART DIRECTION`, crisp 1px hairlines).
10. **Deliberate, Reduced-Motion-Safe Physics & Transitions (`<= 600ms`, One Curve)**
    - *Examples:* `guillaumecolombel.fr` (quality/motion opt-out toggle), `leandropuca.it` (Lenis + GSAP ScrollTrigger + QA-01 font fallback preventing CLS).

---

## 10 Anti-Patterns to Reject Immediately

1. **Huge All-Caps on Every Heading** — SHOUTING every `h2`, `h3`, and card title flattens hierarchy into visual noise.
2. **Fake Figma Frame Labels** — Putting `"Frame: You (UX)"` or `"24px · spacing approved"` boxes around content reads as derivative gimmickry, not craft.
3. **Squiggle Decorations** — Random vector squiggles scattered on empty corners add zero meaning.
4. **Blur-Reveal Word Lists** — Giant blurred skills scrolling into focus look like an AI animation preset and hurt scanning.
5. **Mono `"SECTION LABEL"` Overuse** — Wrapping every small eyebrow, button, nav item, and kicker in uppercase wide-tracked monospace turns clean UI into noisy scaffolding.
6. **Tilted Cards** — Arbitrary `-2deg / +2.4deg` card tilts break alignment rhythm and feel messy.
7. **Floating Action Buttons** — Sticky circular/square mail buttons overlapping mobile text and bottom bars clutter reading.
8. **Glassmorphism** — Frosted translucent cards with white inner glows and blurred halos look dated and reduce contrast.
9. **Purple–Blue Gradients** — Gradient meshes, text fills, and radial color washes scream generic AI template.
10. **Emoji as Icons** — Using `☕`, `👩🏽‍💻`, `🏠`, `✨` in buttons, headings, or footers looks unfinished next to custom typography or bespoke art.

---

## Story, Concept & Experience Rules

1. **One Concept Carried Through Every Section** — Root visual tokens, copy, and interactions in one authentic personal thesis (for Sumit: **press-proof precision** connecting 4 years of physical print/packaging in Nepal & Singapore to coded, Birmingham street-tested inclusive UX).
2. **Person & Trade Origin Visible in 5 Seconds** — Show the person's real face, hand, or physical artifact above the fold alongside plain-English hiring proof (who you help, solo attribution, downloadable CV, and UK work-eligibility clarity). Never ship an empty silhouette or generic stock illustration (stock plants/abstract blobs are worse than no image).
3. **Show How the Idea Sparked** — Frame project rows around `Human Problem -> Proof/Design Decision -> Coded Prototype -> Field Outcome` plus a brief *"Origin spark"* explaining why the idea happened in plain language (avoiding unexplained insider names or acronyms like bare `SUS 76.7` without stakes).
4. **Scoped Environmental Proof, Never Global Sabotage** — Prove accessibility skill inside interactive `[data-lens-stage]` demo sandboxes (click-triggered audio, contrast/glare toggles, `Esc` reset, `prefers-reduced-motion` static fallback) instead of blurring or scrambling the portfolio's own navigation or breaking WCAG AA.
5. **Break Section Rhythm & Provide Jump Navigation** — Never repeat the exact same card-in-card layout more than twice in a row; add an above-the-fold jump index and a static preview/outcome fallback alongside click-to-boot interactive games.

---

## Pre-Ship Review Checklist (Every Page)

- [ ] **Palette & Contrast:** Tinted paper/dark ramp only, single accent per screen (`#C43B1E` tomato on paper / `#E9B23A` mustard on `#1F2A44` navy), zero gradients behind text, all body & UI text `>= 4.5:1` (`axe` 0 serious/critical).
- [ ] **Typography & Sizing:** Strictly 2 global webfonts (`Zodiak` display sentence-case + `Atkinson Hyperlegible` body), `Shantell Sans` restricted solely to 1–2 handwritten `.margin-note` asides per page + `Find Mum`, zero text smaller than `14px` anywhere.
- [ ] **Copy & Anti-Pattern Scan:** Plain, specific, first-person prose containing a fact, number, or decision per sentence; zero buzzwords (`passionate`, `crafting`, `seamless`, `delightful`, `elevate`), zero emoji icons, zero all-caps shouting headlines, zero Figma frames/squiggles/blur-lists/tilted cards/floating buttons.
- [ ] **Layout & Mobile First (`390 / 768 / 1440`):** Mobile hero stacks painted art above text; all tap targets `>= 44px`; `0` horizontal overflow or overlaps.
- [ ] **Hero & Speed Budget:** Clean URLs (`.html` redirected cleanly), painted hero WebP `<= 200 KB`, total homepage transfer `<= 2.5 MB`, `0 B` of Phaser/game code loaded until Play is clicked, Lighthouse mobile Perf `>= 85` / LCP `<= 2.5s`.
- [ ] **Motion & Transitions:** GSAP/Lenis gated on `!prefers-reduced-motion`, hero text rise (`600ms`) + subtle idle, work-card hover `"view"` disc cursor only on cards, 400ms paper-wipe transition (`reduce` uses fades only).
- [ ] **5-Second Stranger Test & Storytelling:** A cold visitor immediately grasps what Sumit does, why his print-to-code background differs, how each idea originated, solo vs team role, CV download, and UK placement eligibility without insider jargon or placeholder silhouettes.
- [ ] **Section Rhythm & Mobile/Scoped-Demo Parity:** Varied section structures (no > 2 identical card blocks in a row, no card-in-card nesting, no empty image slots), any lens/audio demos strictly scoped inside `[data-lens-stage]` with `Esc` reset, and verified on `375px` mobile with inline annotations.
