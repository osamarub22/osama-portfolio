import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://localhost:4322/';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
await p.goto(base, { waitUntil: 'networkidle' }); await p.waitForTimeout(4200);
for (const id of ['experience', 'projects', 'skills', 'certifications', 'clients', 'education']) {
  await p.evaluate((id) => scrollTo({ top: document.getElementById(id).getBoundingClientRect().top + scrollY - 70, behavior: 'instant' }), id);
  await p.waitForTimeout(1500); await p.screenshot({ path: `shots/x-${id}.png` });
}
await p.evaluate(() => document.querySelector('.reels').scrollIntoView({ behavior: 'instant' }));
await p.waitForTimeout(800);
await p.evaluate(() => scrollBy(0, 5000)); await p.waitForTimeout(1500);
const card = p.locator('.reel-card').nth(7);
await card.hover({ force: true }); await p.waitForTimeout(1500);
await p.screenshot({ path: 'shots/x-reels-end.png' });
await card.click({ force: true }); await p.waitForTimeout(1200);
await p.screenshot({ path: 'shots/x-lightbox-video.png' });
await p.keyboard.press('Escape');
await p.locator('#gallery .shot').nth(14).scrollIntoViewIfNeeded(); await p.locator('#gallery .shot').nth(14).click(); await p.waitForTimeout(1000);
await p.screenshot({ path: 'shots/x-lightbox-img.png' });
await b.close();
