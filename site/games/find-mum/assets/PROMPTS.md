# Find Mum Storybook Art Prompts & Provenance

All generated artwork follows the **Paper & Paint Style Bible** so every room, prop, expression, and tablet tile belongs to one hand.

## Mandatory Style Bible Base Prompt
> Hand-painted gouache storybook illustration, visible brush texture and paper grain, slightly wobbly ink outlines, warm limited palette (terracotta, mustard, sage, cream, deep navy shadows), soft window light, flat-ish shading, cosy and gentle, no gradients, no 3D render, no glossy vector, no text, no watermark.

---

## Asset Prompts

- **`style-bible.png` + `site/assets/personal/hero-painted.webp`**
  - *Prompt:* Style Bible + cosy evening living room desk corner looking out a sunlit dusk window with open sketchbook, brass tea mug, potted houseplants, and a wooden tablet showing four simple picture tiles (`#F4EEE3`, `#C43B1E`, `#E9B23A`, `#7C9A7E`, `#1F2A44`).
- **`paper-grain.webp` (512×512 seamless)**
  - *Prompt:* Hand-painted cream watercolor/gouache cold-press paper texture `#F4EEE3` with fine organic fibers, uniform edge-to-edge brightness, zero borders or vignette.
- **`aisha-sheet.png` → `aisha-calm.webp`, `aisha-confused.webp`, `aisha-happy.webp` (600×800 alpha WebP)**
  - *Reference:* `style-bible.png`
  - *Prompt:* Style Bible + Aisha (75, South Asian grandmother, low grey bun, round wireframe glasses, warm mustard cardigan, cream blouse, navy trousers) seated in a terracotta armchair across three expressions side by side on flat cream `#F4EEE3` (calm, mildly puzzled, smiling joyfully). Keyed cleanly with outer ink-boundary flood-fill.
- **`maya-sheet.png` → `maya-call-1.webp`, `maya-call-2.webp` (800×600 WebP)**
  - *Reference:* `style-bible.png`
  - *Prompt:* Style Bible + Maya (early 40s, South Asian woman, wavy dark hair, cosy navy knit jumper with terracotta scarf collar), two head-and-shoulders portraits on warm cream (waving hello with five fingers, laughing warmly).
- **`bg-livingroom.webp` (1600×1000 WebP)**
  - *Reference:* `style-bible.png`
  - *Prompt:* Style Bible + cosy small evening living room, empty sage armchair + wooden side table with tea cup on the left, calm uncluttered cream wall across right two-thirds for the tablet UI, dusk window far right.
- **`tablet.webp` (1000×700 alpha WebP)**
  - *Reference:* `style-bible.png`
  - *Prompt:* Style Bible + handheld tablet seen from lap perspective on flat `#00FF00` green background, deep navy rounded slate bezel (`#1F2A44`), completely blank cream (`#F4EEE3`) interior screen.
- **`tile-{settings,clock,weather,store,notes,news}.webp` (256×256 alpha WebP)**
  - *Reference:* `style-bible.png`
  - *Prompt:* Style Bible + clean 3×2 rounded-square cream app icon grid on `#00FF00` (brass/navy gear, sage analog clock, mustard sun + cloud, terracotta paper bag, yellow doodle sticky note, folded sage newspaper), sliced & keyed to transparent WebP.
- **`tile-{maya,music,calendar}.webp` (256×256 WebP)**
  - *Reference:* `maya-sheet.png` + Grid A ink rounded-square tile frame. Built directly on the extracted Grid A gouache card base (inserting `maya-sheet` face medallion into `tile-maya.webp`, terracotta vinyl record into `tile-music.webp`, and sage-and-mustard desk calendar into `tile-calendar.webp`) after image-gen quota reached hourly limit, guaranteeing 100% identical face and border geometry.
