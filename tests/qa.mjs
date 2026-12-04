import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
const base = process.env.BASE || 'http://127.0.0.1:5321';
const pages = ['/', '/case-studies/', '/work/', '/photos/', '/thanks/', '/404.html',
  '/case-studies/homescreen/', '/case-studies/navigating-the-city/', '/case-studies/drift/', '/case-studies/accobus/', '/case-studies/dissertation/', '/case-studies/vessel/'];
const browser = await chromium.launch();
let fail = 0;
for (const [label, vp] of [['mobile', { width: 390, height: 844 }], ['desktop', { width: 1440, height: 900 }]]) {
  const ctx = await browser.newContext({ viewport: vp });
  for (const p of pages) {
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', m => m.type() === 'error' && errs.push(m.text()));
    page.on('pageerror', e => errs.push(String(e)));
    const r = await page.goto(base + p, { waitUntil: 'networkidle' });
    const hs = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    const ax = await new AxeBuilder({ page }).analyze();
    const bad = ax.violations.filter(v => ['serious', 'critical'].includes(v.impact));
    const line = `${label} ${p} status=${r.status()} hscroll=${hs} console=${errs.length} axe=${bad.map(v => v.id + '(' + v.nodes.length + ')').join(',') || 'ok'}`;
    if ((r.status() !== 200 && p !== '/404.html') || hs || errs.length || bad.length) { fail++; console.log('FAIL', line, errs.slice(0, 2)); } else console.log('ok  ', line);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
process.exit(fail ? 1 : 0);
