// Bombayneko65 page: force curves, mounting demo, plan slide and hours. No libraries.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = getComputedStyle(document.documentElement);
  const C = { ink: '#0D1B2A', ink2: '#434C5C', ink3: '#59616F', line: 'rgba(13,27,42,.12)', orange: '#FF5B1F', paper: '#F4F1EA' };
  const ease = t => 1 - Math.pow(1 - t, 3);
  const io = (el, fn, th = .35) => { if (!el) return; const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); fn(); } }), { threshold: th }); o.observe(el); };

  /* ---------- monotone cubic (Fritsch–Carlson), so curves are smooth but never overshoot ---------- */
  function mono(pts) {
    const n = pts.length, dx = [], m = [], t = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]; }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (let i = 0; i < n - 1; i++) { if (m[i] === 0) { t[i] = t[i + 1] = 0; continue; } const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; } }
    return x => {
      if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[n - 1][0]) return pts[n - 1][1];
      let i = 0; while (x > pts[i + 1][0]) i++;
      const h = dx[i], s = (x - pts[i][0]) / h, s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * pts[i][1] + (s3 - 2 * s2 + s) * h * t[i] + (-2 * s3 + 3 * s2) * pts[i + 1][1] + (s3 - s2) * h * t[i + 1];
    };
  }

  /* ---------- switches ---------- */
  const SW = [
    { n: 'Gateron Smoothie', who: 'this board', c: '#FF5B1F', fam: 'linear', act: 2.0, end: 3.6, p: [[0, 28], [.5, 31], [2.0, 40], [3.0, 46], [3.6, 51]] },
    { n: 'KTT Strawberry', who: 'my Vega', c: '#D6577E', fam: 'linear', act: 2.2, end: 3.9, p: [[0, 30], [.5, 32.5], [2.2, 42], [3.2, 50], [3.9, 57]] },
    { n: 'A typical tactile', who: 'for comparison', c: '#2F6B47', fam: 'tactile', act: 1.9, end: 4.0, p: [[0, 32], [.25, 44], [.7, 61], [1.15, 45], [1.8, 46], [3.1, 55], [4.0, 64]] },
    { n: 'A typical clicky', who: 'for comparison', c: '#3D63B8', fam: 'clicky', act: 1.95, end: 4.0, p: [[0, 36], [1.45, 58], [1.62, 37], [2.1, 43], [3.2, 53], [4.0, 61]] },
  ];
  SW.forEach(s => { s.f = mono(s.p); s.on = true; });
  const chart = $('#kb-fc'), swSvg = $('#kb-sw'), leg = $('#kb-leg'), read = $('#kb-read'), depth = $('#kb-depth');
  let sel = 0, d = 0, drawn = 0;
  if (chart && leg) {
    leg.innerHTML = SW.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="true" class="${i === 0 ? 'is-focus' : ''}"><i style="background:${s.c}"></i>${s.n}</button>`).join('');
    leg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i;
      if (i === sel) { SW[i].on = !SW[i].on; b.setAttribute('aria-pressed', SW[i].on); } else { sel = i; SW[i].on = true; b.setAttribute('aria-pressed', 'true'); }
      $$('button', leg).forEach((x, j) => x.classList.toggle('is-focus', j === sel)); drawFC();
    });
    const setD = v => { d = Math.max(0, Math.min(4, v)); depth.value = d; drawFC(); };
    depth.addEventListener('input', () => setD(+depth.value));
    let scrub = false;
    const fromPtr = e => { const r = chart.getBoundingClientRect(); const m = geom(); setD((e.clientX - r.left - m.l) / (r.width - m.l - m.r) * 4.2); };
    chart.addEventListener('pointerdown', e => { scrub = true; chart.setPointerCapture(e.pointerId); fromPtr(e); });
    chart.addEventListener('pointermove', e => { if (scrub || e.pointerType === 'mouse') fromPtr(e); });
    chart.addEventListener('pointerup', () => { scrub = false; });
    new ResizeObserver(drawFC).observe(chart);
    io(chart, () => {
      if (reduce) { drawn = 1; setD(2.2); return; }
      const t0 = performance.now();
      const tick = t => { const k = Math.min(1, (t - t0) / 1400); drawn = ease(k); drawFC(); if (k < 1) requestAnimationFrame(tick); else press(); };
      requestAnimationFrame(tick);
    });
  }
  function press() { // one slow press and release so the switch shows its trip point
    const t0 = performance.now();
    const tick = t => { const k = (t - t0) / 2600; if (k > 1 || simOn) return; const v = k < .55 ? ease(k / .55) * 3.7 : 3.7 * (1 - ease((k - .55) / .45)); d = v; depth.value = v; drawFC(); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  function geom() { const w = chart.clientWidth; return { l: 40, r: 14, t: 14, b: 38, small: w < 520 }; }
  function drawFC() {
    if (!chart) return;
    const W = chart.clientWidth, H = chart.clientHeight; if (!W) return;
    const m = geom(), iw = W - m.l - m.r, ih = H - m.t - m.b, X = x => m.l + x / 4.2 * iw, Y = f => m.t + ih - f / 80 * ih;
    let s = '';
    for (let f = 0; f <= 80; f += 20) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(f)}" y2="${Y(f)}" stroke="${C.line}"/><text x="${m.l - 8}" y="${Y(f) + 4}" text-anchor="end" font-family="Geist Mono, monospace" font-size="11" fill="${C.ink3}">${f}</text>`;
    for (let x = 0; x <= 4; x++) s += `<text x="${X(x)}" y="${H - m.b + 18}" text-anchor="middle" font-family="Geist Mono, monospace" font-size="11" fill="${C.ink3}">${x}${m.small ? '' : ' mm'}</text>`;
    s += `<text x="${m.l}" y="${H - 3}" font-family="Geist Mono, monospace" font-size="11" fill="${C.ink3}">key travel →</text><text x="${m.l + 6}" y="${m.t + 12}" font-family="Geist Mono, monospace" font-size="11" fill="${C.ink3}">grams-force</text>`;
    // draw order: selected last so it sits on top
    [...SW.keys()].sort((a, b) => (a === sel) - (b === sel)).forEach(i => {
      const c = SW[i]; if (!c.on) return;
      const endX = c.end * drawn; let path = '';
      for (let x = 0; x <= endX + .001; x += .02) path += (path ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(c.f(x)).toFixed(1);
      if (drawn >= 1) path += `L${X(c.end + .06)} ${Y(80)}`;
      const on = i === sel;
      s += `<path d="${path}" fill="none" stroke="${c.c}" stroke-width="${on ? 3.2 : 1.8}" stroke-linejoin="round" stroke-linecap="round" opacity="${on ? 1 : .55}"/>`;
      if (drawn >= 1) {
        s += `<circle cx="${X(c.act)}" cy="${Y(c.f(c.act))}" r="${on ? 5 : 3.5}" fill="${C.paper}" stroke="${c.c}" stroke-width="2"/>`;
        if (on) { const dd = Math.min(d, c.end); s += `<circle cx="${X(dd)}" cy="${Y(c.f(dd))}" r="7" fill="${c.c}"/><circle cx="${X(dd)}" cy="${Y(c.f(dd))}" r="13" fill="${c.c}" opacity=".18"/>`; }
      }
    });
    if (drawn >= 1) {
      s += `<line x1="${X(Math.min(d, 4))}" x2="${X(Math.min(d, 4))}" y1="${m.t}" y2="${m.t + ih}" stroke="${C.ink}" stroke-opacity=".28" stroke-dasharray="3 5"/>`;
      const c = SW[sel];
      if (!m.small) s += `<text x="${X(c.act) - 10}" y="${Y(c.f(c.act)) - 28}" text-anchor="end" font-family="Geist Mono, monospace" font-size="11" fill="${C.ink2}">registers here</text>`;
    }
    chart.querySelector('svg').innerHTML = s;
    const c = SW[sel], dd = Math.min(d, c.end);
    read.textContent = `${c.n} (${c.who}) · ${dd.toFixed(1)} mm · ${Math.round(c.f(dd))} gf${d >= c.end ? ' · bottomed out' : d >= c.act ? ' · registered' : ''}`;
    drawSW();
  }
  /* ---------- the switch itself: a cutaway you can press ---------- */
  let held = false, sv = 0, simOn = false, bo = -1e9, lastT = 0, fin = 0;
  function drawSW() {
    if (!swSvg) return; const svg = swSvg.querySelector('svg'); const W = swSvg.clientWidth, H = swSvg.clientHeight; if (!W) return;
    const c = SW[sel], dd = Math.max(0, Math.min(d, c.end)), f = c.f(dd), on = dd >= c.act, bottom = dd >= c.end - .01;
    const k = Math.min(W / 224, (H - 50) / 316), u = v => +(v * k).toFixed(2), MM = 14, dy = dd * MM;
    const now = performance.now(), flash = Math.max(0, 1 - (now - bo) / 320);
    let s = `<g transform="translate(${W / 2 + u(12)},${u(30)})" font-family="Geist Mono, monospace">`;
    // travel ruler, measured at the top of the cap
    const r0 = -16, rx = -104;
    s += `<line x1="${u(rx)}" x2="${u(rx)}" y1="${u(r0)}" y2="${u(r0 + 4 * MM)}" stroke="${C.ink}" stroke-opacity=".25"/>`;
    for (let i = 0; i <= 4; i++) s += `<line x1="${u(rx - 4)}" x2="${u(rx)}" y1="${u(r0 + i * MM)}" y2="${u(r0 + i * MM)}" stroke="${C.ink}" stroke-opacity=".35"/><text x="${u(rx - 8)}" y="${u(r0 + i * MM) + 3.5}" text-anchor="end" font-size="10" fill="${C.ink3}">${i}</text>`;
    s += `<line x1="${u(rx)}" x2="${u(rx + 10)}" y1="${u(r0 + c.act * MM)}" y2="${u(r0 + c.act * MM)}" stroke="${C.orange}" stroke-width="2"/>`;
    s += `<line x1="${u(rx)}" x2="${u(-60)}" y1="${u(r0 + dy)}" y2="${u(r0 + dy)}" stroke="${on ? C.orange : C.ink}" stroke-opacity="${on ? .7 : .22}" stroke-dasharray="2 3"/>`;
    s += `<path d="M${u(rx + 1)} ${u(r0 + dy)} l${u(8)} ${u(-5)} v${u(10)} z" fill="${on ? C.orange : C.ink}"/>`;
    s += `<text x="${u(rx - 8)}" y="${u(r0 - 8)}" text-anchor="end" font-size="9" fill="${C.ink3}">mm</text>`;
    // stem, drawn before the top housing so the clear housing sits over it
    s += `<g transform="translate(0,${u(dy)})">`;
    s += `<rect x="${u(-17)}" y="${u(34)}" width="${u(34)}" height="${u(140)}" rx="${u(3)}" fill="${c.c}"/>`;
    s += `<rect x="${u(17)}" y="${u(118)}" width="${u(9)}" height="${u(56)}" rx="${u(2)}" fill="${c.c}" opacity=".8"/><rect x="${u(-26)}" y="${u(118)}" width="${u(9)}" height="${u(56)}" rx="${u(2)}" fill="${c.c}" opacity=".8"/>`;
    if (c.fam !== 'linear') s += `<path d="M${u(26)} ${u(128)} l${u(9)} ${u(9)} l${u(-9)} ${u(9)} z" fill="${c.c}"/>`;
    s += `<rect x="${u(-12)}" y="${u(34)}" width="${u(24)}" height="${u(4)}" fill="#fff" opacity=".5"/>`;
    s += `</g>`;
    // click jacket rides the stem, then snaps down past the bump
    if (c.fam === 'clicky') { const jd = dd < 1.45 ? dd * .25 * MM : dy; s += `<rect x="${u(-23)}" y="${u(108 + jd)}" width="${u(46)}" height="${u(12)}" rx="${u(3)}" fill="#1E2A44" opacity=".85"/>`; }
    // keycap, cut in half so you can see the stem cross sitting in its socket
    s += `<g transform="translate(0,${u(dy)})">`;
    s += `<path d="M${P(-66, 40)}L${P(-72, -12)}Q${P(0, -2)} ${P(72, -12)}L${P(66, 40)}L${P(58, 40)}L${P(63, -4)}Q${P(0, 6)} ${P(-63, -4)}L${P(-58, 40)}Z" fill="#E9E2CF" stroke="#BFB18D" stroke-width="1.2"/>`;
    s += `<rect x="${u(-12)}" y="${u(2)}" width="${u(24)}" height="${u(38)}" rx="${u(3)}" fill="#E9E2CF" stroke="#BFB18D" stroke-width="1.2"/>`;
    s += `<path d="M${P(0, 10)}V${u(40)}M${P(-8, 22)}H${u(8)}" stroke="${c.c}" stroke-width="${u(4)}" stroke-linecap="square"/>`;
    s += `</g>`;
    // housings and the plate they clip into
    s += `<rect x="${u(-96)}" y="${u(164)}" width="${u(192)}" height="${u(8)}" fill="#3B4048"/>`;
    s += `<rect x="${u(-74)}" y="${u(172)}" width="${u(148)}" height="${u(90)}" rx="${u(6)}" fill="#EFE7D2" stroke="#C9BD9A" stroke-width="1.2"/>`;
    s += `<path d="M${P(-74, 172)}V${u(106)}Q${P(-74, 100)} ${P(-68, 100)}H${u(-20)}V${u(112)}H${u(20)}V${u(100)}H${u(68)}Q${P(74, 100)} ${P(74, 106)}V${u(172)}Z" fill="rgba(255,255,255,.42)" stroke="#C9BD9A" stroke-width="1.2"/>`;
    s += `<path d="M${P(-60, 108)}L${P(-44, 108)}" stroke="#fff" stroke-width="${u(3)}" stroke-linecap="round" opacity=".8"/>`;
    // spring as a helix: back half pale, front half dark
    const top = 174 + dy, bot = 256, n = 7, A = 15; let back = '', front = '';
    for (let i = 0; i <= n * 24; i++) {
      const t = i / 24 * Math.PI * 2, x = A * Math.sin(t), y = top + (bot - top) * i / (n * 24) + 3 * Math.cos(t), pt = `${u(x)} ${u(y)}`;
      if (Math.cos(t) >= 0) { front += (front.endsWith('|') || !front ? 'M' : 'L') + pt; back += '|'; } else { back += (back.endsWith('|') || !back ? 'M' : 'L') + pt; front += '|'; }
    }
    const clean = p => p.replace(/\|+/g, '');
    s += `<path d="${clean(back)}" fill="none" stroke="#A8B0B6" stroke-width="${u(2.4)}" stroke-linecap="round"/><path d="${clean(front)}" fill="none" stroke="#5D656C" stroke-width="${u(2.8)}" stroke-linecap="round"/>`;
    // contact leaves
    const bumpPush = c.fam === 'tactile' ? 7 * Math.exp(-Math.pow((dd - .7) / .32, 2)) : 0;
    const tipX = on ? 47 : 58 + bumpPush;
    s += `<path d="M${P(44, 256)}V${u(190)}" stroke="#C9A548" stroke-width="${u(3.6)}" stroke-linecap="round"/>`;
    s += `<path d="M${P(58, 256)}Q${P(58, 214)} ${P(tipX, 188)}" fill="none" stroke="${on ? C.orange : '#C9A548'}" stroke-width="${u(3.6)}" stroke-linecap="round"/>`;
    if (on) { s += `<circle cx="${u(45.5)}" cy="${u(189)}" r="${u(11)}" fill="${C.orange}" opacity=".22"/>`; for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * .5; s += `<line x1="${u(45.5 + 7 * Math.cos(a))}" y1="${u(189 + 7 * Math.sin(a))}" x2="${u(45.5 + 13 * Math.cos(a))}" y2="${u(189 + 13 * Math.sin(a))}" stroke="${C.orange}" stroke-width="${u(1.6)}" stroke-linecap="round"/>`; } }
    // pins, and a flash on the floor when the stem bottoms out
    s += `<rect x="${u(-26)}" y="${u(262)}" width="${u(4)}" height="${u(22)}" fill="#C9A548"/><rect x="${u(42)}" y="${u(262)}" width="${u(4)}" height="${u(22)}" fill="#C9A548"/><rect x="${u(-4)}" y="${u(262)}" width="${u(8)}" height="${u(14)}" fill="#D9CFB4"/>`;
    if (bottom || flash) s += `<line x1="${u(-30)}" x2="${u(30)}" y1="${u(258)}" y2="${u(258)}" stroke="${C.orange}" stroke-width="${u(3)}" stroke-linecap="round" opacity="${Math.max(bottom ? .55 : 0, flash)}"/>`;
    if (c.fam === 'clicky' && dd > 1.45 && dd < 2.3) s += `<text x="${u(84)}" y="${u(124)}" font-family="Archivo, sans-serif" font-weight="800" font-size="${Math.max(13, u(15))}" fill="${c.c}" text-anchor="end">click</text>`;
    s += `</g>`;
    const label = bottom ? 'bottomed out' : on ? 'leaves touching, key registered' : c.fam === 'tactile' && bumpPush > 2 ? 'pushing over the bump' : 'leaves apart';
    s += `<text x="${W / 2}" y="${H - 24}" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="22" fill="${C.ink}">${Math.round(f)}<tspan font-size="12" font-weight="600" fill="${C.ink3}"> gf</tspan></text>`;
    s += `<text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-family="Archivo, sans-serif" font-size="12" fill="${on ? '#B63A0A' : C.ink3}">${label}</text>`;
    svg.innerHTML = s;
    function P(x, y) { return `${u(x)} ${u(y)}`; }
  }
  // slow-motion physics: your finger pushes with ~70 gf, the switch's own curve pushes back
  function sim(t) {
    const dt = Math.min(.033, (t - lastT) / 1000 || .016); lastT = t;
    const c = SW[sel];
    fin = held ? Math.min(70, fin + dt * 500) : Math.max(0, fin - dt * 900);
    sv += ((fin - c.f(d)) * 2.2 - sv * 2.5) * dt; d += sv * dt;
    if (d >= c.end) { d = c.end; if (sv > 0) { if (sv > 1.5) bo = t; sv = -sv * .2; } }
    if (d <= 0) { d = 0; if (sv < 0) sv = -sv * .15; }
    depth.value = d; drawFC();
    if (held || d > .002 || Math.abs(sv) > .02) requestAnimationFrame(sim); else { simOn = false; d = 0; sv = 0; depth.value = 0; drawFC(); }
  }
  function startSim() { if (!simOn) { simOn = true; lastT = performance.now(); requestAnimationFrame(sim); } }
  if (swSvg) {
    const down = () => { held = true; startSim(); }, up = () => { held = false; };
    swSvg.addEventListener('pointerdown', e => { e.preventDefault(); swSvg.setPointerCapture(e.pointerId); down(); });
    swSvg.addEventListener('pointerup', up); swSvg.addEventListener('pointercancel', up);
    swSvg.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down(); } });
    swSvg.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') up(); });
    new ResizeObserver(drawSW).observe(swSvg);
  }

  /* ---------- mounting: a damped spring per style ---------- */
  const M = [
    { k: 'tray', n: 'Tray mount', kk: 900, cc: 48, flex: .15, t: 'Screws go through the PCB into posts on the floor of the case. It’s cheap and rigid, which is why most store-bought keyboards use it, and the keys right above a screw feel harder than the ones in between.', own: '' },
    { k: 'top', n: 'Top mount', kk: 520, cc: 30, flex: .3, t: 'The plate screws to a lip on the top half of the case. It feels even and a bit softer than a tray mount, and it was common on older enthusiast boards.', own: '' },
    { k: 'gasket', n: 'Gasket mount', kk: 200, cc: 13, flex: .6, t: 'Strips of foam or rubber sandwich the plate so it floats between the two halves of the case. It’s softer and quieter, and it gives a little when you press hard.', own: '' },
    { k: 'oring', n: 'O-ring mount', kk: 130, cc: 7.5, flex: .78, t: 'One silicone ring wraps around the edge of the plate and PCB and rests on small posts in the case through notches in the PCB. Friction holds everything in place, and nothing is screwed into the case at all.', own: 'This is how the Bakeneko is mounted, and I used the 50A ring, which is the middle hardness.' },
    { k: 'plateless', n: 'Plateless', kk: 95, cc: 6, flex: .9, t: 'There’s no plate, so the switches hang off their solder joints to the PCB and the whole board flexes. It’s very soft and sounds deep, though it feels a little wobbly if you go looking for it.', own: 'My Arc60 is built this way, and typing on it is why I started caring about mounts in the first place.' },
  ];
  const mt = $('#kb-mtabs'), mf = $('#kb-mfig'), mT = $('#kb-mtitle'), mX = $('#kb-mtext'), mO = $('#kb-mown'), mBar = $('#kb-mbar');
  let ms = 3, y = 0, vy = 0, running = false;
  if (mt && mf) {
    mt.innerHTML = M.map((m, i) => `<button type="button" role="tab" aria-selected="${i === ms}" data-i="${i}">${m.n}</button>`).join('');
    mt.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setM(+b.dataset.i); kick(); });
    mf.addEventListener('click', kick);
    mf.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kick(); } });
    new ResizeObserver(drawM).observe(mf);
    setM(ms);
    io(mf, () => setTimeout(kick, 300));
  }
  function setM(i) { ms = i; $$('button', mt).forEach((b, j) => b.setAttribute('aria-selected', j === i)); const m = M[i]; mT.textContent = m.n; mX.textContent = m.t; mO.textContent = m.own; mO.hidden = !m.own; mBar.style.width = m.flex * 100 + '%'; drawM(); }
  function kick() {
    if (reduce) { y = 1; drawM(); setTimeout(() => { y = 0; drawM(); }, 400); return; }
    vy += 9 * M[ms].flex + 2; if (running) return; running = true; let last = performance.now();
    const step = t => { const dt = Math.min(.032, (t - last) / 1000); last = t; const m = M[ms];
      for (let i = 0; i < 4; i++) { const a = -m.kk * .05 * y - m.cc * .1 * vy; vy += a * dt / 4 * 10; y += vy * dt / 4 * 10; }
      drawM(); if (Math.abs(y) < .002 && Math.abs(vy) < .01) { y = vy = 0; drawM(); running = false; return; } requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function drawM() {
    if (!mf) return; const W = mf.clientWidth, H = mf.clientHeight; if (!W) return; const m = M[ms];
    const x0 = W * .08, x1 = W * .92, mid = (x0 + x1) / 2, base = H * .84, amp = Math.max(-1.2, Math.min(1.6, y)) * 16;
    const bend = (x, a) => a * Math.sin(Math.PI * (x - x0) / (x1 - x0));
    const caseF = '#E3DED2', caseS = '#BDB6A6';
    let s = `<path d="M${x0 - 14} ${H * .3} V${base + 14} H${x1 + 14} V${H * .3} H${x1} V${base} H${x0} V${H * .3}Z" fill="${caseF}" stroke="${caseS}"/>`;
    if (m.k === 'top') s += `<path d="M${x0 - 14} ${H * .3}h44v10h-44Z M${x1 + 14} ${H * .3}h-44v10h44Z" fill="${caseF}" stroke="${caseS}"/>`;
    const plY = H * .44, pcbY = H * .58;
    const band = (yy, a, th, col) => { let p = `M${x0 + 6} ${yy + bend(x0 + 6, a)}`; for (let x = x0 + 6; x <= x1 - 6; x += 6) p += `L${x} ${yy + bend(x, a)}`; p += `L${x1 - 6} ${yy + th}`; for (let x = x1 - 6; x >= x0 + 6; x -= 6) p += `L${x} ${yy + th + bend(x, a)}`; return `<path d="${p}Z" fill="${col}"/>`; };
    const a = m.k === 'tray' ? amp * .5 : amp;
    if (m.k !== 'plateless') s += band(plY, a, 6, '#1E2026');
    s += band(pcbY, a * .92, 6, '#167F78');
    const n = 9; for (let i = 0; i < n; i++) { const x = x0 + 18 + (i + .5) * (x1 - x0 - 36) / n, b = bend(x, a); s += `<rect x="${x - 12}" y="${plY - 18 + b}" width="24" height="${pcbY - plY + 18}" rx="3" fill="#F0E7CF" stroke="#CDBF9C"/><rect x="${x - 16}" y="${plY - 34 + b}" width="32" height="14" rx="4" fill="${i % 4 === 0 ? '#8FB59A' : '#ECE6D6'}" stroke="#BDB39A"/>`; }
    const post = (x, y1) => `<rect x="${x - 5}" y="${y1}" width="10" height="${base - y1}" fill="${caseF}" stroke="${caseS}"/>`;
    if (m.k === 'tray') [x0 + 56, mid, x1 - 56].forEach(x => { s += post(x, pcbY + 6 + bend(x, a * .92)); s += `<rect x="${x - 2.5}" y="${pcbY - 8 + bend(x, a * .92)}" width="5" height="16" rx="1" fill="#8E979E"/>`; });
    if (m.k === 'top') [x0 + 10, x1 - 10].forEach(x => s += `<rect x="${x - 2.5}" y="${H * .3 + 2}" width="5" height="${plY - H * .3 + 4}" rx="1" fill="#8E979E"/>`);
    if (m.k === 'gasket') [x0 + 6, x1 - 30].forEach(x => { s += `<rect x="${x}" y="${plY - 10}" width="24" height="9" rx="4" fill="${C.orange}" opacity=".85"/><rect x="${x}" y="${plY + 7}" width="24" height="9" rx="4" fill="${C.orange}" opacity=".85"/>`; });
    if (m.k === 'oring') [x0 + 4, x1 - 4].forEach(x => { const yy = (plY + pcbY) / 2 + 3 + bend(x, a) * .2; s += `<circle cx="${x}" cy="${yy}" r="9" fill="#2A2A2C"/>` + post(x, yy + 9); });
    if (m.k === 'plateless') [x0 + 56, x1 - 56].forEach(x => s += post(x, pcbY + 6 + bend(x, a * .92)));
    mf.querySelector('svg').innerHTML = s;
  }

  /* ---------- plan slide ---------- */
  const gantt = $('#kb-gantt');
  if (gantt) {
    const D0 = new Date(2026, 10, 9), span = (new Date(2026, 11, 4) - D0) / 864e5;
    const P = (m, d, h = 0) => ((new Date(2026, m - 1, d, h) - D0) / 864e5) / span * 100;
    const cls = [[11, 10], [11, 12], [11, 17], [11, 19], [12, 1], [12, 3]];
    const rows = [
      ['Pitch', [[11, 10, 11, 10, 24, 'lab']]],
      ['Research: O-ring, case files', [[11, 10, 11, 17, 0, '']]],
      ['Kit ordered → arrives Nov 16', [[11, 11, 11, 16, 24, '']]],
      ['Pick case revision, send to Weston', [[11, 16, 11, 17, 24, '']]],
      ['Print: 17 h 5 min (Nov 20)', [[11, 20, 11, 20, 24, 'mach']]],
      ['Backplate: metal → acrylic → birch', [[11, 17, 11, 29, 24, '']]],
      ['Lube stabs, seat switches', [[11, 29, 11, 30, 12, '']]],
      ['Laser the backplate', [[11, 30, 11, 30, 24, 'lab']]],
      ['Solder and test', [[11, 30, 12, 1, 0, 'lab']]],
      ['Leaf vinyl: design + cut', [[12, 1, 12, 1, 24, 'lab']]],
      ['Keycaps, finishing, eFolio', [[12, 2, 12, 3, 12, '']]],
      ['Present', [[12, 3, 12, 3, 24, 'lab']]],
    ];
    let h = '<div></div><div class="ax">' + [[11, 10], [11, 17], [11, 24], [12, 1]].map(([m, dd]) => `<span style="left:${P(m, dd, 12)}%">${m === 11 ? 'Nov' : 'Dec'} ${dd}</span>`).join('') + `<span style="left:${P(12, 3, 12)}%;color:#FF8A57">Due</span></div>`;
    rows.forEach(([l, bars], ri) => {
      h += `<div class="l">${l}</div><div class="t">${cls.map(([m, dd]) => `<em style="left:${P(m, dd, 12)}%"></em>`).join('')}`;
      bars.forEach(([m1, d1, m2, d2, hh, c]) => { const a = P(m1, d1), b = hh ? P(m2, d2, hh) : P(m2, d2); h += `<i class="${c}" style="left:${a}%;width:${Math.max(1.2, b - a)}%;transition-delay:${ri * 60}ms"></i>`; });
      h += `</div>`;
    });
    gantt.innerHTML = h; io(gantt, () => gantt.classList.add('in'), .3);
  }

  /* ---------- hours ---------- */
  const ht = $('#kb-hours');
  if (ht) {
    const HR = [['Pitch and research', 'O-ring hardness, case revisions, parts', 3, 0], ['Picking the case and slicing', 'STEP comparison, sending the file', 2, 0], ['Printing the case', 'Prusa XL, unattended', 0, 17.1], ['Backplate design', 'three versions of the map', 4, 0], ['Laser', 'setup, then engrave and cut', .5, .5], ['Stabilizers', 'strip, lube, refit', 0, 1.5], ['Switches', 'seating 66 into the plate', 0, 1], ['Soldering', 'about 130 joints at 660 °F', 0, 2], ['Testing', 'KeyboardTester, one missed joint', .1, .25], ['Leaf vinyl', 'measuring, file, cut, weed, apply', 1.5, 1], ['Keycaps and O-ring', 'final assembly', 0, .75], ['Finishing touches', 'vinyl on, backplate in, last test', 0, .5], ['This page', 'photos, writing, the 3D model', 5, 0]];
    const mx = Math.max(...HR.map(r => r[2] + r[3])), f = v => v === 0 ? '·' : v < 1 ? Math.round(v * 60) + ' min' : (+v.toFixed(1)) + ' h';
    const td = HR.reduce((s, r) => s + r[2], 0), tp = HR.reduce((s, r) => s + r[3], 0);
    $('tbody', ht).innerHTML = HR.map((r, i) => `<tr><td><b style="font-weight:650">${r[0]}</b><br><span class="kb-note">${r[1]}</span></td><td class="n">${f(r[2])}</td><td class="n">${f(r[3])}</td><td class="bar"><div class="kb-hb"><i class="d" style="width:${r[2] / mx * 100}%;transition-delay:${i * 50}ms"></i><i class="p" style="width:${r[3] / mx * 100}%;transition-delay:${i * 50 + 120}ms"></i></div></td></tr>`).join('');
    $('tfoot', ht).innerHTML = `<tr><td>Total, roughly</td><td class="n">${f(td)}</td><td class="n">${f(tp)}</td><td class="bar kb-note" style="font-weight:400">${f(td + tp)} across about three weeks</td></tr>`;
    io(ht, () => ht.classList.add('in'), .2);
  }
})();
