// Screenshots the Zaytouna banner at 360/390/767 and checks the overlay stays inside the banner.
import { chromium } from 'playwright';
const b = await chromium.launch(); let bad = 0;
for (const w of [360, 390, 767]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 800 }, hasTouch: true, isMobile: true })).newPage();
  await p.goto('http://localhost:4322/', { waitUntil: 'networkidle' }); await p.waitForTimeout(4500);
  await p.evaluate(() => { const e = document.querySelector('.zay-banner'); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 64, behavior: 'instant' }); });
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const bn = document.querySelector('.zay-banner').getBoundingClientRect(), c = document.querySelector('.banner-content').getBoundingClientRect(), i = document.querySelector('.banner-img img').getBoundingClientRect(), t = document.querySelector('.zay-name').getBoundingClientRect(); return { banner: [bn.width, bn.height], img: [i.width, Math.round(i.height)], ratio: +(i.width / i.height).toFixed(3), contentTopInImg: Math.round(c.top - i.top), titleRight: Math.round(t.right), over: document.documentElement.scrollWidth > innerWidth }; });
  console.log(w, r); if (r.over || r.titleRight > w - 8 || Math.abs(r.ratio - 1.5) > 0.01) bad++;
  await p.screenshot({ path: `shots/banner-${w}.png` });
}
await b.close(); process.exit(bad ? 1 : 0);
