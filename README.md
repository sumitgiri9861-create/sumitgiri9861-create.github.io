# Sumit Raj Giri — Graphic Design Portfolio

Bespoke **Obsidian Darkroom × Swiss Press Sheet** portfolio and 29-work exhibition archive for graphic designer **Sumit Raj Giri** (Bhaktapur, Nepal).

## Live Site
- **Portfolio Home:** https://sumitgiri9861-create.github.io/
- **Full Contact Sheet Archive:** https://sumitgiri9861-create.github.io/archive.html

## Architecture

```text
portfolio/
├── data/portfolio-manifest.json   # Verified catalog record of all 29 curated artworks
├── scripts/
│   ├── build-images.py            # Reproducible Pillow pipeline for full-res, responsive & share JPEGs
│   ├── audit-site.mjs             # Zero-broken-ref, zero-orphan, HTTPS & hygiene audit
│   └── verify-exhibition.mjs      # Multi-viewport headless Chrome CDP + screenshot test suite
├── site/                          # Self-contained static publish directory
│   ├── index.html                 # Monumental Masthead, Asymmetric Wall, Kinetic Reel, Ledger & Colophon
│   ├── archive.html               # 29-plate uncropped Contact Sheet & Swiss Ledger
│   ├── styles/exhibition.css      # Darkroom & Paper Proof tokens, 12-col Swiss lattice, 100dvh viewer
│   ├── scripts/works-data.js      # Single-source artwork specs, dimensions, safelight RGB & spot-ink keys
│   ├── scripts/exhibition.js      # Interactive stage, drag reel, cursor plate, 100dvh viewer & brief drawer
│   └── assets/work/               # 29 high-res plates + responsive derivatives in s/
├── .github/workflows/deploy.yml   # Auto-deploys site/ to GitHub Pages on push to main
├── netlify.toml                   # Netlify deploy & header configuration
└── package.json
```

## Local Development & Verification

```bash
npm run dev            # Serve site/ at http://127.0.0.1:5321
npm run check:audit    # Verify links, 29 full-res plates, 0 orphan JPEGs, 0 insecure http:// links
npm run check:verify   # Headless Chrome interactive + multi-viewport overflow & screenshot checks
```

## Adding New Works

1. Add the high-resolution image under `source-media/curated/` and record it in `data/portfolio-manifest.json`.
2. Regenerate derivatives via `npm run build:images`.
3. Add its entry to `site/scripts/works-data.js` (and optionally feature it on `site/index.html`).
4. Run `npm run check:audit && npm run check:verify`.
