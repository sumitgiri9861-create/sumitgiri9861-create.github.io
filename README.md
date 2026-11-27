# Sumit Raj Giri — Graphic Design Portfolio

Static HTML/CSS/ES-module graphic design portfolio built with the Taste Skill (`design-taste-frontend` v2.5.1) editorial system and upgraded with modular stylesheets, interactive scope-to-brief bridging, and a dual Grid/Index monograph archive across **29 selected works**.

## Repository Structure

```text
portfolio/
├── data/portfolio-manifest.json   # Single catalog record of all 29 curated artworks
├── scripts/
│   ├── build-images.py            # Reproducible Pillow pipeline for full-res, responsive & share JPEGs
│   └── audit-site.mjs             # Link, orphan-asset, demo-leak & HTTPS audit script
├── site/                          # Self-contained publish directory (~14 MB)
│   ├── index.html                 # Main portfolio landing page
│   ├── archive.html               # Filterable 29-work Grid/Index monograph & zoom lightbox
│   ├── styles/                    # Extracted page/theme stylesheets (theme.css, home.css, archive.css)
│   ├── scripts/                   # Extracted ES modules (home.js, archive.js)
│   └── assets/                    # Unmodified Taste Skill kit modules + icons + site/assets/work/
├── netlify.toml                   # Netlify deploy & header configuration
└── site/_headers                  # Header rules for Netlify Drop uploads
```

## Taste Skill Kit Rule

Files under `site/assets/` originating from `.agents/skills/taste-skill/assets/` (`system.css`, `system.js`, `layout/*`, `motion/*`, `ui/*`, `icons/icon.css`, `moments/*`) **must remain unmodified** so `gate.mjs` SHA-1 kit integrity (`kit-edited`) continues to pass. Add all custom styling and scripts under `site/styles/` and `site/scripts/`.

## Local Development

```bash
npm run dev
# Open http://127.0.0.1:5321
```

## Adding New Portfolio Works

1. Place the master asset under `source-media/curated/` and add its entry to `data/portfolio-manifest.json`.
2. Regenerate responsive JPEGs cleanly:
   ```bash
   npm run build:images
   ```
3. Add the `<article class="work-item">` entry to `site/archive.html` (and feature it on `site/index.html` if desired).
4. Run the verification suite below before deploying.

## Verification Checks

Run checks sequentially rather than concurrently so headless Chrome CPU timing stays stable:

```bash
npm run check:audit    # Broken local paths, orphaned JPEGs, leaked demo HTML, http:// links
npm run check:copy     # Taste Skill editorial copy lint (service kind)
npm run check:layout   # Multi-viewport geometry & overflow check across 5 sizes
npm run check:perf     # Lighthouse/CDP transfer & Core Web Vitals budget check
npm run check:gate     # Full Taste Skill gate (requires Chrome)
```

Note: `gate.mjs` may write temporary consistency files inside `site/.taste-skill/`. Clean with `rm -rf site/.taste-skill` and re-run `npm run check:audit` before publishing.

## Deployment

- **Live Site (GitHub Pages):** Automatically deployed on pushes to `main` via `.github/workflows/deploy.yml` at `https://sumitgiri9861-create.github.io/`
- **Netlify Drop / CLI / Git:** Root `netlify.toml` and `site/_headers` also support publishing `site/` on Netlify.
- **Firebase Hosting (Free Spark Plan):** Point `firebase.json` `public` directory to `site` (zero credit card required within free tier limits).
