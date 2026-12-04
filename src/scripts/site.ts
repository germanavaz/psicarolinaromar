// Progressive enhancement only: the page is complete without this file.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Header: gains a translucent surface once the page has scrolled. */
function initHeader() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;
  const sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:24px;pointer-events:none';
  document.body.prepend(sentinel);
  new IntersectionObserver(([entry]) => {
    header.toggleAttribute('data-scrolled', !entry.isIntersecting);
  }).observe(sentinel);
}

/* Image reveals: play once when the frame is meaningfully in view. */
function initReveals() {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  // Observe the unclipped parent: the hidden state uses clip-path, and Chrome
  // excludes a target's own clip-path area from its intersection.
  const targets = new Map<Element, HTMLElement>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        targets.get(entry.target)?.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0 },
  );
  items.forEach((el) => {
    const watch = el.parentElement ?? el;
    targets.set(watch, el);
    io.observe(watch);
  });
}

/* Mobile booking bar: appears after the hero, steps aside at the contact section. */
function initMobileCta() {
  const bar = document.querySelector<HTMLElement>('[data-mobile-cta]');
  const hero = document.querySelector('[data-hero]');
  const contact = document.querySelector('[data-contact]');
  if (!bar || !hero || !contact) return;
  const links = bar.querySelectorAll<HTMLElement>('a');
  let heroVisible = true;
  let contactVisible = false;

  const update = () => {
    const show = !heroVisible && !contactVisible;
    bar.toggleAttribute('data-visible', show);
    bar.setAttribute('aria-hidden', String(!show));
    links.forEach((a) => (show ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')));
  };

  new IntersectionObserver(([e]) => {
    heroVisible = e.isIntersecting;
    update();
  }, { rootMargin: '0px 0px -40% 0px' }).observe(hero);

  new IntersectionObserver(([e]) => {
    contactVisible = e.isIntersecting;
    update();
  }).observe(contact);
}

/* Testimonials rail: native scroll-snap, with buttons and a position counter. */
function initRail() {
  const rail = document.querySelector<HTMLElement>('[data-rail]');
  const prev = document.querySelector<HTMLButtonElement>('[data-rail-prev]');
  const next = document.querySelector<HTMLButtonElement>('[data-rail-next]');
  const current = document.querySelector<HTMLElement>('[data-rail-current]');
  if (!rail || !prev || !next || !current) return;
  const cards = Array.from(rail.children) as HTMLElement[];
  // scroll-padding mirrors the rail's padding; read the resolved padding (scroll-padding may come back as an unresolved calc).
  const inset = () => parseFloat(getComputedStyle(rail).paddingLeft) || 0;

  const activeIndex = () => {
    const start = rail.getBoundingClientRect().left + inset();
    let best = 0;
    let bestDist = Infinity;
    cards.forEach((card, i) => {
      const d = Math.abs(card.getBoundingClientRect().left - start);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  };

  const sync = () => {
    const max = rail.scrollWidth - rail.clientWidth;
    prev.disabled = rail.scrollLeft <= 2;
    next.disabled = rail.scrollLeft >= max - 2;
    const i = next.disabled ? cards.length - 1 : activeIndex();
    current.textContent = String(i + 1).padStart(2, '0');
  };

  const go = (dir: 1 | -1) => {
    const i = Math.min(cards.length - 1, Math.max(0, activeIndex() + dir));
    const target = cards[i];
    const offset = target.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft - inset();
    rail.scrollTo({ left: offset, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  };

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  let ticking = false;
  rail.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        sync();
        ticking = false;
      });
    },
    { passive: true },
  );
  window.addEventListener('resize', sync, { passive: true });
  sync();
}

/* Hero walk-in fallback for browsers without CSS scroll-driven animations
   (the CSS version runs off the main thread, so it is preferred when available).
   Mirrors the CSS ranges; writes transforms straight to style, once per frame. */
function initHeroWalkFallback() {
  if (CSS.supports('animation-timeline: view()') || reduceMotion.matches) return;
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const zoom = hero?.querySelector<HTMLElement>('.hero-zoom');
  const overlay = hero?.querySelector<HTMLElement>('.hero-overlay');
  const veil = hero?.querySelector<HTMLElement>('.hero-veil');
  const light = hero?.querySelector<HTMLElement>('.hero-light');
  if (!hero || !zoom || !overlay || !veil || !light) return;

  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const range = (p: number, from: number, to: number) => clamp01((p - from) / (to - from));
  let queued = false;

  const render = () => {
    queued = false;
    const travel = hero.offsetHeight - window.innerHeight;
    if (travel <= 0) return;
    const p = clamp01(-hero.getBoundingClientRect().top / travel);
    zoom.style.transform = `scale(${1 + 0.65 * p})`;
    const copy = range(p, 0, 0.35);
    overlay.style.opacity = String(1 - copy);
    overlay.style.transform = `translateY(${-6 * copy}vh)`;
    veil.style.opacity = String(1 - range(p, 0, 0.45));
    light.style.opacity = String(range(p, 0.68, 1));
  };

  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(render);
  };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
  render();
}

/* Looping decoration (rising seeds, gallery strip) stops costing frames once it is off-screen. */
function initOffscreenPause() {
  const items = document.querySelectorAll<HTMLElement>('[data-pause-offscreen]');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) (e.target as HTMLElement).toggleAttribute('data-offscreen', !e.isIntersecting);
  });
  items.forEach((el) => io.observe(el));
}

initHeader();
initHeroWalkFallback();
initOffscreenPause();
initReveals();
initMobileCta();
initRail();
