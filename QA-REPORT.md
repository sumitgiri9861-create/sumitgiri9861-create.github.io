# QA report: feature/round-2 (28 Nov 2026)

Run locally against `site/` served on :5321 with Chromium 1148 (Playwright 1.49). Not yet run on a Netlify deploy preview.

## Passed
- **Smoke, 11 pages x 390px and 1440px:** status 200, zero console errors, no horizontal scroll (`tests/qa.mjs`).
- **axe (serious/critical):** 0 on all 22 page/viewport combinations.
- **Links:** 55 internal links scanned, 0 broken (linkinator).
- **Motion toggle:** switches `html[data-motion]` and persists after reload.
- **Games:** all five case-study games open from the keyboard (Enter) and show intro + "Skip to insight" with no console errors (`tests/games.mjs`). Match the Palette is launched from the home page.
- **EXIF/GPS:** no EXIF/GPS markers found in `site/assets` images.
- **Breakpoints:** consolidated from 13 to 2 media widths (600, 900); JS phone check is now 900.

## Fixed this pass
- Layout shift on /case-studies (mobile CLS 0.385 -> 0.000): space reserved for JS-rendered cards.
- Case-study page CLS: font preloads added to all five pages.
- Heading order on /case-studies (added visually hidden h2); home brush-signoff image aspect ratio.

## Lighthouse (local, simulated Slow 4G mobile)
| Page | Mobile perf / a11y / BP / SEO | Mobile LCP | Desktop perf |
|---|---|---|---|
| / | 90 / 100 / 96 / 100 | 2.9 s | 100 |
| /case-studies.html | 86 / 98 -> fixed / 100 / 100 | 3.5 s | 99 |
| /work.html | 94 / 100 / 100 / 100 | 2.4 s | 99 |
| /case-studies/homescreen/ | 92 / 100 / 100 / 100 | 2.7 s | 98 |

Home transfer ~0.63 MB (budget 1.5 MB). **Open:** mobile LCP on / and /case-studies.html is above the 2.5 s target; /case-studies.html LCP is a JS-rendered card image (render the first card in static HTML to fix). Scores above are before the last heading and aspect-ratio fixes.

## Not done: needs Sumit, a device or the live deploy
- Real iPhone/Android, Safari, Firefox, VoiceOver, forced-colors and 200%/400% zoom passes.
- Live Netlify form test with every field filled, plus the Netlify email notification to Gmail (dashboard step), then delete old test submissions.
- securityheaders.com / Observatory grade (needs the deployed URL). CSP still allows `style-src 'unsafe-inline'`.
- `gitleaks` is not installed here; a pattern grep for keys found nothing.
- Visual-regression baselines and Lighthouse CI budgets are not set up.
- Game art is still placeholder; Sumit's painted assets are [Verify].
- Public CV PDF still contains a phone number: export a web version without it.
- Redirects currently send `/work` -> `/work.html` (the brief asked for the reverse); canonical and sitemap use `.html`, so there is no duplicate-content issue, but confirm you want it this way.
- Copy placeholders and [Verify] facts (hike/stargazing claims, accessibility sentence, F1 poster captions, participant/teammate consent, stock-photo licences, Rello & Bigham citation) are Sumit's to confirm.
