// Behavioural checks: filters, lightboxes, keyboard, mobile menu, reduced motion.
// Usage: node tests/interactions.mjs [baseUrl]
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://localhost:4322/';
const browser = await chromium.launch();
let fails = 0;
const ok = (c, msg) => { console.log(c ? '  ok  ' : ' FAIL ', msg); if (!c) fails++; };

async function fresh(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4200);
  return { ctx, page, errs };
}

console.log('# desktop');
{
  const { ctx, page, errs } = await fresh();
  // filters
  await page.locator('#projects').scrollIntoViewIfNeeded();
  const visible = () => page.locator('.proj:not([hidden]):not(.more)').count();
  ok((await visible()) === 2, 'All shows 2 projects');
  await page.click('[data-filter="NLP"]');
  ok((await visible()) === 1, 'NLP shows 1 project');
  ok((await page.getAttribute('[data-filter="NLP"]', 'aria-pressed')) === 'true', 'NLP chip aria-pressed');
  await page.click('[data-filter="Computer Vision"]');
  ok((await visible()) === 0 && (await page.locator('#proj-empty').isVisible()), 'Computer Vision shows empty state');
  await page.click('[data-filter="all"]');
  ok((await visible()) === 2, 'All restores');

  // gallery lightbox
  const shot = page.locator('#gallery .shot').first();
  await shot.scrollIntoViewIfNeeded();
  await shot.click();
  await page.waitForSelector('#lightbox[open]');
  await page.locator('#lb-stage img').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  ok(await page.locator('#lb-stage img').isVisible(), 'gallery lightbox opens with image');
  ok((await page.textContent('#lb-count')).startsWith('01 / 32'), 'counter 01 / 32');
  await page.keyboard.press('ArrowRight');
  ok((await page.textContent('#lb-count')).startsWith('02 / 32'), 'ArrowRight -> 02');
  await page.click('#lb-prev');
  await page.keyboard.press('ArrowLeft');
  ok((await page.textContent('#lb-count')).startsWith('32 / 32'), 'prev wraps to 32');
  await page.keyboard.press('Escape');
  ok(!(await page.locator('#lightbox[open]').count()), 'Esc closes');
  ok(await page.evaluate(() => document.activeElement?.classList.contains('shot')), 'focus returns to thumbnail');

  // reels lightbox (keyboard)
  const reel = page.locator('.reel-card').first();
  await reel.focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('#lightbox[open]');
  const src = await page.getAttribute('#lb-stage iframe', 'src');
  ok(/instagram\.com\/reel\/.+\/embed/.test(src ?? ''), 'instagram reel loads /embed iframe: ' + src);
  await page.keyboard.press('ArrowRight');
  ok((await page.textContent('#lb-count')).startsWith('02 / 09'), 'reel next');
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight');
  ok(await page.locator('#lb-stage video').count() === 1, 'local clip opens <video>');
  await page.keyboard.press('Escape');

  // hover preview
  await page.locator('.reel-card').nth(8).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.locator('.reel-card').nth(8).hover({ force: true });
  await page.waitForTimeout(700);
  ok(await page.evaluate(() => !!document.querySelector('[data-preview-video][src]')), 'hover loads preview video');

  // counters reach final values
  await page.locator('#media-results').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2600);
  const nums = await page.$$eval('[data-count]', (els) => els.map((e) => e.textContent + '/' + e.dataset.count));
  ok(nums.every((n) => n.split('/')[0] === n.split('/')[1]), 'counters finish: ' + nums.join(', '));

  // nav
  await page.click('#nav-list a[data-nav="contact"]');
  await page.waitForTimeout(2200);
  ok((await page.getAttribute('[data-nav="contact"]', 'aria-current')) === 'true', 'nav click scrolls and marks Contact current');
  ok(errs.length === 0, 'no console errors ' + errs.join(' | '));
  await ctx.close();
}

console.log('# mobile');
{
  const { ctx, page, errs } = await fresh({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.tap('#menu-btn');
  ok((await page.getAttribute('#menu-btn', 'aria-expanded')) === 'true', 'menu opens');
  await page.tap('#menu-panel a[href="#ds-ai"]');
  await page.waitForTimeout(2000);
  ok(!(await page.locator('#menu-panel.open').count()), 'menu closes after navigation');
  ok(await page.evaluate(() => document.getElementById('ds-ai').getBoundingClientRect().top < 200), 'scrolled to DS & AI');
  await page.locator('#gallery .shot').first().scrollIntoViewIfNeeded();
  await page.locator('#gallery .shot').first().tap();
  ok(await page.locator('#lightbox[open]').count() === 1, 'mobile gallery lightbox opens');
  await page.tap('#lb-close');
  ok(errs.length === 0, 'no console errors ' + errs.join(' | '));
  await ctx.close();
}

console.log('# reduced motion');
{
  const { ctx, page, errs } = await fresh({ reducedMotion: 'reduce' });
  ok(await page.locator('#intro').count() === 0, 'intro removed');
  const hidden = await page.evaluate(() => [...document.querySelectorAll('[data-reveal],[data-stagger]>*')].filter((e) => getComputedStyle(e).opacity !== '1').length);
  ok(hidden === 0, 'nothing left hidden');
  ok((await page.locator('.hero .role').first().evaluate((e) => getComputedStyle(e).display)) === 'inline', 'roles shown statically');
  ok(errs.length === 0, 'no console errors ' + errs.join(' | '));
  await ctx.close();
}
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
