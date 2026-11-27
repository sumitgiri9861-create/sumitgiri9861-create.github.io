#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SITE = path.join(ROOT, 'site');
const PAGES = ['index.html', 'archive.html'];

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

// 1. Disallowed build artifacts, leaked kit demos, excluded files
for (const file of siteFiles) {
  const rel = relSite(file);
  const low = rel.toLowerCase();
  if (low.includes('.taste-skill') || low.includes('elfbar')) {
    errors.push(`Disallowed artifact inside site/: ${rel}`);
  }
  if (/(^|\/)(starter|demo|gallery)\.html$/.test(low)) {
    errors.push(`Leaked kit demo HTML inside site/: ${rel}`);
  }
}

// 2. Work directory count
const workFull = siteFiles
  .filter((f) => /^assets\/work\/[^/]+\.jpg$/i.test(relSite(f)));
if (workFull.length !== 29) {
  errors.push(`Expected 29 high-res artworks in site/assets/work/, found ${workFull.length}`);
}

// 3. Parse HTML pages for broken refs, http:// links, and used work images
const referencedWork = new Set();

for (const page of PAGES) {
  const pagePath = path.join(SITE, page);
  if (!fs.existsSync(pagePath)) {
    errors.push(`Missing HTML page: site/${page}`);
    continue;
  }
  const html = fs.readFileSync(pagePath, 'utf8');

  if (html.toLowerCase().includes('elfbar')) {
    errors.push(`Excluded Elfbar reference found in site/${page}`);
  }

  for (const m of html.matchAll(/\bhref="(http:\/\/[^"]+)"/gi)) {
    errors.push(`Insecure http:// href in site/${page}: ${m[1]}`);
  }

  for (const m of html.matchAll(/(?:src|href|srcset|data-full|data-thumb)="([^"]+)"/gi)) {
    const rawAttr = m[1];
    if (rawAttr.startsWith('https://fonts.googleapis.com/')) continue;

    for (const part of rawAttr.split(',')) {
      const token = part.trim().split(/\s+/)[0];
      if (!token || token.startsWith('http://') || token.startsWith('https://') || token.startsWith('mailto:') || token.startsWith('#') || token.startsWith('data:')) {
        continue;
      }
      const cleanRel = token.split('?')[0].split('#')[0];
      if (!cleanRel) continue;

      const resolved = path.resolve(SITE, cleanRel);
      if (!fs.existsSync(resolved)) {
        errors.push(`Broken local reference in site/${page}: ${token}`);
      } else if (cleanRel.startsWith('assets/work/')) {
        referencedWork.add(cleanRel);
      }
    }
  }
}

// 4. Orphan work images check
const allWorkJpgs = siteFiles.filter((f) => /^assets\/work\/(?:s\/)?[^/]+\.jpg$/i.test(relSite(f)));
for (const file of allWorkJpgs) {
  const rel = relSite(file);
  if (!referencedWork.has(rel)) {
    errors.push(`Orphaned work image not referenced in HTML: site/${rel}`);
  }
}

if (errors.length) {
  console.error(`AUDIT FAILED (${errors.length} issue${errors.length === 1 ? '' : 's'}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`AUDIT PASS: ${PAGES.length} pages, ${workFull.length} full-res works, ${allWorkJpgs.length} total work JPEGs referenced, 0 broken refs, 0 orphans, 0 leaked demos.`);
