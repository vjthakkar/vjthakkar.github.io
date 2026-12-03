// Floating CAD viewer. Each [data-viewer] element lists models as JSON:
// [{"src":"assets/models/kb-case.glb","label":"Case","mat":"pla"}]
// Models float in a loose orbit, rotate slowly, and can be dragged. Click one to bring it forward.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const MATS = {
  pla: () => new THREE.MeshPhysicalMaterial({ color: 0xeeeae2, roughness: 0.62, metalness: 0, clearcoat: 0.15, clearcoatRoughness: 0.6 }),
  dark: () => new THREE.MeshPhysicalMaterial({ color: 0x23262e, roughness: 0.42, metalness: 0.35, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
  alu: () => new THREE.MeshPhysicalMaterial({ color: 0xb9bec8, roughness: 0.32, metalness: 0.9 }),
  acrylic: () => new THREE.MeshPhysicalMaterial({ color: 0xffe2d2, roughness: 0.06, metalness: 0, transmission: 0.92, thickness: 0.4, ior: 1.49, clearcoat: 1, attenuationColor: new THREE.Color(0xff7a45), attenuationDistance: 1.2 }),
  blue: () => new THREE.MeshPhysicalMaterial({ color: 0x2152ff, roughness: 0.35, metalness: 0.2, clearcoat: 0.6, emissive: 0x0a1a66, emissiveIntensity: 0.25 }),
  birch: () => new THREE.MeshPhysicalMaterial({ color: 0xd8b07a, roughness: 0.78, metalness: 0, sheen: 0.2 }),
  orange: () => new THREE.MeshPhysicalMaterial({ color: 0xff5b1f, roughness: 0.4, metalness: 0.1, clearcoat: 0.5 }),
  green: () => new THREE.MeshPhysicalMaterial({ color: 0x3c8f5a, roughness: 0.5, metalness: 0.1 }),
  keep: null,
};

function layout(n) {
  // positions on a soft ring so pieces drift around each other
  if (n === 1) return [[0, 0, 0]];
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.4;
    out.push([Math.cos(a) * 1.45, Math.sin(a * 2) * 0.28, Math.sin(a) * 0.9]);
  }
  return out;
}

async function mount(host) {
  let models;
  try { models = JSON.parse(host.dataset.viewer); } catch (e) { return; }
  const root = host.dataset.root || '';
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { host.classList.add('viewer--fallback'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8a57, 1.1); rim.position.set(-4, 2, -3); scene.add(rim);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 100);
  const single = models.length === 1;
  camera.position.set(0, single ? 0.9 : 1.3, single ? 3.1 : 4.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 1.2; controls.maxDistance = 9;
  controls.autoRotate = !reduce; controls.autoRotateSpeed = 0.6;
  controls.enableZoom = host.hasAttribute('data-zoom');

  const loader = new GLTFLoader();
  const groups = [];
  const pos = layout(models.length);
  const label = host.querySelector('.viewer__label');

  await Promise.all(models.map((m, i) => new Promise(res => {
    loader.load(root + m.src, gltf => {
      const obj = gltf.scene;
      const box = new THREE.Box3().setFromObject(obj);
      const size = box.getSize(new THREE.Vector3()).length() || 1;
      const center = box.getCenter(new THREE.Vector3());
      obj.position.sub(center);
      const pivot = new THREE.Group();
      const s = (single ? 1.9 : 1.15) * (m.scale || 1) / size;
      pivot.add(obj); pivot.scale.setScalar(s);
      const mat = m.mat && MATS[m.mat] ? MATS[m.mat]() : null;
      obj.traverse(o => { if (o.isMesh) { if (mat) o.material = mat; o.geometry.computeVertexNormals(); } });
      if (m.rot) pivot.rotation.set(...m.rot.map(d => d * Math.PI / 180));
      const g = new THREE.Group(); g.add(pivot);
      g.position.set(...pos[i]); g.userData = { home: g.position.clone(), phase: i * 1.7, label: m.label || '', pivot, baseScale: 1 };
      scene.add(g); groups.push(g);
      res();
    }, undefined, () => res());
  })));
  host.classList.add('viewer--ready');

  const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2();
  let focus = null, hover = null, downAt = 0;
  const pick = e => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(groups, true)[0];
    if (!hit) return null;
    let o = hit.object; while (o && !groups.includes(o)) o = o.parent; return o;
  };
  canvas.addEventListener('pointermove', e => {
    const g = pick(e); hover = g;
    canvas.style.cursor = g ? 'pointer' : 'grab';
    if (label && !focus) label.textContent = g ? g.userData.label : (host.dataset.hint || 'Drag to turn. Click a part.');
  });
  canvas.addEventListener('pointerdown', () => { downAt = performance.now(); });
  canvas.addEventListener('pointerup', e => {
    if (performance.now() - downAt > 250) return; // it was a drag
    const g = pick(e);
    focus = (g && g !== focus) ? g : null;
    if (label) label.textContent = focus ? focus.userData.label : (host.dataset.hint || 'Drag to turn. Click a part.');
    host.classList.toggle('viewer--focused', !!focus);
  });
  host.addEventListener('keydown', e => { if (e.key === 'Escape') { focus = null; host.classList.remove('viewer--focused'); } });

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host); resize();

  let visible = false;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { rootMargin: '100px' }).observe(host);
  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = clock.getElapsedTime();
    groups.forEach(g => {
      const u = g.userData;
      const isF = g === focus;
      const target = isF ? tmp.set(0, 0.05, 0.6) : focus ? tmp.copy(u.home).multiplyScalar(1.6) : tmp.copy(u.home);
      if (!reduce && !isF) target.y += Math.sin(t * 0.8 + u.phase) * 0.08;
      g.position.lerp(target, 0.06);
      const sc = isF ? 1.7 : (g === hover && !focus ? 1.08 : focus ? 0.7 : 1);
      u.baseScale += (sc - u.baseScale) * 0.08; g.scale.setScalar(u.baseScale);
      if (!reduce) { u.pivot.rotation.y += isF ? 0.004 : 0.0025; u.pivot.rotation.x = Math.sin(t * 0.4 + u.phase) * 0.12; }
    });
    controls.update();
    renderer.render(scene, camera);
  };
  tick();
}

const hosts = [...document.querySelectorAll('[data-viewer]')];
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { io.unobserve(e.target); mount(e.target); }
}), { rootMargin: '300px' });
hosts.forEach(h => io.observe(h));
