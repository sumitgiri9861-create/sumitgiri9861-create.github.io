# Sumit Raj Giri — Graphic Art Direction & UX Portfolio

Bespoke **Obsidian Darkroom × Swiss Press Sheet** portfolio, interactive MSc UX monographs, personal studio / Himalayan field index, and 24-plate curated exhibition archive for **Sumit Raj Giri** (Bhaktapur, Nepal × Birmingham, UK).

## Live Site
- **Exhibition Home:** https://sumitgiri9861-create.github.io/
- **MSc UX Case Studies:** https://sumitgiri9861-create.github.io/case-studies.html
- **Full Contact Sheet Archive [24]:** https://sumitgiri9861-create.github.io/archive.html

## Architecture

```text
portfolio/
├── scripts/
│   ├── audit-site.mjs             # 3-page link, orphan, PII & asset audit
│   └── verify-exhibition.mjs      # Multi-viewport headless Chrome CDP, video & interactive test suite
├── site/                          # Self-contained static publish directory (~20 MB)
│   ├── index.html                 # Hero, Curated Wall + Interactive Light Table, Dynamic Island simulator, Personal Studio & Catalog
│   ├── case-studies.html          # MSc UX Studies: Drift (iOS), NX Bus (WCAG 2.2 AA), Dementia Hackathon & 2D/AR/Audio study
│   ├── archive.html               # 24-plate uncropped Contact Sheet & Swiss Ledger
│   ├── styles/exhibition.css      # Obsidian Darkroom & Paper Proof substrate tokens, 12-col Swiss grid, 100dvh viewer
│   ├── scripts/works-data.js      # Curated works, UX personas, Drift screens, credos, video reels & Himalayan plates
│   ├── scripts/exhibition.js      # Draggable Light Table + Loupe, Dynamic Island simulator, Web Audio SFX, 100dvh viewer & drawer
│   └── assets/
│       ├── work/                  # 24 full-res artworks + responsive derivatives in s/
│       ├── ux/                    # Drift, NX Bus WCAG wireframe, and Dementia paper prototype screens
│       ├── personal/              # Dual-ink handwritten marks, portrait, and Pokhara/Ghandruk mountain plates
│       └── video/                 # 4 muted H.264 ambient studio/field loops + poster frames
├── .github/workflows/deploy.yml   # Auto-deploys site/ to GitHub Pages on push to main
├── netlify.toml                   # Netlify deploy & header configuration
└── package.json
```

## Local Development & Verification

```bash
npm run dev            # Serve site/ at http://127.0.0.1:5321
npm run check:audit    # Verify links, 24 full-res works, 0 orphans, 0 remnants, 0 PII hits
npm run check:verify   # Headless Chrome interactive, video & multi-viewport (1440/1024/768/390) checks
```
