/* Rafla Tech — versione 2 (grafica pulita) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* scorrimento morbido */
  let lenis = null;
  if (!reduce && fine && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const goTo = el => lenis ? lenis.scrollTo(el, { offset: -8, duration: 1.3 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });

  /* menu */
  const burger = $('#burger');
  const setMenu = open => { root.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu'); lenis && (open ? lenis.stop() : lenis.start()); };
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id === '#') { e.preventDefault(); return; }
    const t = $(id);
    if (!t) return;
    e.preventDefault();
    setMenu(false);
    goTo(t);
  });

  /* barra: trasparente sull'hero, piena dopo; si nasconde scorrendo in giù */
  const nav = $('#nav'), hero = $('.hero');
  const darkSecs = $$('.dark, .footer');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('solid', y > hero.offsetHeight - 80);
    nav.classList.toggle('hide', y > lastY && y > innerHeight && !root.classList.contains('menu-open'));
    const probe = 40;
    nav.classList.toggle('dk', darkSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; }));
    lastY = y;
    parallax();
  };
  addEventListener('scroll', onScroll, { passive: true });

  /* parallasse leggera sull'immagine della centrale */
  const occImg = $('.occ-fig img'), occFig = $('.occ-fig');
  function parallax() {
    if (reduce || !occImg) return;
    const r = occFig.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = (r.top + r.height) / (innerHeight + r.height); // 1 → 0
    occImg.style.transform = `translate3d(0, ${(p - 1) * 14}%, 0)`;
  }

  /* comparsa al passaggio */
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  /* video hero */
  const vid = $('#heroVideo'), vBtn = $('#vidBtn');
  let userPaused = false;
  const portrait = innerHeight > innerWidth * 1.1;
  let src = portrait ? vid.dataset.srcSm : vid.dataset.srcLg;
  if (portrait) { vid.poster = vid.dataset.posterSm; $('#heroMedia').style.backgroundImage = `url(${vid.dataset.posterSm})`; }
  if (!vid.canPlayType('video/mp4; codecs="avc1.640028"')) src = src.replace(/\.mp4$/, '.webm');
  vid.src = src;
  vid.preload = reduce ? 'metadata' : 'auto';
  vid.addEventListener('playing', () => vid.classList.add('on'));
  const setBtn = paused => { vBtn.classList.toggle('paused', paused); $('.vb-l', vBtn).textContent = paused ? 'Riproduci' : 'Pausa'; vBtn.setAttribute('aria-label', paused ? 'Riproduci il video' : 'Metti in pausa il video'); };
  vid.addEventListener('play', () => setBtn(false));
  vid.addEventListener('pause', () => setBtn(true));
  const tryPlay = () => { const p = vid.play(); p && p.catch(() => setBtn(true)); };
  vBtn.addEventListener('click', () => { if (vid.paused) { userPaused = false; vid.classList.add('on'); tryPlay(); } else { userPaused = true; vid.pause(); } });
  if (reduce) setBtn(true);
  else new IntersectionObserver(([en]) => { if (en.isIntersecting) { if (!userPaused) tryPlay(); } else vid.pause(); }, { threshold: 0.05 }).observe(hero);

  /* settori: schede */
  const tabs = $$('#secList [role=tab]');
  let current = 'difesa';
  const select = (tab, focus) => {
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; const p = $('#' + t.getAttribute('aria-controls')); p.hidden = !on; p.classList.toggle('on', on); });
    current = tab.dataset.s;
    if (focus) tab.focus();
    if (innerWidth <= 1080) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const k = e.key, n = tabs.length;
      const j = k === 'ArrowDown' || k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowUp' || k === 'ArrowLeft' ? (i - 1 + n) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
      if (j < 0) return;
      e.preventDefault(); select(tabs[j], true);
    });
  });
  $('[data-sector-cta]').addEventListener('click', () => { $('#f-settore').value = current; });

  /* perché rafla: un solo pannello aperto */
  const dets = $$('#why details');
  dets.forEach(d => d.addEventListener('toggle', () => { if (d.open) dets.forEach(o => o !== d && (o.open = false)); }));

  /* modulo */
  const form = $('#form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('[required]', form).forEach(f => {
      const bad = f.type === 'checkbox' ? !f.checked : !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      (f.type === 'checkbox' ? f.closest('.consent') : f.closest('.field')).classList.toggle('err', bad);
      if (bad && ok) { ok = false; f.focus(); }
    });
    if (ok) form.classList.add('sent');
  });

  onScroll();
})();
