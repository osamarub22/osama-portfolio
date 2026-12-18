// Screenshots of the latest batch at 1440 and 390: hero, about, zaytouna side image, clients, mobile menu open.
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://localhost:4322/';
const b = await chromium.launch();
for (const [n, w, h, mobile] of [['desktop', 1440, 900, false], ['mobile', 390, 844, true]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
  const p = await ctx.newPage();
  await p.goto(base, { waitUntil: 'networkidle' });
  await p.waitForTimeout(4200);
  const go = async (sel, name, dy = 0) => {
    await p.evaluate(([s, d]) => { const e = document.querySelector(s); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 80 + d); }, [sel, dy]);
    await p.waitForTimeout(1600);
    await p.screenshot({ path: `shots/f-${n}-${name}.png` });
  };
  await p.screenshot({ path: `shots/f-${n}-hero.png` });
  await go('#about', 'about');
  await go('.flank', 'flank', n === 'desktop' ? 500 : 0);
  await go('#clients', 'clients');
  if (mobile) {
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(500);
    await p.tap('#menu-btn');
    await p.waitForTimeout(350);
    await p.screenshot({ path: 'shots/f-mobile-menu-mid.png' });
    await p.waitForTimeout(1200);
    await p.screenshot({ path: 'shots/f-mobile-menu-open.png' });
  }
  await ctx.close();
}
await b.close();
