// ENGR 2 deck: arrow keys, click, swipe or scroll to move; N shows speaker notes; F goes full screen.
(() => {
  const deck = document.getElementById('deck');
  const slides = [...deck.querySelectorAll('.dk-s')];
  const bar = document.querySelector('.dk-bar i'), nEl = document.querySelector('[data-n]'), tEl = document.querySelector('[data-t]');
  const help = document.querySelector('.dk-help'), panel = document.querySelector('.dk-notepanel');
  const nt = panel.querySelector('[data-nt]'), np = panel.querySelector('[data-np]'), timer = panel.querySelector('[data-timer]');
  tEl.textContent = slides.length;

  // one staggered build per slide: the main blocks get a class and an index
  const BUILD = '.dk-title__txt, .dk-h, .dk-meta, .dk-what, .dk-proj__txt h3, .dk-proj__txt p:not(.dk-meta):not(.dk-what), .dk-proj__a, .dk-proj__b, .dk-track__items li, .dk-why > div, .dk-final__3d, .dk-gantt, .dk-numbers, .dk-results__shots figure, .dk-chain span, .dk-chain b, .dk-learn__txt p, .dk-foot';
  slides.forEach(s => s.querySelectorAll(BUILD).forEach((el, i) => { el.classList.add('bld'); el.style.setProperty('--i', i); }));

  let cur = 0, t0 = 0;
  const go = i => { i = Math.max(0, Math.min(slides.length - 1, i)); deck.scrollTo({ left: slides[i].offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const setCur = i => {
    cur = i; nEl.textContent = i + 1; bar.style.width = ((i + 1) / slides.length * 100) + '%';
    const s = slides[i]; nt.textContent = s.dataset.title || ''; np.textContent = (s.querySelector('.dk-notes') || {}).textContent || '';
    history.replaceState(null, '', '#' + (i + 1));
    if (s.classList.contains('dk-final') && !s.dataset.exploded) {
      s.dataset.exploded = '1';
      setTimeout(() => { const b = s.querySelector('[data-explode="1"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }, 1400);
    }
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('on'); setCur(slides.indexOf(e.target)); }
  }), { root: deck, threshold: .6 });
  slides.forEach(s => io.observe(s));

  const start = () => { if (!t0) t0 = performance.now(); help.classList.add('gone'); };
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); start(); go(cur + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); go(cur - 1); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(slides.length - 1);
    else if (k === 'n' || k === 'N') { panel.hidden = !panel.hidden; start(); }
    else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); }
  });
  deck.addEventListener('click', e => {
    if (e.target.closest('button, a, .kb-3d, .dk-notepanel')) return;
    start(); go(cur + (e.clientX < innerWidth / 3 ? -1 : 1));
  });
  let wheelLock = 0;
  deck.addEventListener('wheel', e => {
    if (e.target.closest('.kb-3d')) return;
    if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    e.preventDefault(); const now = performance.now(); if (now - wheelLock < 700 || Math.abs(e.deltaY) < 8) return;
    wheelLock = now; go(cur + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });
  addEventListener('resize', () => deck.scrollTo({ left: slides[cur].offsetLeft }));
  setInterval(() => { if (!t0) return; const s = Math.floor((performance.now() - t0) / 1000); timer.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · aim for 8:00`; }, 500);

  const h = parseInt(location.hash.slice(1), 10);
  if (h > 1) requestAnimationFrame(() => deck.scrollTo({ left: slides[Math.min(h, slides.length) - 1].offsetLeft }));
  deck.focus({ preventScroll: true });
  setTimeout(() => help.classList.add('gone'), 6000);
})();
