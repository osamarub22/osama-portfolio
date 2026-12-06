import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [n,w,h] of [['desktop',1440,900],['mobile',390,844]]) {
  const p = await (await b.newContext({ viewport:{width:w,height:h} })).newPage();
  await p.goto('http://localhost:4322/', { waitUntil:'networkidle' }); await p.waitForTimeout(4500);
  await p.evaluate(() => document.querySelector('.zay-intro').scrollIntoView());
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => ({ video: !!document.querySelector('.zay-bgvideo'), bg: getComputedStyle(document.querySelector('.zay-intro')).backgroundColor, grain: !!document.querySelector('.zay-intro > .grain') }));
  console.log(n, JSON.stringify(r));
  await p.screenshot({ path:`shots/${n}-zay-intro.png` });
}
await b.close();
