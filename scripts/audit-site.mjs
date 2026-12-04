#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SITE = path.join(ROOT, 'site');
const PAGES = [
  'index.html',
  'case-studies/index.html',
  'work/index.html',
  'photos/index.html',
  'thanks/index.html',
  '404.html',
  'case-studies/homescreen/index.html',
  'case-studies/navigating-the-city/index.html',
  'case-studies/drift/index.html',
  'case-studies/dissertation/index.html',
  'case-studies/accobus/index.html',
];

const FORBIDDEN_PATTERNS = [
  'elfbar',
  'meloskin',
  '25188494',
  '9861781316',
  'passport',
  'img_6074',
  'img_6075',
  'crimson-hollow',
  'crimson hollow',
  'godsdontbleed',
  "gods don't bleed",
  'yirifi-kumari',
  'yirifi-samurai',
  'yirifi-onboarding',
  'bishwojyoti',
  'sprite-truck',
  'poster-katana',
  'suzuki katana',
  'worldlink-stupa-finish',
  'worldlink-stupa-start',
  'daraz-experience-zone',
  'daraz-mahotsav-qr',
  'gdrive-concept-the-runner',
  'behance-poster-nike-zoomx',
  'pizza-kid-alarm',
  'arna-lager-campaign',
  'drift-intention',
  'bus-settings',
  'bus-stops',
  '80% less frustration',
  '70% of 500k',
  'gillian',
  'bkt ',
  'studio details:',
  'before mid-december 2026',
  'before mid-dec 2026',
  'rello & baeza-yates',
  'rello &amp; baeza-yates',
  'software as a gift',
  'ktm care',
  'vessel',
  'sandesh',
  'yaminesh',
  'harshada',
  'sahas manikanta',
  'containment',
  'sumit-giri-4b048321b',
];

const errors = [];

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const siteFiles = walk(SITE);
const relSite = (p) => path.relative(SITE, p).split(path.sep).join('/');

// 1. Disallowed remnants, leaked demos, old kit files, sensitive strings in filenames
for (const file of siteFiles) {
  const rel = relSite(file);
  const low = rel.toLowerCase();
  if (low.includes('.taste-skill') || FORBIDDEN_PATTERNS.some((pat) => low.includes(pat))) {
    errors.push(`Disallowed or sensitive file inside site/: ${rel}`);
  }
  if (/(^|\/)(starter|demo|gallery)\.html$/.test(low)) {
    errors.push(`Leaked demo HTML inside site/: ${rel}`);
  }
  if (/^assets\/(system|layout|motion|ui|moments)\//.test(low) || /^assets\/system\.(css|js)$/.test(low)) {
    errors.push(`Old unused kit asset left inside site/: ${rel}`);
  }
}

// 2. Count curated full-res artworks
const workFull = siteFiles.filter((f) => /^assets\/work\/[^/]+\.(?:jpg|webp)$/i.test(relSite(f)));
if (workFull.length !== 34) {
  errors.push(`Expected 34 curated high-res artworks in site/assets/work/, found ${workFull.length}`);
}

const referencedAssets = new Set();

function recordLocalRef(token, origin, baseDir = SITE) {
  const cleanRel = token.split('?')[0].split('#')[0];
  if (!cleanRel) return;
  const resolved = cleanRel.startsWith('/') ? path.join(SITE, cleanRel.slice(1)) : path.resolve(baseDir, cleanRel);
  if (!fs.existsSync(resolved)) {
    errors.push(`Broken local reference in ${origin}: ${token}`);
    return;
  }
  const relFromSite = relSite(resolved);
  if (/^assets\/(?:work|ux|personal|video|fonts|cv)\//i.test(relFromSite)) {
    referencedAssets.add(relFromSite);
  }
}

// 3. Parse HTML pages for broken refs, sensitive strings, third-party fonts, and insecure http:// links
for (const page of PAGES) {
  const pagePath = path.join(SITE, page);
  if (!fs.existsSync(pagePath)) {
    errors.push(`Missing HTML page: site/${page}`);
    continue;
  }
  const html = fs.readFileSync(pagePath, 'utf8');
  const lowHtml = html.toLowerCase();

  for (const pat of FORBIDDEN_PATTERNS) {
    if (lowHtml.includes(pat)) {
      errors.push(`Forbidden or sensitive term "${pat}" found in site/${page}`);
    }
  }

  if (/fonts\.g(?:oogleapis|static)\.com/i.test(html)) {
    errors.push(`Third-party Google Fonts reference left in site/${page}; expected self-hosted assets/fonts/`);
  }

  for (const m of html.matchAll(/\bhref="(http:\/\/[^"]+)"/gi)) {
    errors.push(`Insecure http:// href in site/${page}: ${m[1]}`);
  }

  for (const m of html.matchAll(/<img\b([^>]*)>/gi)) {
    const attrs = m[1];
    const altMatch = /\balt="([^"]*)"/i.exec(attrs);
    if (!altMatch || !altMatch[1].trim()) {
      errors.push(`Missing or empty alt text on <img> in site/${page}: <img${attrs.slice(0, 80)}>`);
    }
  }

  for (const m of html.matchAll(/(?:src|href|srcset|poster|data-ux-inspect)="([^"]+)"/gi)) {
    const rawAttr = m[1];
    for (const part of rawAttr.split(',')) {
      const token = part.trim().split(/\s+/)[0];
      if (!token || /^(https?:|mailto:|#|data:)/i.test(token)) continue;
      recordLocalRef(token, `site/${page}`, path.dirname(pagePath));
    }
  }
  for (const m of html.matchAll(/data-bus-wire="([^"]+)"/gi)) {
    recordLocalRef(m[1], `site/${page}`, SITE);
  }
}

// 4. Scan works-data.js + exhibition.js + exhibition.css + find-mum.css for all local asset references and forbidden strings
for (const codeRel of ['scripts/works-data.js', 'scripts/exhibition.js', 'styles/exhibition.css', 'games/find-mum/find-mum.css']) {
  const codePath = path.join(SITE, codeRel);
  if (!fs.existsSync(codePath)) {
    errors.push(`Missing site/${codeRel}`);
    continue;
  }
  const src = fs.readFileSync(codePath, 'utf8');
  const lowSrc = src.toLowerCase();
  for (const pat of FORBIDDEN_PATTERNS) {
    if (lowSrc.includes(pat)) {
      errors.push(`Forbidden or sensitive term "${pat}" found in site/${codeRel}`);
    }
  }
  for (const m of src.matchAll(/(?:\.\.\/)*assets\/(?:work|ux|personal|video|fonts|cv)\/[a-zA-Z0-9_./-]+\.(?:jpg|jpeg|png|webp|mp4|woff2|pdf|svg)/gi)) {
    const token = m[0];
    recordLocalRef(token, `site/${codeRel}`, token.startsWith('../') ? path.dirname(codePath) : SITE);
  }
}

// 5. Ensure zero orphaned files exist in site/assets/{work,ux,personal,video,fonts,cv}/
const managedAssets = siteFiles.filter((f) =>
  /^assets\/(?:work\/(?:s\/)?|ux\/|personal\/|video\/|fonts\/|cv\/)[^/]+\.(?:jpg|jpeg|png|webp|mp4|woff2|pdf|svg)$/i.test(relSite(f))
);
for (const file of managedAssets) {
  const rel = relSite(file);
  if (!referencedAssets.has(rel)) {
    errors.push(`Orphaned asset not referenced in HTML, works-data.js, or CSS/JS: site/${rel}`);
  }
}

if (errors.length) {
  console.error(`AUDIT FAILED (${errors.length} issue${errors.length === 1 ? '' : 's'}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `AUDIT PASS: ${PAGES.length} pages + works-data.js, ${workFull.length} full-res works, ${managedAssets.length} total managed assets referenced (${referencedAssets.size} unique), 0 broken refs, 0 orphans, 0 remnants, 0 PII/forbidden hits.`
);
