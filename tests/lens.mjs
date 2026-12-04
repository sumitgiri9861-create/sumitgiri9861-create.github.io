import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
const base = process.env.BASE || 'http://127.0.0.1:5321';
const shots = process.env.SHOTS;
const b = await chromium.launch();
let fail = 0;
for (const reduce of [false, true]) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const lens = p.locator('#lens');
  for (const v of ['tablet', 'vision', 'street']) {
    const btn = p.locator(`[data-lens="${v}"]`);
    await btn.focus(); await p.keyboard.press('Enter');
    await p.waitForTimeout(reduce ? 100 : 3000);
    const pressed = await btn.getAttribute('aria-pressed');
    const note1 = await p.locator('[data-lens-note]').innerText();
    if (shots && !reduce) await lens.screenshot({ path: `${shots}/lens-${v}-problem.png` });
    const ax = (await new AxeBuilder({ page: p }).include('#lens').analyze()).violations.filter(x => ['serious','critical'].includes(x.impact));
    await p.locator('[data-lens-fix]').focus(); await p.keyboard.press('Enter');
    const note2 = await p.locator('[data-lens-note]').innerText();
    if (shots && !reduce) await lens.screenshot({ path: `${shots}/lens-${v}-fixed.png` });
    await p.keyboard.press('Escape');
    const back = await p.locator('[data-lens="normal"]').getAttribute('aria-pressed');
    const focusOk = await p.evaluate(() => document.activeElement?.dataset?.lens === 'normal');
    const ok = pressed === 'true' && note1 !== note2 && back === 'true' && focusOk && !ax.length;
    if (!ok) fail++;
    console.log(ok ? 'ok  ' : 'FAIL', reduce ? 'reduce' : 'full', v, { pressed, changed: note1 !== note2, escBack: back, focusOk, axe: ax.map(x => x.id) });
  }
  if (errs.length) { fail++; console.log('errors', errs); }
  await ctx.close();
}
await b.close(); process.exit(fail ? 1 : 0);
