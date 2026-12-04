# Handover: sumitgiri.com.np (for Antigravity or any coding agent)

Paste this whole file into the agent as its first message, or point it at this file in the repo.
Last updated: 2026-12-04. It replaces `CLAUDE_HANDOVER.md`, which describes the older "Paper & Paint" and Phaser version.

## 0. Which model to pick in Antigravity

**Setup:** Antigravity's own model (Neon) is the orchestrator. It hands small, well-scoped tasks to Claude Haiku agents, so the work is split across two credit limits instead of draining one.

- **Neon (orchestrator):**
  - Plans the work and owns design and copy decisions.
  - Edits shared files: `exhibition.css`, `exhibition.js` and `index.html`.
  - Reviews every agent's diff before it's kept.
- **Haiku agents:** one narrow job each, with a clear brief listing the files it may touch and what "done" looks like. Good jobs for them:
  - overflow and contrast sweeps at 375, 768, 1024 and 1440 px
  - running `test:qa`, `test:lens` and `test:games` and reporting failures
  - small CSS fixes appended to the end of a stylesheet
  - data edits in `works-data.js`
  - image conversion
- **Haiku rules:** don't give two agents the same file at the same time.
- **Shipping:** Neon and the Haiku agents may all commit, push to GitHub and deploy to the website. Whoever ships follows this checklist:
  1. Run `test:qa`, `test:lens` and `test:games` until all three pass, and check that `grep -rn 'sumit\.giri' site` prints nothing.
  2. Commit only your own files. Run `git pull --rebase` before pushing, then `git push backup main && git push origin main`. Never force-push.
  3. Do a draft deploy first. It's free. Run Lighthouse on it, and every score must be 95 or higher.
  4. Do one production deploy per batch of work, not one per small fix. The account is on Netlify's legacy Free plan (checked 4 Dec 2026), so CLI deploys don't use credits. The monthly limits are 100 GB bandwidth, 300 build minutes and 100 form submissions.
  5. Only one agent deploys at a time. Say in the shared notes when you start and when you finish.

Read these before any design or copy change:
- The taste and checklist skill in `.agent/skills/awwwards-taste/SKILL.md`, which is mirrored in `.agents/skills/`.
- The rules in sections 3 to 5 below.

## 1. What this is

This is Sumit Raj Giri's UX portfolio. Sumit is a UX and graphic designer and researcher in Bristol, doing an MSc in UX at Birmingham City University. He is open to work: a 20-week UK UX placement from January 2027.

- **Stack:** static HTML, CSS and vanilla JS, with vendored GSAP, ScrollTrigger and Lenis in `site/scripts/vendor/`. There is no build step and no framework.
- **Publish folder:** `site/`.
- **Hosting:** Netlify, site `warm-mochi-10d626`, at https://sumitgiri.com.np. The site id is in `.netlify/state.json`.
- **Git:** work on `main`.
  - `origin`: https://github.com/sumitgiri9861-create/sumitgiri9861-create.github.io.git
  - `backup`: https://github.com/sumitgiri9861-create/portfolio-backup.git

## 2. Where things are

| Area | Files |
|---|---|
| Home page | `site/index.html`, plus `site/scripts/home-v4.js` (deck stack, intro, focus list, grey-to-colour photo, grow-in reveals) |
| Shared JS | `site/scripts/exhibition.js`, an ES module: menu, Lenis driven by the GSAP ticker, hero "moon" scroll timeline, work gallery `render()`, contact form, game launcher |
| Styles | `site/styles/exhibition.css`, which is the whole site. Newer rules are appended at the end, so check the end of the file before overriding anything. |
| Cursor | `site/scripts/cursor.js`: a white dot with a trail that turns blue over light backgrounds. Fine pointers only. It switches off under forced-colors or prefers-contrast: more. |
| Lens demo | `site/scripts/lens.js` ("See it their way" on home) |
| Work gallery data | `site/scripts/works-data.js` (`WORKS` array; order = display order in the "All" view). Images in `site/assets/work/` + thumbs in `site/assets/work/s/` (`-320`, `-560` webp). `scripts/build-images.py` makes them. |
| Case studies | `site/case-studies/<slug>/index.html`, where slug is one of homescreen, navigating-the-city, drift, dissertation or accobus. The index is `site/case-studies/index.html`. |
| Mini-games | `site/scripts/games/*.js` (find-mum, stop-scrolling, catch-126, which-way, too-much-talking, match-palette) + `game-host.js` + `site/styles/games.css` (lazy-loaded on first launch). Inline-SVG cartoon scenes. API: `launchPortfolioGame(id, trigger)` and `data-game-launch="<id>"` buttons. |
| Other pages | `site/work/`, `site/photos/`, `site/thanks/`, `site/404.html` |
| Headers | `site/_headers` and `netlify.toml`. Keep the two in sync. The CSP is strict: `script-src 'self'`, so there are no inline scripts and no CDNs. The `Speculation-Rules` header points to `site/speculation-rules.json` and prerenders a link when you hover it. |
| Fonts | `site/assets/fonts/`. Anton is a subset woff2 (`anton-400.woff2`), preloaded on every page. The body font is Atkinson Hyperlegible. |
| Contact form | A Netlify Form named `contact` on the home page, posted with fetch by `exhibition.js`. A Netlify email notification sends new submissions to Sumit's Gmail. |

## 3. Rules Sumit cares about

- **Voice:** plain, human, lightly playful. UK English, no swearing, no em dashes in prose, nothing that sounds AI-written. Don't mention visas anywhere.
- **Role line:** "UX & graphic designer / researcher", Bristol, UK. The hero says "Open to work".
- **Facts only.** Never invent numbers, clients or results. Keep these exactly:
  - Homescreen+ came 2nd in the BCU Dementia Design Challenge, with a team of 4.
  - Navigating the City: 18 walks, 6 walkers, audio-only averaged 3.83 errors per walk.
  - AccoBus: SUS 76.7, tested by 6 students in Maze. They were students, not riders.
  - Drift: survey of 20 people and 4 interviews.
  - The dissertation has no results yet.
  - There are 35 print pieces.
- **Contact email:** `sumitgiri9861@gmail.com`. There is no dot between "sumit" and "giri", so grep `site/` for `sumit\.giri` before every deploy.
- **Accessibility:** axe must stay clean. Every control needs a visible focus ring and should be at least 44 px. Respect `prefers-reduced-motion` and `html[data-motion="reduce"]`. Never cause horizontal scroll at 320 px.
- **Code:** don't rename classes, ids or links. Keep headings short, because the home page uses huge Anton type.

## 4. Run and test

```bash
cd site && python3 -m http.server 5321 --bind 127.0.0.1    # keep running in a second terminal
npm run -s test:qa      # all pages x mobile/desktop: axe, no h-scroll, no console errors
npm run -s test:lens    # lens demo
npm run -s test:games   # every mini-game opens, errors []
BASE=https://<draft-url> npm run -s test:lh   # Lighthouse, keep every score >= 95
```

## 5. Ship (Netlify legacy Free plan: 100 GB bandwidth, 300 build minutes and 100 form submissions a month)

Test on a free draft deploy first, then do one production deploy per batch of changes. Check usage with `npx netlify-cli api listAccountsForUser` (look at `capabilities`).

```bash
grep -rn 'sumit\.giri' site    # must print nothing
R=/tmp/portfolio-release; rm -rf $R; mkdir -p $R; git archive HEAD site | tar -x -C $R
npx --yes netlify-cli deploy --dir $R/site --alias draft --json   # free draft URL
BASE=<draft url> npm run -s test:lh
npx --yes netlify-cli deploy --dir $R/site --prod
git push backup main && git push origin main
```

Commit before exporting, because `git archive HEAD` only ships committed files. Don't commit these local work-in-progress files unless Sumit asks: `scripts/audit-site.mjs`, `site/assets/ux/accobus-tablet.webp`, `site/favicon.svg`, `site/assets/audio/`, `.claude/`, `.planning/`.

## 6. Open items as of this handover

- **CV:** a new CV in the site's style is being built in `cv/`, with `cv/cv.html` producing `cv/Sumit-Raj-Giri-CV.pdf`. Once Sumit approves it, copy it over `site/assets/cv/Sumit-Raj-Giri-CV.pdf`.
- **WorldLink and extra Tattva jaggery posters:** they aren't on Sumit's public Behance, so he needs to send the files. Then add them to `works-data.js` and `site/assets/work/`.
- **"Alpha Gaming Buds":** mapped to the Elephu Gaming Buds poster, the only gaming-buds piece. Confirm with Sumit.
- **`scripts/audit-site.mjs`:** still expects 34 full-size work images, but there are now 35. It isn't committed, so update it only if Sumit wants that.
- **Homescreen+ "3 of 5 testers missed HOME at the top":** this claim is on the home page and in lens.js, but the case study doesn't document it. Ask Sumit for the source.
- **Hosting:** stay on Netlify. GitHub Pages can't run the contact form or set the CSP and other headers. Note that `origin` is a `github.io` repo, so GitHub Pages may also be serving an old copy of the site.

## 7. Latest session (4 Dec 2026), where it stopped

- **Done and pushed:** one-page CV live; Find Mum inside the Homescreen+ card; plainer FAQ and game lines; lens tablet restyled to the site; motion tuned (Lenis lerp 0.14, hero scrub 0.45, no blur on the hero reveal or focus list, cursor trail 5, springy button presses); Canva deck insights summarised into the Homescreen+ and Drift case studies with one paper sketch each.
- **Canva decks** (Sumit's account): Homescreen+ = "Home Screen Plus" (DAHBNe8CkIU). Drift = "CMP7217 | VID (Group 6))" (DAHI69zvfKI), "CMP7215 Human-Centred Design (Group 6)" (DAHIbn0Tskw), mid-point "CMP7217 | Birmingham City University (Group 6))" (DAHEsrsnKmE), "Discovery Phase Presentation" (DAHAvSCBAv8). "AR VR" (DAHRbhfohK8, 53 slides) is a separate project, VESSEL (Meta Quest VR sandbox, Unity, survey n=20, interviews n=4, usability test n=4, SUS 80.2), with no page on the site yet. Ask Sumit before adding it. Sumit's rule: summarise the decks and use a few screens only, never whole slides, and keep the page structure.
- **Open questions for Sumit:** VESSEL page yes or no; deck says 70% on one slide and 75% on another for attention drift; Drift Level 4 is "optional, user-defined" in one deck; "Alpha Gaming Buds" = Elephu poster?; WorldLink and extra Tattva files.
- **In progress when this was written:** a helper was restyling the Find Mum and Stop Scrolling game screens (site/scripts/games/find-mum.js, stop-scrolling.js, site/styles/games.css) to match the hi-fi designs. If those files show uncommitted changes, test with `npm run -s test:games` and check both games at 375 px before committing.
- **Images are now Antigravity's job, using Nano Banana** (Sumit's call). The two sketches already done this way: `site/assets/ux/homescreen-lofi-home.webp` and `drift-lofi-sketches.webp` (cleaned from photos of Sumit's paper sketches; captions say "photo cleaned up, drawing unchanged"). Rules for any new image: start from Sumit's real sketch, screen or photo; keep every label, layout and word exactly; no invented UI or people; say in the caption when an image was cleaned or redrawn; save as webp (quality about 80) in `site/assets/ux/` with real width and height attributes. Sources: Canva decks listed above (export PNG pages, crop to the artefact, never put whole slides on the site).
- **Not done:** LinkedIn profile research (Chrome "Browser 2" window wasn't rendering); plain-voice pass on Navigating the City, AccoBus and the dissertation; VESSEL page (needs Sumit's yes).
