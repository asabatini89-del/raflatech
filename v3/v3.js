/* Rafla Tech — versione 3 (motion) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* ---------- scorrimento morbido ---------- */
  let lenis = null;
  if (!reduce && fine && window.Lenis) lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
  const goTo = el => lenis ? lenis.scrollTo(el, { offset: 0, duration: 1.4 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });

  /* ---------- menu e ancore ---------- */
  const burger = $('#burger');
  const setMenu = open => { root.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu'); lenis && (open ? lenis.stop() : lenis.start()); };
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id === '#') { e.preventDefault(); return; }
    const t = $(id); if (!t) return;
    e.preventDefault(); setMenu(false); goTo(t);
  });

  /* ---------- testo diviso in parole (titoli) ---------- */
  $$('h2.rv').forEach(h => {
    h.classList.remove('rv'); h.classList.add('split');
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement('span'); w.className = 'w';
          const inner = document.createElement('span'); inner.textContent = part; inner.style.setProperty('--i', i++);
          w.append(inner); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(h);
  });

  /* manifesto: parole che si accendono con lo scroll */
  const stmt = $('#statement');
  const words = [];
  if (stmt) {
    stmt.innerHTML = stmt.textContent.trim().split(/\s+/).map(w => `<span class="wd">${w}</span>`).join(' ');
    words.push(...$$('.wd', stmt));
  }

  /* ---------- comparse e contatori ---------- */
  const fmt = el => {
    const v = +el.dataset.count, p = el.dataset.prefix || '', s = el.dataset.suffix || '';
    return k => { el.textContent = p + Math.round(v * k) + s; };
  };
  const countUp = el => {
    if (el.dataset.done) return; el.dataset.done = 1;
    const set = fmt(el);
    if (reduce) { set(1); return; }
    const t0 = performance.now(), dur = 1400;
    const f = t => { const k = clamp((t - t0) / dur); set(ease(k)); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target; el.classList.add('in');
    $$('[data-count]', el).forEach(countUp);
    if (el.matches('[data-count]')) countUp(el);
    io.unobserve(el);
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('.rv, .split, .ax, .sys-img, .figs dt').forEach(el => io.observe(el));

  /* ---------- hero: video dell'orbita guidato dallo scroll ---------- */
  const track = $('.track'), vid = $('#orbit'), floodHex = $('#floodHex'), reticle = $('.reticle');
  const portrait = innerHeight > innerWidth * 1.1;
  vid.src = portrait || innerWidth < 900 ? vid.dataset.srcSm : vid.dataset.srcLg;
  if (portrait) vid.poster = vid.dataset.posterSm;
  let dur = 12, cur = 0, target = 0, ready = false;
  vid.addEventListener('loadedmetadata', () => { dur = vid.duration || 12; ready = true; });
  vid.addEventListener('seeked', () => { if (Math.abs(target - vid.currentTime) > 1 / 60) seek(); });
  const seek = () => { if (!ready || vid.seeking) return; try { vid.currentTime = cur; } catch (e) {} };
  // iOS: serve un play/pause per poter fare seek
  vid.play().then(() => vid.pause()).catch(() => {});
  const brg = $('#brg'), tc = $('#tc');
  let floodOn = false;

  function heroFrame() {
    const r = track.getBoundingClientRect(), vh = innerHeight;
    const total = track.offsetHeight - vh;
    const p = clamp(-r.top / total);
    // il video scorre fino all'85%, poi l'esagono inonda la scena
    const pv = clamp(p / 0.86);
    target = pv * (dur - 1 / 48);
    cur += (target - cur) * (reduce ? 1 : 0.2);
    if (Math.abs(vid.currentTime - cur) > 1 / 60) seek();
    const deg = Math.round(pv * 216) % 360;
    brg.textContent = 'BRG ' + String(deg).padStart(3, '0') + '°';
    const secs = Math.round(pv * 12 * 60);
    tc.textContent = 'T+' + String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0');
    const pf = clamp((p - 0.84) / 0.16);
    floodHex.style.transform = `scale(${pf <= 0 ? 0 : 0.05 + Math.pow(pf, 2.2) * 4.2})`;
    floodOn = pf > 0.55;
    reticle.style.opacity = (1 - clamp(p / 0.12)) * 0.75 + 0.0;
  }

  /* ---------- missione: una forma, cinque stati ---------- */
  const mission = $('#missione'), morph = $('#morph'), steps = $$('#msSteps li'), msBar = $('#msBar');
  const gFill = $('#gFill'), altV = $('#altV'), drone = $('#drone'), route = $('#route'), uav = $('#uav'), wps = $$('#wps circle');
  const routeLen = 1;
  let state = -1;

  $$('.bars i').forEach((b, k) => b.style.setProperty('--k', k));
  function missionFrame() {
    const r = mission.getBoundingClientRect(), vh = innerHeight;
    const p = clamp(-r.top / (mission.offsetHeight - vh));
    msBar.style.transform = `scaleX(${p})`;
    const n = 5, s = Math.min(n - 1, Math.floor(p * n)), lp = clamp(p * n - s);
    if (s !== state) {
      state = s; morph.dataset.s = s;
      steps.forEach((li, i) => li.classList.toggle('on', i === s));
    }
    // decollo
    const a = s > 1 ? 1 : s === 1 ? ease(clamp(lp / 0.8)) : 0;
    gFill.style.height = a * 100 + '%';
    altV.textContent = Math.round(a * 120);
    drone.style.setProperty('--dy', (120 - a * 210) + '%');
    // volo: il percorso si disegna, il drone lo segue
    const d = s > 2 ? 1 : s === 2 ? clamp(lp / 0.9) : 0;
    route.style.strokeDashoffset = 1 - d;
    const L = route.getTotalLength();
    const pt = route.getPointAtLength(L * d);
    uav.setAttribute('cx', pt.x); uav.setAttribute('cy', pt.y);
    wps.forEach((c, i) => c.classList.toggle('on', d > (i + 1) / (wps.length + 1)));
  }

  /* ---------- fascia cinetica ---------- */
  const rows = $$('.band-row');
  function bandFrame() {
    rows.forEach(row => {
      const r = row.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const k = (r.top - innerHeight) / (innerHeight + r.height);
      const dir = +row.dataset.dir;
      row.style.transform = `translate3d(${(dir > 0 ? -45 : -5) + k * 40 * dir}%,0,0)`;
    });
  }

  /* ---------- manifesto ---------- */
  function wordsFrame() {
    if (!stmt) return;
    const r = stmt.getBoundingClientRect(), vh = innerHeight;
    const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35));
    const lit = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < lit));
  }

  /* ---------- barra di navigazione ---------- */
  const nav = $('#nav');
  const darkSecs = $$('.dark, .track, .band, .footer');
  let lastY = 0;
  function navFrame() {
    const y = scrollY;
    nav.classList.toggle('solid', y > innerHeight * 0.6);
    nav.classList.toggle('hide', y > lastY + 2 && y > innerHeight && !root.classList.contains('menu-open'));
    if (y < lastY - 2) nav.classList.remove('hide');
    nav.classList.toggle('dk', darkSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; }) && !(floodOn && track.getBoundingClientRect().bottom > 40));
    lastY = y;
  }

  /* ---------- settori: la sezione resta ferma e lo scroll cambia settore ---------- */
  const secSec = $('#settori'), secBar = $('#secBar'), secNum = $('#secNum');
  const secTabs = $$('#secList [role=tab]');
  let secIdx = 0, secLock = 0;
  const secProgress = () => { const r = secSec.getBoundingClientRect(); return clamp(-r.top / (secSec.offsetHeight - innerHeight)); };
  function sectorsFrame() {
    const r = secSec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = secProgress(), n = secTabs.length;
    const f = p * n, i = Math.min(n - 1, Math.floor(f)), lp = clamp(f - i);
    if (secBar) secBar.style.transform = `scaleX(${p})`;
    if (i !== secIdx && performance.now() > secLock) { secIdx = i; select(secTabs[i]); if (secNum) secNum.textContent = String(i + 1).padStart(2, '0'); }
    const img = $('#p-' + secTabs[secIdx].dataset.s + ' .sp-img.photo>img');
    if (img && !reduce) img.style.transform = `scale(${1.14 - lp * 0.14}) translate3d(0,${(lp - 0.5) * -3}%,0)`;
  }
  const goSector = i => {
    const top = secSec.getBoundingClientRect().top + scrollY;
    const y = top + (i + 0.15) / secTabs.length * (secSec.offsetHeight - innerHeight);
    secLock = performance.now() + 50;
    if (lenis) lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };

  /* ---------- sistemi: scorrimento orizzontale ---------- */
  const hs = $('#hs'), hsRow = $('#hsRow'), hsBar = $('#hsBar'), hsCards = $$('#hsRow .sys');
  const sizeHs = () => { const extra = Math.max(0, hsRow.scrollWidth - innerWidth); hs.style.height = (innerHeight + extra) + 'px'; };
  sizeHs(); addEventListener('resize', sizeHs); addEventListener('load', sizeHs);
  function hsFrame() {
    const r = hs.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const extra = Math.max(0, hsRow.scrollWidth - innerWidth);
    const p = clamp(-r.top / Math.max(1, hs.offsetHeight - innerHeight));
    hsRow.style.transform = `translate3d(${-p * extra}px,0,0)`;
    hsBar.style.transform = `scaleX(${p})`;
    if (reduce) return;
    hsCards.forEach(c => {
      const cr = c.getBoundingClientRect();
      const k = clamp((cr.left + cr.width / 2 - innerWidth / 2) / innerWidth, -1, 1);
      const im = $('.sys-img img', c);
      im.style.transform = `translate3d(${k * -12}%,${Math.abs(k) * 6}%,0) rotate(${k * -4}deg) scale(${1 - Math.abs(k) * 0.12})`;
      $('.sys-txt', c).style.opacity = 1 - Math.min(1, Math.abs(k) * 1.4) * 0.65;
    });
  }

  /* ---------- centrale: zoom, scansione e telemetria ---------- */
  const occImg = $('.occ-fig img'), occFig = $('.occ-fig'), scan = $('#scan');
  const tAlt = $('#tAlt'), tVel = $('#tVel'), tBat = $('#tBat'), tWp = $('#tWp');
  function occFrame() {
    if (!occImg) return;
    const r = occFig.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = clamp((innerHeight - r.top) / (innerHeight + r.height));
    if (!reduce) occImg.style.transform = `translate3d(0,${(p - 0.5) * -10}%,0) scale(${1.28 - p * 0.28})`;
    scan.style.transform = `translate3d(0,${((p * 2.2) % 1) * r.height}px,0)`;
    tAlt.textContent = Math.round(118 + Math.sin(p * 20) * 3);
    tVel.textContent = (8 + Math.sin(p * 13) * 1.6).toFixed(1);
    tBat.textContent = Math.round(96 - p * 14);
    tWp.textContent = String(1 + Math.floor(p * 22)).padStart(2, '0');
  }

  /* ---------- perché rafla: si apre la voce al centro dello schermo ---------- */
  const whyItems = $$('#why details');
  let whyUser = 0;
  whyItems.forEach(d => $('summary', d).addEventListener('click', () => { whyUser = performance.now() + 2500; }));
  function whyFrame() {
    if (performance.now() < whyUser || !whyItems.length) return;
    const box = $('#why').getBoundingClientRect();
    if (box.bottom < innerHeight * 0.3 || box.top > innerHeight * 0.6) return;
    let best = null, bd = 1e9;
    whyItems.forEach(d => { const rr = $('summary', d).getBoundingClientRect(); const dd = Math.abs(rr.top - innerHeight * 0.42); if (dd < bd) { bd = dd; best = d; } });
    if (best && !best.open) best.open = true;
  }

  /* ---------- fasi: la linea si disegna ---------- */
  const stepsLine = $('#stepsLine'), stepsLis = $$('#stepsList li');
  function stepsFrame() {
    if (!stepsLine) return;
    const r = stepsLine.getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < -400) return;
    const p = clamp((innerHeight * 0.85 - r.top) / (innerHeight * 0.45));
    stepsLine.style.transform = `scaleX(${p})`;
    stepsLis.forEach((li, i) => li.classList.toggle('lit', p >= (i + 0.5) / stepsLis.length));
  }

  /* ---------- footer: logotipo che scorre ---------- */
  const fWord = $('#fWord');
  function footFrame() {
    if (!fWord) return;
    const r = fWord.getBoundingClientRect();
    if (r.top > innerHeight) return;
    const p = clamp((innerHeight - r.top) / innerHeight);
    fWord.style.transform = `translate3d(${-8 - p * 22}%,0,0)`;
  }

  /* ---------- ciclo unico ---------- */
  const loop = t => {
    if (lenis) lenis.raf(t);
    heroFrame(); missionFrame(); bandFrame(); wordsFrame(); navFrame(); sectorsFrame(); hsFrame(); occFrame(); whyFrame(); stepsFrame(); footFrame();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /* ---------- settori: schede ---------- */
  const tabs = $$('#secList [role=tab]');
  let current = 'difesa';
  const select = (tab, focus) => {
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; const p = $('#' + t.getAttribute('aria-controls')); p.hidden = !on; p.classList.toggle('on', on); });
    current = tab.dataset.s;
    if (focus) tab.focus();
    if (innerWidth <= 1080) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { select(t); goSector(i); });
    t.addEventListener('keydown', e => {
      const k = e.key, n = tabs.length;
      const j = k === 'ArrowDown' || k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowUp' || k === 'ArrowLeft' ? (i - 1 + n) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
      if (j < 0) return; e.preventDefault(); select(tabs[j], true); goSector(j);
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

  /* entrata */
  requestAnimationFrame(() => setTimeout(() => root.classList.add('loaded'), 60));
})();
