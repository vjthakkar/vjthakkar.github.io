// The board, layer by layer. Real case, plate and backplate geometry (from the open-source STEP files),
// switches and caps placed from the 65% layout. Pick a part to isolate it; the panel tells its story.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const host = document.querySelector('[data-stack]');
if (host) boot(host);

async function boot(host) {
  const root = host.dataset.root || '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PARTS = JSON.parse(document.getElementById('kb-parts').textContent);
  const tabs = [...document.querySelectorAll('[data-part]')];
  const panel = document.querySelector('.kb-panel');
  const tagsEl = host.querySelector('.kb-tags');
  const segBtns = [...document.querySelectorAll('[data-explode]')];
  const flipBtn = document.querySelector('[data-flip]');
  const origBtn = document.querySelector('[data-orig]');

  let R;
  try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { host.querySelector('.kb-3d__load').textContent = '3D needs WebGL, which this browser has turned off.'; wirePanelOnly(); return; }
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.outputColorSpace = THREE.SRGBColorSpace;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
  host.prepend(R.domElement);
  R.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(R);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(220, 420, 260); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8a57, 1.2); rim.position.set(-320, 140, -280); scene.add(rim);
  const low = new THREE.DirectionalLight(0xbfd3ff, .6); low.position.set(0, -380, 120); scene.add(low);

  const cam = new THREE.PerspectiveCamera(30, 1, 1, 5000);
  const ctl = new OrbitControls(cam, R.domElement);
  ctl.enableDamping = true; ctl.dampingFactor = .07; ctl.enablePan = false; ctl.enableZoom = false;
  ctl.rotateSpeed = .7;

  // ---------- geometry ----------
  const loader = new GLTFLoader();
  const load = p => new Promise((res, rej) => loader.load(root + p, g => {
    g.scene.traverse(o => { if (o.isMesh) { o.geometry = o.geometry.toNonIndexed(); o.geometry.computeVertexNormals(); } });
    res(g.scene);
  }, undefined, rej));
  const mat = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .6, metalness: 0, side: THREE.DoubleSide, transparent: true, ...o });

  const G = {}; // part key -> group
  const mk = k => { const g = new THREE.Group(); g.userData = { mats: [], off: 0, y: 0, v: 0, op: 1 }; scene.add(g); G[k] = g; return g; };
  ['back', 'case', 'pcb', 'ring', 'plate', 'switch', 'cap'].forEach(mk);
  const caseOrig = new THREE.Group(); caseOrig.visible = false; G.case.add(caseOrig);
  const reg = (k, m) => { G[k].userData.mats.push(m); return m; };

  let models;
  try {
    models = await Promise.all(['kbx-case.json', 'kbx-case-original.json', 'kbx-backplate.json', 'kbx-plate.json'].map(f => load('assets/models/' + f)));
  } catch (e) { host.querySelector('.kb-3d__load').textContent = 'The 3D model did not load. The photos below show every part.'; wirePanelOnly(); return; }
  const [caseM, caseO, backM, plateM] = models;
  const pla = reg('case', mat(0xF1EEE6, { roughness: .55, clearcoat: .15, clearcoatRoughness: .6 }));
  caseM.traverse(o => { if (o.isMesh) o.material = pla; }); G.case.add(caseM);
  const pla2 = reg('case', mat(0xF1EEE6, { roughness: .55 }));
  caseO.traverse(o => { if (o.isMesh) o.material = pla2; }); caseOrig.add(caseO);

  const tex = await new THREE.TextureLoader().loadAsync(root + 'assets/models/kbx-backplate-tex.jpg');
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const birch = reg('back', mat(0xffffff, { map: tex, roughness: .82, sheen: .2 }));
  backM.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry; g.computeBoundingBox(); const b = g.boundingBox, p = g.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[2 * i] = 1 - (p.getX(i) - b.min.x) / (b.max.x - b.min.x); uv[2 * i + 1] = (p.getZ(i) - b.min.z) / (b.max.z - b.min.z); }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); o.material = birch;
  });
  G.back.add(backM);

  const fr4 = reg('plate', mat(0x1E2026, { roughness: .45, metalness: .25, clearcoat: .3 }));
  plateM.traverse(o => { if (o.isMesh) o.material = fr4; }); G.plate.add(plateM);

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(304.8, 1.6, 95.25), reg('pcb', mat(0x167F78, { roughness: .38, metalness: .1, clearcoat: .5 })));
  pcb.position.y = 19.7; G.pcb.add(pcb);
  { // gold pads, so it reads as a circuit board from above
    const padM = reg('pcb', mat(0xD8B15A, { metalness: .9, roughness: .3 }));
    const pg = new THREE.CylinderGeometry(1.1, 1.1, .4, 10);
    const pads = new THREE.InstancedMesh(pg, padM, 140); let n = 0; const d = new THREE.Object3D();
    LAYOUT((cx, cz) => { [[-3.8, -2.5], [2.5, -5]].forEach(([dx, dz]) => { d.position.set(cx + dx, 20.6, cz + dz); d.updateMatrix(); if (n < 140) pads.setMatrixAt(n++, d.matrix); }); });
    pads.count = n; G.pcb.add(pads);
  }
  { // O-ring around the plate/PCB edge
    const w = 153.6, d = 48.4, r = 4, s = new THREE.Shape();
    s.moveTo(-w + r, -d); s.lineTo(w - r, -d); s.quadraticCurveTo(w, -d, w, -d + r); s.lineTo(w, d - r); s.quadraticCurveTo(w, d, w - r, d);
    s.lineTo(-w + r, d); s.quadraticCurveTo(-w, d, -w, d - r); s.lineTo(-w, -d + r); s.quadraticCurveTo(-w, -d, -w + r, -d);
    const path = new THREE.CatmullRomCurve3(s.getSpacedPoints(420).map(p => new THREE.Vector3(p.x, 22.3, p.y)), true);
    G.ring.add(new THREE.Mesh(new THREE.TubeGeometry(path, 520, 1.9, 12, true), reg('ring', mat(0x2A2A2C, { roughness: .85 }))));
  }
  { // switches + caps
    const PT = 25.5, U = 19.05;
    const hous = reg('switch', mat(0xF0E7CF, { roughness: .45, transmission: .15 }));
    const stem = reg('switch', mat(0xE4D6AE, { roughness: .55 }));
    const swG = new THREE.BoxGeometry(14, 6, 14), stG = new THREE.BoxGeometry(5.4, 4, 5.4);
    const capCol = { a: 0xECE6D6, m: 0x8FB59A, x: 0x3E6B4C };
    const capM = {}; Object.entries(capCol).forEach(([k, c]) => capM[k] = reg('cap', mat(c, { roughness: .58, clearcoat: .1 })));
    const cg = {};
    const capGeo = w => {
      if (cg[w]) return cg[w];
      const g = new THREE.BoxGeometry(w * U - 1.2, 8.5, U - 1.2, 2, 1, 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * 2.4); p.setZ(i, p.getZ(i) - Math.sign(p.getZ(i)) * 2.7); p.setY(i, p.getY(i) - Math.abs(p.getX(i)) / (w * U) * .6); }
      g.computeVertexNormals(); return (cg[w] = g);
    };
    LAYOUT((cx, cz, w, kind) => {
      const s = new THREE.Mesh(swG, hous); s.position.set(cx, PT + 3, cz); G.switch.add(s);
      const t = new THREE.Mesh(stG, stem); t.position.set(cx, PT + 8, cz); G.switch.add(t);
      const k = new THREE.Mesh(capGeo(w), capM[kind]); k.position.set(cx, PT + 11.6, cz); G.cap.add(k);
    });
  }
  // soft contact shadow
  { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const gr = x.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(520, 220), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = -62; scene.add(sh); G.shadow = sh; }

  // ---------- state ----------
  const ORDER = ['cap', 'switch', 'plate', 'ring', 'pcb', 'case', 'back'];
  const OFF = { back: -58, case: 0, pcb: 30, ring: 54, plate: 78, switch: 104, cap: 138 };
  const ANCHOR = { back: 6, case: 15, pcb: 20, ring: 22.3, plate: 25, switch: 31, cap: 41 }; // label height at rest
  let explode = 0, exTarget = 0, focus = null, flipped = false, hovered = null;
  ORDER.forEach(k => { G[k].userData.mats.forEach(m => { m.userData.base = m.opacity; }); });

  const HOME = { pos: new THREE.Vector3(250, 245, 360), tgt: new THREE.Vector3(0, 36, 0) };
  const BELOW = { pos: new THREE.Vector3(70, -360, 250), tgt: new THREE.Vector3(0, -10, 0) };
  const camGoal = { pos: HOME.pos.clone(), tgt: HOME.tgt.clone(), on: true };
  cam.position.copy(HOME.pos).multiplyScalar(1.25); ctl.target.copy(HOME.tgt);

  function frame() {
    if (flipped) { camGoal.pos.copy(BELOW.pos); camGoal.tgt.copy(BELOW.tgt); }
    else if (focus) {
      const y = ANCHOR[focus] + OFF[focus] * exTarget;
      camGoal.tgt.set(0, y, 0);
      const dir = focus === 'back' ? new THREE.Vector3(.25, -.85, .72) : new THREE.Vector3(.5, .62, .9);
      camGoal.pos.copy(camGoal.tgt).addScaledVector(dir.normalize(), focus === 'cap' || focus === 'case' ? 430 : 400);
    } else { camGoal.pos.copy(HOME.pos); camGoal.tgt.copy(HOME.tgt); if (exTarget > .5) camGoal.tgt.y = 62; }
    camGoal.on = true;
  }

  // ---------- panel + tabs ----------
  const byKey = Object.fromEntries(PARTS.map(p => [p.k, p]));
  function fill(k) {
    const p = byKey[k]; if (!p || !panel) return;
    panel.classList.add('is-swapping');
    setTimeout(() => {
      panel.querySelector('.kb-panel__img img').src = root + p.img;
      panel.querySelector('.kb-panel__img img').alt = p.alt;
      { const kk = panel.querySelector('[data-p-kick]'); if (kk) kk.textContent = p.kick || ''; }
      panel.querySelector('h3').textContent = p.name;
      panel.querySelector('[data-p-text]').textContent = p.text;
      panel.querySelector('dl').innerHTML = p.spec.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
      panel.classList.remove('is-swapping');
    }, reduce ? 0 : 220);
  }
  function select(k, fromUser = true) {
    focus = k;
    tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.part === k));
    fill(k);
    if (fromUser) { stopAuto(); if (exTarget < .6) setExplode(1); flipped = k === 'back'; syncFlip(); }
    frame();
  }
  function wirePanelOnly() {
    fill('cap');
    tabs.forEach(t => t.addEventListener('click', () => { tabs.forEach(x => x.setAttribute('aria-selected', x === t)); fill(t.dataset.part); }));
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t.dataset.part));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); const n = tabs[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); select(n.dataset.part);
    });
    t.addEventListener('pointerenter', () => { hovered = t.dataset.part; });
    t.addEventListener('pointerleave', () => { hovered = null; });
  });
  function setExplode(v) { exTarget = v; segBtns.forEach(b => b.setAttribute('aria-pressed', (+b.dataset.explode === v))); frame(); }
  segBtns.forEach(b => b.addEventListener('click', () => { stopAuto(); setExplode(+b.dataset.explode); if (!+b.dataset.explode) { focus = null; tabs.forEach(t => t.setAttribute('aria-selected', 'false')); frame(); } }));
  function syncFlip() { if (flipBtn) { flipBtn.setAttribute('aria-pressed', flipped); flipBtn.textContent = flipped ? 'Back to the top' : 'Flip it over'; } }
  flipBtn?.addEventListener('click', () => { stopAuto(); flipped = !flipped; if (flipped && exTarget < .5) setExplode(.6); syncFlip(); frame(); });
  origBtn?.addEventListener('click', () => {
    const on = origBtn.getAttribute('aria-pressed') !== 'true';
    origBtn.setAttribute('aria-pressed', on); caseM.visible = !on; caseOrig.visible = on; G.back.visible = !on;
    origBtn.textContent = on ? 'Show my case' : 'Compare kkatano’s original';
  });

  // ---------- hover pick ----------
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let downAt = 0, downX = 0;
  const pick = e => {
    const r = R.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, cam);
    const hit = ray.intersectObjects(ORDER.map(k => G[k]).filter(g => g.visible), true)[0]; if (!hit) return null;
    let o = hit.object; while (o && !ORDER.some(k => G[k] === o)) o = o.parent; return o ? ORDER.find(k => G[k] === o) : null;
  };
  R.domElement.addEventListener('pointermove', e => { if (e.buttons) return; hovered = pick(e); R.domElement.style.cursor = hovered ? 'pointer' : 'grab'; });
  R.domElement.addEventListener('pointerleave', () => { hovered = null; });
  R.domElement.addEventListener('pointerdown', e => { downAt = performance.now(); downX = e.clientX; stopAuto(); camGoal.on = false; });
  R.domElement.addEventListener('pointerup', e => { if (performance.now() - downAt < 260 && Math.abs(e.clientX - downX) < 6) { const k = pick(e); if (k) select(k); } });

  // ---------- auto-orbit, then rest ----------
  let auto = !reduce, idleT = 0;
  ctl.autoRotate = auto; ctl.autoRotateSpeed = .45;
  function stopAuto() { auto = false; ctl.autoRotate = false; idleT = performance.now(); }

  // ---------- labels ----------
  tagsEl.innerHTML = ORDER.map(k => `<div class="kb-tag" data-t="${k}"><span>${byKey[k].short}</span></div>`).join('');
  const tagEls = Object.fromEntries([...tagsEl.children].map(el => [el.dataset.t, el]));

  // ---------- size / visibility ----------
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; R.setSize(w, h, false); cam.aspect = w / h;
    cam.fov = cam.aspect < 1.5 ? 2 * Math.atan(Math.tan(15 * Math.PI / 180) * 1.5 / cam.aspect) * 180 / Math.PI : 30; cam.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(host); size();
  let vis = false; new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !started) start(); }, { threshold: .25 }).observe(host);
  let started = false;
  function start() { started = true; setTimeout(() => { if (exTarget === 0 && !focus) setExplode(1); }, reduce ? 0 : 700); }

  host.classList.add('is-ready');
  select('cap', false); focus = null; frame();

  // ---------- loop: critically damped springs, staggered by layer ----------
  const v3 = new THREE.Vector3(); let last = performance.now();
  R.setAnimationLoop(now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!vis) return;
    explode += (exTarget - explode) * (reduce ? 1 : 1 - Math.exp(-dt * 3.2));
    ORDER.forEach((k, i) => {
      const u = G[k].userData;
      const goal = OFF[k] * exTarget + (focus === k ? 10 : 0) + (hovered === k && focus !== k ? 4 : 0);
      if (reduce) { u.y = goal; } else {
        const stiff = 90 - i * 6, damp = 2 * Math.sqrt(stiff) * .92; // a hair under critical: settles with a whisper of overshoot
        u.v += (stiff * (goal - u.y) - damp * u.v) * dt; u.y += u.v * dt;
      }
      G[k].position.y = u.y;
      const want = !focus || focus === k ? 1 : (hovered === k ? .55 : .1);
      u.op += (want - u.op) * (reduce ? 1 : 1 - Math.exp(-dt * 7));
      u.mats.forEach(m => { m.opacity = u.op; m.depthWrite = u.op > .6; });
    });
    if (camGoal.on) {
      const a = reduce ? 1 : 1 - Math.exp(-dt * 2.6);
      cam.position.lerp(camGoal.pos, a); ctl.target.lerp(camGoal.tgt, a);
      if (cam.position.distanceTo(camGoal.pos) < .5) camGoal.on = false;
    }
    if (!auto && !reduce && !focus && !flipped && performance.now() - idleT > 9000) { auto = true; ctl.autoRotate = true; }
    G.shadow.material.opacity = .9 - explode * .35;
    ctl.update(); R.render(scene, cam);
    const w = host.clientWidth, h = host.clientHeight;
    ORDER.forEach(k => {
      const el = tagEls[k]; v3.set(-150, ANCHOR[k] + G[k].userData.y, 0).project(cam);
      const x = (v3.x + 1) / 2 * w, y = (1 - v3.y) / 2 * h;
      el.style.transform = `translate(${x - el.offsetWidth}px, ${y - 10}px)`;
      const show = explode > .55 && !flipped && x - el.offsetWidth > 8 && y > 10 && y < h - 70 && G[k].visible && (!focus || focus === k || hovered === k);
      el.style.opacity = show ? 1 : 0; el.classList.toggle('is-on', focus === k || hovered === k);
    });
  });
}

// 65% layout, 19.05 mm units. kind: a = alpha, m = modifier, x = accent
function LAYOUT(fn) {
  const rows = [
    [['Esc', 1, 'x'], ...'1234567890-='.split('').map(c => [c, 1, 'a']), ['Bksp', 2, 'm'], ['Home', 1, 'm']],
    [['Tab', 1.5, 'm'], ...'QWERTYUIOP[]'.split('').map(c => [c, 1, 'a']), ['\\', 1.5, 'm'], ['PgUp', 1, 'm']],
    [['Caps', 1.75, 'm'], ...'ASDFGHJKL;\''.split('').map(c => [c, 1, 'a']), ['Enter', 2.25, 'x'], ['PgDn', 1, 'm']],
    [['Shift', 2.25, 'm'], ...'ZXCVBNM,./'.split('').map(c => [c, 1, 'a']), ['Shift', 1.75, 'm'], ['Up', 1, 'm'], ['End', 1, 'm']],
    [['Ctrl', 1.5, 'm'], ['Win', 1, 'm'], ['Alt', 1.5, 'm'], ['Space', 7, 'a'], ['Ctrl', 1.5, 'm'], [null, .5], ['Left', 1, 'm'], ['Down', 1, 'm'], ['Right', 1, 'm']],
  ];
  rows.forEach((row, ri) => { let x = 0; row.forEach(([lab, w, kind]) => { if (lab === null) { x += w; return; } fn(-152.4 + (x + w / 2) * 19.05, -47.625 + (ri + .5) * 19.05, w, kind); x += w; }); });
}
