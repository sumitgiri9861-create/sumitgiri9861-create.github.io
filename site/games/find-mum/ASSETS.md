# Find Mum — 2D Storybook Art Assets Guide

Drop painted 2D storybook layers into `/site/games/find-mum/art/` whenever ready and wire them in `index.js` without changing the dialog layout or ARIA structure.

## Art Direction
- Hand-painted 2D storybook style: flat organic silhouettes, subtle dry-brush texture, warm dusk/golden rim light matching `--sky` (`#6CC4FF`) and `--sun` (`#FFD23F`), and respectful portrait framing for Maya and Aisha.

## 3 Parallax Background Layers (`viewBox 800×320`)
| Filename | Purpose | Recommended Size | Notes |
|---|---|---|---|
| `bg-layer-sky.webp` | Far evening gradient sky + warm moon rim light | `1600×640` (max `60 KB`) | Slowest parallax (`0.2x`), static when `data-motion="reduce"` |
| `bg-layer-bristol.webp` | Midground soft Bristol rooftops silhouette | `1600×640` (max `50 KB`) | Transparent PNG/WebP (`0.5x`) |
| `bg-layer-table.webp` | Foreground warm wooden table edge + mug | `1600×640` (max `50 KB`) | Fastest parallax (`0.85x`) |

## Character Sprites (Transparent WebP/PNG)
| Filename | Character | Recommended Size |
|---|---|---|
| `char-maya.webp` | Maya (daughter, warm sweater) | `240×240` |
| `char-aisha.webp` | Aisha (75, warm smile, hero) | `240×240` |

## Tablet Tile Thumbnails (`1:1` Square Cards)
| Filename | Used In | Recommended Size |
|---|---|---|
| `tile-maya-call.webp` | Missions 1 & 3 | `256×256` |
| `tile-family-trip.webp` | Missions 2 & 3 | `256×256` |
| `tile-grandkids.webp` | Mission 3 locked family strip | `256×256` |
