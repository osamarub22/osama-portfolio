// Quick production check: CV bytes, no instagram embeds, menu.
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'https://osama-abualrub.netlify.app/';
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.goto(base, { waitUntil: 'networkidle' }); await p.waitForTimeout(4000);
console.log('iframes', await p.locator('iframe').count(), 'embed-html', (await p.content()).includes('instagram.com/reel/') && /instagram\.com\/[^"']*\/embed/.test(await p.content()));
console.log('headline roles', await p.$eval('.hero .sr', (e) => e.textContent));
const cv = await p.request.get(new URL('/Osama-Abu-Al-Rub-CV.pdf', base).href);
console.log('cv', cv.status(), (await cv.body()).length);
console.log('errors', errs);
await b.close();
