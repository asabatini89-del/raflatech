/* Rafla Tech — interazioni e motion */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const desk = () => innerWidth > 900;
  const root = document.documentElement;

  /* ================= DATA ================= */
  const SYS = {
    refly4: { name: 'ReFly 4', img: 'refly4', cat: 'UAS · Quadricottero industriale',
      desc: 'Quadricottero per ambienti ostili: verifica ILS, sorveglianza, fotogrammetria, ispezioni EO/IR e rilievi LiDAR.',
      specs: [['Payload max', '7 kg'], ['Autonomia', '44 min'], ['Datalink', '15 km'], ['Vento', '12 m/s'], ['Velocità max', '15 m/s'], ['Protezione', 'IP45']],
      feats: ['Telemetria doppia 5.8 GHz e 5G', 'Bracci ed eliche ripiegabili', 'Rilevamento ostacoli', 'FTS, paracadute e ADS-B'] },
    refly6: { name: 'ReFly 6', img: 'refly6', cat: 'UAS · Esacottero industriale',
      desc: 'Esacottero conforme agli standard UE e pronto per la marcatura di classe, con payload a sgancio rapido.',
      specs: [['Payload max', '6 kg'], ['Autonomia', '> 25 min'], ['Datalink', '> 5 km'], ['Vento', '12,5 m/s'], ['Velocità max', '20 m/s'], ['Temperatura', '−20/+45 °C']],
      feats: ['Connettività LTE/5G', 'Eliche in carbonio da 22"', 'Paracadute ASTM F3322-18', 'ADS-B e camera di navigazione'] },
    vtol: { name: 'RF-VTOL EU3', img: 'vtol-eu3', cat: 'UAS · VTOL ad ala fissa',
      desc: 'Decollo e atterraggio verticale, volo ad ala fissa: consegne, sorveglianza e ispezioni su grandi distanze.',
      specs: [['Datalink radio', '100 km'], ['Autonomia', '2 h · 2,5 kg'], ['Payload max', '5 kg'], ['Velocità', '20–40 m/s'], ['Vento', '50 km/h'], ['Apertura alare', '2 m']],
      feats: ['RTK per posizionamento preciso', 'Comunicazione satellitare opzionale', 'Propulsione full-electric', 'LTE/5G e antenna di tracking'] },
    tugv: { name: 'RF-TUGV', img: 'tugv', cat: 'UGV · Rover cingolato con docking',
      desc: 'Rover cingolato con stazione di ricovero e ricarica: opera in remoto o in autonomia e supera scale e ostacoli.',
      specs: [['Payload max', '120 kg'], ['Autonomia', '> 3 h'], ['Pendenza', '30°'], ['Ostacolo', '200 mm'], ['Guida', 'Remota/autonoma'], ['Protezione', 'IP65']],
      feats: ['LiDAR 360° e RTK', 'Braccio robotico opzionale', 'Docking con UPS e stazione meteo', 'Marcatura CE'] },
    hquad: { name: 'Hangar Quad', img: 'hangar-quad', soft: true, cat: 'Base · Docking station per quadricotteri',
      desc: 'Hangar autonomo per quadricotteri: ricovero, ricarica e decollo senza operatore sul posto.',
      specs: [['Installazione', '< 10 min'], ['Ricarica', '< 1 h'], ['Datalink', '> 30 km'], ['Vento', '25 m/s'], ['Ingombro', '2,2 × 2,2 m'], ['Protezione', 'IP65']],
      feats: ['Stazione meteo vento e pioggia', 'Ricarica a contatto', 'UPS interno', 'Camera a 360°'] },
    hvtol: { name: 'Hangar VTOL', img: 'hangar-vtol', cat: 'Base · Hangar per VTOL',
      desc: 'Base trasportabile per il VTOL: si apre, lancia, recupera e ricarica il velivolo.',
      specs: [['Ricarica', '< 1 h'], ['Datalink', '> 30 km'], ['Vento', '25 m/s'], ['Ingombro', '5 × 5 m'], ['Imballo', '1,7 × 1,7 m'], ['Messa in opera', '< 1 h']],
      feats: ['RTK per atterraggi precisi', 'Stazione meteo', 'Protocollo MAVLink', 'IP65, da −20 a +45 °C'] },
    occ: { name: 'Centrale operativa', img: 'occ-devices', cat: 'Software · Operational Control Center',
      desc: "Pianificazione, comando e controllo dell'intera flotta, con IA per l'analisi dei dati e la manutenzione predittiva.",
      specs: [['Connessioni', 'fino a 100'], ['Installazione', 'AWS o locale'], ['Database', 'SQL'], ['Schermi', 'fino a 3'], ['Protocollo', 'MAVLink'], ['Accesso', 'Multi-utente']],
      feats: ["Traffico aereo e meteo sull'area", 'Gestione flotta e allarmi', 'API per servizi web ed ERP', 'VPN e comunicazioni cifrate'] },
    eoir: { name: 'Sensore EO/IR', img: 'payload-eoir' },
    arm: { name: 'Braccio robotico', img: 'payload-arm' },
    aphp: { name: 'Payload A-PHP', img: 'payload-arm' }
  };
  const STAGE_ORDER = ['refly4', 'refly6', 'vtol', 'tugv', 'hquad', 'hvtol', 'occ'];

  const SECTORS = {
    difesa: { name: 'Difesa', code: 'DIF', obj: 'basi, perimetri e siti sensibili',
      loadout: [['vtol', 'Ricognizione ISR a lungo raggio, datalink fino a 100 km'], ['hvtol', 'Base autonoma di decollo e ricarica'], ['tugv', 'Ronda perimetrale e intervento a terra'], ['eoir', 'Visione termica notturna e tracking IA'], ['occ', 'Comando e controllo su VPN cifrata']],
      missions: ['Sorveglianza perimetrale', 'ISR EO/IR', 'Ronda UGV', 'Comunicazioni cifrate'] },
    infrastrutture: { name: 'Infrastrutture', code: 'INF', obj: 'piste, linee e opere',
      loadout: [['refly4', 'Verifica ILS e ispezione di opere'], ['tugv', 'Ispezione delle superfici e rilevamento FOD'], ['hquad', 'Presidio fisso con ricarica automatica'], ['occ', 'Missioni georeferenziate e report automatici']],
      missions: ['Verifica ILS', 'Rilevamento FOD', 'Ispezione ponti', 'Rilievo LiDAR'] },
    industria: { name: 'Industria', code: 'IND', obj: 'impianti e siti produttivi',
      loadout: [['refly6', 'Termografia di impianti e coperture'], ['tugv', 'Ispezione di aree confinate o pericolose'], ['arm', 'Manipolazione e interventi remoti'], ['hquad', 'Missioni programmate su più turni'], ['occ', 'Manutenzione predittiva e integrazione ERP']],
      missions: ['Termografia', 'Aree confinate', 'Inventario siti', 'Interventi remoti'] },
    agricoltura: { name: 'Agricoltura', code: 'AGR', obj: 'vigneti e colture a filare',
      loadout: [['aphp', 'Vendemmia e potatura robotizzate (R&S)'], ['tugv', 'Piattaforma terrestre tra i filari'], ['refly6', 'Monitoraggio dello stato vegetativo'], ['occ', 'Gestione delle colture e allarmi']],
      missions: ['Vendemmia robotizzata', 'Potatura', 'Monitoraggio colture', 'Visione artificiale'] },
    ambiente: { name: 'Ambiente', code: 'AMB', obj: 'territorio e aree protette',
      loadout: [['vtol', 'Rilievo di grandi aree, autonomia 2 h'], ['refly4', 'Rilievo LiDAR 3D di dettaglio'], ['hvtol', 'Base remota per campagne ripetute'], ['occ', 'Archivio dati e confronto nel tempo']],
      missions: ['Rischio idrogeologico', 'Prevenzione incendi', 'Mappatura coste', 'Campagne ripetute'] },
    energia: { name: 'Energia', code: 'ENE', obj: 'linee, parchi e sottostazioni',
      loadout: [['refly6', 'Termografia EO/IR di pannelli e sottostazioni'], ['vtol', 'Ispezione lineare di elettrodotti e pipeline'], ['hquad', 'Presidio fisso del sito'], ['occ', 'IA predittiva e allarmi in tempo reale']],
      missions: ['Termografia FV', 'Elettrodotti', 'Pipeline', 'Manutenzione predittiva'] }
  };
  const PROBLEMS = {
    continuita: { name: 'Continuità del servizio', short: 'Continuità', code: 'CNT', focus: ['hquad', 'hvtol', 'tugv'],
      res: o => `Presidio continuo di ${o}: le missioni partono, rientrano e si ricaricano in automatico, anche senza operatori sul posto.` },
    dati: { name: 'Affidabilità dei dati', short: 'Dati', code: 'DAT', focus: ['refly4', 'refly6', 'eoir'],
      res: o => `Dati georeferenziati e confrontabili su ${o}: ogni missione è ripetibile e produce un report automatico.` },
    innovazione: { name: 'Innovazione tecnologica', short: 'Innovazione', code: 'INN', focus: ['occ', 'aphp', 'arm'],
      res: o => `Una piattaforma aperta per ${o}: si integra con i sistemi esistenti via API e cresce con nuovi payload e algoritmi di IA.` },
    efficienza: { name: 'Efficacia ed efficienza', short: 'Efficienza', code: 'EFF', focus: ['occ', 'tugv'],
      res: o => `Meno uscite in campo e meno attività a rischio su ${o}: pianifichi una volta, la centrale esegue e ti avvisa solo quando serve.` },
    scalabilita: { name: 'Scalabilità del servizio', short: 'Scalabilità', code: 'SCL', focus: ['occ', 'hquad', 'hvtol'],
      res: o => `Dal sito pilota all'intera rete di ${o}: una sola centrale per fino a 100 connessioni tra piloti, robot e utenti.` }
  };
  const PKEYS = Object.keys(PROBLEMS);
  const ICON = k => `<svg aria-hidden="true"><use href="#s-${k}"/></svg>`;
  const ARROW = '<svg aria-hidden="true"><use href="#i-arrow"/></svg>';

  /* ================= UTIL ================= */
  const GLYPHS = '0123456789ABCDEFGHKLMNPRSTUVXZ#/<>';
  function scramble(el, text, dur = 650) {
    cancelAnimationFrame(el._scr);
    if (reduce) { el.textContent = text; return; }
    const t0 = performance.now();
    const step = now => {
      const p = clamp((now - t0) / dur, 0, 1);
      const rev = Math.floor(p * text.length);
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        out += (i < rev || c === ' ') ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) el._scr = requestAnimationFrame(step);
    };
    el._scr = requestAnimationFrame(step);
  }

  function splitWords(el) {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(ch => {
        if (ch.nodeType === 3) {
          const parts = ch.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--i', i++);
            wi.textContent = part; w.appendChild(wi); frag.appendChild(w);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1) walk(ch);
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    $$('.w', el).forEach(w => w.setAttribute('aria-hidden', 'true'));
  }
  $$('[data-split]').forEach(splitWords);

  function countUp(el) {
    const end = parseFloat(el.dataset.count);
    if (reduce) { el.textContent = end; return; }
    const t0 = performance.now(), dur = 1400;
    const f = now => {
      const p = clamp((now - t0) / dur, 0, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  /* ================= SMOOTH SCROLL ================= */
  let lenis = null;
  if (!reduce && window.Lenis && fine) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
  }
  const navH = () => $('#nav').offsetHeight;
  function goTo(target) {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id === '#') { e.preventDefault(); return; }
    const t = $(id);
    if (!t) return;
    e.preventDefault();
    closeMenu();
    goTo(t);
  });

  /* ================= NAV / MENU ================= */
  const nav = $('#nav'), burger = $('#burger');
  function closeMenu() { root.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); lenis && lenis.start(); }
  burger.addEventListener('click', () => {
    const open = !root.classList.contains('menu-open');
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    if (lenis) open ? lenis.stop() : lenis.start();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ================= CURSOR + MAGNETIC + TILT ================= */
  const cursor = $('#cursor'), cLabel = $('#cursorLabel');
  const ptr = { x: innerWidth / 2, y: innerHeight / 2, cx: innerWidth / 2, cy: innerHeight / 2, moved: false };
  if (fine && !reduce) {
    root.classList.add('has-cursor');
    addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved = true; }, { passive: true });
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('a,button,[role=tab],select,input,textarea,.stage-view');
      cursor.classList.toggle('hover', !!t && !t.matches('input,textarea,select'));
      cursor._lab = t ? (t.dataset.cursor || (t.matches('.stage-view') ? 'TRASCINA' : t.matches('input,textarea,select') ? '' : 'SELEZIONA')) :
        (e.target.closest('.hero') ? 'CLIC · IMPULSO' : null);
    });
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.18}px, ${dy * 0.28}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .6s cubic-bezier(.2,.75,0,1)'; el.style.transform = ''; setTimeout(() => el.style.transition = '', 600); });
    });
    $$('.tilt').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
  function drawCursor() {
    if (!root.classList.contains('has-cursor')) return;
    ptr.cx = lerp(ptr.cx, ptr.x, 0.28); ptr.cy = lerp(ptr.cy, ptr.y, 0.28);
    cursor.style.transform = `translate3d(${ptr.cx}px, ${ptr.cy}px, 0)`;
    const lab = cursor._lab === undefined || cursor._lab === null
      ? `X ${String(Math.round(ptr.x)).padStart(4, '0')} · Y ${String(Math.round(ptr.y)).padStart(4, '0')}` : cursor._lab;
    if (cLabel.textContent !== lab) cLabel.textContent = lab;
  }

  /* ================= HERO CANVAS ================= */
  function makeNoise3D(seed = 11) {
    const g = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
    const p = new Uint8Array(256); for (let i = 0; i < 256; i++) p[i] = i;
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; }
    const perm = new Uint8Array(512), pm = new Uint8Array(512);
    for (let i = 0; i < 512; i++) { perm[i] = p[i & 255]; pm[i] = perm[i] % 12; }
    const F3 = 1 / 3, G3 = 1 / 6;
    const c = (gi, x, y, z) => { let t = 0.6 - x * x - y * y - z * z; if (t < 0) return 0; t *= t; const q = g[gi]; return t * t * (q[0] * x + q[1] * y + q[2] * z); };
    return (x, y, z) => {
      const s2 = (x + y + z) * F3; const i = Math.floor(x + s2), j = Math.floor(y + s2), k = Math.floor(z + s2);
      const t = (i + j + k) * G3; const x0 = x - (i - t), y0 = y - (j - t), z0 = z - (k - t);
      let i1, j1, k1, i2, j2, k2;
      if (x0 >= y0) { if (y0 >= z0) { i1=1;j1=0;k1=0;i2=1;j2=1;k2=0; } else if (x0 >= z0) { i1=1;j1=0;k1=0;i2=1;j2=0;k2=1; } else { i1=0;j1=0;k1=1;i2=1;j2=0;k2=1; } }
      else { if (y0 < z0) { i1=0;j1=0;k1=1;i2=0;j2=1;k2=1; } else if (x0 < z0) { i1=0;j1=1;k1=0;i2=0;j2=1;k2=1; } else { i1=0;j1=1;k1=0;i2=1;j2=1;k2=0; } }
      const ii = i & 255, jj = j & 255, kk = k & 255;
      return 32 * (
        c(pm[ii + perm[jj + perm[kk]]], x0, y0, z0) +
        c(pm[ii + i1 + perm[jj + j1 + perm[kk + k1]]], x0 - i1 + G3, y0 - j1 + G3, z0 - k1 + G3) +
        c(pm[ii + i2 + perm[jj + j2 + perm[kk + k2]]], x0 - i2 + 2 * G3, y0 - j2 + 2 * G3, z0 - k2 + 2 * G3) +
        c(pm[ii + 1 + perm[jj + 1 + perm[kk + 1]]], x0 - 1 + 3 * G3, y0 - 1 + 3 * G3, z0 - 1 + 3 * G3));
    };
  }

  /* Parete esagonale WebGL (assets/js/hexwall.js); la topografia 2D resta come ripiego */
  const NOOP = { draw() {}, resize() {} };
  const wall = window.RaflaHexWall ? window.RaflaHexWall.init({ canvas: $('#heroCanvas'), host: $('.hero'), reduce }) : null;
  if (wall) {
    const sec = $('.hero'), cvs = $('#heroCanvas');
    const setC = e => { const r = cvs.getBoundingClientRect(); $('#coords').textContent =
      `${(43.1302 + (0.5 - (e.clientY - r.top) / r.height) * 0.05).toFixed(4)}°N ${(13.5362 + ((e.clientX - r.left) / r.width - 0.5) * 0.08).toFixed(4)}°E`; };
    sec.addEventListener('pointermove', setC, { passive: true });
    sec.addEventListener('pointerdown', setC);
  }
  const hero = wall ? NOOP : (() => {
    const cv = $('#heroCanvas'), sec = $('.hero');
    const ctx = cv.getContext('2d');
    const noise = makeNoise3D();
    const LV = [-0.6, -0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45, 0.6, 0.75];
    let W = 0, H = 0, cell = 16, cols = 0, rows = 0, F = null, visible = true;
    const lens = { x: 0, y: 0, tx: 0, ty: 0, user: false, str: 0 };
    const pings = [], wps = [];
    let ang = 0, last = performance.now();
    const tracks = [
      { id: 'UAS-02', f: t => [0.12 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.09)), 0.30 + 0.10 * Math.sin(t * 0.17 + 1)], trail: [], flash: 0 },
      { id: 'UGV-01', f: t => [0.30 + 0.12 * Math.sin(t * 0.06 + 2), 0.78 + 0.05 * Math.cos(t * 0.11)], trail: [], flash: 0 },
      { id: 'VTOL-03', f: t => [0.62 + 0.30 * Math.sin(t * 0.05 + 4), 0.18 + 0.08 * Math.cos(t * 0.07)], trail: [], flash: 0 }
    ];
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 1.75);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = W < 700 ? 14 : 17;
      cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1;
      F = new Float32Array(cols * rows);
      if (!lens.user) { lens.x = lens.tx = W * 0.7; lens.y = lens.ty = H * 0.5; }
    }
    function origin() { return desk() ? [W * 0.69, H * 0.48] : [W * 0.5, H * 0.3]; }
    function field(t) {
      const z = t * 0.045, bx = lens.x, by = lens.y, R2 = (desk() ? 150 : 110) ** 2, bs = 0.55 * lens.str;
      for (let j = 0; j < rows; j++) {
        const y = j * cell;
        for (let i = 0; i < cols; i++) {
          const x = i * cell;
          let v = noise(x * 0.0021, y * 0.0021, z) * 0.85 + noise(x * 0.0062 + 40, y * 0.0062, z * 1.6) * 0.22;
          const dx = x - bx, dy = y - by;
          v += bs * Math.exp(-(dx * dx + dy * dy) / R2);
          F[j * cols + i] = v;
        }
      }
    }
    function contours() {
      const minor = new Path2D(), major = new Path2D();
      for (let L = 0; L < LV.length; L++) {
        const l = LV[L], P = (L % 3 === 1) ? major : minor;
        for (let j = 0; j < rows - 1; j++) {
          const y0 = j * cell, r0 = j * cols, r1 = r0 + cols;
          for (let i = 0; i < cols - 1; i++) {
            const a = F[r0 + i], b = F[r0 + i + 1], c = F[r1 + i + 1], d = F[r1 + i];
            const idx = (a > l ? 8 : 0) | (b > l ? 4 : 0) | (c > l ? 2 : 0) | (d > l ? 1 : 0);
            if (idx === 0 || idx === 15) continue;
            const x0 = i * cell;
            const T = () => [x0 + cell * (l - a) / (b - a), y0];
            const R = () => [x0 + cell, y0 + cell * (l - b) / (c - b)];
            const B = () => [x0 + cell * (l - d) / (c - d), y0 + cell];
            const Lf = () => [x0, y0 + cell * (l - a) / (d - a)];
            const seg = (p, q) => { P.moveTo(p[0], p[1]); P.lineTo(q[0], q[1]); };
            switch (idx) {
              case 1: case 14: seg(Lf(), B()); break;
              case 2: case 13: seg(B(), R()); break;
              case 3: case 12: seg(Lf(), R()); break;
              case 4: case 11: seg(T(), R()); break;
              case 6: case 9: seg(T(), B()); break;
              case 7: case 8: seg(Lf(), T()); break;
              case 5: seg(Lf(), T()); seg(B(), R()); break;
              case 10: seg(T(), R()); seg(Lf(), B()); break;
            }
          }
        }
      }
      return [minor, major];
    }
    const toCoord = (x, y) => `${(43.1302 + (0.5 - y / H) * 0.05).toFixed(4)}°N ${(13.5362 + (x / W - 0.5) * 0.08).toFixed(4)}°E`;

    function draw(now) {
      if (!visible || !W) return;
      const dt = Math.min(64, now - last) / 1000; last = now;
      const t = now / 1000;
      // lens target: pointer or autopilot
      if (!lens.user) { lens.tx = W * (0.62 + 0.18 * Math.sin(t * 0.32)); lens.ty = H * (0.48 + 0.16 * Math.sin(t * 0.47 + 1)); }
      lens.x = lerp(lens.x, lens.tx, 0.12); lens.y = lerp(lens.y, lens.ty, 0.12);
      lens.str = lerp(lens.str, lens.user ? 1 : 0.55, 0.05);

      ctx.clearRect(0, 0, W, H);
      field(t);
      const [minor, major] = contours();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(214,226,214,0.055)'; ctx.stroke(minor);
      ctx.strokeStyle = 'rgba(214,226,214,0.12)'; ctx.stroke(major);
      const lr = desk() ? 260 : 170;
      const g = ctx.createRadialGradient(lens.x, lens.y, 0, lens.x, lens.y, lr);
      g.addColorStop(0, 'rgba(242,194,48,0.75)'); g.addColorStop(0.55, 'rgba(242,194,48,0.18)'); g.addColorStop(1, 'rgba(242,194,48,0)');
      ctx.strokeStyle = g; ctx.stroke(major); ctx.globalAlpha = 0.6; ctx.stroke(minor); ctx.globalAlpha = 1;

      // tick grid
      ctx.strokeStyle = 'rgba(214,226,214,0.12)';
      ctx.beginPath();
      for (let x = 60; x < W; x += 120) for (let y = 60; y < H; y += 120) { ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 3); }
      ctx.stroke();

      // radar
      const [ox, oy] = origin();
      ang = (ang + dt * 0.75) % (Math.PI * 2);
      const wedge = 0.85, RR = Math.hypot(W, H);
      if (ctx.createConicGradient) {
        const cg = ctx.createConicGradient(ang - wedge, ox, oy);
        const k = wedge / (Math.PI * 2);
        cg.addColorStop(0, 'rgba(242,194,48,0)'); cg.addColorStop(k * 0.999, 'rgba(242,194,48,0.10)'); cg.addColorStop(k, 'rgba(242,194,48,0)'); cg.addColorStop(1, 'rgba(242,194,48,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(ox, oy, RR, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(242,194,48,0.35)'; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(ang) * RR, oy + Math.sin(ang) * RR); ctx.stroke();
      ctx.setLineDash([2, 6]); ctx.strokeStyle = 'rgba(214,226,214,0.14)';
      for (const r of [140, 280, 420, 560]) { ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.stroke(); }
      ctx.setLineDash([]);

      // tracks
      ctx.font = '500 10px "JB Mono", monospace';
      for (const tr of tracks) {
        const [nx, ny] = tr.f(t); const x = nx * W, y = ny * H;
        if (!tr.lt || now - tr.lt > 180) { tr.trail.push([x, y]); if (tr.trail.length > 36) tr.trail.shift(); tr.lt = now; }
        let a = Math.atan2(y - oy, x - ox); if (a < 0) a += Math.PI * 2;
        let d = ang - a; if (d < 0) d += Math.PI * 2;
        if (d < 0.08) tr.flash = 1;
        tr.flash = Math.max(0, tr.flash - dt * 0.6);
        const al = 0.35 + 0.65 * tr.flash;
        ctx.fillStyle = `rgba(214,226,214,${0.25 * al})`;
        tr.trail.forEach((p, i) => { if (i % 2 === 0) ctx.fillRect(p[0] - 0.75, p[1] - 0.75, 1.5, 1.5); });
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = `rgba(242,194,48,${al})`; ctx.lineWidth = 1.2; ctx.strokeRect(-4, -4, 8, 8);
        ctx.restore();
        ctx.fillStyle = `rgba(232,235,229,${0.3 + 0.5 * tr.flash})`;
        ctx.fillText(tr.id, x + 10, y - 8);
      }

      // waypoints route
      if (wps.length) {
        ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(242,194,48,0.7)'; ctx.beginPath();
        wps.forEach((w, i) => i ? ctx.lineTo(w.x, w.y) : ctx.moveTo(w.x, w.y)); ctx.stroke(); ctx.setLineDash([]);
        wps.forEach((w, i) => {
          ctx.strokeStyle = '#F2C230'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(w.x, w.y, 6, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(w.x - 12, w.y); ctx.lineTo(w.x - 8, w.y); ctx.moveTo(w.x + 8, w.y); ctx.lineTo(w.x + 12, w.y);
          ctx.moveTo(w.x, w.y - 12); ctx.lineTo(w.x, w.y - 8); ctx.moveTo(w.x, w.y + 8); ctx.lineTo(w.x, w.y + 12); ctx.stroke();
          ctx.fillStyle = 'rgba(242,194,48,0.95)'; ctx.fillText(`WP-0${i + 1}`, w.x + 14, w.y - 6);
          ctx.fillStyle = 'rgba(232,235,229,0.55)'; ctx.fillText(w.c, w.x + 14, w.y + 8);
        });
        ctx.lineWidth = 1;
      }
      for (let i = pings.length - 1; i >= 0; i--) {
        const p = pings[i], k = (now - p.t) / 1100;
        if (k >= 1) { pings.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(242,194,48,${0.8 * (1 - k)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 8 + k * 120, 0, Math.PI * 2); ctx.stroke();
      }
    }

    function local(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    sec.addEventListener('pointermove', e => {
      const [x, y] = local(e); lens.tx = x; lens.ty = y; lens.user = true;
      $('#coords').textContent = toCoord(x, y);
    }, { passive: true });
    sec.addEventListener('pointerleave', () => { lens.user = false; });
    sec.addEventListener('pointerdown', e => {
      if (e.target.closest('a,button')) return;
      const [x, y] = local(e);
      lens.tx = x; lens.ty = y; lens.user = true;
      pings.push({ x, y, t: performance.now() });
      wps.push({ x, y, c: toCoord(x, y) }); if (wps.length > 5) wps.shift();
      $('#coords').textContent = toCoord(x, y);
    });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(sec);
    addEventListener('resize', resize);
    resize();
    return { draw, resize };
  })();

  /* ================= HERO SCROLL / PARALLAX ================= */
  const heroEl = $('.hero'), droneWrap = $('#droneWrap'), heroCopy = $('#heroCopy'), canvasEl = $('#heroCanvas');
  function heroFrame(sy) {
    const h = heroEl.offsetHeight;
    if (sy > h * 1.2) return;
    const p = clamp(sy / h, 0, 1);
    const mx = fine ? (ptr.x / innerWidth - 0.5) : 0, my = fine ? (ptr.y / innerHeight - 0.5) : 0;
    droneWrap.style.transform = `translate3d(${-mx * 26}px, ${-my * 18 - p * 160}px, 0) rotate(${mx * -2}deg) scale(${1 + p * 0.12})`;
    heroCopy.style.transform = `translate3d(0, ${p * 90}px, 0)`;
    heroCopy.style.opacity = 1 - p * 1.25;
    canvasEl.style.transform = `translate3d(0, ${p * h * 0.35}px, 0)`;
  }

  /* ================= MARQUEE ================= */
  const mq = $('#marquee');
  mq.appendChild(mq.firstElementChild.cloneNode(true));
  let mqX = 0, mqDir = -1;
  function marquee(dt, vel) {
    if (reduce) return;
    const w = mq.firstElementChild.offsetWidth;
    if (vel) mqDir = vel > 0 ? -1 : 1;
    mqX += mqDir * (42 + Math.min(Math.abs(vel) * 9, 900)) * dt;
    if (mqX <= -w) mqX += w; if (mqX > 0) mqX -= w;
    mq.style.transform = `translate3d(${mqX}px,0,0)`;
  }

  /* ================= SECTORS (pinned horizontal) ================= */
  const secWrap = $('#settori'), secTrack = $('#sectorsTrack'), secCards = $$('.sector', secTrack);
  secCards.forEach((c, k) => {
    const h = $('.sector-name', c); h.style.setProperty('--len', h.textContent.trim().length);
    const sc = $('.scan', c); sc && sc.style.setProperty('--sd', `${-k * 1.1}s`);
  });
  let secMax = 0;
  function sizeSectors() {
    if (!desk()) { secWrap.style.height = ''; secTrack.style.transform = ''; return; }
    secMax = Math.max(0, secTrack.scrollWidth - innerWidth);
    secWrap.style.height = `${secMax + innerHeight}px`;
  }
  function sectorsFrame() {
    let p;
    if (desk()) {
      const r = secWrap.getBoundingClientRect();
      p = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
      secTrack.style.transform = `translate3d(${-p * secMax}px,0,0)`;
      const vc = innerWidth / 2;
      const rects = secCards.map(c => c.getBoundingClientRect());
      secCards.forEach((c, k) => {
        const cr = rects[k]; const img = c._img || (c._img = $('img', c));
        if (cr.right < -200 || cr.left > innerWidth + 200) return;
        const off = (cr.left + cr.width / 2 - vc) / innerWidth;
        img.style.transform = `translate(calc(-50% + ${off * -70}px), -50%)`;
      });
    } else {
      p = secTrack.scrollLeft / Math.max(1, secTrack.scrollWidth - secTrack.clientWidth);
    }
    const n = secCards.length, idx = Math.round(p * (n - 1));
    $('#secBar').style.transform = `scaleX(${p})`;
    const s = String(idx + 1).padStart(2, '0');
    if ($('#secNow').textContent !== s) $('#secNow').textContent = s;
  }

  /* ================= PROBLEMS SCOPE ================= */
  const scope = $('#scope');
  const arc = $('#scopeArc'); const C = 2 * Math.PI * 155;
  arc.style.strokeDasharray = C; arc.style.strokeDashoffset = C;
  (() => {
    const tg = $('#ticks'); let h = '';
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * Math.PI * 2, maj = i % 6 === 0, r1 = 186, r2 = maj ? 198 : 192;
      h += `<line class="tick${maj ? ' major' : ''}" x1="${200 + Math.cos(a) * r1}" y1="${200 + Math.sin(a) * r1}" x2="${200 + Math.cos(a) * r2}" y2="${200 + Math.sin(a) * r2}"/>`;
    }
    tg.innerHTML = h;
    const labs = ['CONT', 'DATI', 'INNO', 'EFFI', 'SCAL'];
    $('#blips').innerHTML = labs.map((l, i) => {
      const a = (-90 + i * 72) * Math.PI / 180, x = 200 + Math.cos(a) * 132, y = 200 + Math.sin(a) * 132;
      const lx = 200 + Math.cos(a) * 112, ly = 200 + Math.sin(a) * 112 + 3;
      return `<g class="blip" data-i="${i}"><circle class="halo" cx="${x}" cy="${y}" r="6"/><circle cx="${x}" cy="${y}" r="4.5"/><text x="${lx}" y="${ly}" text-anchor="middle">${l}</text></g>`;
    }).join('');
  })();
  const problems = $$('.problem'); let probIdx = -1;
  const PLAB = ['CONTINUITÀ', 'DATI', 'INNOVAZIONE', 'EFFICIENZA', 'SCALABILITÀ'];
  function setProblem(i) {
    if (i === probIdx) return; probIdx = i;
    problems.forEach((p, k) => p.classList.toggle('on', k === i));
    arc.style.strokeDashoffset = C * (1 - (i + 1) / 5);
    $('#scopeNum').textContent = String(i + 1).padStart(2, '0');
    scramble($('#scopeLab'), PLAB[i], 500);
    $('#scopeCap').textContent = `${String(i + 1).padStart(2, '0')} / 05`;
    $$('.blip', scope).forEach((b, k) => b.classList.toggle('on', k === i));
  }
  function problemsFrame() {
    const mid = innerHeight * 0.55; let best = 0;
    problems.forEach((p, k) => { if (p.getBoundingClientRect().top < mid) best = k; });
    setProblem(best);
  }

  /* ================= CONFIGURATOR ================= */
  const cfg = { s: 'difesa', p: 'continuita' };
  const cfgS = $('#cfgSectors'), cfgP = $('#cfgProblems'), cfgMain = $('#cfgMain');
  cfgS.innerHTML = Object.entries(SECTORS).map(([k, s]) => `<button type="button" class="cfg-btn" data-s="${k}" aria-pressed="false">${ICON(k)}${s.name}</button>`).join('');
  cfgP.innerHTML = Object.entries(PROBLEMS).map(([k, p], i) => `<button type="button" class="cfg-prob" data-p="${k}" aria-pressed="false"><span>${p.name}</span><span class="mono">0${i + 1}</span></button>`).join('');
  const code = () => `RFL-${SECTORS[cfg.s].code}-${PROBLEMS[cfg.p].code}`;
  function renderCfg(animate = true) {
    const s = SECTORS[cfg.s], p = PROBLEMS[cfg.p];
    $$('.cfg-btn', cfgS).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === cfg.s)));
    $$('.cfg-prob', cfgP).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === cfg.p)));
    const items = s.loadout.map(([k, role], i) => {
      const m = SYS[k], foc = p.focus.includes(k);
      return `<div class="lo${foc ? ' focus' : ''}" style="--i:${i}"><div class="lo-img"><img src="assets/img/${m.img}.webp" alt="" class="${m.soft ? 'soft' : ''}" loading="lazy"></div><b>${m.name}</b><span>${role}</span></div>`;
    }).join('');
    cfgMain.innerHTML = `
      <div class="mono muted">Settore × criticità</div>
      <h3 class="display cfg-title"><span id="cfgT1">${s.name}</span><span class="x">×</span><span id="cfgT2">${p.short}</span></h3>
      <p class="cfg-result">${p.res(s.obj)}</p>
      <div><div class="cfg-label mono"><span>Loadout consigliato</span><span class="dim">${s.loadout.length} componenti</span></div><div class="loadout">${items}</div></div>
      <div><div class="cfg-label mono"><span>Missioni tipo</span></div><div class="chips cfg-missions">${s.missions.map(m => `<span class="chip">${m}</span>`).join('')}</div></div>
      <div class="cfg-foot"><p>Configurazione di partenza: la validiamo con te in base al sito, ai vincoli normativi e alle integrazioni richieste.</p><a href="#contatti" class="btn btn-primary" id="cfgCta">Richiedi questa configurazione ${ARROW}</a></div>`;
    $('#cfgCode').textContent = code();
    if (animate) { scramble($('#cfgT1'), s.name.toUpperCase(), 520); scramble($('#cfgT2'), p.short.toUpperCase(), 620); scramble($('#cfgCode'), code(), 520); }
    $('#cfgCta').addEventListener('click', () => prefill({ s: cfg.s, p: cfg.p, msg: `Configurazione ${code()} — ${s.name} / ${p.name}. Sistemi: ${s.loadout.map(([k]) => SYS[k].name).join(', ')}.` }));
  }
  cfgS.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { cfg.s = b.dataset.s; renderCfg(); } });
  cfgP.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { cfg.p = b.dataset.p; renderCfg(); } });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-pick-sector],[data-pick-problem]');
    if (!a) return;
    if (a.dataset.pickSector) cfg.s = a.dataset.pickSector;
    if (a.dataset.pickProblem) cfg.p = a.dataset.pickProblem;
    renderCfg();
  });
  renderCfg(false);

  /* ================= SYSTEMS STAGE ================= */
  const tabs = $('#sysTabs'), stImg = $('#stageImg'), stInfo = $('#stageInfo'), stView = $('#stageView');
  let stIdx = -1;
  tabs.innerHTML = STAGE_ORDER.map((k, i) => `<button type="button" role="tab" class="sys-tab" id="tab-${k}" aria-controls="stageInfo" aria-selected="false" tabindex="-1" data-k="${i}"><span class="mono">0${i + 1}</span><b>${SYS[k].name}</b><small>${SYS[k].cat.split(' · ')[0]}</small></button>`).join('');
  $('#stageDots').innerHTML = STAGE_ORDER.map(() => '<i></i>').join('');
  function setStage(i, dir = 1) {
    i = (i + STAGE_ORDER.length) % STAGE_ORDER.length;
    if (i === stIdx) return;
    const first = stIdx === -1; stIdx = i;
    const k = STAGE_ORDER[i], m = SYS[k];
    $$('.sys-tab', tabs).forEach((t, n) => { const on = n === i; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    $$('#stageDots i').forEach((d, n) => d.classList.toggle('on', n === i));
    stInfo.setAttribute('aria-labelledby', `tab-${k}`);
    const swap = () => {
      stImg.src = `assets/img/${m.img}.webp`; stImg.alt = `${m.name} — ${m.cat}`;
      stImg.classList.toggle('soft', !!m.soft);
      if (!first && !reduce) {
        stImg.classList.remove('out'); stImg.classList.add('pre');
        void stImg.offsetWidth; stImg.classList.remove('pre');
      }
    };
    if (first || reduce) swap(); else { stImg.classList.add('out'); setTimeout(swap, 320); }
    $('#stageBig').textContent = m.name;
    scramble($('#stageCode'), `SYS-0${i + 1} · ${m.cat.split(' · ')[0]}`, 420);
    stInfo.innerHTML = `
      <span class="mono cat">${m.cat}</span>
      <h3 class="display h3">${m.name}</h3>
      <p>${m.desc}</p>
      <div class="specs">${m.specs.map(([a, b]) => `<div class="spec"><small>${a}</small><b data-v="${b}">${b}</b></div>`).join('')}</div>
      <div class="chips">${m.feats.map(f => `<span class="chip">${f}</span>`).join('')}</div>
      <div class="ctas"><a href="#contatti" class="btn btn-primary btn-sm" data-sheet="${k}">Richiedi scheda e quotazione ${ARROW}</a><a href="#configura" class="btn btn-ghost btn-sm">Configura</a></div>`;
    if (!first) $$('.spec b', stInfo).forEach((b, n) => setTimeout(() => scramble(b, b.dataset.v, 480), n * 50));
  }
  tabs.addEventListener('click', e => { const t = e.target.closest('[data-k]'); if (t) setStage(+t.dataset.k, +t.dataset.k > stIdx ? 1 : -1); });
  tabs.addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    setStage(stIdx + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1));
    $$('.sys-tab', tabs)[stIdx].focus();
  });
  stInfo.addEventListener('click', e => {
    const a = e.target.closest('[data-sheet]'); if (!a) return;
    const m = SYS[a.dataset.sheet];
    prefill({ msg: `Richiesta di scheda tecnica e quotazione: ${m.name} (${m.cat}).` });
  });
  (() => {
    let sx = 0, sy = 0, down = false;
    stView.addEventListener('pointerdown', e => { down = true; sx = e.clientX; sy = e.clientY; });
    addEventListener('pointerup', e => {
      if (!down) return; down = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) setStage(stIdx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
  })();
  setStage(0);

  /* ================= FORM ================= */
  const form = $('#form');
  function prefill({ s, p, msg }) {
    if (s) $('#f-settore').value = s;
    if (p) $('#f-problema').value = p;
    if (msg) $('#f-msg').value = msg;
    $('#formCode').textContent = s && p ? `Rif. ${code()}` : 'Rif. scheda tecnica';
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    let firstBad = null;
    $$('[required]', form).forEach(inp => {
      const ok = inp.type === 'checkbox' ? inp.checked : inp.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value) : inp.value.trim().length > 1;
      (inp.closest('.field') || inp.closest('.consent')).classList.toggle('err', !ok);
      if (!ok && !firstBad) firstBad = inp;
    });
    if (firstBad) { firstBad.focus(); return; }
    const name = $('#f-nome').value.trim().split(/\s+/)[0];
    $('#okTitle').textContent = `Grazie, ${name}.`;
    form.classList.add('sent');
  });
  form.addEventListener('input', e => { const f = e.target.closest('.field,.consent'); f && f.classList.remove('err'); });

  /* ================= REVEAL / IN-VIEW ================= */
  function initReveal() {
    const io = new IntersectionObserver(ents => ents.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('[data-count]', en.target).forEach(countUp);
      io.unobserve(en.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal],[data-split],[data-inview]').forEach(el => io.observe(el));
  }

  /* ================= GLOBAL SCROLL STATE ================= */
  const prog = $('#progress'), hud = $('#sideHud'), mCta = $('#mobileCta');
  const SECS = [['top', 'Intro'], ['settori', 'Settori'], ['problemi', 'Problemi'], ['configura', 'Configuratore'], ['sistemi', 'Sistemi'], ['credenziali', 'Credenziali'], ['metodo', 'Metodo'], ['contatti', 'Contatti']].map(([id, n], i) => ({ el: $('#' + id), n, i }));
  const navLinks = $$('.nav-links a');
  const steps = $$('.step'), stepsEl = $('#steps');
  let lastY = scrollY, curSec = -1;
  function scrollFrame(y) {
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle('scrolled', y > 20);
    if (!root.classList.contains('menu-open')) nav.classList.toggle('hidden', y > lastY + 2 && y > 400);
    if (y < lastY - 2) nav.classList.remove('hidden');

    let s = 0; SECS.forEach(o => { if (o.el && o.el.getBoundingClientRect().top < innerHeight * 0.4) s = o.i; });
    if (s !== curSec) {
      curSec = s;
      $('#hudIdx').textContent = String(s).padStart(2, '0');
      $('#hudName').textContent = SECS[s].n;
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + SECS[s].el.id));
    }
    hud.classList.toggle('on', y > innerHeight * 0.8);
    const contactTop = SECS[7].el.getBoundingClientRect().top;
    mCta.classList.toggle('away', y < innerHeight * 0.5 || contactTop < innerHeight * 0.9);

    const r = stepsEl.getBoundingClientRect();
    const sp = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3), 0, 1);
    $('#stepsLine').style.transform = `scaleX(${sp})`;
    steps.forEach((st, i) => st.classList.toggle('on', sp > i / 4 + 0.02));

    heroFrame(y);
    sectorsFrame();
    problemsFrame();
    lastY = y;
  }

  /* ================= CLOCK ================= */
  const utc = $('#utc');
  const tick = () => { const d = new Date(); utc.textContent = `UTC ${d.toISOString().slice(11, 19)}`; };
  tick(); setInterval(tick, 1000);

  /* ================= MAIN LOOP ================= */
  let prevT = performance.now(), prevY = -1;
  function loop(now) {
    const dt = Math.min(0.064, (now - prevT) / 1000); prevT = now;
    if (lenis) lenis.raf(now);
    const y = scrollY;
    const vel = lenis ? lenis.velocity : (y - (prevY < 0 ? y : prevY)) / Math.max(dt, 0.001) / 60;
    if (y !== prevY) scrollFrame(y); else if (fine && ptr.moved) heroFrame(y);
    prevY = y;
    marquee(dt, vel);
    drawCursor();
    if (!reduce) hero.draw(now); else if (!hero._once) { hero.draw(now); hero._once = true; }
    requestAnimationFrame(loop);
  }

  /* ================= BOOT ================= */
  function start() {
    heroEl.classList.add('ready');
    initReveal();
    sizeSectors();
    scrollFrame(scrollY);
  }
  addEventListener('resize', () => { sizeSectors(); scrollFrame(scrollY); });
  addEventListener('load', sizeSectors);
  secTrack.addEventListener('scroll', () => sectorsFrame(), { passive: true });

  const boot = $('#boot');
  const seen = sessionStorage.getItem('rafla-boot');
  if (reduce || seen || location.hash) {
    boot.remove(); start();
  } else {
    sessionStorage.setItem('rafla-boot', '1');
    lenis && lenis.stop();
    const lines = $$('#bootLines span'), cnt = $('#bootCount'), bar = $('#bootBar');
    const t0 = performance.now(), dur = 1500;
    const b = now => {
      const p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 2);
      cnt.textContent = String(Math.round(e * 100)).padStart(3, '0');
      bar.style.transform = `scaleX(${e})`;
      lines.forEach((l, i) => l.classList.toggle('on', p > i * 0.2));
      if (p < 1) requestAnimationFrame(b);
      else {
        boot.classList.add('out');
        setTimeout(start, 250);
        setTimeout(() => { boot.remove(); lenis && lenis.start(); }, 950);
      }
    };
    requestAnimationFrame(b);
  }
  requestAnimationFrame(loop);
})();
