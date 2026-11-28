import { chromium } from 'playwright';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => m.type()==='error' && errs.push(m.text()));
// motion toggle persistence
await page.goto('http://127.0.0.1:5321/'); 
const before = await page.evaluate(() => document.documentElement.dataset.motion);
await page.evaluate(() => document.querySelector('[data-motion-toggle]').click());
const after = await page.evaluate(() => document.documentElement.dataset.motion);
await page.reload(); const persisted = await page.evaluate(() => document.documentElement.dataset.motion);
console.log('motion', before, '->', after, 'reload:', persisted);
for (const [path, id] of [['homescreen','find-mum'],['navigating-the-city','which-way'],['drift','stop-scrolling'],['accobus','catch-126'],['dissertation','too-much-talking']]) {
  await page.goto(`http://127.0.0.1:5321/case-studies/${path}/`);
  const btn = page.locator(`[data-game-launch="${id}"]`).first();
  const has = await btn.count();
  if (!has) { console.log(id, 'NO LAUNCH BUTTON'); continue; }
  await btn.focus(); await page.keyboard.press('Enter');
  await page.waitForSelector('[role=dialog], .game-host, dialog[open]', { timeout: 5000 }).catch(() => {});
  const txt = await page.evaluate(() => (document.querySelector('[role=dialog], .game-host, dialog[open]')?.innerText || '').slice(0, 90).replace(/\n/g,' | '));
  console.log(id, 'opened:', !!txt, '-', txt);
  await page.keyboard.press('Escape');
}
await page.goto('http://127.0.0.1:5321/work.html'); 
console.log('errors', errs);
await b.close();
