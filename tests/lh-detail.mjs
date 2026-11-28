import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import { chromium } from 'playwright';
const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
const [p, form] = process.argv.slice(2);
const cfg = form === 'desktop' ? { extends: 'lighthouse:default', settings: { formFactor: 'desktop', screenEmulation: { disabled: true } } } : undefined;
const r = await lighthouse('http://127.0.0.1:5321' + p, { port: chrome.port, output: 'json', logLevel: 'error' }, cfg);
const a = r.lhr.audits;
for (const id of ['layout-shifts', 'cumulative-layout-shift', ...Object.keys(a)]) {
  const x = a[id]; if (!x || x.score === null || x.score === 1 || x.scoreDisplayMode === 'notApplicable' || x.scoreDisplayMode==='informative') continue;
  console.log('##', id, x.score, x.title);
  for (const it of (x.details?.items || []).slice(0, 4)) console.log('  ', JSON.stringify(it).slice(0, 260));
}
const ls = a['layout-shifts']; if (ls?.details) for (const it of ls.details.items.slice(0,5)) console.log('shift', JSON.stringify(it).slice(0, 300));
await chrome.kill();
