#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const SITE = path.join(ROOT, 'site');
const SHOTS = path.join(ROOT, '.taste-skill', 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.json': 'application/json',
};

const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

const capturedPosts = [];

const srv = http.createServer((req, res) => {
  if (req.method === 'POST') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      capturedPosts.push(Buffer.concat(chunks).toString('utf8'));
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS });
      res.end('OK');
    });
    return;
  }
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const fp = path.join(SITE, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404, SECURITY_HEADERS);
    res.end('Not found');
    return;
  }
  const stat = fs.statSync(fp);
  const ext = path.extname(fp).toLowerCase();
  const ctype = MIME[ext] || 'application/octet-stream';
  const range = req.headers.range;
  if (range && ext === '.mp4') {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m) {
      const start = m[1] ? parseInt(m[1], 10) : 0;
      const end = m[2] ? parseInt(m[2], 10) : stat.size - 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(end - start + 1),
        'Content-Type': ctype,
        ...SECURITY_HEADERS,
      });
      fs.createReadStream(fp, { start, end }).pipe(res);
      return;
    }
  }
  res.writeHead(200, {
    'Content-Type': ctype,
    'Content-Length': String(stat.size),
    'Accept-Ranges': 'bytes',
    ...SECURITY_HEADERS,
  });
  fs.createReadStream(fp).pipe(res);
});

await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const port = srv.address().port;
const base = `http://127.0.0.1:${port}`;

const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-exhibit-'));
const chrome = spawn(
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${prof}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--use-angle=swiftshader',
    '--window-size=1440,900',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] }
);

let wsUrl = '';
await new Promise((resolve, reject) => {
  const to = setTimeout(() => reject(new Error('Chrome startup timeout')), 15000);
  chrome.stderr.on('data', (d) => {
    const m = String(d).match(/ws:\/\/[^\s]+/);
    if (m) {
      wsUrl = m[0];
      clearTimeout(to);
      resolve();
    }
  });
});

const targets = await (await fetch(wsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/.*/, '/json/list'))).json();
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));

let msgId = 0;
const pending = new Map();
const consoleErrors = [];
const failedReqs = [];

ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    consoleErrors.push(msg.params.exceptionDetails.text);
  } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    consoleErrors.push(msg.params.args.map((a) => a.value || a.description).join(' '));
  } else if (msg.method === 'Network.responseReceived' && msg.params.response.status >= 400 && msg.params.response.url.startsWith(base)) {
    failedReqs.push(`${msg.params.response.status} ${msg.params.response.url}`);
  }
});

const call = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

await call('Page.enable');
await call('Runtime.enable');
await call('Network.enable');

const evalJs = async (expression) => {
  const r = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result?.value;
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const nav = async (url) => {
  const loaded = new Promise((resolve) => {
    const fn = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.method === 'Page.loadEventFired') {
        ws.removeEventListener('message', fn);
        resolve();
      }
    };
    ws.addEventListener('message', fn);
  });
  await call('Page.navigate', { url });
  await loaded;
  await wait(450);
};

const setViewport = async (width, height, mobile = false) => {
  await call('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
  });
  await wait(200);
};

const snap = async (filename) => {
  const { data } = await call('Page.captureScreenshot', { format: 'png' });
  const out = path.join(SHOTS, filename);
  fs.writeFileSync(out, Buffer.from(data, 'base64'));
  console.log(`Captured ${path.relative(ROOT, out)}`);
};

try {
  // 1. Desktop 1440x900 Home Checks & Screenshots
  await setViewport(1440, 900, false);
  await nav(`${base}/index.html`);

  const homeState = await evalJs(`(async () => {
    const clock = document.querySelector('[data-studio-clock]')?.textContent || '';
    const heroImg = document.getElementById('hero-plate-img');
    const heroBefore = document.getElementById('hero-title')?.textContent;
    const heroSrcBefore = heroImg?.currentSrc || heroImg?.src || '';
    document.querySelector('[data-hero-select="f1-leclerc"]').click();
    await new Promise((r) => setTimeout(r, 200));
    const heroAfter = document.getElementById('hero-title')?.textContent;
    const heroSrcAfter = heroImg?.currentSrc || heroImg?.src || '';
    document.querySelector('[data-hero-select="valentines-rotary"]').click();
    await new Promise((r) => setTimeout(r, 150));

    const cvHref = document.querySelector('a[href*="Sumit-Raj-Giri-CV.pdf"]')?.getAttribute('href') || '';
    const cvStatus = cvHref ? (await fetch(cvHref)).status : 0;
    const formEl = document.getElementById('brief-form');
    const netlifyFormOk = formEl?.hasAttribute('data-netlify') && Boolean(formEl?.querySelector('input[name="email"]'));

    const overflow = document.documentElement.scrollWidth > window.innerWidth;
    const sw = document.documentElement.scrollWidth;
    const iw = window.innerWidth;

    document.querySelector('[data-cat-btn="posters"]').click();
    const countPosters = document.getElementById('catalog-count')?.textContent;
    document.querySelector('[data-cat-btn="all"]').click();
    document.querySelector('[data-mode-btn="sheet"]').click();
    const modeSheet = document.getElementById('catalog-list')?.dataset.mode;
    document.querySelector('[data-mode-btn="ledger"]').click();
    const modeLedger = document.getElementById('catalog-list')?.dataset.mode;

    const sfxBtn = document.querySelector('[data-sfx-toggle]');
    sfxBtn.click();
    const sfxOn = sfxBtn.getAttribute('aria-pressed');
    sfxBtn.click();

    document.getElementById('brief-toggle-btn').click();
    const briefOpen = document.getElementById('brief-drawer')?.hidden === false;
    document.getElementById('brief-toggle-btn').click();

    document.querySelector('[data-menu-open]').click();
    const menuOpen = document.getElementById('menu-overlay')?.dataset.open === 'true';
    document.querySelector('[data-menu-close]').click();

    return { clock, heroBefore, heroAfter, heroSrcChanged: heroSrcBefore !== heroSrcAfter, cvStatus, netlifyFormOk, overflow, sw, iw, countPosters, modeSheet, modeLedger, sfxOn, briefOpen, menuOpen };
  })()`);
  console.log('HOME 1440:', JSON.stringify(homeState));
  if (!homeState.clock.includes('+05:45')) throw new Error('Studio clock missing +05:45');
  if (homeState.heroBefore !== 'Check In On Your Loved Ones') throw new Error(`Unexpected heroBefore: ${homeState.heroBefore}`);
  if (homeState.heroAfter !== 'Charles Leclerc × Scuderia Ferrari') throw new Error(`Hero selector failed: ${homeState.heroAfter}`);
  if (!homeState.heroSrcChanged) throw new Error('Hero plate currentSrc did not change after clearing/updating WebP source');
  if (homeState.cvStatus !== 200 || !homeState.netlifyFormOk) throw new Error(`Recruiter CV or Netlify form failed: ${JSON.stringify(homeState)}`);
  if (homeState.overflow) throw new Error(`Horizontal overflow at 1440px: ${homeState.sw} > ${homeState.iw}`);
  if (homeState.countPosters !== 'SHOWING 11 OF 24') throw new Error(`Filter failed: ${homeState.countPosters}`);
  if (homeState.modeSheet !== 'sheet' || homeState.modeLedger !== 'ledger') throw new Error('Mode switch failed');
  if (homeState.sfxOn !== 'true') throw new Error('SFX toggle failed');
  if (!homeState.briefOpen || !homeState.menuOpen) throw new Error('Menu or Brief drawer toggle failed');

  await snap('v4-home-1440.png');

  // End-to-end contact form test (anchor auto-open + Netlify POST serialization under strict CSP)
  const formTest = await evalJs(`(async () => {
    document.querySelector('a[href="#contact"]')?.click();
    const drawerOpenFromCta = document.getElementById('brief-drawer')?.hidden === false;
    document.getElementById('bf-name').value = 'Test Recruiter';
    document.getElementById('bf-email').value = 'recruiter@example.com';
    document.getElementById('bf-notes').value = 'UX role inquiry';
    document.getElementById('brief-form').requestSubmit();
    await new Promise((r) => setTimeout(r, 300));
    const statusText = document.getElementById('brief-status')?.textContent || '';
    document.getElementById('brief-toggle-btn').click();
    window.scrollTo({ top: 0, behavior: 'instant' });
    return { drawerOpenFromCta, statusText };
  })()`);
  const lastPost = new URLSearchParams(capturedPosts[capturedPosts.length - 1] || '');
  console.log('CONTACT FORM E2E:', JSON.stringify({ ...formTest, formName: lastPost.get('form-name'), name: lastPost.get('name'), email: lastPost.get('email') }));
  if (!formTest.drawerOpenFromCta || !formTest.statusText.includes('Sent — thank you')) {
    throw new Error(`Contact form UI failed: ${JSON.stringify(formTest)}`);
  }
  if (lastPost.get('form-name') !== 'contact' || lastPost.get('name') !== 'Test Recruiter' || lastPost.get('email') !== 'recruiter@example.com' || lastPost.get('notes') !== 'UX role inquiry') {
    throw new Error(`Contact form payload mismatch: ${capturedPosts[capturedPosts.length - 1]}`);
  }

  // Interactive Light Table check & screenshot
  await evalJs(`(() => { const el = document.getElementById('exhibition'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 48, behavior: 'instant' }); document.querySelector('[data-wall-mode="desk"]').click(); })()`);
  await wait(500);
  const deskState = await evalJs(`(() => {
    const wrapHidden = document.getElementById('light-table-wrap')?.hidden;
    const cards = document.querySelectorAll('#light-table-stage .desk-card').length;
    document.getElementById('lt-tidy-btn')?.click();
    document.getElementById('lt-shuffle-btn')?.click();
    const loupeBtn = document.getElementById('lt-loupe-btn');
    loupeBtn?.click();
    const loupeOn = loupeBtn?.getAttribute('aria-pressed');
    return { wrapHidden, cards, loupeOn };
  })()`);
  console.log('LIGHT TABLE:', JSON.stringify(deskState));
  if (deskState.wrapHidden !== false || deskState.cards !== 12 || deskState.loupeOn !== 'true') {
    throw new Error(`Light table failed: ${JSON.stringify(deskState)}`);
  }
  await snap('v3-lighttable-1440.png');
  await evalJs(`document.querySelector('[data-wall-mode="wall"]').click();`);
  await wait(250);

  // Interactive Dynamic Island simulator check & screenshot
  await evalJs(`(() => { const el = document.querySelector('#ux-teaser .ux-stage') || document.getElementById('ux-teaser'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: 'instant' }); document.querySelector('#ux-teaser [data-island-lvl="L3"]').click(); })()`);
  await wait(450);
  const uxTeaserState = await evalJs(`(() => {
    const badge = document.querySelector('#ux-teaser [data-island-badge]')?.textContent;
    const mode = document.querySelector('#ux-teaser [data-island-pill]')?.dataset.mode;
    return { badge, mode };
  })()`);
  console.log('UX TEASER L3:', JSON.stringify(uxTeaserState));
  if (uxTeaserState.badge !== '3m boundary' || uxTeaserState.mode !== 'expanded') {
    throw new Error(`Dynamic Island simulator failed: ${JSON.stringify(uxTeaserState)}`);
  }
  await snap('v4-ux-1440.png');

  // Personal Studio, Credo tabs, Videos & Field Note viewer check
  await evalJs(`(() => { const el = document.getElementById('beyond-desk'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 48, behavior: 'instant' }); document.querySelector('[data-credo-tab="ux"]').click(); })()`);
  await wait(450);
  const personalState = await evalJs(`(async () => {
    const heading = document.getElementById('credo-heading')?.textContent;
    const vids = [...document.querySelectorAll('[data-video-reel] video')];
    for (const v of vids) {
      if (v.readyState < 1) {
        v.preload = 'metadata';
        v.load();
      }
    }
    await new Promise((r) => setTimeout(r, 700));
    const videoMeta = vids.map((v) => ({ src: v.querySelector('source')?.getAttribute('src'), rs: v.readyState, vw: v.videoWidth }));
    return { heading, videoMeta };
  })()`);
  console.log('PERSONAL STUDIO:', JSON.stringify(personalState));
  if (!personalState.heading?.includes('Autonomy')) throw new Error(`Credo switch failed: ${personalState.heading}`);
  if (personalState.videoMeta.length !== 3 || personalState.videoMeta.some((v) => v.rs < 1 || v.vw <= 0)) {
    throw new Error(`Video metadata failed: ${JSON.stringify(personalState.videoMeta)}`);
  }
  await snap('v4-personal-1440.png');

  // Scroll to ambient video reels + Himalayan Field Index
  await evalJs(`(() => { const el = document.querySelector('[data-video-reel]'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: 'instant' }); })()`);
  await wait(550);
  await snap('v4-videos-field-1440.png');

  // Test Field Note click opening Darkroom Viewer cleanly
  const fieldViewer = await evalJs(`(() => {
    document.querySelector('[data-field-id="field-machapuchare-glow"]').click();
    const dlg = document.getElementById('darkroom-viewer');
    const title = document.getElementById('viewer-title')?.textContent;
    const open = dlg.open;
    document.getElementById('viewer-close-btn').click();
    return { open, title };
  })()`);
  console.log('FIELD VIEWER:', JSON.stringify(fieldViewer));
  if (!fieldViewer.open || fieldViewer.title !== 'Machapuchare First Light') {
    throw new Error(`Field note viewer failed: ${JSON.stringify(fieldViewer)}`);
  }

  // Scroll back top instantly & capture Paper Proof shot
  await evalJs(`window.scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('[data-substrate-toggle]').click();`);
  await wait(450);
  const subPaper = await evalJs(`document.documentElement.dataset.substrate`);
  if (subPaper !== 'paper') throw new Error('Paper mode toggle failed');
  await snap('v4-paper-1440.png');
  await evalJs(`document.querySelector('[data-substrate-toggle]').click();`);
  await wait(200);

  // 2. Responsive checks on index.html (1024, 768, 390)
  for (const [w, h, mob] of [[1024, 768, false], [768, 1024, true], [390, 844, true]]) {
    await setViewport(w, h, mob);
    await evalJs(`window.scrollTo({ top: 0, behavior: 'instant' })`);
    await wait(250);
    const m = await evalJs(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`);
    console.log(`INDEX VIEWPORT ${w}x${h}: scrollWidth=${m.sw} innerWidth=${m.iw}`);
    if (m.sw > w || m.iw !== w) throw new Error(`Index overflow at ${w}x${h}: scrollWidth=${m.sw}, innerWidth=${m.iw}`);
    if (w === 390) await snap('v4-home-390.png');
  }

  // 3. UX Case Studies page (case-studies.html) at 1440x900 & 390x844
  await setViewport(1440, 900, false);
  await nav(`${base}/case-studies.html`);
  const csState = await evalJs(`(() => {
    const sw = document.documentElement.scrollWidth;
    const iw = window.innerWidth;
    document.querySelector('[data-dstep="5"]')?.click();
    const driftTitle = document.getElementById('drift-step-title')?.textContent;
    document.querySelector('[data-p-id="amara"]')?.click();
    const personaBadge = document.getElementById('bus-p-badge')?.textContent;
    const busSrcAfterPersona = document.getElementById('bus-wire-img')?.getAttribute('src');
    document.querySelector('[data-bus-wire="assets/ux/bus-settings.jpg"]')?.click();
    const busSrcAfterWire = document.getElementById('bus-wire-img')?.getAttribute('src');
    document.querySelector('[data-ux-inspect]')?.click();
    const uxDlgOpen = document.getElementById('darkroom-viewer')?.open;
    document.getElementById('viewer-close-btn')?.click();
    return { sw, iw, driftTitle, personaBadge, busSrcAfterPersona, busSrcAfterWire, uxDlgOpen };
  })()`);
  console.log('CASE STUDIES 1440:', JSON.stringify(csState));
  if (csState.sw > csState.iw) throw new Error(`Case Studies 1440 overflow: ${csState.sw} > ${csState.iw}`);
  if (csState.driftTitle !== '06 · Support Strength (L1/L2)') throw new Error(`Drift stepper failed: ${csState.driftTitle}`);
  if (!csState.personaBadge?.includes('CONGENITALLY BLIND')) throw new Error(`Bus persona failed: ${csState.personaBadge}`);
  if (!csState.busSrcAfterPersona?.includes('bus-stops.jpg') || !csState.busSrcAfterWire?.includes('bus-settings.jpg')) {
    throw new Error(`Bus wireframe switch failed: ${JSON.stringify(csState)}`);
  }
  if (!csState.uxDlgOpen) throw new Error('Case study UX inspect viewer did not open');
  await snap('v4-cases-1440.png');

  await evalJs(`(() => { const el = document.getElementById('nx-bus'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 48, behavior: 'instant' }); })()`);
  await wait(450);
  await snap('v3-nxbus-1440.png');

  await setViewport(390, 844, true);
  await evalJs(`window.scrollTo({ top: 0, behavior: 'instant' })`);
  await wait(250);
  const csMob = await evalJs(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`);
  console.log(`CASE STUDIES 390x844: scrollWidth=${csMob.sw} innerWidth=${csMob.iw}`);
  if (csMob.sw > 390 || csMob.iw !== 390) throw new Error(`Case Studies mobile overflow: ${csMob.sw} > ${csMob.iw}`);
  await snap('v3-cases-390.png');

  // 4. Archive page (archive.html) at 1440x900 + Deep-link 100dvh Darkroom Viewer check
  await setViewport(1440, 900, false);
  await nav(`${base}/archive.html`);
  const archState = await evalJs(`({
    mode: document.getElementById('catalog-list')?.dataset.mode,
    count: document.querySelectorAll('.cat-row').length,
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth
  })`);
  console.log('ARCHIVE 1440:', JSON.stringify(archState));
  if (archState.mode !== 'sheet' || archState.count !== 24 || archState.sw > archState.iw) {
    throw new Error(`Archive check failed: ${JSON.stringify(archState)}`);
  }
  await snap('v3-archive-1440.png');

  await nav(`${base}/archive.html?open=1#valentines-rotary`);
  const viewerState = await evalJs(`(() => {
    const dlg = document.getElementById('darkroom-viewer');
    const title1 = document.getElementById('viewer-title')?.textContent;
    const stripCount = document.querySelectorAll('#viewer-strip .strip-thumb').length;
    document.getElementById('viewer-zoom-btn').click();
    const zoomed = document.getElementById('viewer-zoom-btn').getAttribute('aria-pressed');
    document.getElementById('viewer-next-btn').click();
    const title2 = document.getElementById('viewer-title')?.textContent;
    document.getElementById('viewer-prev-btn').click();
    return { open: dlg.open, title1, stripCount, zoomed, title2 };
  })()`);
  console.log('VIEWER:', JSON.stringify(viewerState));
  if (!viewerState.open || viewerState.title1 !== 'Check In On Your Loved Ones' || viewerState.stripCount !== 24 || viewerState.zoomed !== 'true' || viewerState.title2 !== 'Blood Bruise') {
    throw new Error(`Darkroom viewer failed: ${JSON.stringify(viewerState)}`);
  }
  await snap('v3-viewer-1440.png');

  await setViewport(390, 844, true);
  await evalJs(`document.getElementById('viewer-close-btn').click()`);
  await wait(200);
  const archMob = await evalJs(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`);
  console.log(`ARCHIVE 390x844: scrollWidth=${archMob.sw} innerWidth=${archMob.iw}`);
  if (archMob.sw > 390 || archMob.iw !== 390) throw new Error(`Archive mobile overflow: ${archMob.sw} > ${archMob.iw}`);

  if (consoleErrors.length) throw new Error(`Console/JS errors: ${consoleErrors.join(' | ')}`);
  if (failedReqs.length) throw new Error(`Failed HTTP requests: ${failedReqs.join(' | ')}`);

  console.log('VERIFY PASS: 0 console errors, 0 failed requests, 0 overflow across all viewports/pages, all interactions verified.');
} finally {
  ws.close();
  chrome.kill('SIGKILL');
  await wait(250);
  fs.rmSync(prof, { recursive: true, force: true });
  srv.close();
}
