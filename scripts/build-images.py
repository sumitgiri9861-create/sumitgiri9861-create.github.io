#!/usr/bin/env python3
"""Rebuild full-res portfolio JPEGs, responsive derivatives, and share.jpg from source-media/."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "data" / "portfolio-manifest.json"
WORK_DIR = ROOT / "site" / "assets" / "work"
SUB_DIR = WORK_DIR / "s"

CRAFT_LANDSCAPES = {
    "gdrive-print-soaltee-magazine",
    "gdrive-print-hams-bag",
    "gdrive-ooh-sprite-truck",
    "ssd-yirifi-kumari-tee",
    "gdrive-print-bishwojyoti-cards",
}


def save_resized(im: Image.Image, out_path: Path, target_w: int, quality: int) -> tuple[int, int]:
    w, h = im.size
    if w <= target_w:
        resized = im
        nw, nh = w, h
    else:
        nw = target_w
        nh = round(h * target_w / w)
        resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    resized.save(out_path, format="JPEG", quality=quality, optimize=True, progressive=True)
    return nw, nh


def build_images(skip_existing: bool = False) -> None:
    manifest = json.loads(MANIFEST_PATH.read_text())
    items = manifest.get("curated_items", [])
    WORK_DIR.mkdir(parents=True, exist_ok=True)
    SUB_DIR.mkdir(parents=True, exist_ok=True)

    for item in items:
        src = ROOT / item["curated_path"]
        stem = src.stem
        full_out = WORK_DIR / f"{stem}.jpg"

        with Image.open(src) as im:
            rgb = im.convert("RGB")
            w, h = rgb.size
            max_edge = 1920
            scale = min(1.0, max_edge / max(w, h))
            fw, fh = round(w * scale), round(h * scale)
            full_im = rgb if scale == 1.0 else rgb.resize((fw, fh), Image.Resampling.LANCZOS)

            if not (skip_existing and full_out.exists()):
                full_im.save(full_out, format="JPEG", quality=84, optimize=True, progressive=True)

            # Standard grid & archive responsive sizes
            for width, q in ((320, 72), (560, 74)):
                dst = SUB_DIR / f"{stem}-{width}.jpg"
                if not (skip_existing and dst.exists()):
                    save_resized(full_im, dst, width, q)

            # Hero artwork (640w desktop portrait)
            if stem == "gdrive-concept-the-runner":
                dst = SUB_DIR / f"{stem}-640.jpg"
                if not (skip_existing and dst.exists()):
                    save_resized(full_im, dst, 640, 74)

            # Wide campaign card (980w desktop landscape)
            if stem == "gdrive-social-united-grid":
                dst = SUB_DIR / f"{stem}-980.jpg"
                if not (skip_existing and dst.exists()):
                    save_resized(full_im, dst, 980, 72)

            # Sticky #craft full-bleed photo-chapters (740w mobile, 1080w desktop)
            if stem in CRAFT_LANDSCAPES:
                for width, q in ((740, 66), (1080, 66)):
                    dst = SUB_DIR / f"{stem}-{width}.jpg"
                    if not (skip_existing and dst.exists()):
                        save_resized(full_im, dst, width, q)

    print(f"Processed {len(items)} curated works -> {WORK_DIR}")


def build_share_image() -> None:
    shot = ROOT / ".taste-skill" / "shots" / "1440.png"
    out = ROOT / "site" / "share.jpg"
    if not shot.exists():
        raise FileNotFoundError(f"Missing screenshot for OpenGraph crop: {shot}")
    with Image.open(shot) as im:
        rgb = im.convert("RGB")
        crop = rgb.crop((0, 76, 1440, 832))
        share = crop.resize((1200, 630), Image.Resampling.LANCZOS)
        share.save(out, format="JPEG", quality=84, optimize=True, progressive=True)
    print(f"Generated {out} ({os.path.getsize(out) / 1024:.1f} KiB)")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--skip-existing", action="store_true", help="Keep existing JPEG derivatives")
    parser.add_argument("--share", action="store_true", help="Regenerate site/share.jpg from .taste-skill/shots/1440.png")
    args = parser.parse_args()

    build_images(skip_existing=args.skip_existing)
    if args.share:
        build_share_image()


if __name__ == "__main__":
    main()
