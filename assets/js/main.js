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
  const EN = root.lang === 'en';
  const BASE = root.dataset.base || '';
  const tr = (it, en) => (EN ? en : it);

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

  /* English copy: overrides the Italian data on the English page */
  if (EN) {
    const SYS_EN = {
      refly4: { cat: 'UAS · Industrial quadcopter',
        desc: 'Quadcopter for harsh environments: ILS checks, surveillance, photogrammetry, EO/IR inspections and LiDAR surveys.',
        specs: [['Max payload', '7 kg'], ['Endurance', '44 min'], ['Datalink', '15 km'], ['Wind', '12 m/s'], ['Max speed', '15 m/s'], ['Protection', 'IP45']],
        feats: ['Dual telemetry 5.8 GHz and 5G', 'Folding arms and propellers', 'Obstacle detection', 'FTS, parachute and ADS-B'] },
      refly6: { cat: 'UAS · Industrial hexacopter',
        desc: 'Hexacopter built to EU standards and ready for class marking, with quick-release payloads.',
        specs: [['Max payload', '6 kg'], ['Endurance', '> 25 min'], ['Datalink', '> 5 km'], ['Wind', '12.5 m/s'], ['Max speed', '20 m/s'], ['Temperature', '−20/+45 °C']],
        feats: ['LTE/5G connectivity', '22" carbon propellers', 'ASTM F3322-18 parachute', 'ADS-B and navigation camera'] },
      vtol: { cat: 'UAS · Fixed-wing VTOL',
        desc: 'Vertical take-off and landing, fixed-wing flight: deliveries, surveillance and inspections over long distances.',
        specs: [['Radio datalink', '100 km'], ['Endurance', '2 h · 2.5 kg'], ['Max payload', '5 kg'], ['Speed', '20–40 m/s'], ['Wind', '50 km/h'], ['Wingspan', '2 m']],
        feats: ['RTK for precise positioning', 'Optional satellite link', 'Full-electric propulsion', 'LTE/5G and tracking antenna'] },
      tugv: { cat: 'UGV · Tracked rover with docking',
        desc: 'Tracked rover with a shelter and charging station: it runs remotely or autonomously and climbs stairs and obstacles.',
        specs: [['Max payload', '120 kg'], ['Endurance', '> 3 h'], ['Gradient', '30°'], ['Obstacle', '200 mm'], ['Control', 'Remote/autonomous'], ['Protection', 'IP65']],
        feats: ['360° LiDAR and RTK', 'Optional robotic arm', 'Docking with UPS and weather station', 'CE marked'] },
      hquad: { cat: 'Base · Docking station for quadcopters',
        desc: 'Autonomous hangar for quadcopters: shelter, charging and take-off with no operator on site.',
        specs: [['Installation', '< 10 min'], ['Charging', '< 1 h'], ['Datalink', '> 30 km'], ['Wind', '25 m/s'], ['Footprint', '2.2 × 2.2 m'], ['Protection', 'IP65']],
        feats: ['Wind and rain weather station', 'Contact charging', 'Built-in UPS', '360° camera'] },
      hvtol: { cat: 'Base · VTOL hangar',
        desc: 'Transportable base for the VTOL: it opens, launches, recovers and recharges the aircraft.',
        specs: [['Charging', '< 1 h'], ['Datalink', '> 30 km'], ['Wind', '25 m/s'], ['Footprint', '5 × 5 m'], ['Packed', '1.7 × 1.7 m'], ['Set-up', '< 1 h']],
        feats: ['RTK for precise landings', 'Weather station', 'MAVLink protocol', 'IP65, −20 to +45 °C'] },
      occ: { name: 'Operations centre', cat: 'Software · Operational Control Center',
        desc: 'Planning, command and control of the whole fleet, with AI for data analysis and predictive maintenance.',
        specs: [['Connections', 'up to 100'], ['Deployment', 'AWS or on-premise'], ['Database', 'SQL'], ['Screens', 'up to 3'], ['Protocol', 'MAVLink'], ['Access', 'Multi-user']],
        feats: ['Air traffic and weather over the area', 'Fleet and alarm management', 'APIs for web services and ERP', 'VPN and encrypted links'] },
      eoir: { name: 'EO/IR sensor' }, arm: { name: 'Robotic arm' }, aphp: { name: 'A-PHP payload' }
    };
    const SEC_EN = {
      difesa: { name: 'Defence', code: 'DEF', obj: 'bases, perimeters and sensitive sites',
        loadout: ['Long-range ISR reconnaissance, datalink up to 100 km', 'Autonomous take-off and charging base', 'Perimeter patrol and ground response', 'Night thermal vision and AI tracking', 'Command and control over encrypted VPN'],
        missions: ['Perimeter surveillance', 'EO/IR ISR', 'UGV patrol', 'Encrypted comms'] },
      infrastrutture: { name: 'Infrastructure', code: 'INF', obj: 'runways, lines and structures',
        loadout: ['ILS checks and structural inspection', 'Surface inspection and FOD detection', 'Fixed watch with automatic charging', 'Geo-referenced missions and automatic reports'],
        missions: ['ILS checks', 'FOD detection', 'Bridge inspection', 'LiDAR survey'] },
      industria: { name: 'Industry', code: 'IND', obj: 'plants and production sites',
        loadout: ['Thermal imaging of plants and roofs', 'Inspection of confined or hazardous areas', 'Remote handling and intervention', 'Scheduled missions across shifts', 'Predictive maintenance and ERP integration'],
        missions: ['Thermography', 'Confined spaces', 'Site inventory', 'Remote intervention'] },
      agricoltura: { name: 'Agriculture', code: 'AGR', obj: 'vineyards and row crops',
        loadout: ['Robotic harvesting and pruning (R&D)', 'Ground platform between the rows', 'Crop health monitoring', 'Crop management and alerts'],
        missions: ['Robotic harvesting', 'Pruning', 'Crop monitoring', 'Machine vision'] },
      ambiente: { name: 'Environment', code: 'ENV', obj: 'land and protected areas',
        loadout: ['Wide-area survey, 2 h endurance', 'Detailed 3D LiDAR survey', 'Remote base for repeat campaigns', 'Data archive and change over time'],
        missions: ['Landslide and flood risk', 'Wildfire prevention', 'Coastal mapping', 'Repeat campaigns'] },
      energia: { name: 'Energy', code: 'ENE', obj: 'lines, plants and substations',
        loadout: ['EO/IR thermography of panels and substations', 'Linear inspection of power lines and pipelines', 'Fixed site watch', 'Predictive AI and real-time alarms'],
        missions: ['PV thermography', 'Power lines', 'Pipelines', 'Predictive maintenance'] }
    };
    const PROB_EN = {
      continuita: { name: 'Service continuity', short: 'Continuity', code: 'CNT',
        res: o => `Continuous watch over ${o}: missions take off, return and recharge automatically, even with no operators on site.` },
      dati: { name: 'Data reliability', short: 'Data', code: 'DAT',
        res: o => `Geo-referenced, comparable data on ${o}: every mission is repeatable and produces an automatic report.` },
      innovazione: { name: 'Technological innovation', short: 'Innovation', code: 'INN',
        res: o => `An open platform for ${o}: it connects to your existing systems through APIs and grows with new payloads and AI models.` },
      efficienza: { name: 'Effectiveness and efficiency', short: 'Efficiency', code: 'EFF',
        res: o => `Fewer field trips and fewer risky tasks on ${o}: plan once, the control centre runs it and alerts you only when needed.` },
      scalabilita: { name: 'Service scalability', short: 'Scalability', code: 'SCL',
        res: o => `From the pilot site to your entire network of ${o}: one control centre for up to 100 connections between pilots, robots and users.` }
    };
    Object.entries(SYS_EN).forEach(([k, v]) => Object.assign(SYS[k], v));
    Object.entries(SEC_EN).forEach(([k, v]) => {
      const s = SECTORS[k];
      s.loadout = s.loadout.map(([id], i) => [id, v.loadout[i]]);
      Object.assign(s, { name: v.name, code: v.code, obj: v.obj, missions: v.missions });
    });
    Object.entries(PROB_EN).forEach(([k, v]) => Object.assign(PROBLEMS[k], v));
  }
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
    burger.setAttribute('aria-label', open ? tr('Chiudi il menu', 'Close menu') : tr('Apri il menu', 'Open menu'));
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
      const t = e.target.closest('a,button,[role=tab],select,input,textarea,.show-stage,.rd-blip');
      cursor.classList.toggle('hover', !!t && !t.matches('input,textarea,select'));
      cursor._lab = t ? (t.dataset.cursor || (t.matches('.show-stage') ? tr('TRASCINA', 'DRAG') : t.matches('input,textarea,select') ? '' : tr('SELEZIONA', 'SELECT'))) :
        (e.target.closest('.contact') && !e.target.closest('.form') ? tr('CLIC · IMPULSO', 'CLICK · PULSE') : null);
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

  /* ================= HEX WALLS (WebGL, assets/js/hexwall.js) ================= */
  const HW = window.RaflaHexWall;
  const ctaWall = HW ? HW.init({ canvas: $('#ctaCanvas'), host: $('.contact'), reduce, center: [4.2, 0.6], glowBoost: 0.85, tiltOnScroll: false }) : null;
  if (!ctaWall) root.classList.add('no-webgl');

  /* ================= HERO VIDEO ================= */
  const vid = $('#heroVideo'), vBtn = $('#vidToggle');
  let vidUser = null; // scelta esplicita dell'utente: 'play' | 'pause'
  (() => {
    const portrait = innerHeight > innerWidth * 1.1;
    let src = portrait ? vid.dataset.srcSm : vid.dataset.srcLg;
    if (portrait) { vid.poster = vid.dataset.posterSm; $('#heroMedia').style.backgroundImage = `url(${vid.dataset.posterSm})`; }
    if (!vid.canPlayType('video/mp4; codecs="avc1.640028"')) src = src.replace(/\.mp4$/, '.webm');
    vid.src = src;
    vid.preload = reduce ? 'metadata' : 'auto';
    vid.addEventListener('playing', () => vid.classList.add('on'));
    const setBtn = paused => { vBtn.classList.toggle('paused', paused); $('.vt-l', vBtn).textContent = paused ? tr('Riproduci', 'Play') : tr('Pausa', 'Pause'); vBtn.setAttribute('aria-label', paused ? tr('Riproduci il video', 'Play the video') : tr('Metti in pausa il video', 'Pause the video')); };
    vid.addEventListener('play', () => setBtn(false)); vid.addEventListener('pause', () => setBtn(true));
    const tryPlay = () => { const p = vid.play(); p && p.catch(() => setBtn(true)); };
    vBtn.addEventListener('click', () => { if (vid.paused) { vidUser = 'play'; vid.classList.add('on'); tryPlay(); } else { vidUser = 'pause'; vid.pause(); } });
    if (reduce) { setBtn(true); return; }
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { if (vidUser !== 'pause') tryPlay(); } else vid.pause();
    }, { threshold: 0.05 }).observe($('.hero'));
  })();
  (() => {
    const sec = $('.hero'), cvs = $('#heroMedia');
    const setC = e => { const r = cvs.getBoundingClientRect(); $('#coords').textContent =
      `${(43.1302 + (0.5 - (e.clientY - r.top) / r.height) * 0.05).toFixed(4)}°N ${(13.5362 + ((e.clientX - r.left) / r.width - 0.5) * 0.08).toFixed(4)}°E`; };
    sec.addEventListener('pointermove', setC, { passive: true });
    sec.addEventListener('pointerdown', setC);
  })();

  /* ================= HERO SCROLL / PARALLAX ================= */
  const heroEl = $('.hero'), heroCopy = $('#heroCopy'), mediaEl = $('#heroMedia'), feedEl = $('.feed'), reticle = $('.reticle');
  function heroFrame(sy) {
    const h = heroEl.offsetHeight;
    if (sy > h * 1.2) return;
    const p = clamp(sy / h, 0, 1);
    const mx = fine ? (ptr.x / innerWidth - 0.5) : 0, my = fine ? (ptr.y / innerHeight - 0.5) : 0;
    mediaEl.style.transform = `translate3d(${-mx * 14}px, ${p * h * 0.3 - my * 10}px, 0) scale(${1 + p * 0.08})`;
    reticle.style.transform = `translate(calc(-50% + ${mx * 60}px), calc(-50% + ${my * 40}px))`;
    feedEl.style.opacity = 1 - p * 1.6;
    heroCopy.style.transform = `translate3d(0, ${p * 90}px, 0)`;
    heroCopy.style.opacity = 1 - p * 1.25;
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

  /* ================= MANIFESTO (scroll-lit words) ================= */
  const mf = $('#mfText');
  (() => {
    const walk = node => [...node.childNodes].forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const s = document.createElement('span'); s.className = 'mw'; s.textContent = part; frag.appendChild(s);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1) walk(ch);
    });
    walk(mf);
    if (reduce) mf.classList.add('static');
  })();
  const mfWords = $$('.mw', mf); let mfLit = -1;
  function manifestoFrame() {
    if (reduce) return;
    const r = mf.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) return;
    const p = clamp((innerHeight * 0.88 - r.top) / (r.height + innerHeight * 0.32), 0, 1);
    const n = Math.round(p * mfWords.length * 1.08);
    if (n === mfLit) return; mfLit = n;
    mfWords.forEach((w, i) => w.classList.toggle('on', i < n));
  }

  /* ================= SETTORI · RADAR ================= */
  const SKEYS = Object.keys(SECTORS);
  const hive = $('#settori'), radar = $('#radar'), panels = $$('.sp', $('#hivePanels'));
  const sweepEl = $('#rdSweep');
  const R_OUT = 200, R_IN = 40, NS = 'http://www.w3.org/2000/svg';
  const RAD = Math.PI / 180;
  const P = (b, r) => [r * Math.sin(b * RAD), -r * Math.cos(b * RAD)];
  const f1 = n => n.toFixed(1);
  const BRG = SKEYS.map((k, i) => i * 60);
  const DIST = [152, 124, 160, 118, 146, 132];
  const arc = (b0, b1, r0, r1) => {
    const [a, b] = P(b0, r1), [c, d] = P(b1, r1), [e, f] = P(b1, r0), [g, h] = P(b0, r0);
    return `M${f1(a)} ${f1(b)}A${r1} ${r1} 0 0 1 ${f1(c)} ${f1(d)}L${f1(e)} ${f1(f)}A${r0} ${r0} 0 0 0 ${f1(g)} ${f1(h)}Z`;
  };
  let ticks = '', labels = '';
  for (let b = 0; b < 360; b += 5) {
    const maj = b % 30 === 0, [x0, y0] = P(b, R_OUT + 2), [x1, y1] = P(b, R_OUT + (maj ? 12 : 6));
    ticks += `M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`;
    if (maj) { const [lx, ly] = P(b, R_OUT + 24); labels += `<text class="rd-brg" x="${f1(lx)}" y="${f1(ly + 3)}" text-anchor="middle">${String(b).padStart(3, '0')}</text>`; }
  }
  let spokes = '';
  BRG.forEach(b => { const [x0, y0] = P(b + 30, R_IN), [x1, y1] = P(b + 30, R_OUT); spokes += `M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`; });
  // seeded clutter: unknown returns that flash when the beam passes
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const CLUT = Array.from({ length: 22 }, () => ({ b: rnd() * 360, r: R_IN + 14 + rnd() * (R_OUT - R_IN - 20) }));
  radar.innerHTML = `<defs>
      <radialGradient id="rdBg"><stop offset="0" stop-color="#F2C230" stop-opacity=".07"/><stop offset=".7" stop-color="#F2C230" stop-opacity=".015"/><stop offset="1" stop-color="#F2C230" stop-opacity="0"/></radialGradient>
    </defs>
    <circle r="${R_OUT}" fill="url(#rdBg)"/>
    <g class="rd-wedges">${BRG.map((b, i) => `<path class="rd-wedge" data-i="${i}" d="${arc(b - 30, b + 30, R_IN, R_OUT)}"/>`).join('')}</g>
    <g class="rd-grid">
      ${[80, 120, 160].map(r => `<circle r="${r}"/>`).join('')}
      <circle class="rd-outer" r="${R_OUT}"/><circle r="${R_IN}"/>
      <path d="M${-R_OUT} 0H${-R_IN}M${R_IN} 0H${R_OUT}M0 ${-R_OUT}V${-R_IN}M0 ${R_IN}V${R_OUT}" class="rd-cross"/>
      <path d="${spokes}" class="rd-spokes"/>
    </g>
    <g class="rd-rng">${[80, 120, 160].map((r, k) => { const [x, y] = P(30, r); return `<text x="${f1(x + 4)}" y="${f1(y - 2)}">${(k + 1) * 2} KM</text>`; }).join('')}</g>
    <path class="rd-ticks" d="${ticks}"/>
    <circle class="rd-ring2" r="${R_OUT + 34}"/>
    ${labels}
    <g class="rd-clutter">${CLUT.map(c => { const [x, y] = P(c.b, c.r); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.6"/>`; }).join('')}</g>
    <line class="rd-aim" id="rdAim" x1="0" y1="0" x2="0" y2="0"/>
    <g class="rd-hover" id="rdHoverG"><g id="rdHover"><line x1="0" y1="${-R_IN}" x2="0" y2="${-R_OUT}"/></g><text id="rdHoverT" text-anchor="middle">000°</text></g>
    ${SKEYS.map((k, i) => { const [x, y] = P(BRG[i], DIST[i]); return `<g class="rd-blip" data-i="${i}" tabindex="0" role="button" aria-label="${tr('Settore', 'Sector')} ${SECTORS[k].name}" transform="translate(${f1(x)} ${f1(y)})">
      <circle class="rd-halo" r="16"/>
      <path class="rd-lock" d="M-25 -15v-10h10M15 -25h10v10M25 15v10h-10M-15 25h-10v-10"/>
      <circle class="rd-body" r="16"/>
      <use class="rd-ico" href="#s-${k}" x="-9" y="-9" width="18" height="18"/>
      <text class="rd-lab" y="${y > 60 ? -30 : 36}" text-anchor="middle">${SECTORS[k].name}</text>
    </g>`; }).join('')}
    <g class="rd-core" aria-hidden="true">
      <text class="rd-num" id="rdNum" y="6" text-anchor="middle">01</text>
      <text class="rd-code" id="rdCode" y="20" text-anchor="middle">DIF · 000°</text>
    </g>`;
  const blips = $$('.rd-blip', radar), wedges = $$('.rd-wedge', radar), clutter = $$('.rd-clutter circle', radar);
  panels.forEach(p => { const h = $('.sp-name', p); h.style.setProperty('--len', h.textContent.trim().length); });
  let secIdx = -1;
  function setSector(i) {
    if (i === secIdx) return; secIdx = i;
    blips.forEach((h, k) => { h.classList.toggle('on', k === i); h.setAttribute('aria-pressed', String(k === i)); });
    wedges.forEach((w, k) => w.classList.toggle('on', k === i));
    panels.forEach((p, k) => { p.classList.toggle('on', k === i); p.setAttribute('aria-hidden', String(k !== i)); });
    const [x, y] = P(BRG[i], DIST[i] - 24), [x0, y0] = P(BRG[i], R_IN);
    const aim = $('#rdAim'); aim.setAttribute('x1', f1(x0)); aim.setAttribute('y1', f1(y0)); aim.setAttribute('x2', f1(x)); aim.setAttribute('y2', f1(y));
    $('#rdNum').textContent = String(i + 1).padStart(2, '0');
    scramble($('#rdCode'), `${SECTORS[SKEYS[i]].code} · ${String(BRG[i]).padStart(3, '0')}°`, 420);
    $('#secNow').textContent = String(i + 1).padStart(2, '0');
    $('#secBar').style.transform = `scaleX(${(i + 1) / 6})`;
    if (reduce) sweepEl.style.transform = `rotate(${BRG[i] + 30}deg)`;
  }
  const hiveRange = () => Math.max(1, hive.offsetHeight - innerHeight);
  function sizeHive() { hive.style.height = desk() ? `${innerHeight + innerHeight * 0.55 * 6}px` : ''; }
  function goSector(i) {
    if (desk()) {
      const top = hive.getBoundingClientRect().top + scrollY;
      const y = top + (i + 0.5) / 6 * hiveRange();
      lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    } else setSector(i);
  }
  // pointer → bearing on the dial
  const polar = e => {
    const r = radar.getBoundingClientRect(), s = r.width / 480;
    const dx = (e.clientX - r.left - r.width / 2) / s, dy = (e.clientY - r.top - r.height / 2) / s;
    return { d: Math.hypot(dx, dy), b: ((Math.atan2(dx, -dy) / RAD) + 360) % 360 };
  };
  const sectorOf = b => Math.round(b / 60) % 6;
  radar.addEventListener('click', e => {
    const h = e.target.closest('.rd-blip'); if (h) return goSector(+h.dataset.i);
    const p = polar(e); if (p.d > R_IN && p.d < R_OUT + 40) goSector(sectorOf(p.b));
  });
  radar.addEventListener('keydown', e => {
    const h = e.target.closest('.rd-blip'); if (!h) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goSector(+h.dataset.i); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); blips[(+h.dataset.i + 1) % 6].focus(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); blips[(+h.dataset.i + 5) % 6].focus(); }
  });
  if (fine) {
    const hov = $('#rdHover'), hovT = $('#rdHoverT');
    radar.addEventListener('pointermove', e => {
      const p = polar(e), inside = p.d > R_IN && p.d < R_OUT + 40;
      radar.classList.toggle('aiming', inside);
      wedges.forEach((w, k) => w.classList.toggle('hov', inside && k === sectorOf(p.b)));
      if (inside) { hov.setAttribute('transform', `rotate(${p.b.toFixed(1)})`); hovT.textContent = `${String(Math.round(p.b) % 360).padStart(3, '0')}°`; const [tx, ty] = P(p.b, R_IN + 14); hovT.setAttribute('x', f1(tx)); hovT.setAttribute('y', f1(ty + 3)); }
    });
    radar.addEventListener('pointerleave', () => { radar.classList.remove('aiming'); wedges.forEach(w => w.classList.remove('hov')); });
  }
  (() => { // swipe between sectors on touch
    let sx = 0, sy = 0;
    const el = $('#hivePanels');
    el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (!desk() && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) setSector((secIdx + (dx < 0 ? 1 : 5)) % 6);
    }, { passive: true });
  })();
  // rotating beam: pings contacts and clutter as it passes
  let sweepA = 0, radarOn = false;
  new IntersectionObserver(es => es.forEach(en => { radarOn = en.isIntersecting; }), { rootMargin: '80px' }).observe(radar);
  const PING = { duration: 1400, easing: 'cubic-bezier(.2,.75,0,1)' };
  function radarFrame(dt) {
    if (reduce || !radarOn) return;
    const prev = sweepA; sweepA = (sweepA + dt * 360 / 4.2) % 360;
    const passed = b => prev <= sweepA ? b > prev && b <= sweepA : b > prev || b <= sweepA;
    sweepEl.style.transform = `rotate(${sweepA.toFixed(2)}deg)`;
    blips.forEach((h, i) => {
      if (!passed(BRG[i])) return;
      h.firstElementChild.animate([{ transform: 'scale(1)', opacity: 0.9 }, { transform: 'scale(2.6)', opacity: 0 }], PING);
      h.animate([{ filter: 'brightness(2.2)' }, { filter: 'brightness(1)' }], { duration: 900 });
    });
    clutter.forEach((c, k) => { if (passed(CLUT[k].b)) c.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 2600, easing: 'ease-out' }); });
  }
  function hiveFrame() {
    if (!desk()) return;
    const r = hive.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = clamp(-r.top / hiveRange(), 0, 0.9999);
    setSector(Math.floor(p * 6));
  }
  document.addEventListener('click', e => { const a = e.target.closest('[data-go-sector]'); if (a) { e.preventDefault(); e.stopPropagation(); closeMenu(); goSector(+a.dataset.goSector); } }, true);
  setSector(0);

  /* ================= PROBLEMI · EXPANDING KEYS ================= */
  const keys = $$('.key'); let keyIdx = 0, keyTouched = false, keyTimer = 0;
  function setKey(i, user = true) {
    if (user) keyTouched = true;
    if (i === keyIdx && keys[i].classList.contains('on')) return;
    keyIdx = i;
    keys.forEach((k, n) => { const on = n === i; k.classList.toggle('on', on); $('.key-tab', k).setAttribute('aria-expanded', String(on)); });
  }
  keys.forEach((k, i) => {
    $('.key-tab', k).addEventListener('click', () => setKey(i));
    if (fine) {
      let t = 0;
      k.addEventListener('pointerenter', () => { clearTimeout(t); t = setTimeout(() => setKey(i), 220); });
      k.addEventListener('pointerleave', () => clearTimeout(t));
    }
  });
  if (!reduce) {
    const io = new IntersectionObserver(([en]) => {
      clearInterval(keyTimer);
      if (en.isIntersecting && !keyTouched) keyTimer = setInterval(() => { if (keyTouched) return clearInterval(keyTimer); setKey((keyIdx + 1) % keys.length, false); }, 5200);
    }, { threshold: 0.5 });
    io.observe($('#keys'));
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
      return `<div class="lo${foc ? ' focus' : ''}" style="--i:${i}"><div class="lo-img"><img src="${BASE}assets/img/${m.img}.webp" alt="" class="${m.soft ? 'soft' : ''}" loading="lazy"></div><b>${m.name}</b><span>${role}</span></div>`;
    }).join('');
    cfgMain.innerHTML = `
      <div class="mono muted">${tr('Settore × criticità', 'Sector × challenge')}</div>
      <h3 class="display cfg-title"><span id="cfgT1">${s.name}</span><span class="x">×</span><span id="cfgT2">${p.short}</span></h3>
      <p class="cfg-result">${p.res(s.obj)}</p>
      <div><div class="cfg-label mono"><span>${tr('Loadout consigliato', 'Recommended loadout')}</span><span class="dim">${s.loadout.length} ${tr('componenti', 'components')}</span></div><div class="loadout">${items}</div></div>
      <div><div class="cfg-label mono"><span>${tr('Missioni tipo', 'Typical missions')}</span></div><div class="chips">${s.missions.map(m => `<span class="chip">${m}</span>`).join('')}</div></div>
      <div class="cfg-foot"><p>${tr('Configurazione di partenza: la validiamo con te in base al sito, ai vincoli normativi e alle integrazioni richieste.', 'A starting configuration: we validate it with you against your site, regulatory constraints and required integrations.')}</p><a href="#contatti" class="btn btn-primary" id="cfgCta">${tr('Richiedi questa configurazione', 'Request this configuration')} ${ARROW}</a></div>`;
    $('#cfgCode').textContent = code();
    if (animate) { scramble($('#cfgT1'), s.name.toUpperCase(), 520); scramble($('#cfgT2'), p.short.toUpperCase(), 620); scramble($('#cfgCode'), code(), 520); }
    $('#cfgCta').addEventListener('click', () => prefill({ s: cfg.s, p: cfg.p, msg: `${tr('Configurazione', 'Configuration')} ${code()} — ${s.name} / ${p.name}. ${tr('Sistemi', 'Systems')}: ${s.loadout.map(([k]) => SYS[k].name).join(', ')}.` }));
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

  /* ================= SISTEMI · SHOWROOM ================= */
  const tabs = $('#sysTabs'), stImg = $('#stageImg'), stInfo = $('#stageInfo'), stView = $('#stageView');
  let stIdx = -1;
  tabs.innerHTML = STAGE_ORDER.map((k, i) => `<button type="button" role="tab" class="sys-tab" id="tab-${k}" aria-controls="stageInfo" aria-selected="false" tabindex="-1" data-k="${i}"><img src="${BASE}assets/img/${SYS[k].img}.webp" alt="" class="${SYS[k].soft ? 'soft' : ''}" loading="lazy"><span class="mono">0${i + 1} · ${SYS[k].cat.split(' · ')[0]}</span><b>${SYS[k].name}</b></button>`).join('');
  function setStage(i) {
    i = (i + STAGE_ORDER.length) % STAGE_ORDER.length;
    if (i === stIdx) return;
    const first = stIdx === -1; stIdx = i;
    const k = STAGE_ORDER[i], m = SYS[k];
    $$('.sys-tab', tabs).forEach((t, n) => { const on = n === i; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    if (!first) { const t = $$('.sys-tab', tabs)[i]; tabs.scrollTo({ left: t.offsetLeft - tabs.clientWidth / 2 + t.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' }); }
    stInfo.setAttribute('aria-labelledby', `tab-${k}`);
    $('#stCount').textContent = `${String(i + 1).padStart(2, '0')} / ${String(STAGE_ORDER.length).padStart(2, '0')}`;
    const swap = () => {
      stImg.src = `${BASE}assets/img/${m.img}.webp`; stImg.alt = `${m.name} — ${m.cat}`;
      stImg.classList.toggle('soft', !!m.soft);
      if (!first && !reduce) { stImg.classList.remove('out'); stImg.classList.add('pre'); void stImg.offsetWidth; stImg.classList.remove('pre'); }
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
      <div class="ctas"><a href="#contatti" class="btn btn-primary btn-sm" data-sheet="${k}">${tr('Richiedi scheda e quotazione', 'Request datasheet and quote')} ${ARROW}</a><a href="#configura" class="btn btn-ghost btn-sm">${tr('Configura', 'Configure')}</a></div>`;
    if (!first) $$('.spec b', stInfo).forEach((b, n) => setTimeout(() => scramble(b, b.dataset.v, 480), n * 50));
  }
  tabs.addEventListener('click', e => { const t = e.target.closest('[data-k]'); if (t) setStage(+t.dataset.k); });
  tabs.addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    setStage(stIdx + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1));
    $$('.sys-tab', tabs)[stIdx].focus();
  });
  $('#stPrev').addEventListener('click', () => setStage(stIdx - 1));
  $('#stNext').addEventListener('click', () => setStage(stIdx + 1));
  stInfo.addEventListener('click', e => {
    const a = e.target.closest('[data-sheet]'); if (!a) return;
    const m = SYS[a.dataset.sheet];
    prefill({ msg: tr(`Richiesta di scheda tecnica e quotazione: ${m.name} (${m.cat}).`, `Request for datasheet and quote: ${m.name} (${m.cat}).`) });
  });
  document.addEventListener('click', e => { const a = e.target.closest('a[data-stage]'); if (a) setStage(+a.dataset.stage); });
  (() => {
    let sx = 0, sy = 0, down = false;
    stView.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; down = true; sx = e.clientX; sy = e.clientY; });
    addEventListener('pointerup', e => {
      if (!down) return; down = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) setStage(stIdx + (dx < 0 ? 1 : -1));
    });
  })();
  setStage(0);

  /* ================= FORM ================= */
  const form = $('#form');
  function prefill({ s, p, msg }) {
    if (s) $('#f-settore').value = s;
    if (p) $('#f-problema').value = p;
    if (msg) $('#f-msg').value = msg;
    $('#formCode').textContent = s && p ? `${tr('Rif.', 'Ref.')} ${code()}` : tr('Rif. scheda tecnica', 'Ref. datasheet');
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
    $('#okTitle').textContent = tr(`Grazie, ${name}.`, `Thank you, ${name}.`);
    form.classList.add('sent');
  });
  form.addEventListener('input', e => { const f = e.target.closest('.field,.consent'); f && f.classList.remove('err'); });

  /* ================= SPOTLIGHT (hex grid under the pointer) ================= */
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.spot'); if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
  if (!fine) { // on touch, light the card that is in the middle of the screen
    const io = new IntersectionObserver(ents => ents.forEach(en => en.target.classList.toggle('lit', en.isIntersecting)), { rootMargin: '-40% 0px -40% 0px' });
    $$('.pillar.spot,.b.spot').forEach(el => io.observe(el));
  }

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
  const SECS = [['top', 'Intro'], ['manifesto', 'Manifesto'], ['settori', tr('Settori', 'Sectors')], ['problemi', tr('Problemi', 'Challenges')], ['configura', tr('Configuratore', 'Configurator')], ['sistemi', tr('Sistemi', 'Systems')], ['credenziali', tr('Credenziali', 'Credentials')], ['contatti', tr('Contatti', 'Contact')]].map(([id, n], i) => ({ el: $('#' + id), n, i }));
  const navLinks = $$('.nav-links a');
  const steps = $$('.step'), stepsEl = $('#steps'), contactEl = $('#contatti');
  let lastY = scrollY, curSec = -1;
  function scrollFrame(y) {
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle('scrolled', y > 20);
    if (!root.classList.contains('menu-open')) nav.classList.toggle('hidden', y > lastY + 2 && y > 400);
    if (y < lastY - 2) nav.classList.remove('hidden');

    let s = 0; SECS.forEach(o => { if (o.el.getBoundingClientRect().top < innerHeight * 0.4) s = o.i; });
    if (s !== curSec) {
      curSec = s;
      $('#hudIdx').textContent = String(s).padStart(2, '0');
      $('#hudName').textContent = SECS[s].n;
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + SECS[s].el.id));
    }
    hud.classList.toggle('on', y > innerHeight * 0.8);
    mCta.classList.toggle('away', y < innerHeight * 0.5 || contactEl.getBoundingClientRect().top < innerHeight * 0.9);

    const r = stepsEl.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) {
      const sp = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3), 0, 1);
      $('#stepsLine').style.transform = `scaleX(${sp})`;
      steps.forEach((st, i) => st.classList.toggle('on', sp > i / 4 + 0.02));
    }

    heroFrame(y);
    manifestoFrame();
    hiveFrame();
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
    radarFrame(dt);
    drawCursor();
    requestAnimationFrame(loop);
  }

  /* ================= BOOT ================= */
  function start() {
    heroEl.classList.add('ready');
    initReveal();
    sizeHive();
    scrollFrame(scrollY);
  }
  addEventListener('resize', () => { sizeHive(); scrollFrame(scrollY); });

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
