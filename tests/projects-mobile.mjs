// Screenshots the AI project grid at 360 and 390 and fails on overflow inside cards.
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://localhost:4322/';
const browser = await chromium.launch();
let bad = 0;
for (const w of [360, 390, 767]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4500);
  await page.evaluate(() => document.querySelector('.proj-grid').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const g = document.querySelector('.proj-grid');
    const cols = getComputedStyle(g).gridTemplateColumns.split(' ').length;
    const over = [...g.querySelectorAll('.proj *')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'hidden' && e.clientWidth > 0).map((e) => e.className || e.tagName);
    return { cols, over, page: document.documentElement.scrollWidth };
  });
  console.log(w, r);
  if (r.cols !== 2 || r.over.length || r.page > w) bad++;
  await page.screenshot({ path: `shots/proj-${w}.png` });
  await ctx.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
