import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
let lenis: Lenis | null = null;

/* ───────── Smooth scroll ───────── */
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ───────── Navigation ───────── */
const nav = $('#nav')!;
const menuBtn = $<HTMLButtonElement>('#menu-btn')!;
const menuPanel = $('#menu-panel')!;
const menuLinks = $$('[data-menu-link]', menuPanel);
const root = document.documentElement;
let menuIsOpen = false;
let menuTl: gsap.core.Timeline | null = null;

/* open: panel clips in from the top, links rise in with a stagger. close: the same timeline in reverse.
   reduced motion: a simple opacity fade. The Menu/Close label and icon morph is driven by aria-expanded in CSS. */
const buildMenuTl = () => {
  menuTl?.kill();
  gsap.set([menuPanel, ...menuLinks], { clearProps: 'all' });
  menuTl = gsap.timeline({
    paused: true,
    defaults: { ease: 'power3.out' },
    onReverseComplete: () => { menuPanel.classList.remove('open', 'closing'); },
  });
  if (reduce) {
    menuTl.fromTo(menuPanel, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none' });
  } else {
    menuTl
      .fromTo(menuPanel, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'expo.inOut' }, 0)
      .fromTo(menuLinks, { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out' }, 0.25);
  }
};

const setMenu = (open: boolean, immediate = false) => {
  if (open === menuIsOpen) return;
  menuIsOpen = open;
  menuBtn.setAttribute('aria-expanded', String(open));
  /* scroll lock */
  open ? lenis?.stop() : lenis?.start();
  root.style.overflow = open ? 'hidden' : '';
  document.body.style.overflow = open ? 'hidden' : '';
  if (!menuTl) buildMenuTl();
  if (open) {
    menuPanel.classList.remove('closing');
    menuPanel.classList.add('open');
    menuTl!.timeScale(1).play();
    menuLinks[0]?.focus({ preventScroll: true });
  } else if (immediate) {
    menuTl!.progress(0).pause();
    menuPanel.classList.remove('open', 'closing');
  } else {
    menuPanel.classList.add('closing');
    menuTl!.timeScale(1.4).reverse();
  }
};
menuBtn.addEventListener('click', () => setMenu(!menuIsOpen));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuIsOpen) { setMenu(false); menuBtn.focus(); } });
/* leaving the mobile layout while open: close without animation */
matchMedia('(min-width: 1000px)').addEventListener('change', (e) => { if (e.matches) setMenu(false, true); });

document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a || a.getAttribute('href') === '#') return;
  const target = $(a.getAttribute('href')!);
  if (!target) return;
  if (menuIsOpen) setMenu(false);
  if (lenis) {
    e.preventDefault();
    lenis.scrollTo(target, { duration: 1.5, offset: 0, easing: (t) => 1 - Math.pow(1 - t, 4) });
    history.replaceState(null, '', a.getAttribute('href'));
  }
});

const links = $$<HTMLAnchorElement>('[data-nav]');
const ind = $('#nav-ind')!;
const moveInd = (id: string) => {
  const a = links.find((l) => l.dataset.nav === id);
  links.forEach((l) => (l === a ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')));
  if (!a || !a.offsetWidth) return;
  gsap.to(ind, { x: a.offsetLeft + 4, scaleX: a.offsetWidth - 8, duration: 0.5, ease: 'power3.out', overwrite: true });
};
const zoneOf = (el: HTMLElement) => el.dataset.zone ?? 'ds';
['hero', 'about', 'education', 'ds-ai', 'production', 'results', 'contact'].forEach((id) => {
  const el = document.getElementById(id)!;
  ScrollTrigger.create({
    trigger: el,
    start: 'top 55%',
    end: 'bottom 55%',
    refreshPriority: -1, // compute after pinned sections have added their spacing
    onToggle: (self) => {
      if (self.isActive) { moveInd(id); document.body.dataset.zone = zoneOf(el); }
    },
  });
});
ScrollTrigger.create({ start: 40, end: 'max', onUpdate: (s) => nav.classList.toggle('solid', s.scroll() > 40) });
addEventListener('resize', () => { const cur = links.find((l) => l.getAttribute('aria-current')); if (cur) moveInd(cur.dataset.nav!); });
moveInd('hero');

/* ───────── Hero pieces ───────── */
const hero = $('#hero')!;
const roles = $$('.role', hero);
if (reduce) hero.classList.add('no-rotate');

let roleTl: gsap.core.Timeline | null = null;
if (!reduce && roles.length > 1) {
  roleTl = gsap.timeline({ repeat: -1, paused: true });
  roles.forEach((r) => {
    roleTl!
      .fromTo(r, { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: 'expo.out' })
      .to(r, { yPercent: -70, opacity: 0, duration: 0.5, ease: 'power3.in' }, '+=1.7');
  });
}

/* ───────── Intro ───────── */
const intro = $('#intro');
const introDone = () => {
  intro?.remove();
  document.documentElement.classList.add('is-loaded');
  lenis?.start();
  heroIn?.play();
  roleTl?.play();
};
let heroIn: gsap.core.Timeline | null = null;

/* the diagonal seam of the hero frame sweeps in from the right edge to its resting position */
const seamReveal = () => {
  const frame = $('#split')!;
  const line = $('#seam-line') as unknown as SVGLineElement;
  const rest = { t: 62, b: 50 };
  const o = { t: 100, b: 100 };
  const apply = () => {
    frame.style.setProperty('--t', String(o.t));
    frame.style.setProperty('--b', String(o.b));
    line.setAttribute('x1', String(o.t));
    line.setAttribute('x2', String(o.b));
  };
  apply();
  return gsap.to(o, { t: rest.t, b: rest.b, duration: 1.6, ease: 'expo.out', onUpdate: apply });
};

/* ───────── Everything that needs fonts/layout ───────── */
const start = () => {
  /* hero headline split (played after the intro) */
  const h1 = $('#hero-title')!;
  if (!reduce) {
    heroIn = gsap.timeline({ paused: true });
    SplitText.create(h1, {
      type: 'lines,chars',
      mask: 'lines',
      linesClass: 'sl',
      aria: 'none',
      autoSplit: true,
      onSplit(self) {
        heroIn!.clear();
        heroIn!
          .from(self.chars, { yPercent: 115, duration: 1, stagger: 0.03, ease: 'expo.out' }, 0)
          .from($$('[data-hero-fade]'), { opacity: 0, y: 28, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 0.3)
          .from('#split', { opacity: 0, y: 24, duration: 1, ease: 'power3.out' }, 0.1)
          .add(seamReveal(), 0.25)
          .from('.tag', { opacity: 0, scale: 0.8, duration: 0.6, stagger: 0.15, ease: 'back.out(2)' }, 0.9);
        return heroIn!;
      },
    });
  }

  /* intro sequence */
  const seen = sessionStorage.getItem('intro-seen') === '1';
  if (intro && !reduce && !seen) {
    sessionStorage.setItem('intro-seen', '1');
    lenis?.stop();
    const counter = { v: 0 };
    const out = $('#intro-count')!;
    const tl = gsap.timeline({ onComplete: introDone });
    tl.from('#intro .sym-0', { x: -70, opacity: 0, duration: 0.9, ease: 'expo.out' })
      .from('#intro .sym-1', { x: 70, opacity: 0, duration: 0.9, ease: 'expo.out' }, '<')
      .to(counter, { v: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: () => (out.textContent = String(Math.round(counter.v)).padStart(3, '0')) }, 0)
      .to('#intro .mark', { rotation: 360, duration: 1.1, ease: 'power3.inOut' }, 0.2)
      .to('#intro', { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '+=0.1');
    setTimeout(() => { if (document.getElementById('intro')) { tl.progress(1); } }, 6000);
  } else {
    introDone();
  }

  /* ───── responsive motion via matchMedia ───── */
  const mm = gsap.matchMedia();
  mm.add(
    {
      desktop: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
      mobile: '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
      reduced: '(prefers-reduced-motion: reduce)',
    },
    (ctx) => {
      const { desktop, mobile, reduced } = ctx.conditions as { desktop: boolean; mobile: boolean; reduced: boolean };

      /* counters always resolve to their final value */
      const counters = $$('[data-count]');
      if (reduced) {
        counters.forEach((c) => (c.textContent = c.dataset.count!));
        return;
      }

      const dist = mobile ? 20 : 36;

      /* headline reveals */
      $$('[data-split]').forEach((el) => {
        if (el.id === 'hero-title') return;
        const chars = el.dataset.split === 'chars';
        SplitText.create(el, {
          type: chars ? 'lines,chars' : 'lines',
          mask: 'lines',
          linesClass: 'sl',
          aria: 'none',
          autoSplit: true,
          onSplit(self) {
            return gsap.from(chars ? self.chars : self.lines, {
              yPercent: 110,
              duration: mobile ? 0.8 : 1.1,
              stagger: chars ? 0.04 : 0.12,
              ease: 'expo.out',
              scrollTrigger: { trigger: el, start: 'top 85%', once: true },
            });
          },
        });
      });

      /* section reveals */
      $$('[data-reveal]').forEach((el) =>
        gsap.fromTo(el, { opacity: 0, y: dist }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
      );
      $$('[data-stagger]').forEach((el) =>
        gsap.fromTo(Array.from(el.children), { opacity: 0, y: dist }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } }),
      );

      /* oxide underline under each DS & AI subsection title draws in */
      $$('.block-head .h-md').forEach((h) => gsap.to(h, { '--u': 1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }));

      /* timeline progress + items */
      /* basalt → charcoal when Zaytouna scrolls in, charcoal → limestone when it scrolls out */
      gsap.fromTo('#production', { backgroundColor: '#1d1e1b' }, { backgroundColor: '#181914', ease: 'none', scrollTrigger: { trigger: '#production', start: 'top bottom', end: 'top 30%', scrub: true } });
      gsap.fromTo('.zone-in', { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: '#production', start: 'top bottom', end: 'top 15%', scrub: true } });
      gsap.fromTo('.zone-out', { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: '.zone-out', start: 'top bottom', end: 'bottom 70%', scrub: true } });

      /* timeline: oxide line scrubs with the scroll; each dot lights when the line reaches it */
      const tlDots = $$('.tl-item');
      const lineEl = $('.tl-line')!;
      const lightDots = (p: number) => {
        const lineTop = lineEl.getBoundingClientRect().top;
        const lineH = lineEl.getBoundingClientRect().height;
        tlDots.forEach((it) => {
          const y = it.getBoundingClientRect().top + parseFloat(getComputedStyle(it, '::before').top || '0') - lineTop;
          it.classList.toggle('lit', p > 0.001 && p * lineH >= y - 1);
        });
      };
      gsap.to('.tl-line i', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#timeline', start: 'top 70%', end: 'bottom 70%', scrub: true, onUpdate: (st) => lightDots(st.progress), onRefresh: (st) => lightDots(st.progress) } });
      $$('.tl-item').forEach((el) =>
        gsap.from(el, { opacity: 0, x: mobile ? 0 : 30, y: mobile ? 20 : 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } }),
      );

      /* education numerals */
      gsap.from('.edu-years', { opacity: 0, x: -60, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.edu-card', start: 'top 80%', once: true } });

      /* counters */
      counters.forEach((c) => {
        const end = Number(c.dataset.count);
        const o = { v: 0 };
        c.textContent = '0';
        ScrollTrigger.create({
          trigger: c, start: 'top 90%', once: true,
          onEnter: () => gsap.to(o, { v: end, duration: 2, ease: 'power2.out', onUpdate: () => (c.textContent = String(Math.round(o.v))) }),
        });
      });

      /* hero scroll drift */
      gsap.to('.hero-copy', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

      /* banner parallax */
      if (matchMedia('(min-width: 768px)').matches) gsap.fromTo('.banner-img img', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.zay-banner', start: 'top bottom', end: 'bottom top', scrub: true } });

      if (desktop) {
        /* side images parallax */
        gsap.to('.side-l', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.flank', start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.to('.side-r', { yPercent: 16, ease: 'none', scrollTrigger: { trigger: '.flank', start: 'top bottom', end: 'bottom top', scrub: true } });

        /* pinned horizontal reels */
        const section = $('.reels')!;
        const track = $('#reels-track')!;
        const bar = $('#reels-bar')!;
        const viewport = $('.reels-viewport')!;
        const pad = () => parseFloat(getComputedStyle(viewport).paddingLeft);
        const distance = () => Math.max(0, track.scrollWidth - (innerWidth - pad() * 2));
        const st = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section, start: 'top top', end: () => '+=' + distance(),
            pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set(bar, { scaleX: self.progress }),
          },
        }).scrollTrigger!;
        /* keyboard: bring a focused card into view by scrolling the pin */
        const onFocus = (e: FocusEvent) => {
          const card = (e.target as HTMLElement).closest<HTMLElement>('.reel');
          if (!card) return;
          const d = distance();
          if (!d) return;
          const center = card.offsetLeft + card.offsetWidth / 2 - innerWidth / 2 + pad();
          const p = gsap.utils.clamp(0, 1, center / d);
          const y = st.start + p * (st.end - st.start);
          lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y);
        };
        track.addEventListener('focusin', onFocus);
        return () => track.removeEventListener('focusin', onFocus);
      }
    },
  );

  /* ───── fine-pointer extras ───── */
  if (finePointer && !reduce) {
    /* custom cursor */
    const c = $('#cursor')!;
    const label = $('span', c)!;
    const xTo = gsap.quickTo(c, 'x', { duration: 0.4, ease: 'power3' });
    const yTo = gsap.quickTo(c, 'y', { duration: 0.4, ease: 'power3' });
    addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); if (c.style.opacity !== '1') gsap.to(c, { opacity: 1, duration: 0.3 }); });
    document.addEventListener('pointerover', (e) => {
      const t = e.target as HTMLElement;
      const w = t.closest<HTMLElement>('[data-cursor]');
      if (w) { label.textContent = w.dataset.cursor!; c.classList.add('on'); gsap.to(c, { scale: 1.9, duration: 0.35, ease: 'power3.out' }); }
      else if (t.closest('a,button')) { c.classList.remove('on'); gsap.to(c, { scale: 1.4, duration: 0.3 }); }
      else { c.classList.remove('on'); gsap.to(c, { scale: 1, duration: 0.3 }); }
    });
    document.documentElement.addEventListener('pointerleave', () => gsap.to(c, { opacity: 0, duration: 0.2 }));

    /* magnetic buttons */
    $$('[data-magnetic]').forEach((el) => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.5)' });
      const my = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.5)' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.28);
        my((e.clientY - (r.top + r.height / 2)) * 0.28);
      });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });

  }

  /* ───── video previews ───── */
  const srcFor = (v: HTMLVideoElement) => {
    const name = v.dataset.name!;
    return v.canPlayType('video/webm; codecs="vp9"') ? `/video/${name}.webm` : `/video/${name}.mp4`;
  };
  if (!reduce) {
    $$<HTMLVideoElement>('[data-preview-video]').forEach((v) => {
      const card = v.closest<HTMLElement>('.reel-card')!;
      const on = () => { if (!v.src) v.src = srcFor(v); v.play().then(() => v.classList.add('live')).catch(() => {}); };
      const off = () => { v.pause(); v.classList.remove('live'); v.currentTime = 0; };
      card.addEventListener('pointerenter', (e) => { if ((e as PointerEvent).pointerType === 'mouse') on(); });
      card.addEventListener('pointerleave', off);
      card.addEventListener('focus', on);
      card.addEventListener('blur', off);
    });
  }

  /* ───── nav logo: top half oxide, pale olive while the Zaytouna section is in view ───── */
  const logoTop = $('.nav .brand .sym-0 path');
  if (logoTop) {
    const to = (c: string) => gsap.to(logoTop, { attr: { fill: c }, duration: reduce ? 0 : 0.6, ease: 'power2.out', overwrite: true });
    ScrollTrigger.create({
      trigger: '#production', start: 'top 55%', end: 'bottom 45%',
      onToggle: (self) => to(self.isActive ? '#B5BD8A' : '#A8461F'),
    });
  }

  /* ───── project filter ───── */
  const chips = $$<HTMLButtonElement>('.chip-btn');
  const cards = $$('.proj');
  const empty = $('#proj-empty')!;
  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      const f = chip.dataset.filter!;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      let shown = 0;
      cards.forEach((card) => {
        const always = card.dataset.cat === '__always';
        const match = always || f === 'all' || card.dataset.cat === f;
        card.hidden = !match;
        if (match && !always) shown++;
        if (match && !reduce) gsap.fromTo(card, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', clearProps: 'opacity,transform' });
      });
      empty.hidden = shown > 0;
      ScrollTrigger.refresh();
    }),
  );

  /* ───── lightbox ───── */
  initLightbox();

  const refresh = () => ScrollTrigger.refresh();
  document.readyState === 'complete' ? setTimeout(refresh, 200) : addEventListener('load', () => setTimeout(refresh, 200), { once: true });
};

function initLightbox() {
  const dlg = $<HTMLDialogElement>('#lightbox')!;
  const stage = $('#lb-stage')!;
  const title = $('#lb-title')!;
  const caption = $('#lb-caption')!;
  const count = $('#lb-count')!;
  const open = $<HTMLAnchorElement>('#lb-open')!;
  let group: HTMLElement[] = [];
  let idx = 0;
  let opener: HTMLElement | null = null;

  const render = (i: number) => {
    idx = (i + group.length) % group.length;
    const it = group[idx];
    const d = it.dataset;
    stage.replaceChildren();
    if (d.type === 'image') {
      const img = new Image();
      img.src = d.full!;
      img.alt = `${d.title}. ${d.caption}.`;
      stage.append(img);
    } else if (d.type === 'file') {
      const v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'none';
      v.poster = d.poster!;
      v.setAttribute('aria-label', `${d.title}, full video`);
      v.src = d.file!;
      stage.append(v);
      v.play().catch(() => {}); // user gesture opened the dialog, so sound is allowed
    } else if (d.type === 'embed') {
      const f = document.createElement('iframe');
      f.src = d.embed!;
      f.title = `${d.title} video`;
      f.dataset.platform = d.platform!;
      f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      stage.append(f);
    } else {
      const v = document.createElement('video');
      v.controls = true; v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true;
      v.setAttribute('aria-label', `${d.title}, preview clip`);
      const name = d.preview!;
      for (const [ext, type] of [['webm', 'video/webm'], ['mp4', 'video/mp4']]) {
        const s = document.createElement('source');
        s.src = `/video/${name}.${ext}`; s.type = type; v.append(s);
      }
      stage.append(v);
    }
    title.textContent = d.title ?? '';
    caption.textContent = d.caption ?? '';
    count.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(group.length).padStart(2, '0')}`;
    if (d.href) { open.href = d.href; open.hidden = false; } else open.hidden = true;
    const multi = group.length > 1;
    ($('#lb-prev') as HTMLElement).hidden = !multi;
    ($('#lb-next') as HTMLElement).hidden = !multi;
  };

  document.addEventListener('click', (e) => {
    const it = (e.target as HTMLElement).closest<HTMLElement>('[data-lb-item]');
    if (!it) return;
    const g = it.closest<HTMLElement>('[data-lb-group]')!;
    group = $$('[data-lb-item]', g);
    opener = it;
    render(group.indexOf(it));
    dlg.showModal();
    lenis?.stop();
    $('#lb-close')!.focus();
  });
  $('#lb-prev')!.addEventListener('click', () => render(idx - 1));
  $('#lb-next')!.addEventListener('click', () => render(idx + 1));
  $('#lb-close')!.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target === stage) dlg.close(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); render(idx + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); render(idx - 1); }
  });
  dlg.addEventListener('close', () => {
    stage.replaceChildren();
    lenis?.start();
    opener?.focus({ preventScroll: true });
  });
}

(document.fonts?.ready ?? Promise.resolve()).then(start);
