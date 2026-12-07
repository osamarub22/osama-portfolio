import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://localhost:4322/';
const b = await chromium.launch();
for (const [n,w,h,touch] of [['desktop',1440,900,false],['mobile',390,844,true]]) {
  const ctx = await b.newContext({ viewport:{width:w,height:h}, hasTouch:touch, isMobile:touch });
  const p = await ctx.newPage(); const logs=[];
  p.on('console',m=>['error','warning'].includes(m.type())&&logs.push(m.text())); p.on('pageerror',e=>logs.push(e.message));
  await p.goto(base,{waitUntil:'networkidle'}); await p.waitForTimeout(4500);
  // scroll through everything so reveals fire
  const H = await p.evaluate(()=>document.documentElement.scrollHeight);
  for (let y=0;y<H;y+=500){ await p.evaluate(y=>window.scrollTo(0,y),y); await p.waitForTimeout(120); }
  await p.waitForTimeout(1500);
  // g clipping: every split mask must contain its line fully
  const clip = await p.evaluate(()=>[...document.querySelectorAll('.sl-mask')].map(m=>{const l=m.firstElementChild;const a=m.getBoundingClientRect(),c=l.getBoundingClientRect();const cs=getComputedStyle(m);return {t:l.textContent.slice(0,24),padB:cs.paddingBottom,over:cs.overflow,room:+(a.bottom-c.bottom).toFixed(1),fs:getComputedStyle(l).fontSize}}));
  console.log(n,'masks',clip.length, JSON.stringify(clip.slice(0,3)));
  // caption inside frame
  console.log(n,'caption', await p.evaluate(()=>{const f=document.querySelector('.about-photo figcaption').getBoundingClientRect(),i=document.querySelector('.about-photo img').getBoundingClientRect();return {inside:f.left>=i.left&&f.right<=i.right&&f.top>=i.top&&f.bottom<=i.bottom}}));
  // timeline
  for (const frac of [0,0.5,1]) {
    await p.evaluate((f)=>{const t=document.getElementById('timeline').getBoundingClientRect();window.scrollTo(0,scrollY+t.top-innerHeight*0.7+ f*t.height)},frac); await p.waitForTimeout(700);
    console.log(n,'timeline',frac, await p.evaluate(()=>({lit:document.querySelectorAll('.tl-item.lit').length,of:document.querySelectorAll('.tl-item').length,line:getComputedStyle(document.querySelector('.tl-line i')).transform})));
  }
  // logo colours
  const fill = ()=>p.evaluate(()=>getComputedStyle(document.querySelector('.nav .sym-0 path')).fill);
  await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(800); console.log(n,'logo top @hero',await fill());
  await p.evaluate(()=>document.getElementById('production').scrollIntoView()); await p.waitForTimeout(1500); console.log(n,'logo top @zaytouna',await fill());
  await p.evaluate(()=>document.getElementById('contact').scrollIntoView()); await p.waitForTimeout(1500); console.log(n,'logo top @contact',await fill());
  console.log(n,'console', logs.length?logs:'clean');
  await ctx.close();
}
await b.close();
