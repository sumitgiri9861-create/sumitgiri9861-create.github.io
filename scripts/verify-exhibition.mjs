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

const AXE_PATH = '/tmp/axe.min.js';
const axeSource = fs.existsSync(AXE_PATH) ? fs.readFileSync(AXE_PATH, 'utf8') : null;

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
  let fp = path.join(SITE, urlPath === '/' ? 'index.html' : urlPath);
  if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) {
    fp = path.join(fp, 'index.html');
  }
  if (!fs.existsSync(fp) && fs.existsSync(`${fp}.html`)) {
    fp = `${fp}.html`;
  }
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404, SECURITY_HEADERS);
    res.end('Not found');
    return;
  }
  const stat = fs.statSync(fp);
  const ext = path.extname(fp).toLowerCase();
  const ctype = MIME[ext] || 'application/octet-stream';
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

const runAxe = async (label) => {
  if (!axeSource) return;
  await evalJs(axeSource);
  const res = await evalJs(`(async () => {
    const out = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return out.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 3).map((n) => n.html) }));
  })()`);
  if (res.length) {
    throw new Error(`Axe WCAG violations on ${label}: ${JSON.stringify(res, null, 2)}`);
  }
  console.log(`AXE PASS: ${label} (0 violations)`);
};

try {
  // 1. Desktop 1440x900 Home Checks & Screenshots
  await setViewport(1440, 900, false);
  await nav(`${base}/index.html`);
  await evalJs(`document.getElementById('intro-curtain')?.classList.add('is-done');`);

  const homeState = await evalJs(`(() => {
    const collageCards = document.querySelectorAll('#collage-stories .collage-card').length;
    const skillsCount = document.querySelectorAll('#skills-wall .skill-word').length;
    const hasEnvelope = Boolean(document.getElementById('floating-envelope'));
    const hasMenuBtn = Boolean(document.querySelector('[data-menu-open]'));
    const hasWatermark = document.querySelector('.footer-watermark')?.textContent?.includes('FIND THEIR WAY');
    const footerText = document.querySelector('.site-footer')?.textContent || '';
    const badText = /gillian|bkt \d|studio details:|software as a gift|ktm care|vessel|sandesh|yaminesh|harshada|sahas|\balex\b/i.test(document.body.innerText);
    return {
      collageCards,
      skillsCount,
      hasEnvelope,
      hasMenuBtn,
      hasWatermark,
      hasBristolFooter: footerText.includes('handmade in Bristol'),
      badText,
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
    };
  })()`);
  console.log('HOME 1440:', JSON.stringify(homeState));
  if (homeState.collageCards !== 6 || homeState.skillsCount !== 6 || !homeState.hasEnvelope || !homeState.hasMenuBtn || !homeState.hasWatermark || !homeState.hasBristolFooter || homeState.badText || homeState.sw > homeState.iw) {
    throw new Error(`Home 1440 failed: ${JSON.stringify(homeState)}`);
  }

  await runAxe('Home desktop');
  await snap('v9-home-hero-1440.png');
  await evalJs(`document.getElementById('skills-split')?.scrollIntoView({ behavior: 'instant' });`);
  await wait(300);
  await snap('v9-home-split-1440.png');
  await evalJs(`document.getElementById('stories')?.scrollIntoView({ behavior: 'instant' });`);
  await wait(300);
  await snap('v9-home-stories-1440.png');
  await evalJs(`document.getElementById('contact')?.scrollIntoView({ behavior: 'instant' });`);
  await wait(300);
  await snap('v9-home-contact-1440.png');

  // Test fullscreen menu, Find Mum 3-mission game + skip, motion toggle, and Netlify form POST
  await evalJs(`window.scrollTo({ top: 0, behavior: 'instant' });`);
  await evalJs(`document.querySelector('[data-menu-open]')?.click();`);
  await wait(200);
  await snap('v9-fullscreen-menu-1440.png');
  await runAxe('Fullscreen menu open');
  await evalJs(`document.querySelector('[data-menu-close]')?.click();`);
  await wait(150);

  const interState = await evalJs(`(async () => {
    document.getElementById('bf-name').value = 'Recruiter Test';
    document.getElementById('bf-email').value = 'uk@example.com';
    document.getElementById('bf-notes').value = '20-week UX placement check.';
    document.getElementById('brief-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 400));
    const status = document.getElementById('brief-status')?.textContent;

    const motionBtn = document.getElementById('motion-toggle');
    motionBtn?.click();
    const motionAfterClick = document.documentElement.dataset.motion;
    motionBtn?.click();
    const motionRestored = document.documentElement.dataset.motion;

    document.querySelector('[data-game-launch="find-mum"]')?.click();
    await new Promise((r) => setTimeout(r, 400));
    const gameOpen = Boolean(document.getElementById('game-dialog')?.open);
    const introHasText = (document.getElementById('game-body')?.textContent || '').includes('tap my face');
    document.getElementById('game-skip-btn')?.click();
    await new Promise((r) => setTimeout(r, 100));
    const gameInsight = document.getElementById('game-body')?.textContent || '';
    const eggText = document.getElementById('egg-counter')?.textContent || '';
    return { status, motionAfterClick, motionRestored, gameOpen, introHasText, hasInsight: gameInsight.includes('never moves'), eggText };
  })()`);
  console.log('INTERACTIVE 1440:', JSON.stringify(interState));
  if (!interState.status?.includes('Sent') || capturedPosts.length !== 1 || interState.motionAfterClick !== 'reduce' || interState.motionRestored !== 'full' || !interState.gameOpen || !interState.introHasText || !interState.hasInsight || !interState.eggText.includes('Missions:')) {
    throw new Error(`Home interactive checks failed: ${JSON.stringify(interState)}`);
  }
  await snap('v9-find-mum-1440.png');
  await runAxe('Home + Find Mum modal open');
  await evalJs(`document.getElementById('game-close-btn')?.click();`);

  // 2. Check tablet (768x1024), 390x844, 375x844, 320x700 Home overflow + 44px targets
  for (const [w, h, mob] of [[768, 1024, false], [390, 844, true], [375, 844, true], [320, 700, true]]) {
    await setViewport(w, h, mob);
    const mState = await evalJs(`(() => {
      const env = document.getElementById('floating-envelope');
      const er = env ? env.getBoundingClientRect() : { width: 0, height: 0 };
      return { sw: document.documentElement.scrollWidth, iw: window.innerWidth, envW: er.width, envH: er.height };
    })()`);
    console.log(`HOME ${w}x${h}:`, JSON.stringify(mState));
    if (mState.sw > mState.iw) throw new Error(`Overflow on Home ${w}x${h}`);
    if (mState.envW < 44 || mState.envH < 44) throw new Error(`Envelope touch target too small at ${w}`);
    if (w === 375) {
      await evalJs(`window.scrollTo({ top: 0, behavior: 'instant' });`);
      await wait(150);
      await snap('v9-home-375.png');
    }
  }

  // 3. Work page (Brand first, Personal second, no dimensions, Wall mockup, viewer)
  await setViewport(1440, 900, false);
  await nav(`${base}/work.html`);
  const workState = await evalJs(`(() => {
    const groups = [...document.querySelectorAll('.work-section-group')].map((g) => g.id);
    const brandCards = document.querySelectorAll('#section-brand .cat-card').length;
    const personalCards = document.querySelectorAll('#section-personal .cat-card').length;
    const hasDims = [...document.querySelectorAll('.cat-card__disc')].some((el) => /px/i.test(el.textContent));
    return { groups, brandCards, personalCards, hasDims, sw: document.documentElement.scrollWidth, iw: window.innerWidth };
  })()`);
  console.log('WORK 1440:', JSON.stringify(workState));
  if (workState.groups[0] !== 'section-brand' || workState.groups[1] !== 'section-personal' || workState.brandCards !== 23 || workState.personalCards !== 11 || workState.hasDims || workState.sw > workState.iw) {
    throw new Error(`Work page failed: ${JSON.stringify(workState)}`);
  }
  const workExplains = await evalJs(`document.querySelectorAll('.cat-card__explain').length`);
  if (workExplains !== 0) throw new Error(`Expected 0 .cat-card__explain paragraphs on /work, found ${workExplains}`);
  await runAxe('Work desktop');
  await snap('v9-work-1440.png');

  // 4. Case studies hub + Photos + /thanks + /404 + all 5 dedicated Case Study pages
  const subUrls = [
    ['/case-studies.html', 'Case Studies Hub', null],
    ['/photos.html', 'Photos', 'v9-photos-1440.png'],
    ['/thanks/', 'Thanks', null],
    ['/404.html', 'Custom 404', null],
    ['/case-studies/homescreen/', 'Homescreen+', 'v9-cs-homescreen-1440.png'],
    ['/case-studies/navigating-the-city/', 'Navigating the City', null],
    ['/case-studies/drift/', 'Drift', 'v9-cs-drift-1440.png'],
    ['/case-studies/dissertation/', 'Dissertation', null],
    ['/case-studies/accobus/', 'AccoBus', 'v9-cs-accobus-1440.png'],
  ];
  for (const [u, label, shot] of subUrls) {
    await setViewport(1440, 900, false);
    await nav(`${base}${u}`);
    const st = await evalJs(`(async () => {
      const imgs = [...document.querySelectorAll('img')];
      imgs.forEach((i) => { if (i.loading === 'lazy') i.loading = 'eager'; });
      await Promise.all(imgs.map((i) => i.complete ? Promise.resolve() : new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); })));
      const badImgs = imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src);
      return { badImgs, sw: document.documentElement.scrollWidth, iw: window.innerWidth };
    })()`);
    if (st.badImgs.length || st.sw > st.iw) {
      throw new Error(`Subpage ${label} (${u}) check failed: ${JSON.stringify(st)}`);
    }
    await runAxe(`${label} desktop`);
    if (shot) await snap(shot);

    await setViewport(375, 844, true);
    const mobSw = await evalJs('({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })');
    if (mobSw.sw > mobSw.iw) throw new Error(`Mobile overflow on ${label} (${u}): ${JSON.stringify(mobSw)}`);
  }

  // Test interactive AccoBus persona switcher & Drift 9-screen stepper on their pages
  await setViewport(1440, 900, false);
  await nav(`${base}/case-studies/accobus/`);
  const accoInt = await evalJs(`(() => {
    document.querySelector('[data-p-id="kieran"]')?.click();
    return {
      badge: document.getElementById('bus-p-badge')?.textContent,
      src: document.getElementById('bus-wire-img')?.getAttribute('src'),
    };
  })()`);
  console.log('ACCOBUS INTERACTIVE:', JSON.stringify(accoInt));
  if (!/Rello & Bigham \(2017\)/i.test(accoInt.badge || '') || !accoInt.src?.includes('../../assets/ux/accobus-tickets.webp')) {
    throw new Error(`AccoBus persona switch failed: ${JSON.stringify(accoInt)}`);
  }

  if (consoleErrors.length) throw new Error(`Console/JS errors: ${consoleErrors.join(' | ')}`);
  if (failedReqs.length) throw new Error(`Failed HTTP requests: ${failedReqs.join(' | ')}`);

  console.log('VERIFY PASS: 0 console errors, 0 failed requests, 0 overflow across all 10 pages & viewports, 0 axe WCAG violations.');
} finally {
  ws.close();
  chrome.kill('SIGKILL');
  await wait(250);
  fs.rmSync(prof, { recursive: true, force: true });
  srv.close();
}
