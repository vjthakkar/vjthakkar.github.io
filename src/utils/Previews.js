// Animated 3D previews for the work cards.
// One shared WebGL renderer draws each visible card's scene and copies the frame
// into that card's 2D canvas, so twenty cards cost one GL context.
// The loop runs only while at least one card is in view.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const W = 1082 / 2
const H = 636 / 2
const TAU = Math.PI * 2

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

let renderer = null
let envMap = null
const cards = new Map()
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

// ---------- scenes. Each returns { object, update(t), bg: [top, bottom], sway }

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
  // Cover the card (the camera sees about 5.47 x 3.22 units).
  const w = Math.max(5.47, 3.22 * aspect) * 1.04
  const h = w / aspect
  const group = new THREE.Group()
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }))
  group.add(screen)
  return {
    object: group,
    update() {
      if (video.paused) video.play().catch(() => {})
    },
    pause() {
      video.pause()
    },
    bg: ['#ffffff', '#ffd4cf'],
    sway: 0,
  }
}

// A stack of captures or photos that fills the card and scrolls through it,
// one eased pass down and back up, about two seconds per image.
async function scroller(sources) {
  const imgs = await Promise.all(sources.map(loadImage))
  const shotW = imgs[0].width
  const shotH = imgs[0].height
  const total = imgs.reduce((s, i) => s + i.height, 0)
  const canvas = document.createElement('canvas')
  canvas.width = shotW
  canvas.height = shotH
  const ctx = canvas.getContext('2d')
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4

  const draw = (offset) => {
    let y = -offset
    for (const img of imgs) {
      if (y + img.height > 0 && y < shotH) ctx.drawImage(img, 0, y)
      y += img.height
    }
    tex.needsUpdate = true
  }
  draw(0)

  // Cover the card (the camera sees about 5.47 x 3.22 units), with a little bleed.
  const fw = Math.max(5.47, (3.22 * shotW) / shotH) * 1.04
  const object = new THREE.Mesh(new THREE.PlaneGeometry(fw, (fw * shotH) / shotW), new THREE.MeshBasicMaterial({ map: tex }))

  const span = total - shotH
  const period = sources.length * 4
  let last = -1
  return {
    object,
    update(t) {
      const c = (t / period) % 1
      const p = c < 0.5 ? c * 2 : 2 - c * 2
      const offset = Math.round(((1 - Math.cos(p * Math.PI)) / 2) * span)
      if (offset === last) return // skip the canvas redraw and texture upload while still
      last = offset
      draw(offset)
    },
  }
}

const strip = (name, count, bg) => async () => {
  const win = await scroller(Array.from({ length: count }, (_, i) => `/previews/${name}-${i + 1}.jpg`))
  return { ...win, bg, sway: 0 }
}

const kscuSports = strip('kscu-sports', 5, ['#f3efe9', '#d8d0c4'])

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

// HIT 95 FM: the redesigned station site.
const hit95 = strip('hit95', 4, ['#c8282c', '#1a0505'])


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
  camera: epoguard,
  'kscu-hub': kscuSports,
  ideaforge,
  hit95,
  'scu-esports': scuEsports,
  jargonaut: strip('jargonaut', 6, ['#000000', '#000000']),
  volti: strip('volti', 5, ['#0b0f14', '#000000']),
  'keyboard-build': strip('kbbuild', 10, ['#f4f1ea', '#d9d2c6']),
  'sound-design': strip('sound', 4, ['#1e1e1e', '#000000']),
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
