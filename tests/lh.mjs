import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import { chromium } from 'playwright';
const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
for (const p of ['/', '/case-studies/', '/work/', '/case-studies/homescreen/']) {
  for (const form of ['mobile', 'desktop']) {
    const cfg = form === 'desktop' ? { extends: 'lighthouse:default', settings: { formFactor: 'desktop', screenEmulation: { disabled: true }, throttlingMethod: 'simulate', throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 } } } : undefined;
    const r = await lighthouse((process.env.BASE || 'http://127.0.0.1:5321') + p, { port: chrome.port, output: 'json', logLevel: 'error' }, cfg);
    const c = r.lhr.categories, a = r.lhr.audits;
    console.log(form, p, Object.values(c).map(x => x.id.slice(0, 4) + ':' + Math.round(x.score * 100)).join(' '),
      'LCP', Math.round(a['largest-contentful-paint'].numericValue), 'TBT', Math.round(a['total-blocking-time'].numericValue), 'CLS', a['cumulative-layout-shift'].numericValue.toFixed(3),
      'KB', Math.round(a['total-byte-weight'].numericValue / 1024));
  }
}
await chrome.kill();
