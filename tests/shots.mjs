// Screenshots every section at 1440 and 390 and reports console problems.
// Usage: node tests/shots.mjs [baseUrl]   (run `npm run build && npm run preview` first)
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://localhost:4322/';
const sections = ['hero', 'about', 'education', 'ds-ai', 'production', 'reels', 'gallery', 'media-results', 'clients', 'results', 'contact'];
const browser = await chromium.launch();
let problems = 0;
for (const [name, w, h] of [['desktop', 1440, 900], ['mobile', 390, 844], ['mobile360', 360, 740]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: name !== 'desktop', isMobile: name !== 'desktop' });
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && logs.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => logs.push('requestfailed: ' + r.url()));
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4500); // intro
  for (const id of sections) {
    await page.evaluate((id) => {
      const el = document.getElementById(id);
      const y = el.getBoundingClientRect().top + scrollY - (id === 'hero' ? 0 : 0);
      scrollTo({ top: y, behavior: 'instant' });
    }, id);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `shots/${name}-${id}.png` });
  }
  const ow = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  if (ow[0] > ow[1]) logs.push(`horizontal overflow: ${ow[0]} > ${ow[1]}`);
  console.log(name, logs.length ? logs : 'console clean');
  problems += logs.length;
  await ctx.close();
}
await browser.close();
process.exit(problems ? 1 : 0);
