// Animated 3D previews for the work cards.
// One shared WebGL renderer draws each visible card's scene and copies the frame
// into that card's 2D canvas, so twenty cards cost one GL context.
// The loop runs only while at least one card is in view.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const W = 1082 / 2
const H = 636 / 2
const INK = 0x160000
const TAU = Math.PI * 2

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

let renderer = null
let envMap = null
const cards = new Map()
const loader = new GLTFLoader()
const textureCache = new Map()
const modelCache = new Map()
let raf = 0
let last = 0

function getRenderer() {
  if (renderer) return renderer
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(W, H, false)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.outputColorSpace = THREE.SRGBColorSpace
  const pmrem = new THREE.PMREMGenerator(renderer)
  envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  return renderer
}

// ---------- helpers

function gradient(top, bottom) {
  const c = document.createElement('canvas')
  c.width = 2
  c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, top)
  g.addColorStop(1, bottom)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 2, 256)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

const mat = (color, extra = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.4, ...extra })

function fit(object, size) {
  const box = new THREE.Box3().setFromObject(object)
  const dims = box.getSize(new THREE.Vector3())
  const centre = box.getCenter(new THREE.Vector3())
  const scale = size / Math.max(dims.x, dims.y * 1.6, dims.z)
  object.position.sub(centre.multiplyScalar(scale))
  object.scale.setScalar(scale)
  return object
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function tint(source, color) {
  const c = document.createElement('canvas')
  c.width = source.width
  c.height = source.height
  const ctx = c.getContext('2d')
  ctx.drawImage(source, 0, 0)
  if (color) {
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = color
    ctx.fillRect(0, 0, c.width, c.height)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function loadModel(src) {
  if (!modelCache.has(src)) {
    modelCache.set(src, new Promise((resolve, reject) => loader.load(src, (g) => resolve(g.scene), undefined, reject)))
  }
  return modelCache.get(src).then((s) => s.clone(true))
}

// ---------- scenes. Each returns { object, update(t), bg: [top, bottom], sway }

// A text-only wordmark in the site's display face, drawn to a canvas.
// Bigger Display has no É, so the accent is drawn on top in Editorial New, as on the page.
async function wordmark(text, ink = '#000000') {
  await Promise.all([document.fonts.load('700 200px "Bigger Display"'), document.fonts.load('400 120px "Editorial New"')])
  const size = 200
  const font = `700 ${size}px "Bigger Display"`
  const plain = text.toUpperCase().replace(/É/g, 'E')
  const m = document.createElement('canvas').getContext('2d')
  m.font = font
  const width = Math.ceil(m.measureText(plain).width) + 20
  const c = document.createElement('canvas')
  c.width = width
  c.height = Math.round(size * 1.3)
  const ctx = c.getContext('2d')
  ctx.font = font
  ctx.fillStyle = ink
  ctx.textBaseline = 'alphabetic'
  const base = Math.round(size * 1.2)
  ctx.fillText(plain, 10, base)
  const at = text.toUpperCase().indexOf('É')
  if (at >= 0) {
    const x = 10 + ctx.measureText(plain.slice(0, at)).width + ctx.measureText('E').width * 0.55
    ctx.font = `400 ${size * 0.75}px "Editorial New"`
    ctx.textAlign = 'center'
    ctx.fillText('\u00B4', x, base - size * 0.36)
  }
  return c
}

// A clean logo plate: a rounded card (or coin) with the logo on its front face only.
async function plate(src, { width = 2.4, color = 0xffffff, tint: tintColor = null, pad = 0.22, depth = 0.12, coin = false } = {}) {
  const img = typeof src === 'string' ? await loadImage(src) : await src
  const tex = tint(img, tintColor)
  const aspect = img.width / img.height
  const w = Math.min(width, 1.7 * aspect)
  const h = w / aspect
  const group = new THREE.Group()
  const body = mat(color, { roughness: 0.35, clearcoat: 0.8 })
  let front
  if (coin) {
    const r = Math.max(w, h) / 2 + pad
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth, 96), body)
    disc.rotation.x = Math.PI / 2
    group.add(disc)
    front = depth / 2
  } else {
    const pw = w + pad * 2
    const ph = h + pad * 2
    group.add(new THREE.Mesh(new RoundedBoxGeometry(pw, ph, depth, 6, Math.min(0.14, ph / 4)), body))
    front = depth / 2
  }
  const decal = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  )
  decal.position.z = front + 0.002
  group.add(decal)
  return group
}

// Bombayneko65: Vir's case and plate CAD with a rainbow keycap set that ripples.
const ROWS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 1],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25, 1],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75, 1, 1],
  [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1, 1],
]
const U = 19.05

async function keyboard() {
  const [kcase, plate] = await Promise.all([
    loadModel('/previews/kbx-case.json'),
    loadModel('/previews/kbx-plate.json'),
  ])
  kcase.traverse((o) => o.isMesh && (o.material = mat(0x1f1a2e, { metalness: 0.3 })))
  plate.traverse((o) => o.isMesh && (o.material = mat(0x9aa0aa, { metalness: 0.85 })))

  const keys = []
  ROWS.forEach((row, r) => {
    let x = -8 * U
    row.forEach((w) => {
      keys.push({ x: x + (w * U) / 2, z: (r - 2) * U, w })
      x += w * U
    })
  })
  const caps = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 9, 1, 2, 0.12), mat(0xffffff, { roughness: 0.5 }), keys.length)
  const colour = new THREE.Color()
  keys.forEach((k, i) => {
    const t = (k.x + 8 * U) / (16 * U)
    caps.setColorAt(i, colour.setHSL(0.95 - t * 0.55, 0.95, 0.52))
  })
  const dummy = new THREE.Object3D()
  const place = (time) => {
    keys.forEach((k, i) => {
      const press = Math.max(0, Math.sin(time * 3 - k.x * 0.025 - k.z * 0.01)) ** 6
      dummy.position.set(k.x, 35 - press * 4, k.z)
      dummy.scale.set(k.w * U - 1.6, 1, U - 1.6)
      dummy.updateMatrix()
      caps.setMatrixAt(i, dummy.matrix)
    })
    caps.instanceMatrix.needsUpdate = true
  }
  place(0)

  const group = new THREE.Group()
  group.add(kcase, plate, caps)
  const tilted = new THREE.Group()
  tilted.add(fit(group, 3.7))
  tilted.rotation.x = 0.7
  return { object: tilted, update: place, bg: ['#ffb199', '#6a5cff'], sway: 0.5 }
}

// ePoGuard: the edge-AI camera beside ePoultry's chicken logo, in ePoultry red and white.
async function epoguard() {
  // The MaixCam's own footage on a framed screen, in ePoultry red.
  const video = document.createElement('video')
  video.src = '/previews/maixcam.mp4'
  video.muted = true
  video.loop = true
  video.playsInline = true
  video.preload = 'auto'
  await new Promise((res) => {
    video.addEventListener('loadeddata', res, { once: true })
    video.load()
  })
  const tex = new THREE.VideoTexture(video)
  tex.colorSpace = THREE.SRGBColorSpace
  // Show a real frame before the card first plays.
  await new Promise((res) => {
    video.addEventListener('seeked', res, { once: true })
    video.currentTime = 1
  })
  tex.needsUpdate = true
  const aspect = video.videoWidth / video.videoHeight
  const h = 2.2
  const w = h * aspect
  const group = new THREE.Group()
  const frame = new THREE.Mesh(new RoundedBoxGeometry(w + 0.14, h + 0.14, 0.1, 4, 0.06), mat(0x1d1d22, { clearcoat: 0.6 }))
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }))
  screen.position.z = 0.051
  const screenGroup = new THREE.Group()
  screenGroup.add(frame, screen)
  group.add(screenGroup)
  return {
    object: group,
    update() {
      if (video.paused) video.play().catch(() => {})
    },
    pause() {
      video.pause()
    },
    bg: ['#ffffff', '#ffd4cf'],
    sway: 0.25,
  }
}

// KSCU: a browser window scrolling through real kscu.org captures, in KSCU's paper and ink.
async function browserWindow(sources, { fullBleed = false, stickyTop = 0 } = {}) {
  const imgs = await Promise.all(sources.map(loadImage))
  const shotW = imgs[0].width
  const shotH = imgs[0].height
  // A sticky header repeats in every capture: keep the first one pinned and crop the rest.
  const total = imgs.reduce((s, i, k) => s + i.height - (k ? stickyTop : 0), 0)
  const canvas = document.createElement('canvas')
  canvas.width = shotW
  canvas.height = shotH
  const ctx = canvas.getContext('2d')
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4

  const draw = (offset) => {
    ctx.fillStyle = '#ece8e3'
    ctx.fillRect(0, 0, shotW, shotH)
    let y = -offset
    imgs.forEach((img, k) => {
      const cut = k ? stickyTop : 0
      const h = img.height - cut
      if (y + h > 0 && y < shotH) ctx.drawImage(img, 0, cut, img.width, h, 0, y, img.width, h)
      y += h
    })
    if (stickyTop) ctx.drawImage(imgs[0], 0, 0, shotW, stickyTop, 0, 0, shotW, stickyTop)
    tex.needsUpdate = true
  }
  draw(0)

  const group = new THREE.Group()
  if (fullBleed) {
    // Fit the card height (the camera sees about 5.47 x 3.22 units); the page is white at the sides.
    const fw = 5.1
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(fw, (fw * shotH) / shotW), new THREE.MeshBasicMaterial({ map: tex }))
    group.add(screen)
  }
  const w = 3.3
  const h = (w * shotH) / shotW
  const bar = 0.18
  if (!fullBleed) {
    const frame = new THREE.Mesh(new RoundedBoxGeometry(w + 0.1, h + bar + 0.1, 0.08, 4, 0.05), mat(0x111111, { clearcoat: 0.6 }))
    frame.position.y = bar / 2
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }))
    screen.position.z = 0.041
    group.add(frame, screen)
    ;[0xff5f57, 0xfebc2e, 0x28c840].forEach((c, i) => {
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), new THREE.MeshBasicMaterial({ color: c }))
      dot.position.set(-w / 2 + 0.1 + i * 0.1, h / 2 + bar / 2, 0.042)
      group.add(dot)
    })
  }

  // Scroll down the page, pause at each screen, then return to the top.
  const span = total - shotH
  const stops = sources.length
  return {
    group,
    update(t) {
      const cycle = (t * 0.12) % 1
      const steps = stops * 2
      const k = Math.floor(cycle * steps)
      const f = cycle * steps - k
      const ease = f < 0.5 ? 0 : (1 - Math.cos((f - 0.5) * 2 * Math.PI)) / 2
      const down = k < stops ? (k + ease) / stops : 1 - (k - stops + ease) / stops
      draw(Math.min(1, Math.max(0, down)) * span)
    },
  }
}

async function kscuPage(sources) {
  const win = await browserWindow(sources)
  return { object: win.group, update: win.update, bg: ['#f3efe9', '#d8d0c4'], sway: 0.22 }
}

const kscuHome = () => kscuPage(['/previews/kscu-home-1.jpg', '/previews/kscu-home-2.jpg', '/previews/kscu-home-3.jpg'])
const kscuSports = () => kscuPage(['/previews/kscu-sports-1.jpg', '/previews/kscu-sports-2.jpg', '/previews/kscu-sports-3.jpg'])

// ideaForge: the GEPRC MK4 10" open-source quad, simplified from its STL, in ideaForge black and white.
async function loadMesh(src) {
  const buf = await (await fetch(src)).arrayBuffer()
  const head = new DataView(buf, 0, 12)
  const verts = head.getUint32(0, true)
  const tris = head.getUint32(4, true)
  const scale = head.getFloat32(8, true)
  const q = new Int16Array(buf, 12, verts * 3)
  const positions = new Float32Array(verts * 3)
  for (let i = 0; i < q.length; i++) positions[i] = q[i] * scale
  const index = new Uint32Array(buf.slice(12 + verts * 6, 12 + verts * 6 + tris * 12))
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setIndex(new THREE.BufferAttribute(index, 1))
  geo.rotateX(-Math.PI / 2)
  geo.center()
  geo.computeVertexNormals()
  return geo
}

async function ideaforge() {
  const geo = await loadMesh('/previews/mk4.bin')
  const quad = new THREE.Mesh(geo, mat(0x141416, { roughness: 0.5, clearcoat: 0.6, flatShading: true, side: THREE.DoubleSide }))
  const spin = new THREE.Group()
  spin.add(quad)
  fit(spin, 3.4)
  const tilt = new THREE.Group()
  tilt.rotation.x = 0.5
  tilt.add(spin)
  const base = spin.position.y
  return {
    object: tilt,
    update(t) {
      spin.rotation.y = t * 0.4
      spin.position.y = base + Math.sin(t * 1.5) * 0.05
    },
    bg: ['#ffffff', '#c9ced6'],
    sway: 0,
  }
}

// HIT 95 FM: the station logo with rings in its purple and orange.
async function hit95() {
  const win = await browserWindow(['/previews/hit95-1.jpg', '/previews/hit95-2.jpg', '/previews/hit95-3.jpg', '/previews/hit95-4.jpg'])
  return { object: win.group, update: win.update, bg: ['#c8282c', '#1a0505'], sway: 0.22 }
}

// Condé Nast: an editorial fan of black and white covers behind the logo.
async function condeNast() {
  const win = await browserWindow(['/previews/conde-1.jpg', '/previews/conde-2.jpg'], { fullBleed: true, stickyTop: 36 })
  return { object: win.group, update: win.update, bg: ['#ffffff', '#ffffff'], sway: 0 }
}

// Sony Music: a spinning record with the logo, in black and white.
function grooves() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#111'
  ctx.fillRect(0, 0, 512, 512)
  for (let r = 100; r < 250; r += 3) {
    ctx.strokeStyle = r % 2 ? '#1c1c1c' : '#0a0a0a'
    ctx.beginPath()
    ctx.arc(256, 256, r, 0, TAU)
    ctx.stroke()
  }
  const g = ctx.createRadialGradient(256, 256, 0, 256, 256, 90)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(1, '#9a9a9a')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(256, 256, 90, 0, TAU)
  ctx.fill()
  ctx.fillStyle = '#111'
  ctx.beginPath()
  ctx.arc(256, 256, 8, 0, TAU)
  ctx.fill()
  // a light streak so the spin reads
  ctx.strokeStyle = 'rgba(255,255,255,.12)'
  ctx.lineWidth = 30
  ctx.beginPath()
  ctx.arc(256, 256, 180, -0.4, 0.1)
  ctx.stroke()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

async function sonyMusic() {
  const group = new THREE.Group()
  const record = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 0.04, 96),
    [mat(0x111111), new THREE.MeshBasicMaterial({ map: grooves() }), new THREE.MeshBasicMaterial({ map: grooves() })]
  )
  record.rotation.x = Math.PI / 2
  const tilt = new THREE.Group()
  tilt.add(record)
  tilt.rotation.x = -0.35
  tilt.position.y = 0.2
  group.add(tilt)
  const logo = await plate(wordmark('Sony Music', '#ffffff'), { width: 1.9, color: 0x000000, pad: 0.12 })
  logo.position.set(0, -0.92, 0.6)
  group.add(logo)
  return {
    object: group,
    update(t) {
      record.rotation.y = -t * 2.5
    },
    bg: ['#3a3a3a', '#000000'],
    sway: 0.3,
  }
}

// Alcove: the logo with warm neutral shapes orbiting it.
async function alcove() {
  const group = new THREE.Group()
  const logo = await plate(wordmark('Alcove', '#1a1a1a'), { width: 1.5, color: 0xf6f1e9, pad: 0.2 })
  group.add(logo)
  const shapes = [
    [new RoundedBoxGeometry(0.42, 0.42, 0.42, 3, 0.06), 0xc8a27a],
    [new THREE.SphereGeometry(0.24, 32, 24), 0x2b2b2b],
    [new THREE.ConeGeometry(0.24, 0.46, 32), 0xb5654a],
    [new THREE.TorusGeometry(0.2, 0.08, 16, 48), 0xe8dccb],
    [new THREE.CylinderGeometry(0.18, 0.18, 0.42, 32), 0x7d8b74],
  ].map(([geo, c]) => {
    const m = new THREE.Mesh(geo, mat(c))
    group.add(m)
    return m
  })
  return {
    object: group,
    update(t) {
      shapes.forEach((m, i) => {
        const a = t * 0.6 + (i / shapes.length) * TAU
        m.position.set(Math.cos(a) * 2.2, Math.sin(a * 2) * 0.35, Math.sin(a) * 0.9 - 0.7)
        m.rotation.set(t + i, t * 0.7 + i, 0)
      })
    },
    bg: ['#faf6ef', '#e2d6c4'],
    sway: 0.3,
  }
}

// SCU Gaming & Esports: a turning carousel of the club's event posters, on Santa Clara red.
async function scuEsports() {
  const files = [1, 2, 3, 4, 5, 6, 7].map((n) => `/previews/scu-poster-${n}.jpg`)
  const imgs = await Promise.all(files.map(loadImage))
  const ring = new THREE.Group()
  const radius = 2.6
  const h = 1.55
  imgs.forEach((img, i) => {
    const tex = tint(img, null)
    const w = (h * img.width) / img.height
    const card = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }))
    const a = (i / imgs.length) * TAU
    card.position.set(Math.sin(a) * radius, 0, Math.cos(a) * radius)
    card.rotation.y = a
    ring.add(card)
  })
  const group = new THREE.Group()
  group.add(ring)
  group.position.set(0, -0.05, -1.4)
  const step = TAU / imgs.length
  return {
    object: group,
    update(t) {
      // Slide to the next poster, hold, repeat.
      const k = Math.floor(t / 2.2)
      const f = Math.min(1, (t / 2.2 - k) / 0.45)
      const ease = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2
      ring.rotation.y = -(k + ease) * step
    },
    bg: ['#b3123a', '#4a0717'],
    sway: 0,
  }
}

const SCENES = {
  keyboard,
  camera: epoguard,
  'kscu-hub': kscuSports,
  kscu: kscuHome,
  ideaforge,
  hit95,
  'conde-nast': condeNast,
  'sony-music': sonyMusic,
  alcove,
  'scu-esports': scuEsports,
}

// ---------- loop

function draw(card, t) {
  card.pivot.rotation.y = card.sway * Math.sin(t * 0.5 + card.phase)
  card.update?.(t + card.phase)
  renderer.render(card.scene, card.camera)
  card.ctx.drawImage(renderer.domElement, 0, 0, card.canvas.width, card.canvas.height)
}

function frame(now) {
  const t = now / 1000
  let any = false
  cards.forEach((card) => {
    if (!card.active || !card.ready) return
    any = true
    draw(card, reduce ? 0 : t)
  })
  raf = any ? requestAnimationFrame(frame) : 0
}

function kick() {
  if (!raf) raf = requestAnimationFrame(frame)
}

export default {
  attach(canvas, kind) {
    getRenderer()
    const scene = new THREE.Scene()
    scene.environment = envMap
    const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100)
    camera.position.set(0, 0.35, 6)
    camera.lookAt(0, 0, 0)
    const key = new THREE.DirectionalLight(0xffffff, 1.4)
    key.position.set(3, 4, 5)
    scene.add(key, new THREE.AmbientLight(0xffffff, 0.4))
    const pivot = new THREE.Group()
    scene.add(pivot)

    const card = {
      canvas,
      ctx: canvas.getContext('2d'),
      scene,
      camera,
      pivot,
      active: false,
      ready: false,
      phase: Math.random() * 10,
      sway: 0.4,
      update: null,
    }
    cards.set(canvas, card)

    const build = SCENES[kind]
    if (!build) return
    Promise.resolve(build())
      .then(({ object, update, pause, bg, sway }) => {
        pivot.add(object)
        scene.background = gradient(bg[0], bg[1])
        card.update = update
        card.onPause = pause
        card.sway = reduce ? 0 : sway || 0
        card.ready = true
        draw(card, 0)
        if (card.active) kick()
      })
      .catch((err) => console.warn('preview failed', kind, err))
  },
  play(canvas) {
    const card = cards.get(canvas)
    if (!card) return
    card.active = true
    kick()
  },
  pause(canvas) {
    const card = cards.get(canvas)
    if (!card) return
    card.active = false
    card.onPause?.()
  },
}
