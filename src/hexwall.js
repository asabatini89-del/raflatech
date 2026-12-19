/* Rafla Tech — parete esagonale 3D dell'hero.
   Celle esagonali scure che avanzano sotto il puntatore o il dito; un clic o un tocco
   genera un'onda d'urto. Sorgente: compilato con `npm run build` in assets/js/hexwall.js */
import {
  WebGLRenderer, Scene, PerspectiveCamera, CylinderGeometry, MeshStandardMaterial,
  InstancedMesh, Object3D, Color, AmbientLight, DirectionalLight, PointLight,
  Raycaster, Plane, Vector2, Vector3, Group, Fog, ACESFilmicToneMapping, DynamicDrawUsage
} from 'three';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function init({ canvas, host, reduce = false, center = null, glowBoost = 1, tiltOnScroll = true }) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  const BG = 0x07090a;
  renderer.setClearColor(BG, 1);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new Scene();
  scene.fog = new Fog(BG, 15, 30);
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 17);

  const wall = new Group();
  wall.rotation.set(-0.16, 0.2, 0);
  scene.add(wall);

  // griglia esagonale "pointy-top"
  const R = 0.6, GAP = 0.07, DEPTH = 3;
  const cell = R + GAP / 2;
  const dx = Math.sqrt(3) * cell, dy = 1.5 * cell;
  const COLS = 30, ROWS = 22;
  const N = COLS * ROWS;
  const geo = new CylinderGeometry(R, R, DEPTH, 6, 1);
  geo.rotateX(Math.PI / 2);
  geo.translate(0, 0, -DEPTH / 2);
  const mat = new MeshStandardMaterial({ color: 0xffffff, metalness: 0.62, roughness: 0.36, flatShading: true });
  const mesh = new InstancedMesh(geo, mat, N);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  wall.add(mesh);

  const px = new Float32Array(N), py = new Float32Array(N), base = new Float32Array(N);
  const cur = new Float32Array(N), vel = new Float32Array(N), lit = new Float32Array(N), phase = new Float32Array(N);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let r = 0, i = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++, i++) {
      px[i] = (c - COLS / 2) * dx + (r % 2 ? dx / 2 : 0);
      py[i] = (r - ROWS / 2) * dy;
      const q = rnd();
      base[i] = q < 0.12 ? -0.55 : q < 0.35 ? -0.22 : q > 0.93 ? 0.18 : 0;
      cur[i] = base[i];
      lit[i] = rnd() < 0.035 ? 1 : 0;
      phase[i] = rnd() * Math.PI * 2;
    }
  }

  scene.add(new AmbientLight(0xffffff, 0.22));
  const key = new DirectionalLight(0xe6ece6, 1.5); key.position.set(-7, 9, 10); scene.add(key);
  const rim = new DirectionalLight(0x8fa2b4, 0.45); rim.position.set(9, -5, 6); scene.add(rim);
  const glow = new PointLight(0xf2c230, 40, 9, 2); glow.position.set(0, 0, 2.6); wall.add(glow);

  const dummy = new Object3D();
  const col = new Color();
  const BASE_COL = new Color(0.055, 0.062, 0.066);
  const HOT_COL = new Color(0.42, 0.31, 0.06);
  const LIT_COL = new Color(2.4, 1.75, 0.3);

  // puntatore e onde d'urto
  const ray = new Raycaster(), ndc = new Vector2(), hit = new Vector3();
  const plane = new Plane(new Vector3(0, 0, 1), 0);
  const ptr = { x: 3, y: 0, tx: 3, ty: 0, user: false, str: 0 };
  const waves = [];
  function toWall(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    wall.updateMatrixWorld();
    const p = plane.clone().applyMatrix4(wall.matrixWorld);
    if (!ray.ray.intersectPlane(p, hit)) return null;
    return wall.worldToLocal(hit.clone());
  }
  const onMove = e => { const p = toWall(e.clientX, e.clientY); if (p) { ptr.tx = p.x; ptr.ty = p.y; ptr.user = true; } };
  const onLeave = () => { ptr.user = false; };
  const onDown = e => {
    if (e.target.closest && e.target.closest('a,button,input,select,textarea,label,form')) return;
    const p = toWall(e.clientX, e.clientY); if (!p) return;
    ptr.tx = p.x; ptr.ty = p.y; ptr.user = true;
    waves.push({ x: p.x, y: p.y, t: performance.now() / 1000 });
    if (waves.length > 4) waves.shift();
  };
  host.addEventListener('pointermove', onMove, { passive: true });
  host.addEventListener('pointerleave', onLeave);
  host.addEventListener('pointerdown', onDown);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 700 ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    portrait = w / h < 0.8;
    camera.position.z = portrait ? 21 : 17;
    camera.updateProjectionMatrix();
    if (reduce) frame(performance.now());
  }

  let visible = true, last = performance.now(), raf = 0, portrait = false, lastWave = 0;
  function frame(now) {
    const t = now / 1000, dt = Math.min(0.05, (now - last) / 1000) || 0.016; last = now;
    if (!ptr.user) {
      if (center) { ptr.tx = center[0] + 2.6 * Math.sin(t * 0.31); ptr.ty = center[1] + 1.8 * Math.sin(t * 0.47 + 1); }
      else if (portrait) { ptr.tx = 2 * Math.sin(t * 0.31); ptr.ty = 5.2 + 1.4 * Math.sin(t * 0.47 + 1); }
      else { ptr.tx = 3.2 + 3.4 * Math.sin(t * 0.31); ptr.ty = 0.4 + 2.2 * Math.sin(t * 0.47 + 1); }
      // impulso automatico quando nessuno interagisce
      if (t - lastWave > 4.5) { lastWave = t; waves.push({ x: ptr.x, y: ptr.y, t }); }
    } else lastWave = t;
    const k = 1 - Math.pow(0.001, dt);
    ptr.x += (ptr.tx - ptr.x) * k; ptr.y += (ptr.ty - ptr.y) * k;
    ptr.str += ((ptr.user ? 1 : 0.6) - ptr.str) * k * 0.3;
    glow.position.set(ptr.x, ptr.y, 2.4);
    glow.intensity = (26 + 18 * ptr.str) * glowBoost;

    // scroll: la parete si inclina e arretra
    const hr = host.getBoundingClientRect();
    const sp = tiltOnScroll ? clamp(-hr.top / Math.max(1, hr.height), 0, 1) : 0;
    wall.rotation.x = -0.16 - sp * 0.55;
    wall.position.y = sp * 1.6;
    wall.position.z = -sp * 3;

    for (let i = 0; i < N; i++) {
      const x = px[i], y = py[i];
      const ddx = x - ptr.x, ddy = y - ptr.y, d2 = ddx * ddx + ddy * ddy;
      const inf = Math.exp(-d2 / 3.2) * ptr.str;
      let target = base[i] + 0.09 * Math.sin(x * 0.55 + t * 0.8) * Math.cos(y * 0.6 - t * 0.6) + 0.95 * inf;
      for (let w = 0; w < waves.length; w++) {
        const wv = waves[w], age = t - wv.t;
        if (age > 3) continue;
        const d = Math.hypot(x - wv.x, y - wv.y) - age * 6.5;
        target += 0.9 * Math.exp(-(d * d) / 0.9) * Math.exp(-age * 1.1);
      }
      vel[i] += (target - cur[i]) * 0.14;
      vel[i] *= 0.78;
      cur[i] += vel[i];
      dummy.position.set(x, y, cur[i]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      const heat = clamp(inf * 1.1 + Math.max(0, cur[i] - base[i] - 0.2) * 0.4, 0, 1);
      col.copy(BASE_COL).lerp(HOT_COL, heat);
      if (lit[i]) col.lerp(LIT_COL, 0.5 + 0.5 * Math.sin(t * 1.6 + phase[i]));
      mesh.setColorAt(i, col);
    }
    for (let w = waves.length - 1; w >= 0; w--) if (t - waves[w].t > 3) waves.splice(w, 1);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (visible && !document.hidden) frame(now);
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);
  resize();
  if (reduce) frame(performance.now());
  else raf = requestAnimationFrame(loop);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointerdown', onDown);
      renderer.dispose();
    }
  };
}

window.RaflaHexWall = { init };
