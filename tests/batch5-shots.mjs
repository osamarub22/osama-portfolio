import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [n,w,h,touch] of [['desktop',1440,900,false],['mobile',390,844,true]]) {
  const ctx = await b.newContext({ viewport:{width:w,height:h}, hasTouch:touch, isMobile:touch });
  const p = await ctx.newPage();
  await p.goto('http://localhost:4322/',{waitUntil:'networkidle'}); await p.waitForTimeout(4500);
  const H = await p.evaluate(()=>document.documentElement.scrollHeight);
  for (let y=0;y<H;y+=500){ await p.evaluate(y=>window.scrollTo(0,y),y); await p.waitForTimeout(100); }
  for (const [id,sel] of [['about','#about'],['contact','#contact'],['timeline','#timeline'],['skills','.skill-group']]) {
    await p.evaluate(s=>{const e=document.querySelector(s);window.scrollTo(0,scrollY+e.getBoundingClientRect().top-100)},sel); await p.waitForTimeout(1600);
    await p.screenshot({path:`shots/b5-${n}-${id}.png`});
  }
  // local video lightbox
  await p.evaluate(()=>document.querySelector('#reels').scrollIntoView()); await p.waitForTimeout(800);
  const card = p.locator('.reel-card[data-type="file"]').first();
  await card.evaluate(e=>e.click()); await p.waitForTimeout(1500);
  console.log(n,'lightbox', await p.evaluate(()=>{const v=document.querySelector('#lb-stage video');return v?{src:v.currentSrc.slice(-30),preload:v.preload,controls:v.controls,muted:v.muted,paused:v.paused,t:v.currentTime}:'no video'}), 'iframe:', await p.locator('#lb-stage iframe').count());
  await p.screenshot({path:`shots/b5-${n}-lightbox.png`});
  await ctx.close();
}
await b.close();
