// Screenshots the timeline, accomplishments and the Zaytouna enter/exit transitions, then audits colours.
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://localhost:4322/';
const browser = await chromium.launch();
for (const [name, w, h, mob] of [['desktop', 1440, 900, false], ['mobile', 390, 844, true]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4500);
  const at = async (sel, offset, file) => {
    await page.evaluate(([s, o]) => { const e = document.querySelector(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY + o, behavior: 'instant' }); }, [sel, offset]);
    await page.waitForTimeout(1400);
    await page.screenshot({ path: `shots/p-${name}-${file}.png` });
  };
  await at('#experience', 0, 'timeline');
  await at('#education', -60, 'education');
  await at('#ds-ai', 0, 'ds-intro');
  await at('#skills', -60, 'skills');
  await at('#about', 0, 'about');
  await at('#production', 0, 'banner');
  await at('#production', -h * 0.6, 'enter-a');
  await at('#production', -h * 0.2, 'enter-b');
  await at('.zone-out', -h * 0.8, 'exit-a');
  await at('.zone-out', -h * 0.3, 'exit-b');
  await at('#results', 0, 'results');
  await at('#contact', 0, 'contact');
  // colour audit outside #production: report any computed colour not derived from the 4 site colours
  const odd = await page.evaluate(() => {
    const ok = new Set(['29,30,27', '238,233,224', '217,205,187', '168,70,31']);
    const bad = new Map();
    for (const el of document.querySelectorAll('body *')) {
      if (el.closest('#production') || el.closest('picture') || el.closest('.lb') && false) continue;
      if (['IMG', 'VIDEO', 'SOURCE'].includes(el.tagName)) continue;
      const cs = getComputedStyle(el);
      for (const p of ['color', 'backgroundColor', 'borderTopColor', 'outlineColor']) {
        const m = cs[p].match(/rgba?\((\d+), ?(\d+), ?(\d+)/);
        if (!m) continue;
        const k = `${m[1]},${m[2]},${m[3]}`;
        if (!ok.has(k) && !(p !== 'color' && /rgba\(.*, 0\)/.test(cs[p]))) bad.set(`${p} ${cs[p]}`, (el.className?.baseVal ?? el.className) || el.tagName);
      }
    }
    return [...bad].slice(0, 20);
  });
  const oxideInZay = await page.evaluate(() => [...document.querySelectorAll('#production, #production *')].filter((el) => ['color', 'backgroundColor', 'borderTopColor', 'outlineColor', 'boxShadow', 'fill', 'stroke'].some((p) => getComputedStyle(el)[p].includes('168, 70, 31'))).map((e) => e.className?.baseVal ?? e.className));
  console.log(name, 'oxide inside #production:', oxideInZay.length ? oxideInZay : 'none');
  console.log(name, odd.length ? odd : 'palette clean outside #production');
  await ctx.close();
}
await browser.close();
