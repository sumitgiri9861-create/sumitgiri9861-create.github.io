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
    const reelCount = document.querySelectorAll('#hero-reel .reel-tile').length;
    const cvHref = document.querySelector('a[href*="Sumit-Raj-Giri-CV.pdf"]')?.getAttribute('href') || '';
    const cvStatus = cvHref ? (await fetch(cvHref)).status : 0;
    const formEl = document.getElementById('brief-form');
    const netlifyFormOk = formEl?.hasAttribute('data-netlify') && Boolean(formEl?.querySelector('input[name="email"]'));

    const sw = document.documentElement.scrollWidth;
    const iw = window.innerWidth;

    document.getElementById('stamp-egg-btn')?.click();
    const eggAfterStamp = document.getElementById('egg-count')?.textContent || '';

    document.querySelector('[data-work-open="valentines-rotary"]')?.click();
    const mvOpen = document.getElementById('media-viewer')?.open === true;
    const mvTitle = document.getElementById('mv-title')?.textContent || '';
    document.getElementById('mv-next-btn')?.click();
    const mvNextTitle = document.getElementById('mv-title')?.textContent || '';
    document.getElementById('mv-close-btn')?.click();

    document.querySelector('[data-menu-open]')?.click();
    const drawerOpen = document.getElementById('nav-drawer')?.hidden === false;
    document.querySelector('[data-menu-close]')?.click();

    return { clock, reelCount, cvStatus, netlifyFormOk, sw, iw, eggAfterStamp, mvOpen, mvTitle, mvNextTitle, drawerOpen };
  })()`);
  console.log('HOME 1440:', JSON.stringify(homeState));
  if (!homeState.clock.includes('+05:45')) throw new Error('Studio clock missing +05:45');
  if (homeState.reelCount !== 8) throw new Error(`Expected 8 hero reel tiles, got ${homeState.reelCount}`);
  if (homeState.cvStatus !== 200 || !homeState.netlifyFormOk) throw new Error(`Recruiter CV or Netlify form failed: ${JSON.stringify(homeState)}`);
  if (homeState.sw > homeState.iw) throw new Error(`Horizontal overflow at 1440px: ${homeState.sw} > ${homeState.iw}`);
  if (!homeState.eggAfterStamp.startsWith('1')) throw new Error(`Stamp Easter egg failed: ${homeState.eggAfterStamp}`);
  if (!homeState.mvOpen || !homeState.mvTitle.includes('Loved Ones') || !homeState.mvNextTitle.includes('Blood Bruise')) {
    throw new Error(`Media viewer failed: ${JSON.stringify(homeState)}`);
  }
  if (!homeState.drawerOpen) throw new Error('Mobile nav drawer toggle failed');

  await snap('v7-home-1440.png');

  // 2. Ch. 2 Stories: Cards <-> List Accordion + Pacome Color-Blocked Story Sheet
  await evalJs(`(() => { const el = document.getElementById('stories'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: 'instant' }); })()`);
  await wait(350);
  const storiesState = await evalJs(`(() => {
    const cardsCount = document.querySelectorAll('#stories-cards .story-card').length;
    const rowsCount = document.querySelectorAll('#stories-list .story-row').length;
    document.querySelector('[data-stories-view="list"]')?.click();
    const listHiddenAfterToggle = document.getElementById('stories-list')?.hidden;
    const firstTrigger = document.querySelector('#stories-list .story-row__trigger');
    firstTrigger?.click();
    const accordionExpanded = firstTrigger?.getAttribute('aria-expanded');
    document.querySelector('[data-stories-view="cards"]')?.click();
    return { cardsCount, rowsCount, listHiddenAfterToggle, accordionExpanded };
  })()`);
  console.log('STORIES 1440:', JSON.stringify(storiesState));
  if (storiesState.cardsCount !== 6 || storiesState.rowsCount !== 6 || storiesState.listHiddenAfterToggle !== false || storiesState.accordionExpanded !== 'true') {
    throw new Error(`Stories view or accordion failed: ${JSON.stringify(storiesState)}`);
  }
  await snap('v6-stories-1440.png');

  const sheetState = await evalJs(`(() => {
    document.querySelector('[data-story-trigger="homescreen-story"]')?.click();
    const dlg = document.getElementById('story-sheet');
    const open = dlg?.open === true;
    const title1 = document.getElementById('sheet-title')?.textContent || '';
    document.getElementById('sheet-next-btn')?.click();
    const title2 = document.getElementById('sheet-title')?.textContent || '';
    return { open, title1, title2 };
  })()`);
  console.log('STORY SHEET:', JSON.stringify(sheetState));
  if (!sheetState.open || !sheetState.title1.includes('Homescreen+') || !sheetState.title2.includes('Drift')) {
    throw new Error(`Story sheet failed: ${JSON.stringify(sheetState)}`);
  }
  await snap('v6-sheet-1440.png');
  await evalJs(`document.getElementById('sheet-close-btn')?.click();`);
  await wait(200);

  // 3. Ch. 3 Playground: Drift L1-L4 + Hold Override + WCAG Gift Tool + Studio Desk
  await evalJs(`(() => { const el = document.getElementById('playground'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: 'instant' }); })()`);
  await wait(350);
  const playgroundState = await evalJs(`(async () => {
    document.querySelector('[data-island-lvl="L3"]')?.click();
    const badgeL3 = document.querySelector('[data-island-badge]')?.textContent || '';
    const holdBtn = document.getElementById('hold-unlock-btn');
    holdBtn?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    const holdLabel = document.getElementById('hold-unlock-label')?.textContent || '';
    const badgeL4 = document.querySelector('[data-island-badge]')?.textContent || '';

    document.querySelector('[data-wcag-preset="paper"]')?.click();
    const ratioText = document.getElementById('wcag-ratio-num')?.textContent || '';
    const ratioVal = parseFloat(ratioText);
    const aaBadge = document.getElementById('wcag-aa-normal')?.textContent || '';
    document.getElementById('wcag-spacing-btn')?.click();
    document.getElementById('wcag-targets-btn')?.click();
    document.getElementById('wcag-copy-btn')?.click();
    await new Promise((r) => setTimeout(r, 150));
    const copyStatus = document.getElementById('wcag-copy-status')?.textContent || '';

    const deskCards = document.querySelectorAll('#light-table-stage .desk-card').length;
    document.getElementById('lt-shuffle-btn')?.click();
    document.getElementById('lt-tidy-btn')?.click();
    const loupeBtn = document.getElementById('lt-loupe-btn');
    loupeBtn?.click();
    const loupePressed = loupeBtn?.getAttribute('aria-pressed');
    loupeBtn?.click();

    return { badgeL3, holdLabel, badgeL4, ratioText, ratioVal, aaBadge, copyStatus, deskCards, loupePressed };
  })()`);
  console.log('PLAYGROUND 1440:', JSON.stringify(playgroundState));
  if (playgroundState.badgeL3 !== '3m wrap-up' || !playgroundState.holdLabel.includes('unlocked') || !playgroundState.badgeL4.includes('Hold')) {
    throw new Error(`Drift playground failed: ${JSON.stringify(playgroundState)}`);
  }
  if (!(playgroundState.ratioVal > 15) || !playgroundState.aaBadge.includes('PASS')) {
    throw new Error(`WCAG Gift Tool calculation failed: ${JSON.stringify(playgroundState)}`);
  }
  if (playgroundState.deskCards !== 10 || playgroundState.loupePressed !== 'true') {
    throw new Error(`Studio desk failed: ${JSON.stringify(playgroundState)}`);
  }
  await snap('v6-playground-1440.png');

  // 4. Ch. 4 Human Story & Field: Sky Dusk Switch, Video Metadata, Field Viewer & Egg Count (4/4)
  await evalJs(`(() => { const el = document.getElementById('human-story'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: 'instant' }); })()`);
  await wait(350);
  const storyHimState = await evalJs(`(async () => {
    document.getElementById('sky-toggle-btn')?.click();
    const skyMode = document.getElementById('human-story')?.dataset.sky || '';
    const eggFinal = document.getElementById('egg-count')?.textContent || '';

    const vids = [...document.querySelectorAll('[data-video-reel] video')];
    for (const v of vids) {
      if (v.readyState < 1) {
        v.preload = 'metadata';
        v.load();
      }
    }
    await new Promise((r) => setTimeout(r, 700));
    const videoMeta = vids.map((v) => ({ src: v.querySelector('source')?.getAttribute('src'), rs: v.readyState, vw: v.videoWidth }));

    document.querySelector('[data-field-id="field-machapuchare-glow"]')?.click();
    const fieldOpen = document.getElementById('media-viewer')?.open === true;
    const fieldTitle = document.getElementById('mv-title')?.textContent || '';
    document.getElementById('mv-close-btn')?.click();

    return { skyMode, eggFinal, videoMeta, fieldOpen, fieldTitle };
  })()`);
  console.log('HUMAN STORY & FIELD:', JSON.stringify(storyHimState));
  if (storyHimState.skyMode !== 'dusk' || !storyHimState.eggFinal.startsWith('4 / 4')) {
    throw new Error(`Sky toggle or 4/4 Easter egg counter failed: ${JSON.stringify(storyHimState)}`);
  }
  if (storyHimState.videoMeta.length !== 3 || storyHimState.videoMeta.some((v) => v.rs < 1 || v.vw <= 0)) {
    throw new Error(`Video metadata failed: ${JSON.stringify(storyHimState.videoMeta)}`);
  }
  if (!storyHimState.fieldOpen || storyHimState.fieldTitle !== 'Machapuchare First Light') {
    throw new Error(`Field note viewer failed: ${JSON.stringify(storyHimState)}`);
  }
  await snap('v6-story-him-1440.png');
  await evalJs(`document.getElementById('sky-toggle-btn')?.click();`);
  await wait(200);

  // 5. Ch. 5 End-to-End Contact Form Test under strict CSP + Screenshot
  await evalJs(`(() => { const el = document.getElementById('contact'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: 'instant' }); })()`);
  await wait(350);
  const formTest = await evalJs(`(async () => {
    document.getElementById('bf-name').value = 'Test Recruiter';
    document.getElementById('bf-email').value = 'recruiter@example.com';
    document.getElementById('bf-notes').value = 'UX placement inquiry';
    document.getElementById('brief-form').requestSubmit();
    await new Promise((r) => setTimeout(r, 300));
    const statusText = document.getElementById('brief-status')?.textContent || '';
    return { statusText };
  })()`);
  const lastPost = new URLSearchParams(capturedPosts[capturedPosts.length - 1] || '');
  console.log('CONTACT FORM E2E:', JSON.stringify({ ...formTest, formName: lastPost.get('form-name'), name: lastPost.get('name'), email: lastPost.get('email') }));
  if (!formTest.statusText.includes('Sent — thank you')) {
    throw new Error(`Contact form UI failed: ${JSON.stringify(formTest)}`);
  }
  if (lastPost.get('form-name') !== 'contact' || lastPost.get('name') !== 'Test Recruiter' || lastPost.get('email') !== 'recruiter@example.com' || lastPost.get('notes') !== 'UX placement inquiry') {
    throw new Error(`Contact form payload mismatch: ${capturedPosts[capturedPosts.length - 1]}`);
  }
  await snap('v6-contact-1440.png');

  // 6. Responsive + Dedicated Mobile Layout checks on index.html (1024, 768, 390)
  for (const [w, h, mob] of [[1024, 768, false], [768, 1024, true], [390, 844, true]]) {
    await setViewport(w, h, mob);
    await evalJs(`window.dispatchEvent(new Event('resize')); window.scrollTo({ top: 0, behavior: 'instant' });`);
    await wait(250);
    const m = await evalJs(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`);
    console.log(`INDEX VIEWPORT ${w}x${h}: scrollWidth=${m.sw} innerWidth=${m.iw}`);
    if (m.sw > w || m.iw !== w) throw new Error(`Index overflow at ${w}x${h}: scrollWidth=${m.sw}, innerWidth=${m.iw}`);
    if (w === 390) {
      await snap('v7-home-390.png');
      const mobCheck = await evalJs(`(() => {
        const dock = document.querySelector('.floating-dock')?.getBoundingClientRect();
        document.getElementById('playground')?.scrollIntoView({ behavior: 'instant' });
        const stack = document.getElementById('playground-stack');
        document.querySelector('[data-play-tab="wcag"]')?.click();
        const afterWcag = stack?.dataset.mobileToy;
        document.querySelector('[data-play-tab="desk"]')?.click();
        const afterDesk = stack?.dataset.mobileToy;
        const firstCardPos = getComputedStyle(document.querySelector('.desk-card')).position;
        document.querySelector('[data-play-tab="drift"]')?.click();
        return {
          dockW: Math.round(dock?.width || 0),
          dockBottomDelta: Math.round(Math.abs((dock?.bottom || 0) - 844)),
          afterWcag,
          afterDesk,
          firstCardPos,
        };
      })()`);
      console.log('MOBILE PLAYGROUND & DOCK 390:', JSON.stringify(mobCheck));
      if (mobCheck.dockW < 388 || mobCheck.dockBottomDelta > 2 || mobCheck.afterWcag !== 'wcag' || mobCheck.afterDesk !== 'desk' || mobCheck.firstCardPos !== 'static') {
        throw new Error(`Dedicated mobile layout check failed: ${JSON.stringify(mobCheck)}`);
      }
      await snap('v7-playground-390.png');
    }
  }

  // 7. UX Case Studies page (case-studies.html) at 1440x900 & 390x844
  await setViewport(1440, 900, false);
  await nav(`${base}/case-studies.html`);
  const csState = await evalJs(`(() => {
    const sw = document.documentElement.scrollWidth;
    const iw = window.innerWidth;
    const sections = ['homescreen-plus', 'drift', 'accobus', 'vessel', 'navigation-study', 'dissertation'].every((id) => Boolean(document.getElementById(id)));
    document.querySelector('[data-dstep="5"]')?.click();
    const driftTitle = document.getElementById('drift-step-title')?.textContent;
    document.querySelector('[data-p-id="amara"]')?.click();
    const personaBadge = document.getElementById('bus-p-badge')?.textContent;
    const busSrcAfterPersona = document.getElementById('bus-wire-img')?.getAttribute('src');
    document.querySelector('[data-bus-wire="assets/ux/accobus-tablet.jpg"]')?.click();
    const busSrcAfterWire = document.getElementById('bus-wire-img')?.getAttribute('src');
    document.querySelector('[data-ux-inspect]')?.click();
    const uxDlgOpen = document.getElementById('media-viewer')?.open;
    document.getElementById('mv-close-btn')?.click();
    return { sw, iw, sections, driftTitle, personaBadge, busSrcAfterPersona, busSrcAfterWire, uxDlgOpen };
  })()`);
  console.log('CASE STUDIES 1440:', JSON.stringify(csState));
  if (csState.sw > csState.iw || !csState.sections) throw new Error(`Case Studies 1440 check failed: ${JSON.stringify(csState)}`);
  if (csState.driftTitle !== '06 · L1/L2 Trigger Settings') throw new Error(`Drift stepper failed: ${csState.driftTitle}`);
  if (!csState.personaBadge?.includes('PARTIALLY SIGHTED')) throw new Error(`AccoBus persona failed: ${csState.personaBadge}`);
  if (!csState.busSrcAfterPersona?.includes('accobus-journey.jpg') || !csState.busSrcAfterWire?.includes('accobus-tablet.jpg')) {
    throw new Error(`AccoBus wireframe switch failed: ${JSON.stringify(csState)}`);
  }
  if (!csState.uxDlgOpen) throw new Error('Case study UX inspect viewer did not open');
  await snap('v6-cases-1440.png');

  await setViewport(390, 844, true);
  await evalJs(`window.scrollTo({ top: 0, behavior: 'instant' })`);
  await wait(250);
  const csMob = await evalJs(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, jumpDisplay: getComputedStyle(document.querySelector('.cs-mobile-jump')).display })`);
  console.log(`CASE STUDIES 390x844: scrollWidth=${csMob.sw} innerWidth=${csMob.iw} jump=${csMob.jumpDisplay}`);
  if (csMob.sw > 390 || csMob.iw !== 390 || csMob.jumpDisplay === 'none') throw new Error(`Case Studies mobile check failed: ${JSON.stringify(csMob)}`);
  await snap('v6-cases-390.png');

  // 8. Design Work page (work.html) at 1440x900 + Split Sections + Wall Mockups + Deep-link Lightbox
  await setViewport(1440, 900, false);
  await nav(`${base}/work.html`);
  const workState = await evalJs(`(() => {
    const personalCards = document.querySelectorAll('#section-personal .cat-card').length;
    const brandCards = document.querySelectorAll('#section-brand .cat-card').length;
    const totalCards = document.querySelectorAll('.cat-card').length;
    const emptyExplains = [...document.querySelectorAll('.cat-card__explain')].filter((el) => (el.textContent || '').trim().length < 40).length;
    const posterCount = document.querySelectorAll('.cat-card--poster').length;
    const hasTattva = Boolean(document.querySelector('[data-cat-id="tattva-jaggery-packaging"]'));
    const hasLipbalm = Boolean(document.querySelector('[data-cat-id="natures-lipbalm"]'));
    const hasDaisuke = Boolean(document.querySelector('[data-cat-id="daisuke-ac"]'));
    const hasRemovedFlex = Boolean(document.querySelector('[data-cat-id*="worldlink"], [data-cat-id*="daraz"], [data-cat-id*="pizza-kid"], [data-cat-id*="arna-lager"], [data-cat-id*="the-runner"], [data-cat-id*="nike-zoomx"]'));
    const croppedBefore = [...document.querySelectorAll('.cat-card__thumb img')].filter((img) => {
      const ir = img.getBoundingClientRect();
      const pr = img.parentElement.getBoundingClientRect();
      return ir.height > pr.height + 1 || ir.width > pr.width + 1;
    }).length;
    document.querySelector('[data-cat-btn="personal"]')?.click();
    const countPersonal = document.getElementById('catalog-count')?.textContent;
    document.querySelector('[data-cat-btn="brand"]')?.click();
    const countBrand = document.getElementById('catalog-count')?.textContent;
    document.querySelector('[data-cat-btn="print"]')?.click();
    const countPrint = document.getElementById('catalog-count')?.textContent;
    document.querySelector('[data-cat-btn="all"]')?.click();
    document.querySelector('[data-mode-btn="list"]')?.click();
    const modeList = document.querySelector('.catalog-grid')?.dataset.mode;
    document.querySelector('[data-mode-btn="sheet"]')?.click();
    return {
      personalCards,
      brandCards,
      totalCards,
      emptyExplains,
      posterCount,
      hasTattva,
      hasLipbalm,
      hasDaisuke,
      hasRemovedFlex,
      croppedBefore,
      countPersonal,
      countBrand,
      countPrint,
      modeList,
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
    };
  })()`);
  console.log('WORK 1440:', JSON.stringify(workState));
  if (workState.personalCards !== 11 || workState.brandCards !== 18 || workState.totalCards !== 29 || workState.emptyExplains > 0 || workState.posterCount !== 10 || !workState.hasTattva || !workState.hasLipbalm || !workState.hasDaisuke || workState.hasRemovedFlex || workState.croppedBefore > 0 || workState.countPersonal !== 'SHOWING 11 OF 29' || workState.countBrand !== 'SHOWING 18 OF 29' || workState.countPrint !== 'SHOWING 08 OF 29' || workState.modeList !== 'list' || workState.sw > workState.iw) {
    throw new Error(`Work page check failed: ${JSON.stringify(workState)}`);
  }
  await snap('v7-work-1440.png');

  const wallState = await evalJs(`(() => {
    document.getElementById('wall-mockup-btn')?.click();
    const wallPressed = document.getElementById('wall-mockup-btn')?.getAttribute('aria-pressed');
    const croppedWall = [...document.querySelectorAll('.cat-card__thumb img')].filter((img) => {
      const ir = img.getBoundingClientRect();
      const pr = img.parentElement.getBoundingClientRect();
      return ir.height > pr.height + 1 || ir.width > pr.width + 1;
    }).length;
    document.getElementById('section-personal')?.scrollIntoView({ behavior: 'instant' });
    return { wallPressed, croppedWall };
  })()`);
  console.log('WALL MOCKUP 1440:', JSON.stringify(wallState));
  if (wallState.wallPressed !== 'true' || wallState.croppedWall > 0) {
    throw new Error(`Wall mockup toggle failed: ${JSON.stringify(wallState)}`);
  }
  await snap('v7-work-wall-1440.png');
  await evalJs(`document.getElementById('wall-mockup-btn')?.click();`);

  await nav('about:blank');
  await nav(`${base}/work.html#valentines-rotary`);
  const viewerState = await evalJs(`(() => {
    const dlg = document.getElementById('media-viewer');
    const wasOpen = dlg?.open === true;
    const title1 = document.getElementById('mv-title')?.textContent;
    document.getElementById('mv-wall-btn')?.click();
    const mvWallOn = document.getElementById('mv-stage')?.classList.contains('is-wall-mode');
    document.getElementById('mv-zoom-btn')?.click();
    const zoomed = document.getElementById('mv-zoom-btn')?.getAttribute('aria-pressed');
    document.getElementById('mv-next-btn')?.click();
    const title2 = document.getElementById('mv-title')?.textContent;
    document.getElementById('mv-close-btn')?.click();
    return { open: wasOpen, title1, mvWallOn, zoomed, title2 };
  })()`);
  console.log('VIEWER DEEP LINK:', JSON.stringify(viewerState));
  if (!viewerState.open || viewerState.title1 !== 'Check In On Your Loved Ones' || !viewerState.mvWallOn || viewerState.zoomed !== 'true' || viewerState.title2 !== 'Blood Bruise') {
    throw new Error(`Media viewer deep link failed: ${JSON.stringify(viewerState)}`);
  }

  await setViewport(390, 844, true);
  await wait(200);
  const workMob = await evalJs(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`);
  console.log(`WORK 390x844: scrollWidth=${workMob.sw} innerWidth=${workMob.iw}`);
  if (workMob.sw > 390 || workMob.iw !== 390) throw new Error(`Work mobile overflow: ${workMob.sw} > ${workMob.iw}`);
  await snap('v7-work-390.png');

  if (consoleErrors.length) throw new Error(`Console/JS errors: ${consoleErrors.join(' | ')}`);
  if (failedReqs.length) throw new Error(`Failed HTTP requests: ${failedReqs.join(' | ')}`);

  console.log('VERIFY PASS: 0 console errors, 0 failed requests, 0 overflow across all viewports/pages, all v7 interactions verified.');
} finally {
  ws.close();
  chrome.kill('SIGKILL');
  await wait(250);
  fs.rmSync(prof, { recursive: true, force: true });
  srv.close();
}
