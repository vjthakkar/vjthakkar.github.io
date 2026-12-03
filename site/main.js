/* Vir Thakkar portfolio. Plain JavaScript, no libraries. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- cursor ---------- */
  const cursor = $('.cursor');
  const mouse = { x: -100, y: -100, seen: false };
  if (cursor && fine) {
    document.body.classList.add('has-cursor');
    const label = $('.cursor__label', cursor);
    let cx = -100, cy = -100;
    addEventListener('pointermove', e => {
      mouse.x = e.clientX; mouse.y = e.clientY;
      if (!mouse.seen) { mouse.seen = true; cx = mouse.x; cy = mouse.y; cursor.classList.add('is-on'); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    document.addEventListener('pointerenter', () => mouse.seen && cursor.classList.add('is-on'));
    const tick = () => {
      cx = lerp(cx, mouse.x, reduce ? 1 : .22); cy = lerp(cy, mouse.y, reduce ? 1 : .22);
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(tick);
    };
    tick();
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor], a, button, summary, .key');
      cursor.classList.remove('is-big', 'is-link');
      if (!t) return;
      if (t.dataset.cursor) { label.textContent = t.dataset.cursor; cursor.classList.add('is-big'); }
      else cursor.classList.add('is-link');
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * .22}px, ${dy * .32}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- hero: the VIR mark, lit like edge-lit acrylic under the cursor ---------- */
  const hero = $('.hero');
  const svg = $('.mark');
  if (hero && svg) {
    const dot = $('.lens-dot', svg), flood = $('.lens-flood', svg);
    const pt = svg.createSVGPoint();
    let tx = 150, ty = 55, x = 150, y = 55, r = 34, tr = 34, over = false, t0 = performance.now();
    const toSvg = (cx, cy) => { pt.x = cx; pt.y = cy; const m = svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : { x: 150, y: 55 }; };
    hero.addEventListener('pointermove', e => {
      const p = toSvg(e.clientX, e.clientY);
      tx = p.x; ty = p.y; over = true;
      const inMark = p.x > -10 && p.x < 310 && p.y > -10 && p.y < 120;
      tr = inMark ? 40 : 26;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { over = false; tr = 34; });
    // tap or click the mark to switch the light fully on, again to switch it off
    let lit = false;
    $('.hero__mark').addEventListener('click', () => { lit = !lit; flood.setAttribute('opacity', lit ? '1' : '0'); });

    // intro: draw the cut lines, then switch the light on once
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-drawn')));
    if (!reduce) {
      setTimeout(() => { flood.setAttribute('opacity', '1'); }, 1700);
      setTimeout(() => { if (!lit) flood.setAttribute('opacity', '0'); }, 2500);
    }

    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
    const loop = now => {
      if (visible) {
        if (!over) { // idle drift across the three symbols
          const t = (now - t0) / 1000;
          tx = 150 + Math.sin(t * .55) * 118; ty = 55 + Math.sin(t * 1.1) * 26;
        }
        const k = reduce ? 1 : .12;
        x = lerp(x, tx, k); y = lerp(y, ty, k); r = lerp(r, tr, .1);
        dot.setAttribute('cx', x.toFixed(2)); dot.setAttribute('cy', y.toFixed(2)); dot.setAttribute('r', r.toFixed(2));
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- clocks ---------- */
  const clocks = $$('[data-clock]');
  const setClocks = () => clocks.forEach(c => {
    try { c.textContent = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: c.dataset.clock }).format(new Date()); } catch (e) {}
  });
  if (clocks.length) { setClocks(); setInterval(setClocks, 15000); }

  /* ---------- statement: words fill in as you scroll ---------- */
  const stmt = $('[data-words]');
  let words = [];
  if (stmt) {
    const text = stmt.textContent.trim();
    stmt.setAttribute('aria-label', text);
    stmt.innerHTML = text.split(/\s+/).map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    words = $$('.w', stmt);
    if (reduce) words.forEach(w => w.classList.add('on'));
  }

  /* ---------- spec rows light up one by one ---------- */
  const specRows = $$('.spec__rows li');
  if (specRows.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting || e.boundingClientRect.top < 0)), { rootMargin: '0px 0px -42% 0px' });
    specRows.forEach(li => io.observe(li));
  }

  /* ---------- reveals ---------- */
  const revs = $$('[data-reveal]');
  if (revs.length) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    revs.forEach(r => io.observe(r));
  }

  /* ---------- maker lab: vertical scroll drives a horizontal track ---------- */
  const maker = $('.maker'), track = $('[data-track]');
  const wideEnough = () => innerWidth > 720 && !reduce;
  const sizeMaker = () => {
    if (!maker || !track) return;
    if (!wideEnough()) { maker.style.removeProperty('--maker-h'); maker.classList.add('is-static'); track.style.transform = ''; return; }
    maker.classList.remove('is-static');
    const extra = Math.max(0, track.scrollWidth - innerWidth);
    maker.style.setProperty('--maker-h', `${innerHeight + extra}px`);
  };

  /* ---------- one scroll loop for everything scroll-driven ---------- */
  const device = $('.device[data-zoom]');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const vh = innerHeight;
    if (words.length && !reduce) {
      const r = stmt.closest('.statement').getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh), 0, 1);
      const n = Math.round(p * 1.15 * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    }
    if (device && !reduce) {
      const r = device.getBoundingClientRect();
      const p = clamp((vh - r.top) / (vh * .85), 0, 1);
      const e = 1 - Math.pow(1 - p, 3);
      device.style.setProperty('--tilt', `${(1 - e) * 16}deg`);
      device.style.setProperty('--s', (.88 + e * .12).toFixed(4));
    }
    if (maker && track && wideEnough()) {
      const r = maker.getBoundingClientRect();
      const extra = track.scrollWidth - innerWidth;
      const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
      track.style.transform = `translate3d(${-p * extra}px, 0, 0)`;
    }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { sizeMaker(); req(); });
  addEventListener('load', () => { sizeMaker(); req(); });
  sizeMaker(); onScroll();

  /* ---------- keyboard: a 65% layout that follows your real keys ---------- */
  const kbdHost = $('[data-kbd]');
  if (kbdHost) {
    const L = [
      [['Esc','Escape'],['1','Digit1'],['2','Digit2'],['3','Digit3'],['4','Digit4'],['5','Digit5'],['6','Digit6'],['7','Digit7'],['8','Digit8'],['9','Digit9'],['0','Digit0'],['-','Minus'],['=','Equal'],['Back','Backspace',2],['Del','Delete']],
      [['Tab','Tab',1.5],['Q','KeyQ'],['W','KeyW'],['E','KeyE'],['R','KeyR'],['T','KeyT'],['Y','KeyY'],['U','KeyU'],['I','KeyI'],['O','KeyO'],['P','KeyP'],['[','BracketLeft'],[']','BracketRight'],['\\','Backslash',1.5],['PgUp','PageUp']],
      [['Caps','CapsLock',1.75],['A','KeyA'],['S','KeyS'],['D','KeyD'],['F','KeyF'],['G','KeyG'],['H','KeyH'],['J','KeyJ'],['K','KeyK'],['L','KeyL'],[';','Semicolon'],["'",'Quote'],['Enter','Enter',2.25],['PgDn','PageDown']],
      [['Shift','ShiftLeft',2.25],['Z','KeyZ'],['X','KeyX'],['C','KeyC'],['V','KeyV'],['B','KeyB'],['N','KeyN'],['M','KeyM'],[',','Comma'],['.','Period'],['/','Slash'],['Shift','ShiftRight',1.75],['↑','ArrowUp'],['End','End']],
      [['Ctrl','ControlLeft',1.25],['Win','MetaLeft',1.25],['Alt','AltLeft',1.25],['','Space',6.25],['Alt','AltRight'],['Fn','Fn'],['Ctrl','ControlRight'],['←','ArrowLeft'],['↓','ArrowDown'],['→','ArrowRight']],
    ];
    const pad = .32, gap = .07;
    let rows = '';
    L.forEach((row, ri) => {
      let cx = 0;
      row.forEach(([lab, code, w = 1]) => {
        const x = pad + cx + gap / 2, y = pad + ri + gap / 2;
        rows += `<g class="key" data-code="${code}"><rect x="${x.toFixed(3)}" y="${y.toFixed(3)}" width="${(w - gap).toFixed(3)}" height="${(1 - gap).toFixed(3)}" rx=".09"/>` +
          (lab ? `<text x="${(x + .12).toFixed(3)}" y="${(y + .3).toFixed(3)}">${lab.replace('&', '&amp;').replace('<', '&lt;')}</text>` : '') + `</g>`;
        cx += w;
      });
    });
    const W = 16 + pad * 2, H = 5 + pad * 2;
    kbdHost.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><rect class="case" x="0" y="0" width="${W}" height="${H}" rx=".42" stroke-width=".03"/>${rows}</svg>`;
    const keyByCode = new Map($$('.key', kbdHost).map(k => [k.dataset.code, k]));
    const echo = $('.kbd__echo');
    let echoText = '';
    const press = (k, ms = 160) => { k.classList.add('down'); clearTimeout(k._t); k._t = setTimeout(() => k.classList.remove('down'), ms); };
    let inView = false;
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: .25 }).observe(kbdHost);
    addEventListener('keydown', e => {
      if (!inView || e.target.closest('input, textarea, [contenteditable]')) return;
      const k = keyByCode.get(e.code); if (!k) return;
      press(k, 200);
      if (e.key.length === 1) echoText = (echoText + e.key).slice(-36);
      else if (e.code === 'Backspace') echoText = echoText.slice(0, -1);
      if (echo) echo.textContent = echoText;
    });
    kbdHost.addEventListener('pointerdown', e => {
      const k = e.target.closest('.key'); if (!k) return;
      press(k, 220);
      const t = k.querySelector('text');
      const ch = k.dataset.code === 'Space' ? ' ' : (t && t.textContent.length === 1 ? t.textContent.toLowerCase() : '');
      if (ch) echoText = (echoText + ch).slice(-36);
      if (k.dataset.code === 'Backspace') echoText = echoText.slice(0, -1);
      if (echo) echo.textContent = echoText;
    });
    // a short ripple across the board the first time it scrolls into view
    if (!reduce) {
      const once = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return; once.disconnect();
        $$('.key', kbdHost).forEach(k => {
          const b = k.querySelector('rect').getBBox();
          setTimeout(() => press(k, 260), 40 + b.x * 45 + b.y * 30);
        });
      }, { threshold: .5 });
      once.observe(kbdHost);
    }
  }

  /* ---------- copy email ---------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const status = $('.contact__status');
    try { await navigator.clipboard.writeText(b.dataset.copy); if (status) status.textContent = 'Copied. Paste it into your email.'; }
    catch (e) { location.href = 'mailto:' + b.dataset.copy; }
    setTimeout(() => { if (status) status.textContent = ''; }, 3200);
  }));
})();

/* v2: area tabs, filters, split headlines */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // home: area explorer (hover on desktop, click/keys everywhere)
  const tabs = $$('[data-area-tab]');
  if (tabs.length) {
    const show = (slug, focus) => {
      tabs.forEach(t => { const on = t.dataset.areaTab === slug; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      $$('[data-area-panel]').forEach(p => { p.hidden = p.dataset.areaPanel !== slug; });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t.dataset.areaTab));
      if (fine) t.addEventListener('pointerenter', () => show(t.dataset.areaTab));
      t.addEventListener('keydown', e => {
        const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return; e.preventDefault();
        show(tabs[(i + d + tabs.length) % tabs.length].dataset.areaTab, true);
      });
    });
  }

  // work index: filter chips
  const chips = $$('[data-filter]');
  if (chips.length) {
    chips.forEach(c => c.addEventListener('click', () => {
      const f = c.dataset.filter;
      chips.forEach(x => x.setAttribute('aria-pressed', x === c));
      $$('[data-filtered] > [data-area]').forEach(el => { el.hidden = !(f === 'all' || el.dataset.area.split(' ').includes(f)); });
    }));
  }

  // split headlines into letters that rise in
  $$('[data-split]').forEach(h => {
    const text = h.textContent; h.setAttribute('aria-label', text);
    let i = 0;
    h.innerHTML = text.split(/(\s+)/).map(w => /\s+/.test(w) ? w : `<span style="display:inline-block;white-space:nowrap" aria-hidden="true">${[...w].map(ch => `<span class="ch" style="--i:${i++}">${ch}</span>`).join('')}</span>`).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('in')));
  });
})();

/* v3: navigation, eFolio menus, version switcher, photo viewer */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // nav: solid once you scroll, tucks away on the way down, comes back on the way up
  const navEl = $('[data-nav]');
  if (navEl) {
    let last = scrollY, ticking = false;
    const update = () => {
      ticking = false;
      const y = scrollY;
      document.body.classList.toggle('is-scrolled', y > 8);
      const open = navEl.querySelector('.nav__item.is-open') || document.body.classList.contains('mnav-open');
      if (!open) document.body.classList.toggle('nav-hidden', y > 320 && y > last + 2);
      if (y < last - 2) document.body.classList.remove('nav-hidden');
      last = y;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();

    // dropdowns: hover on desktop, the caret button for keyboards and touch
    const items = $$('.nav__item.has-panel', navEl);
    const close = except => items.forEach(it => { if (it !== except) { it.classList.remove('is-open'); $('.nav__caret', it).setAttribute('aria-expanded', 'false'); } });
    items.forEach(it => {
      const btn = $('.nav__caret', it);
      let t;
      btn.addEventListener('click', e => { e.stopPropagation(); const on = !it.classList.contains('is-open'); close(it); it.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', on); });
      if (fine) {
        it.addEventListener('pointerenter', () => { clearTimeout(t); close(it); it.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); });
        it.addEventListener('pointerleave', () => { t = setTimeout(() => { it.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }, 160); });
      }
      it.addEventListener('focusout', e => { if (!it.contains(e.relatedTarget)) { it.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); } });
    });
    document.addEventListener('click', e => { if (!e.target.closest('.nav__item')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); closeM(); } });

    // phone menu
    const burger = $('.nav__burger'), m = $('#mnav');
    const closeM = () => { if (!m || m.hidden) return; m.hidden = true; burger.setAttribute('aria-expanded', 'false'); document.body.classList.remove('mnav-open'); };
    if (burger && m) {
      burger.addEventListener('click', () => {
        const on = m.hidden; m.hidden = !on; burger.setAttribute('aria-expanded', on); document.body.classList.toggle('mnav-open', on);
      });
      $$('a', m).forEach(a => a.addEventListener('click', closeM));
    }
  }

  // eFolio menu bar: one dropdown open at a time, close on outside click
  const groups = $$('.ebar__grp');
  groups.forEach(g => g.addEventListener('toggle', () => { if (g.open) groups.forEach(o => o !== g && (o.open = false)); }));
  document.addEventListener('click', e => { if (!e.target.closest('.ebar__grp')) groups.forEach(g => (g.open = false)); });
  const cur = $('.ebar__links [aria-current="page"]');
  if (cur && !cur.closest('details')) cur.scrollIntoView({ block: 'nearest', inline: 'center' });

  // version switcher (backplate designs)
  $$('[data-switch]').forEach(sw => {
    const tabs = $$('[data-switch-tab]', sw), panels = $$('[data-switch-panel]', sw);
    const show = i => { tabs.forEach((t, j) => t.setAttribute('aria-selected', i === j)); panels.forEach((p, j) => { p.hidden = i !== j; }); };
    tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
  });

  // photo viewer for the build log: click a step photo to see it large, arrows to move through the build
  const shots = $$('.step__img img');
  if (shots.length) {
    const box = document.createElement('div');
    box.className = 'lb'; box.hidden = true;
    box.innerHTML = '<button class="lb__x" type="button" aria-label="Close">Close</button><button class="lb__p" type="button" aria-label="Previous photo">←</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb__n" type="button" aria-label="Next photo">→</button>';
    document.body.appendChild(box);
    const img = $('img', box), cap = $('figcaption', box);
    let i = 0;
    const show = k => { i = (k + shots.length) % shots.length; const s = shots[i]; img.src = s.dataset.full || s.src; img.alt = s.alt; const st = s.closest('.step'); cap.textContent = `${$('.step__n', st).textContent} · ${$('h4', st).textContent}. ${$('p', st).textContent}`; };
    const open = k => { show(k); box.hidden = false; document.body.classList.add('lb-open'); $('.lb__x', box).focus(); };
    const shut = () => { box.hidden = true; document.body.classList.remove('lb-open'); shots[i].focus?.(); };
    shots.forEach((s, k) => { s.tabIndex = 0; s.setAttribute('role', 'button'); s.addEventListener('click', () => open(k)); s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(k); } }); s.closest('figure').dataset.cursor = 'View'; });
    $('.lb__x', box).addEventListener('click', shut);
    $('.lb__p', box).addEventListener('click', () => show(i - 1));
    $('.lb__n', box).addEventListener('click', () => show(i + 1));
    box.addEventListener('click', e => { if (e.target === box) shut(); });
    document.addEventListener('keydown', e => { if (box.hidden) return; if (e.key === 'Escape') shut(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  }
})();
