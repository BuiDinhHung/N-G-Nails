(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = !calm && window.gsap && window.ScrollTrigger;
  let lenis = null;

  /* Navigation */
  const nav = $('[data-nav]'), dock = $('[data-dock]'), sheet = $('#sheet'), burger = $('.nav__burger'), booking = $('#termin');
  const onScroll = () => {
    const b = booking?.getBoundingClientRect();
    nav.classList.toggle('is-solid', scrollY > innerHeight * .35);
    // Im Terminbereich steht der große WhatsApp-Knopf, dort macht die Leiste Platz.
    dock.classList.toggle('is-on', scrollY > innerHeight * .8 && !(b && b.top < innerHeight * .6 && b.bottom > innerHeight * .4));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const toggle = (on) => {
    [nav, sheet].forEach((e) => e.classList.toggle('is-open', on));
    sheet.inert = !on;
    burger.setAttribute('aria-expanded', on);
    burger.setAttribute('aria-label', on ? 'Menü schließen' : 'Menü öffnen');
    root.style.overflow = on ? 'hidden' : '';
    lenis?.[on ? 'stop' : 'start']();
  };
  burger.onclick = () => toggle(!sheet.classList.contains('is-open'));
  $$('a', sheet).forEach((a) => a.addEventListener('click', () => toggle(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet.classList.contains('is-open')) { toggle(false); burger.focus(); } });
  matchMedia('(min-width:800px)').addEventListener('change', (e) => e.matches && toggle(false));

  /* Heutige Öffnungszeit hervorheben (Berliner Zeit) */
  const today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'Europe/Berlin' }).format());
  $$('[data-days]').forEach((e) => e.classList.toggle('is-today', e.dataset.days.split(',').includes(String(today))));

  /* Terminanfrage: Auswahl wird zur WhatsApp-Nachricht */
  const form = $('[data-book]');
  if (form) {
    const update = () => {
      const d = new FormData(form), s = d.get('service');
      const wish = [d.get('day'), d.get('time')].filter(Boolean).join(' ');
      const msg = s || wish
        ? `Hallo ${form.dataset.salon}, ich möchte gerne einen Termin${s ? ` für ${s}` : ''} vereinbaren${wish ? `, am liebsten ${wish}` : ''}. Können Sie mir bitte freie Termine mitteilen? Vielen Dank!`
        : form.dataset.default;
      $('[data-msg]', form).textContent = msg;
      $('[data-send]', form).href = `${form.dataset.wa}?text=${encodeURIComponent(msg)}`;
    };
    let held = null; // erneutes Antippen hebt die Auswahl auf
    $$('input', form).forEach((i) => {
      i.addEventListener('pointerdown', () => { held = i.checked ? i : null; });
      i.addEventListener('click', () => { if (held === i) i.checked = false; held = null; update(); });
    });
    form.addEventListener('change', update);
    form.addEventListener('submit', (e) => e.preventDefault());
    update();
  }

  /* Preise: das Nagelbild folgt der Kategorie */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) $$('[data-nail]').forEach((n) => n.classList.toggle('is-on', n.dataset.nail === e.target.dataset.cat));
  }), { rootMargin: '-50% 0px -50% 0px' });
  $$('[data-cat]').forEach((c) => io.observe(c));

  /* Bildansicht */
  const box = $('.box'), shots = $$('[data-full]');
  if (box) {
    const im = $('img', box), cap = $('figcaption', box);
    let at = 0, x0 = 0;
    const show = (i) => {
      at = (i + shots.length) % shots.length;
      const text = $('img', shots[at]).alt;
      im.classList.remove('in'); im.src = shots[at].dataset.full; im.alt = text; cap.textContent = text;
      void im.offsetWidth; im.classList.add('in');
    };
    shots.forEach((b, i) => b.addEventListener('click', () => { show(i); box.showModal(); lenis?.stop(); root.style.overflow = 'hidden'; }));
    $('.box__x').onclick = () => box.close();
    $('.box__p').onclick = () => show(at - 1);
    $('.box__n').onclick = () => show(at + 1);
    box.addEventListener('click', (e) => e.target === box && box.close());
    box.addEventListener('close', () => { root.style.overflow = ''; lenis?.start(); });
    box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
    box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1)); });
  }

  if (!motion) { root.classList.add('no-pin'); return; }

  /* ── Bewegung ───────────────────────────── */
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    lenis = new Lenis({ lerp: .11, anchors: true, prevent: (n) => n.closest?.('dialog,.sheet') });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const mm = gsap.matchMedia();

  // Mobil: Wischleiste der Nude-Reihe
  const strip = $('[data-strip]'), track = $('.strip__track'), bar = $('.strip__line i');
  mm.add('(max-width:799px)', () => {
    const f = () => gsap.set(bar, { scaleX: track.scrollLeft / (track.scrollWidth - track.clientWidth) });
    track.addEventListener('scroll', f, { passive: true });
    return () => track.removeEventListener('scroll', f);
  });

  // Auftritt: schwarze Seide füllt den Bildschirm und zieht sich als Kurve zurück
  const curve = $('#hero-curve path'), edge = $('.hero__edge path'), wide = innerWidth >= 800;
  const shape = { top: wide ? -.2 : .55, a: -.2, b: -.2, end: -.2 };
  const draw = () => {
    const { top, a, b, end } = shape;
    curve.setAttribute('d', `M${top} 0C${a} .3 ${b} .7 ${end} 1H1V0Z`);
    edge.setAttribute('d', `M${top * 1000} 0C${a * 1000} 120 ${b * 1000} 280 ${end * 1000} 400`);
  };
  const intro = gsap.timeline({ delay: root.classList.contains('seen') ? .15 : .95, defaults: { ease: 'power2.out', duration: 1.6 } });
  if (wide) {
    draw();
    // Ober- und Unterkante laufen versetzt, dadurch schwingt der Stoff
    intro.to(shape, { top: .55, duration: 1.7, ease: 'power3.inOut', onUpdate: draw }, 0)
      .to(shape, { a: .4, b: .43, duration: 2.1, ease: 'back.inOut(1.3)' }, 0)
      .to(shape, { end: .66, duration: 1.9, ease: 'power3.inOut', onUpdate: draw }, .2)
      .add(() => { Object.assign(shape, { top: .55, a: .4, b: .43, end: .66 }); draw(); });
  } else {
    intro.from('.hero__black', { height: $('.hero').offsetHeight, borderRadius: '0 0 0% 0%/0 0 0% 0%', duration: 1.6, ease: 'power3.inOut', clearProps: 'all' }, 0);
  }
  intro.from('.hero__photo', { autoAlpha: 0, scale: .72, y: 70, rotation: -5, duration: 2, ease: 'power3.out' }, .5)
    .from('.hero__photo img', { scale: 1.3, duration: 2.8 }, .5)
    .from('.hero__ring', { autoAlpha: 0, scale: 1.25, rotation: -30, duration: 2.4 }, .8)
    .from('.hero__small', { autoAlpha: 0, scale: .5, y: 60, ease: 'back.out(1.4)' }, 1.2)
    .fromTo('.hero__mark', { '--wipe': '100%' }, { '--wipe': '0%', duration: 2, ease: 'power1.inOut' }, 1)
    .from('.hero__copy>*:not(.hero__mark)', { autoAlpha: 0, y: 24, filter: 'blur(8px)', stagger: .16, clearProps: 'filter' }, 1.6)
    .from('.hero__gems', { autoAlpha: 0 }, 2)
    .add(() => root.classList.add('hero-on'), 2.4);
  gsap.to('.hero__pics', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });

  // Tiefe: Foto, Ring und kleines Bild folgen der Maus verschieden stark
  const hero = $('.hero');
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    intro.add(() => {
      gsap.set('.hero__pics', { transformPerspective: 1100 });
      const q = (s, p, d) => gsap.quickTo(s, p, { duration: d, ease: 'power2.out' });
      const move = [[q('.hero__pics', 'rotationY', 1.2), 7, 0], [q('.hero__pics', 'rotationX', 1.2), 0, -6], [q('.hero__ring', 'x', 1.6), -26, 0], [q('.hero__ring', 'y', 1.6), 0, -22], [q('.hero__small', 'x', 1.3), 30, 0], [q('.hero__small', 'y', 1.3), 0, 24], [q('.hero__copy', 'x', 1.5), -10, 0]];
      hero.addEventListener('pointermove', (e) => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; move.forEach(([f, kx, ky]) => f(x * kx * 2 + y * ky * 2)); });
      hero.addEventListener('pointerleave', () => move.forEach(([f]) => f(0)));
    }, 3.4);
  }

  // Goldstaub (Hero, Angebot, Termin)
  const dot = document.createElement('canvas'); dot.width = dot.height = 64;
  const dc = dot.getContext('2d'), glow = dc.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, '#fff6d8'); glow.addColorStop(.12, '#f0cf7d'); glow.addColorStop(.35, '#d0a75055'); glow.addColorStop(1, '#d0a75000');
  dc.fillStyle = glow; dc.fillRect(0, 0, 64, 64);
  const dust = (cv) => {
    const host = cv.parentElement, first = host === hero, cx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio, 2), rnd = gsap.utils.random;
    const N = Math.round((wide ? 70 : 34) * (first ? 1 : .55));
    const px = () => first ? Math.random() ** .6 : Math.random(); // im Hero mehr Staub über der schwarzen Seite
    let W = 0, H = 0, live = false, mx = -999, my = -999;
    const P = Array.from({ length: N }, () => ({ x: px(), y: Math.random(), r: rnd(3, 13), v: rnd(.012, .04), p: rnd(0, 6.3), s: rnd(.6, 2), dx: 0, dy: 0 }));
    host.addEventListener('pointermove', (e) => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
    new IntersectionObserver(([e]) => { live = e.isIntersecting; }).observe(host);
    gsap.ticker.add((t, dt) => {
      if (!live || document.hidden) return;
      if (W !== cv.clientWidth || H !== cv.clientHeight) { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
      const k = Math.min(dt, 50) / 1000;
      cx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y -= p.v * k; if (p.y < -.03) { p.y = 1.03; p.x = px(); }
        const x0 = p.x * W + Math.sin(t * .4 + p.p) * 24, y0 = p.y * H;
        const ex = x0 - mx, ey = y0 - my, d = Math.hypot(ex, ey) || 1, f = d < 130 ? (1 - d / 130) * 34 : 0;
        p.dx += (ex / d * f - p.dx) * .06; p.dy += (ey / d * f - p.dy) * .06;
        cx.globalAlpha = Math.max(0, Math.min(.5 + .5 * Math.sin(t * p.s + p.p), p.y * 6, (1 - p.y) * 5));
        cx.drawImage(dot, x0 + p.dx - p.r, y0 + p.dy - p.r, p.r * 2, p.r * 2);
      }
    });
  };
  $$('.dust').forEach(dust);
  gsap.from('.hero__dust', { autoAlpha: 0, duration: 2, delay: 1.6 });

  // Goldlinie unter der Navigation zeigt, wie weit man gelesen hat
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => nav.style.setProperty('--read', s.progress.toFixed(4)) });

  // Überschriften
  $$('h2').filter((h) => $('.ln', h)).forEach((h) => gsap.from($$('.ln>span', h), { yPercent: 130, rotation: 4, transformOrigin: '0 100%', duration: 1.3, stagger: .12, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 85%' } }));
  const scrub = (trigger, start = 'top bottom', end = 'bottom top', s = 1) => ({ trigger, start, end, scrub: s });

  // Studio und Pflege: Foto öffnet sich von unten, kleines Bild schwebt gegenläufig
  ['.studio__close', '.care__img'].forEach((sel) => {
    gsap.timeline({ scrollTrigger: { trigger: sel, start: 'top 78%' } })
      .fromTo(`${sel} img`, { clipPath: 'ellipse(0% 0% at 50% 100%)' }, { clipPath: 'ellipse(120% 125% at 50% 100%)', duration: 2, ease: 'power3.inOut', clearProps: 'clipPath' })
      .from(`${sel} img`, { scale: 1.35, duration: 2.4, ease: 'power2.out', clearProps: 'transform' }, 0);
    gsap.fromTo(sel, { rotation: wide ? -2.5 : 0 }, { rotation: wide ? 2.5 : 0, ease: 'none', scrollTrigger: scrub(sel) });
  });
  gsap.fromTo('.studio__front', { y: 70 }, { y: wide ? -50 : 0, ease: 'none', scrollTrigger: scrub('.studio') });
  gsap.from('.studio__front', { autoAlpha: 0, duration: 1.4, scrollTrigger: { trigger: '.studio__front', start: 'top 95%' } });
  gsap.from('.studio__text>*', { autoAlpha: 0, y: 30, stagger: .14, duration: 1.2, ease: 'power2.out', scrollTrigger: { trigger: '.studio__text', start: 'top 85%' } });

  // Preise: Zeilen gleiten nacheinander herein, die Goldlinie zieht sich auf
  $$('.cat').forEach((c) => gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 80%' } })
    .from($('h3', c), { autoAlpha: 0, x: -40, duration: 1, ease: 'power3.out' })
    .from($$('.cat__intro,thead', c), { autoAlpha: 0, duration: .9 }, .1)
    .from($$('tbody tr', c), { '--line': 0, duration: 1.1, stagger: .07, ease: 'power2.inOut' }, .1)
    .from($$('tbody th', c), { autoAlpha: 0, x: -26, duration: .9, stagger: .07, ease: 'power3.out' }, .15)
    .from($$('tbody td', c), { autoAlpha: 0, x: 26, duration: .9, stagger: .05, ease: 'power3.out' }, .25));
  gsap.fromTo('.menu__nail', { rotation: -5 }, { rotation: 5, ease: 'none', scrollTrigger: scrub('.menu') });

  // Nail Art: die zwei Wörter finden zueinander
  gsap.fromTo('.art__a', { x: () => -innerWidth * .28, autoAlpha: 0 }, { x: 0, autoAlpha: 1, ease: 'power2.out', scrollTrigger: scrub('.art__title', 'top 98%', 'top 55%') });
  gsap.fromTo('.art__b', { x: () => innerWidth * .28, autoAlpha: 0 }, { x: 0, autoAlpha: 1, ease: 'power2.out', scrollTrigger: scrub('.art__title', 'top 98%', 'top 55%') });

  // feste Perspektive, sonst würde sie mitanimiert und das Bild verzerrt
  gsap.set('.offer__seal,.winter .shot,.red .shot', { transformPerspective: 1400 });
  mm.add('(min-width:800px)', () => {
    // Nude & French: wie ein Kartenfächer, der sich beim Scrollen zur Reihe öffnet
    const cards = $$('.strip .shot'), mid = (cards.length - 1) / 2;
    cards.forEach((c, i) => gsap.fromTo(c,
      { x: () => track.clientWidth / 2 - (c.offsetLeft + c.offsetWidth / 2), y: 90 + Math.abs(i - mid) * 26, rotation: (i - mid) * 11, scale: .8, transformOrigin: '50% 100%' },
      { x: 0, y: 0, rotation: 0, scale: 1, ease: 'power2.out', scrollTrigger: { ...scrub('.strip__track', 'top 92%', 'top 32%'), invalidateOnRefresh: true } }));
    // Muster: Spalten laufen verschieden schnell
    [['a', 70], ['b', -10], ['c', 120]].forEach(([k, y]) => gsap.fromTo(`.mix__col--${k}`, { y }, { y: 0, ease: 'none', scrollTrigger: scrub('.mix', 'top bottom', 'bottom 75%') }));
    // Rot: abwechselnd von oben und unten aufgezogen
    gsap.timeline({ scrollTrigger: { trigger: '.red', start: 'top 72%' } })
      .fromTo('.red .shot__img', { clipPath: (i) => i % 2 ? 'inset(0% 0% 100% 0% round 28px)' : 'inset(100% 0% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.5, stagger: .14, ease: 'power3.inOut', clearProps: 'clipPath' })
      .from('.red .shot', { y: (i) => i % 2 ? -60 : 60, duration: 1.7, stagger: .14, ease: 'power3.out', clearProps: 'transform' }, 0)
      .from('.red figcaption', { autoAlpha: 0, stagger: .14, duration: 1 }, .9);
    // Winter: Bilder drehen sich wie Postkarten um
    gsap.from('.winter .shot', { rotationY: -85, autoAlpha: 0, duration: 1.6, stagger: .16, ease: 'power3.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: '.winter', start: 'top 70%' } });
  });
  mm.add('(max-width:799px)', () => {
    gsap.from('.strip .shot', { x: 120, rotation: 8, autoAlpha: 0, duration: 1.2, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.strip', start: 'top 75%' } });
    $$('.red .shot,.winter .shot').forEach((e, i) => gsap.from(e, { rotationY: i % 2 ? 70 : -70, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 92%' } }));
  });
  $$('.mix .shot').forEach((e) => gsap.from($('.shot__img', e), { clipPath: 'inset(12% 12% 12% 12% round 60px)', autoAlpha: 0, duration: 1.5, ease: 'power3.out', clearProps: 'clipPath', scrollTrigger: { trigger: e, start: 'top 90%' } }));
  gsap.utils.toArray('.red h3,.winter h3,.mix h3,.strip h3').forEach((h) => gsap.from(h, { autoAlpha: 0, x: -30, filter: 'blur(8px)', duration: 1.3, ease: 'power2.out', clearProps: 'filter', scrollTrigger: { trigger: h, start: 'top 88%' } }));

  // Angebot: Karte wächst auf, das Siegel rollt wie eine Münze herein
  gsap.fromTo('.offer', { clipPath: 'inset(14% 22% 14% 22% round 140px)' }, { clipPath: 'inset(0% 0% 0% 0% round 60px)', ease: 'none', scrollTrigger: scrub('.offer', 'top 95%', 'top 45%') });
  gsap.from('.offer__seal', { rotationY: 540, scale: .3, autoAlpha: 0, duration: 2.4, ease: 'power3.out', scrollTrigger: { trigger: '.offer', start: 'top 62%' } });

  // Pflege
  $$('[data-drift]').forEach((e) => gsap.fromTo(e, { y: -e.dataset.drift }, { y: +e.dataset.drift, ease: 'none', scrollTrigger: scrub(e.parentNode) }));
  gsap.from('.care__steps li', { autoAlpha: 0, x: 80, duration: 1.2, stagger: .2, ease: 'power3.out', scrollTrigger: { trigger: '.care__steps', start: 'top 88%' } });

  // Instagram: die Finger klappen nacheinander auf
  gsap.from('.finger', { yPercent: 90, rotation: (i) => (i - 2) * 28, autoAlpha: 0, duration: 1.6, stagger: .12, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.insta', start: 'top 72%' } });

  // Termin: die schwarze Seide steigt als Bogen auf
  gsap.fromTo('.book', { clipPath: 'ellipse(78% 100% at 50% 100%)' }, { clipPath: 'ellipse(170% 145% at 50% 100%)', ease: 'none', scrollTrigger: scrub('.book', 'top bottom', 'top 30%') });
  gsap.from('.book fieldset,.book__msg,.book .btn--wa,.book__info>div', { autoAlpha: 0, y: 34, duration: 1.1, stagger: .08, ease: 'power2.out', clearProps: 'transform', scrollTrigger: { trigger: '.book__form', start: 'top 82%' } });
  gsap.fromTo('.foot__mark', { '--wipe': '100%' }, { '--wipe': '0%', duration: 2.4, ease: 'power1.inOut', scrollTrigger: { trigger: '.foot', start: 'top 80%' } });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
