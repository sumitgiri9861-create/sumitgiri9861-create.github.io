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
  '.png': 'image/png',
  '.json': 'application/json',
};

const srv = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const fp = path.join(SITE, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(fp).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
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

  const homeState = await evalJs(`(() => {
    const clock = document.querySelector('[data-studio-clock]')?.textContent || '';
    const heroBefore = document.getElementById('hero-title')?.textContent;
    document.querySelector('[data-hero-select="f1-leclerc"]').click();
    const heroAfter = document.getElementById('hero-title')?.textContent;
    document.querySelector('[data-hero-select="the-runner"]').click();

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

    document.querySelector('[data-toggle-brief]').click();
    const briefOpen = document.getElementById('brief-drawer')?.classList.contains('is-open');
    document.querySelector('[data-toggle-brief]').click();

    document.querySelector('[data-menu-open]').click();
    const menuOpen = document.getElementById('menu-overlay')?.classList.contains('is-open');
    document.querySelector('[data-menu-close]').click();

    return { clock, heroBefore, heroAfter, overflow, sw, iw, countPosters, modeSheet, modeLedger, briefOpen, menuOpen };
  })()`);
  console.log('HOME 1440:', JSON.stringify(homeState));
  if (!homeState.clock.includes('+05:45')) throw new Error('Studio clock missing +05:45');
  if (homeState.heroAfter !== 'Charles Leclerc × Scuderia Ferrari') throw new Error('Hero selector failed');
  if (homeState.overflow) throw new Error(`Horizontal overflow at 1440px: ${homeState.sw} > ${homeState.iw}`);
  if (homeState.countPosters !== 'SHOWING 11 OF 29') throw new Error(`Filter failed: ${homeState.countPosters}`);
  if (homeState.modeSheet !== 'sheet' || homeState.modeLedger !== 'ledger') throw new Error('Mode switch failed');
  if (!homeState.briefOpen || !homeState.menuOpen) throw new Error('Menu or Brief drawer toggle failed');

  await snap('redesign-home-1440.png');

  // Scroll to exhibition wall & capture
  await evalJs(`window.scrollTo(0, document.getElementById('exhibition').offsetTop - 40)`);
  await wait(350);
  await snap('redesign-home-wall-1440.png');

  // Scroll to ledger + colophon
  await evalJs(`window.scrollTo(0, document.getElementById('catalog').offsetTop - 40)`);
  await wait(350);
  await snap('redesign-home-ledger-1440.png');

  await evalJs(`window.scrollTo(0, document.getElementById('colophon').offsetTop - 40)`);
  await wait(350);
  await snap('redesign-home-colophon-1440.png');

  // Scroll back top + Paper Proof shot
  await evalJs(`window.scrollTo(0, 0); document.querySelector('[data-substrate-toggle]').click();`);
  await wait(350);
  const subPaper = await evalJs(`document.documentElement.dataset.substrate`);
  if (subPaper !== 'paper') throw new Error('Paper mode toggle failed');
  await snap('redesign-home-paper-1440.png');
  await evalJs(`document.querySelector('[data-substrate-toggle]').click();`);
  await wait(200);

  // 2. Check tablet & mobile widths on index.html for 0 overflow
  for (const [w, h, mob] of [[1024, 768, false], [768, 1024, true], [390, 844, true]]) {
    await setViewport(w, h, mob);
    await evalJs(`window.scrollTo(0, 0)`);
    await wait(250);
    const m = await evalJs(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`);
    console.log(`VIEWPORT ${w}x${h}: scrollWidth=${m.sw} innerWidth=${m.iw}`);
    if (m.sw > w || m.iw !== w) throw new Error(`Horizontal overflow/viewport inflation at ${w}x${h}: scrollWidth=${m.sw}, innerWidth=${m.iw}`);
    if (w === 390) await snap('redesign-home-390.png');
  }

  // 3. Archive page at 1440 + Deep-link 100dvh Darkroom Viewer check
  await setViewport(1440, 900, false);
  await nav(`${base}/archive.html`);
  const archState = await evalJs(`({
    mode: document.getElementById('catalog-list')?.dataset.mode,
    count: document.querySelectorAll('.ledger-item').length,
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth
  })`);
  console.log('ARCHIVE 1440:', JSON.stringify(archState));
  if (archState.mode !== 'sheet' || archState.count !== 29 || archState.sw > archState.iw) {
    throw new Error(`Archive check failed: ${JSON.stringify(archState)}`);
  }
  await snap('redesign-archive-1440.png');

  // Deep-link hash test via fresh document navigation so Page.loadEventFired always fires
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
  if (!viewerState.open || viewerState.title1 !== 'Check In On Your Loved Ones' || viewerState.stripCount !== 29 || viewerState.zoomed !== 'true' || viewerState.title2 !== 'Blood Bruise') {
    throw new Error(`Darkroom viewer failed: ${JSON.stringify(viewerState)}`);
  }
  await snap('redesign-lightbox-1440.png');

  // Check 390px archive overflow too
  await setViewport(390, 844, true);
  await evalJs(`document.getElementById('viewer-close-btn').click()`);
  await wait(200);
  const archMob = await evalJs(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })`);
  if (archMob.sw > archMob.iw) throw new Error(`Archive mobile overflow: ${archMob.sw} > ${archMob.iw}`);

  if (consoleErrors.length) throw new Error(`Console/JS errors: ${consoleErrors.join(' | ')}`);
  if (failedReqs.length) throw new Error(`Failed HTTP requests: ${failedReqs.join(' | ')}`);

  console.log('VERIFY PASS: 0 console errors, 0 failed requests, 0 overflow across 1440/1024/768/390, all interactions verified.');
} finally {
  ws.close();
  chrome.kill('SIGKILL');
  await wait(250);
  fs.rmSync(prof, { recursive: true, force: true });
  srv.close();
}
