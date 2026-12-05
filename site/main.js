/* Vir Thakkar portfolio. Plain JavaScript, no libraries.
   Animation rules for this file: move things with transform and opacity only, run a
   requestAnimationFrame loop only while something is actually moving, and stop work
   for anything that is off screen. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const onView = (el, cb, opts) => new IntersectionObserver(([e]) => cb(e.isIntersecting, e), opts).observe(el);

  /* ---------- custom cursor (desktop only) ---------- */
  const cursor = $('.cursor');
  if (cursor && fine) {
    document.body.classList.add('has-cursor');
    const label = $('.cursor__label', cursor);
    let mx = 0, my = 0, cx = 0, cy = 0, seen = false, running = false;
    const tick = () => {
      const k = reduce ? 1 : .22;
      cx += (mx - cx) * k; cy += (my - cy) * k;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      // stop the loop once the dot has caught up with the pointer
      if (Math.abs(mx - cx) + Math.abs(my - cy) > .2) requestAnimationFrame(tick); else running = false;
    };
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      if (!seen) { seen = true; cx = mx; cy = my; cursor.classList.add('is-on'); }
      if (!running) { running = true; requestAnimationFrame(tick); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    document.addEventListener('pointerenter', () => seen && cursor.classList.add('is-on'));
    let state = '';
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor], a, button, summary, .key');
      const next = !t ? '' : t.dataset.cursor ? 'big:' + t.dataset.cursor : 'link';
      if (next === state) return; // only touch the DOM when the cursor actually changes
      state = next;
      cursor.classList.toggle('is-big', next.startsWith('big:'));
      cursor.classList.toggle('is-link', next === 'link');
      if (next.startsWith('big:')) label.textContent = next.slice(4);
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px, ${(e.clientY - r.top - r.height / 2) * .32}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- hero: the VIR mark, lit like edge-lit acrylic ----------
     A round window onto the orange fill follows the pointer. The window moves one way and
     the image inside it moves the other, both by transform, so the letters stay put and
     nothing repaints. The mark's position is measured on enter, resize and scroll only. */
  const hero = $('.hero');
  const mark = $('.hero .mark');
  if (hero) requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-drawn')));
  if (hero && mark) {
    const spot = $('.mark__spot', mark), img = $('img', spot);
    let box = null, x = 0, y = 0, s = 1, tx = 0, ty = 0, ts = 1, running = false, over = false, flood = false;
    const measure = () => { box = mark.getBoundingClientRect(); };
    const tick = () => {
      const k = reduce ? 1 : .14;
      x += (tx - x) * k; y += (ty - y) * k; s += (ts - s) * .12;
      const r = box.width * .113; // half the window
      spot.style.transform = `translate3d(${x - r}px, ${y - r}px, 0) scale(${s})`;
      // undo the window's move and scale so the fill inside lines up with the outline
      const o = (v, c) => ((s - 1) * c - (v - r)) / s;
      img.style.transform = `translate3d(${o(x, r)}px, ${o(y, r)}px, 0) scale(${1 / s})`;
      if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(ts - s) * 50 > .3) requestAnimationFrame(tick); else running = false;
    };
    const aim = e => {
      tx = e.clientX - box.left; ty = e.clientY - box.top;
      ts = tx > 0 && tx < box.width && ty > 0 && ty < box.height ? 1.18 : .76;
      if (!running) { running = true; requestAnimationFrame(tick); }
    };
    if (fine) {
      hero.addEventListener('pointerenter', e => {
        measure(); over = true;
        x = tx = e.clientX - box.left; y = ty = e.clientY - box.top;
        mark.classList.add('is-tracking'); aim(e);
      });
      hero.addEventListener('pointermove', e => { if (over) aim(e); }, { passive: true });
      hero.addEventListener('pointerleave', () => { over = false; mark.classList.remove('is-tracking'); });
      addEventListener('scroll', () => { if (over) measure(); }, { passive: true });
      addEventListener('resize', () => { if (over) measure(); });
    }
    // tap or click the mark to light it fully, again to switch it off
    $('.hero__mark').addEventListener('click', () => { flood = !flood; mark.classList.toggle('is-flood', flood); });
    // intro: one quick flash across the letters
    if (!reduce) {
      setTimeout(() => mark.classList.add('is-flood'), 1700);
      setTimeout(() => { if (!flood) mark.classList.remove('is-flood'); }, 2400);
    }
  }

  /* ---------- looping animations (the music ticker, the keyboard caret) run only while on screen ---------- */
  $$('[data-live]').forEach(el => onView(el, on => el.classList.toggle('is-live', on)));

  /* ---------- clocks ---------- */
  const clocks = $$('[data-clock]');
  if (clocks.length) {
    const fmt = new Map();
    const set = () => clocks.forEach(c => {
      try {
        if (!fmt.has(c.dataset.clock)) fmt.set(c.dataset.clock, new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: c.dataset.clock }));
        c.textContent = fmt.get(c.dataset.clock).format(new Date());
      } catch (e) {}
    });
    set(); setInterval(set, 15000);
  }

  /* ---------- reveals, and the spec rows that light up one by one ---------- */
  const revs = $$('[data-reveal]');
  if (revs.length) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    revs.forEach(r => io.observe(r));
  }
  const specRows = $$('.spec__rows li');
  if (specRows.length) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting || e.boundingClientRect.top < 0)), { rootMargin: '0px 0px -42% 0px' });
    specRows.forEach(li => io.observe(li));
  }

  /* ---------- headlines that rise in letter by letter ---------- */
  $$('[data-split]').forEach(hd => {
    const text = hd.textContent; hd.setAttribute('aria-label', text);
    let i = 0;
    hd.innerHTML = text.split(/(\s+)/).map(w => /\s+/.test(w) ? w : `<span class="word" aria-hidden="true">${[...w].map(ch => `<span class="ch" style="--i:${i++}">${ch}</span>`).join('')}</span>`).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => hd.classList.add('in')));
  });

  /* ---------- the Sports Hub screenshot tilts flat as it scrolls in ---------- */
  const device = $('.device[data-zoom]');
  if (device && !reduce) {
    let ticking = false, visible = false;
    const update = () => {
      ticking = false;
      const r = device.getBoundingClientRect();
      const e = 1 - Math.pow(1 - clamp((innerHeight - r.top) / (innerHeight * .85), 0, 1), 3);
      device.style.setProperty('--tilt', `${(1 - e) * 16}deg`);
      device.style.setProperty('--s', (.88 + e * .12).toFixed(4));
    };
    const req = () => { if (visible && !ticking) { ticking = true; requestAnimationFrame(update); } };
    onView(device, on => { visible = on; req(); });
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
  }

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
    let keys = '';
    L.forEach((row, ri) => {
      let cx = 0;
      row.forEach(([lab, code, w = 1]) => {
        const x = pad + cx + gap / 2, y = pad + ri + gap / 2;
        keys += `<g class="key" data-code="${code}" data-x="${x.toFixed(2)}" data-y="${y.toFixed(2)}"><rect x="${x.toFixed(3)}" y="${y.toFixed(3)}" width="${(w - gap).toFixed(3)}" height="${(1 - gap).toFixed(3)}" rx=".09"/>` +
          (lab ? `<text x="${(x + .12).toFixed(3)}" y="${(y + .3).toFixed(3)}">${lab.replace('&', '&amp;').replace('<', '&lt;')}</text>` : '') + '</g>';
        cx += w;
      });
    });
    const W = 16 + pad * 2, H = 5 + pad * 2;
    kbdHost.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><rect class="case" x="0" y="0" width="${W}" height="${H}" rx=".42" stroke-width=".03"/>${keys}</svg>`;
    const keyEls = $$('.key', kbdHost);
    const byCode = new Map(keyEls.map(k => [k.dataset.code, k]));
    const echo = $('.kbd__echo');
    let typed = '', inView = false;
    const press = (k, ms = 160) => { k.classList.add('down'); clearTimeout(k._t); k._t = setTimeout(() => k.classList.remove('down'), ms); };
    const type = (ch, back) => { typed = back ? typed.slice(0, -1) : (typed + ch).slice(-36); if (echo) echo.textContent = typed; };
    onView(kbdHost, on => { inView = on; }, { threshold: .25 });
    addEventListener('keydown', e => {
      if (!inView || e.target.closest('input, textarea, [contenteditable]')) return;
      const k = byCode.get(e.code); if (!k) return;
      press(k, 200);
      if (e.key.length === 1) type(e.key); else if (e.code === 'Backspace') type('', true);
    });
    kbdHost.addEventListener('pointerdown', e => {
      const k = e.target.closest('.key'); if (!k) return;
      press(k, 220);
      const t = k.querySelector('text');
      if (k.dataset.code === 'Backspace') type('', true);
      else if (k.dataset.code === 'Space') type(' ');
      else if (t && t.textContent.length === 1) type(t.textContent.toLowerCase());
    });
    // a short ripple across the board the first time it scrolls into view
    if (!reduce) {
      const once = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return; once.disconnect();
        keyEls.forEach(k => setTimeout(() => press(k, 260), 40 + k.dataset.x * 45 + k.dataset.y * 30));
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

  /* ---------- work index: filter chips ---------- */
  const chips = $$('[data-filter]');
  chips.forEach(c => c.addEventListener('click', () => {
    const f = c.dataset.filter;
    chips.forEach(x => x.setAttribute('aria-pressed', x === c));
    $$('[data-filtered] > [data-area]').forEach(el => { el.hidden = !(f === 'all' || el.dataset.area.split(' ').includes(f)); });
  }));

  /* ---------- nav: solid once you scroll, hides on the way down, returns on the way up ---------- */
  const navEl = $('[data-nav]');
  if (navEl) {
    let last = scrollY, ticking = false;
    const update = () => {
      ticking = false;
      const y = scrollY, b = document.body.classList;
      b.toggle('is-scrolled', y > 8);
      const open = navEl.querySelector('.nav__item.is-open') || b.contains('mnav-open');
      if (!open) b.toggle('nav-hidden', y > 320 && y > last + 2);
      if (y < last - 2) b.remove('nav-hidden');
      last = y;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();

    // dropdowns: hover on desktop, the caret button for keyboards and touch
    const items = $$('.nav__item.has-panel', navEl);
    const setOpen = (it, on) => { it.classList.toggle('is-open', on); $('.nav__caret', it).setAttribute('aria-expanded', on); };
    const closeAll = except => items.forEach(it => it !== except && setOpen(it, false));
    items.forEach(it => {
      let t;
      $('.nav__caret', it).addEventListener('click', e => { e.stopPropagation(); const on = !it.classList.contains('is-open'); closeAll(it); setOpen(it, on); });
      if (fine) {
        it.addEventListener('pointerenter', () => { clearTimeout(t); closeAll(it); setOpen(it, true); });
        it.addEventListener('pointerleave', () => { t = setTimeout(() => setOpen(it, false), 160); });
      }
      it.addEventListener('focusout', e => { if (!it.contains(e.relatedTarget)) setOpen(it, false); });
    });
    document.addEventListener('click', e => { if (!e.target.closest('.nav__item')) closeAll(); });

    // phone menu
    const burger = $('.nav__burger'), m = $('#mnav');
    const closeM = () => { if (!m || m.hidden) return; m.hidden = true; burger.setAttribute('aria-expanded', 'false'); document.body.classList.remove('mnav-open'); };
    if (burger && m) {
      burger.addEventListener('click', () => { const on = m.hidden; m.hidden = !on; burger.setAttribute('aria-expanded', on); document.body.classList.toggle('mnav-open', on); });
      $$('a', m).forEach(a => a.addEventListener('click', closeM));
    }
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeAll(); closeM(); } });
  }

  /* ---------- class pages: the dark menu bar ---------- */
  const groups = $$('.ebar__grp');
  groups.forEach(g => g.addEventListener('toggle', () => { if (g.open) groups.forEach(o => o !== g && (o.open = false)); }));
  if (groups.length) document.addEventListener('click', e => { if (!e.target.closest('.ebar__grp')) groups.forEach(g => (g.open = false)); });
  const cur = $('.ebar__links [aria-current="page"]');
  if (cur && !cur.closest('details')) cur.scrollIntoView({ block: 'nearest', inline: 'center' });

  /* ---------- version switcher (backplate designs) ---------- */
  $$('[data-switch]').forEach(sw => {
    const tabs = $$('[data-switch-tab]', sw), panels = $$('[data-switch-panel]', sw);
    tabs.forEach((t, i) => t.addEventListener('click', () => {
      tabs.forEach((x, j) => x.setAttribute('aria-selected', i === j));
      panels.forEach((p, j) => { p.hidden = i !== j; });
    }));
  });

  /* ---------- build log: click a step photo to see it large, arrows to move through the build ---------- */
  const shots = $$('.step__img img');
  if (shots.length) {
    const box = document.createElement('div');
    box.className = 'lb'; box.hidden = true;
    box.innerHTML = '<button class="lb__x" type="button" aria-label="Close">Close</button><button class="lb__p" type="button" aria-label="Previous photo">←</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb__n" type="button" aria-label="Next photo">→</button>';
    document.body.appendChild(box);
    const img = $('img', box), cap = $('figcaption', box);
    let i = 0;
    const show = k => {
      i = (k + shots.length) % shots.length;
      const s = shots[i], st = s.closest('.step');
      img.src = s.dataset.full || s.src; img.alt = s.alt;
      cap.textContent = `${$('.step__n', st).textContent} · ${$('h4', st).textContent}. ${$('p', st).textContent}`;
    };
    const open = k => { show(k); box.hidden = false; document.body.classList.add('lb-open'); $('.lb__x', box).focus(); };
    const shut = () => { box.hidden = true; document.body.classList.remove('lb-open'); shots[i].focus(); };
    shots.forEach((s, k) => {
      s.tabIndex = 0; s.setAttribute('role', 'button');
      s.addEventListener('click', () => open(k));
      s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(k); } });
      s.closest('figure').dataset.cursor = 'View';
    });
    $('.lb__x', box).addEventListener('click', shut);
    $('.lb__p', box).addEventListener('click', () => show(i - 1));
    $('.lb__n', box).addEventListener('click', () => show(i + 1));
    box.addEventListener('click', e => { if (e.target === box) shut(); });
    document.addEventListener('keydown', e => {
      if (box.hidden) return;
      if (e.key === 'Escape') shut();
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
  }
})();
