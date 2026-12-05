// Builds the static site into ../site from the files in src/.
// Run from the repo root:  node src/build.mjs
// No dependencies. Content lives in src/content/*.mjs, the home page in src/index.html, About in src/about.html.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { projects, small, moved } from './content/projects.mjs';
import { roles, education, logoOrder } from './content/roles.mjs';
import { benchBlocks, musicBlocks } from './content/about.mjs';
import { engr2 } from './content/efolio2.mjs';
import { engr110 } from './content/efolio110.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, '..', 'site');
const read = f => readFileSync(join(here, f), 'utf8');
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fusionPath = join(here, 'content', 'fusion.json');
const fusion = existsSync(fusionPath) ? JSON.parse(readFileSync(fusionPath, 'utf8')) : null;
const efolios = [engr2, engr110];

const markSolid = read('mark-paths.svg').trim();
const YEAR = new Date().getFullYear();

const asset = (root, p) => `${root}assets/${p}`;
const smallOf = p => { if (!p) return p; if (p.endsWith('-sm.jpg')) return p; const s = p.replace(/\.jpg$/, '-sm.jpg'); return existsSync(join(site, 'assets', s)) ? s : p; };
const logoMark = (root, r, cls = 'logo') => r.logo
  ? `<span class="${cls}" style="--logo:url('${root}assets/logos/${r.logo}.png')" role="img" aria-label="${esc(r.org || r.school)}"></span>`
  : `<span class="${cls} ${cls}--text" aria-label="${esc(r.org)}">${esc(r.logoText || r.org)}</span>`;
const efHref = (root, ef, slug) => slug.startsWith('../') ? root + slug.replace(/^(\.\.\/)+/, '') : `${root}efolio/${ef.key}/${slug}.html`;

/* ------------------------------------------------------------------ chrome */
const featured = [
  ['experience/ideaforge.html', 'Battery interface, ideaForge', 'Engineer · Fusion 360'],
  ['experience/hit-95.html', 'Rebrand and website, HIT 95 FM', 'Brand · research to launch'],
  ['work/sports-hub.html', 'KSCU Sports Hub', 'Media · live data platform'],
  ['work/epoguard.html', 'ePoGuard', 'Edge-AI camera · team of five'],
  ['work/bakeneko65.html', 'Bombayneko65', 'Keyboard build'],
];
// Class Documentation: Maker Lab Projects (ENGR 2) by week, then the ePoGuard Design Log (ENGR 110).
const wkLink = (root, ef, [s, l, , wk]) => `<a href="${efHref(root, ef, s)}">${wk ? `<span class="wk">${esc(wk)}</span>` : ''}${esc(l)}</a>`;
const e110Pages = [['index', 'Overview'], ['project', 'The project'], ['partner', 'Community partner'], ['team', 'Team']];
const e110Weeks = root => `<span class="wkrow">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<a href="${efHref(root, engr110, `week-${n}`)}" aria-label="Week ${n}">${n}</a>`).join('')}</span>`;
const classPanel = root => `<div class="nav__panel nav__panel--ef nav__panel--class">
      <a class="nav__ef-head" href="${root}class/index.html"><b>Class Documentation</b><span>Week-by-week records from two design courses at Santa Clara.</span></a>
      <div class="nav__cols">
        <ul class="nav__col nav__col--wk"><li class="nav__col-h">Maker Lab Projects · ENGR 2</li>${engr2.menu.map(m => `<li>${wkLink(root, engr2, m)}</li>`).join('')}</ul>
        <ul class="nav__col nav__col--wk"><li class="nav__col-h">ePoGuard Design Log · ENGR 110</li>${e110Pages.map(m => `<li>${wkLink(root, engr110, m)}</li>`).join('')}<li class="nav__wk"><span class="wk">Weeks</span>${e110Weeks(root)}</li></ul>
      </div>
    </div>`;
const nav = (root, active = '') => {
  const item = (key, href, label, panel) => `<div class="nav__item${panel ? ' has-panel' : ''}"${active === key ? ' data-active' : ''}>
    <a class="nav__top" href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>${panel ? `<button class="nav__caret" type="button" aria-expanded="false" aria-label="Open the ${esc(label)} menu"></button>${panel}` : ''}
  </div>`;
  const workPanel = `<div class="nav__panel"><ul class="nav__list">${featured.map(([h, t, s]) => `<li><a href="${root}${h}"><b>${esc(t)}</b><span>${esc(s)}</span></a></li>`).join('')}<li class="nav__all"><a href="${root}work/index.html">All work →</a></li></ul></div>`;
  const expPanel = `<div class="nav__panel"><ul class="nav__list nav__list--logos">${roles.map(r => `<li><a href="${root}${r.page ? `experience/${r.slug}.html` : 'experience/index.html'}">${logoMark(root, r, 'nav__logo')}<span><b>${esc(r.org)}</b><span>${esc(r.role)}</span></span></a></li>`).join('')}<li class="nav__all"><a href="${root}experience/index.html">All experience →</a></li></ul></div>`;
  return `<header class="nav" data-nav>
  <a class="nav__mark" href="${root}index.html#top" aria-label="Vir Thakkar, home"><svg viewBox="0 0 300.674 110" aria-hidden="true"><g fill-rule="evenodd">${markSolid}</g></svg><span>Vir Thakkar</span></a>
  <nav class="nav__links" aria-label="Main">
    ${item('work', `${root}work/index.html`, 'Work', workPanel)}
    ${item('experience', `${root}experience/index.html`, 'Experience', expPanel)}
    ${item('about', `${root}about.html`, 'About')}
    ${item('class', `${root}class/index.html`, 'Class Documentation', classPanel(root))}
    <a class="nav__cv" href="${root}assets/Vir_Thakkar_Resume.pdf">Résumé</a>
  </nav>
  <button class="nav__burger" type="button" aria-expanded="false" aria-controls="mnav"><span>Menu</span><i aria-hidden="true"></i></button>
</header>
<div class="mnav" id="mnav" hidden>
  <div class="mnav__inner">
    <details open><summary>Work</summary><ul>${featured.map(([h, t]) => `<li><a href="${root}${h}">${esc(t)}</a></li>`).join('')}<li><a href="${root}work/index.html">All work</a></li></ul></details>
    <details><summary>Experience</summary><ul>${roles.map(r => `<li><a href="${root}${r.page ? `experience/${r.slug}.html` : 'experience/index.html'}">${esc(r.org)}</a></li>`).join('')}</ul></details>
    <a class="mnav__link" href="${root}about.html">About</a>
    <details><summary>Class Documentation</summary><ul><li><a href="${root}class/index.html">All class documentation</a></li><li class="mnav__grp">Maker Lab Projects<ul>${engr2.menu.map(m => `<li>${wkLink(root, engr2, m)}</li>`).join('')}</ul></li><li class="mnav__grp">ePoGuard Design Log<ul>${e110Pages.map(m => `<li>${wkLink(root, engr110, m)}</li>`).join('')}<li class="mnav__wk">${e110Weeks(root)}</li></ul></li></ul></details>
    <a class="mnav__link" href="${root}assets/Vir_Thakkar_Resume.pdf">Résumé</a>
    <a class="mnav__link" href="mailto:vthakkar@scu.edu">vthakkar@scu.edu</a>
  </div>
</div>`;
};

const footer = root => `<footer class="foot">
  <span>© ${YEAR} Vir Thakkar · Santa Clara and Mumbai</span>
  <span><a href="mailto:vthakkar@scu.edu">vthakkar@scu.edu</a> · <a href="https://www.linkedin.com/in/virthakkar" target="_blank" rel="noopener">LinkedIn</a> · <a href="${root}assets/Vir_Thakkar_Resume.pdf">Résumé</a> · <a href="${root}class/index.html">Class documentation</a></span>
</footer>`;

const importmap = root => `<script type="importmap">{"imports":{"three":"${root}assets/vendor/three/three.module.min.js","three/addons/":"${root}assets/vendor/three/addons/"}}</script>`;

const shell = ({ root, title, desc, og, bodyClass = 'case', active = '', main, viewer = false, sub = '' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${og || root + 'assets/img/og.jpg'}">
<meta name="theme-color" content="#F4F1EA">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${root}assets/fonts/archivo-wdth.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}styles.css">
<script>document.documentElement.classList.add('js')</script>
${viewer ? importmap(root) : ''}
</head>
<body class="${bodyClass}${sub ? ' has-sub' : ''}">
<a class="skip" href="#main">Skip to content</a>
${nav(root, active)}
${sub}
<main id="main">
${main}
</main>
${footer(root)}
<div class="cursor" aria-hidden="true"><span class="cursor__label"></span></div>
<script src="${root}main.js" defer></script>
${viewer ? `<script type="module" src="${root}viewer.js"></script>` : ''}
</body>
</html>
`;

/* ------------------------------------------------------------------ eFolio menu bar (cloned from the Wix menus) */
function efBar(root, ef, current) {
  const link = (s, l, wk) => { const on = s === current; return `<a href="${efHref(root, ef, s)}"${on ? ' aria-current="page"' : ''}>${wk ? `<span class="wk">${esc(wk)}</span>` : ''}${esc(l)}</a>`; };
  const items = ef.menu.map(([s, l, sub, wk]) => {
    if (!sub) return link(s, l, wk);
    const on = sub.some(([x]) => x === current);
    return `<details class="ebar__grp${on ? ' is-on' : ''}"><summary>${esc(l)}</summary><div class="ebar__menu">${sub.map(([x, y]) => link(x, y)).join('')}</div></details>`;
  }).join('');
  return `<div class="ebar" aria-label="${esc(ef.title)} menu"><div class="ebar__in"><span class="ebar__path"><a class="ebar__crumb" href="${root}class/index.html">Class Documentation</a><span class="ebar__sep" aria-hidden="true">/</span><a class="ebar__title" href="${efHref(root, ef, 'index')}">${esc(ef.title)}</a></span><nav class="ebar__links">${items}</nav></div></div>`;
}
const efFlat = ef => { const out = []; ef.menu.forEach(([s, l, sub]) => { if (sub) sub.forEach(([x, y]) => !out.some(o => o[0] === x) && out.push([x, y])); else if (!out.some(o => o[0] === s)) out.push([s, l]); }); return out; };

/* ------------------------------------------------------------------ blocks */
const viewerEl = (root, v, cls = '') => `<div class="viewer ${cls}" data-viewer='${esc(JSON.stringify(v.models))}' data-root="${root}assets/" data-hint="${esc(v.hint || 'Drag to turn. Click a part.')}" tabindex="0" role="img" aria-label="${esc(v.aria || 'Interactive 3D models: ' + v.models.map(m => m.label).join(', '))}">
  <p class="viewer__label" aria-hidden="true">${esc(v.hint || 'Drag to turn. Click a part.')}</p>
  ${v.caption ? `<p class="viewer__cap">${esc(v.caption)}</p>` : ''}
</div>`;

const gallery = (root, items) => `<div class="cs-gallery">${items.map(g => `<figure class="${g.w || 'w6'}" data-reveal><div class="im"><img src="${asset(root, g.w === 'w4' ? smallOf(g.src) : g.src)}" alt="${esc(g.alt)}" loading="lazy"></div>${g.cap ? `<figcaption>${esc(g.cap)}</figcaption>` : ''}</figure>`).join('')}</div>`;

function buildLog(root, b) {
  let n = 0;
  const phases = b.phases.map(ph => `<li class="phase">
    <div class="phase__rail"><span class="phase__when">${esc(ph.when)}</span><span class="phase__where">${esc(ph.where)}</span></div>
    <div class="phase__body">
      <h3 class="phase__title">${esc(ph.title)}</h3>
      ${ph.intro ? `<p class="phase__intro">${esc(ph.intro)}</p>` : ''}
      <ol class="steps">${ph.steps.map(st => { n++; return `<li class="step" data-reveal><figure class="step__img"><img src="${asset(root, smallOf(st.img))}" data-full="${asset(root, st.img)}" alt="${esc(st.alt)}" loading="lazy"></figure><div class="step__txt"><span class="step__n">${String(n).padStart(2, '0')}</span><h4>${esc(st.title)}</h4><p>${esc(st.text)}</p></div></li>`; }).join('')}</ol>
    </div>
  </li>`).join('');
  return `</div><section class="build" aria-labelledby="build-h"><header class="section-head section-head--tight"><h2 id="build-h" class="display display--md">${esc(b.h)}</h2>${b.intro ? `<p class="section-head__note">${esc(b.intro)}</p>` : ''}</header><ol class="build__phases">${phases}</ol></section><div class="cs-body">`;
}

const versions = (root, b) => `</div><section class="vsw" data-switch aria-labelledby="vsw-h">
  <header class="section-head section-head--tight"><h2 id="vsw-h" class="display display--md">${esc(b.h)}</h2>${b.intro ? `<p class="section-head__note">${esc(b.intro)}</p>` : ''}</header>
  <div class="vsw__tabs" role="tablist">${b.items.map((it, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-switch-tab="${i}"><span class="vsw__n">${String(i + 1).padStart(2, '0')}</span>${esc(it.label)}</button>`).join('')}</div>
  <div class="vsw__stage">${b.items.map((it, i) => `<figure class="vsw__fig" data-switch-panel="${i}"${i ? ' hidden' : ''}><div class="vsw__art"><img src="${asset(root, it.src)}" alt="${esc(it.label)} version of the backplate design" loading="lazy"></div><figcaption>${esc(it.cap)}</figcaption></figure>`).join('')}</div>
</section><div class="cs-body">`;

const logTable = b => `<section class="cs-sec"><h2>${esc(b.h || 'Activity log')}</h2><div class="txt"><table class="cs-settings cs-log"><thead><tr><th scope="col">Date</th><th scope="col">Activity</th><th scope="col">Time</th></tr></thead><tbody>${b.rows.map(([d, a, t]) => `<tr><td>${esc(d)}</td><td>${esc(a)}</td><td>${esc(t)}</td></tr>`).join('')}</tbody></table></div></section>`;

function renderBlocks(root, blocks) {
  return blocks.map(b => {
    switch (b.type) {
      case 'text': return `<section class="cs-sec"><h2>${esc(b.h)}</h2><div class="txt">${b.p.map(t => `<p>${t}</p>`).join('')}</div></section>`;
      case 'settings': return `<section class="cs-sec"><h2>${esc(b.h || 'Settings')}</h2><div class="txt"><table class="cs-settings"><tbody>${b.rows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table></div></section>`;
      case 'log': return logTable(b);
      case 'gallery': return `</div>${gallery(root, b.items)}<div class="cs-body">`;
      case 'facts': return `<ul class="bigfacts">${b.items.map(([n, l]) => `<li data-reveal><b>${esc(n)}</b><span>${esc(l)}</span></li>`).join('')}</ul>`;
      case 'timeline': return `<section class="cs-sec"><h2>${esc(b.h)}</h2><ol class="tl">${b.items.map(i => `<li data-reveal><span class="tl__when">${esc(i.when)}</span><div><h3>${esc(i.title)}</h3><p>${i.text}</p></div></li>`).join('')}</ol></section>`;
      case 'spec': return `</div><section class="scene scene--dark cs-spec"><div class="spec" data-spec><p class="spec__caption">${esc(b.caption)}</p><ol class="spec__rows">${b.rows.map(([k, v]) => `<li><span class="spec__k">${esc(k)}</span><span class="spec__v">${esc(v)}</span></li>`).join('')}</ol></div></section><div class="cs-body">`;
      case 'viewer': return `</div><section class="cs-viewer">${viewerEl(root, b)}</section><div class="cs-body">`;
      case 'build': return buildLog(root, b);
      case 'versions': return versions(root, b);
      case 'html': return b.html;
      case 'tools': return `<section class="cs-sec"><h2>${esc(b.h || 'Tools')}</h2><div class="txt"><dl class="tools">${b.items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></section>`;
      case 'concepts': return `</div><section class="concepts" aria-label="${esc(b.h)}"><div class="blk__head"><h2>${esc(b.h)}</h2>${b.intro ? `<p>${esc(b.intro)}</p>` : ''}</div><ol class="concepts__row">${b.items.map(it => `<li class="concept" data-reveal><span class="concept__tag">${esc(it.tag)}</span><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join('')}</ol></section><div class="cs-body">`;
      case 'flow': return `</div><section class="flow" aria-label="${esc(b.h)}"><div class="blk__head"><h2>${esc(b.h)}</h2></div><ol class="flow__row">${b.items.map(([k, v], i) => `<li class="flow__step" data-reveal style="--i:${i}"><span class="flow__n">${String(i + 1).padStart(2, '0')}</span><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join('')}</ol></section><div class="cs-body">`;
      default: return '';
    }
  }).join('\n');
}

const metaDl = meta => meta?.length ? `<dl class="cs-meta">${meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '';
const statusChip = s => s ? `<span class="cs-status"><span class="dot dot--wip" aria-hidden="true"></span>${esc(s)}</span>` : '';
const hasViewer = blocks => blocks.some(b => b.type === 'viewer');

/* ------------------------------------------------------------------ fusion (ideaForge) */
function fusionBlocks() {
  if (!fusion || !fusion.models?.length) return [];
  const out = [];
  out.push({ type: 'viewer', models: fusion.models, hint: 'Drag to turn. Click a part to bring it forward.', caption: 'Models from my Fusion hub, for viewing only.' });
  if (fusion.versions?.length) out.push({ type: 'html', html: `</div><section class="versions"><header class="section-head section-head--tight"><h2 class="display display--md">Every save</h2><p class="section-head__note">Each frame is a saved version from Fusion, oldest first. Scroll sideways through them.</p></header><div class="versions__track">${fusion.versions.map(v => `<figure><img src="../assets/${v.src}" alt="${esc(v.alt || v.label)}" loading="lazy"><figcaption>${esc(v.label)}</figcaption></figure>`).join('')}</div></section><div class="cs-body">` });
  if (fusion.timeline?.length) out.push({ type: 'timeline', h: 'The process, from the timeline', items: fusion.timeline });
  return out;
}

/* ------------------------------------------------------------------ pages */
const nextOf = (list, i) => list[(i + 1) % list.length];
const summaryBox = rows => `<aside class="cs-summary" aria-label="At a glance" data-reveal><p class="cs-summary__h">At a glance</p><dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></aside>`;
const pageHero = ({ title, lede, meta, summary, kicker, status, link, back, backHref, logo }) => `<header class="cs-hero">
  ${back ? `<a class="cs-back" href="${backHref}">← ${esc(back)}</a>` : ''}
  ${logo || ''}
  ${kicker ? `<p class="cs-kicker">${kicker}</p>` : ''}
  <h1 class="cs-title${Math.max(...String(title).split(/\s+/).map(w => w.length)) > 9 ? ' cs-title--long' : ''}" data-split>${esc(title)}</h1>
  ${statusChip(status)}
  <p class="cs-lede">${lede}</p>
  ${summary ? summaryBox(summary) : metaDl(meta)}
  ${link ? `<div><a class="link-arrow link-arrow--out" href="${link[1]}" target="_blank" rel="noopener" data-cursor="Open">${esc(link[0])}</a></div>` : ''}
</header>`;
const coverFig = (root, c, name) => c ? `<figure class="cs-cover${c.contain ? ' cs-cover--contain' : ''}"><img src="${asset(root, c.src)}" alt="${esc(c.alt)}"${name ? ` style="view-transition-name: ${name}"` : ''}></figure>` : '';

for (const d of ['work', 'experience', 'areas', 'class', 'efolio/engr2', 'efolio/engr110']) mkdirSync(join(site, d), { recursive: true });

// featured project pages
projects.forEach((p, i) => {
  const R = '../', n = nextOf(projects, i);
  const vh = p.viewerHero ? `<section class="cs-viewer cs-viewer--hero">${viewerEl(R, p.viewerHero, 'viewer--hero')}</section>` : '';
  const sub = '';
  const main = `${pageHero({ ...p, back: 'All work', backHref: R + 'work/index.html' })}
${vh}${coverFig(R, p.cover, p.slug)}
<div class="cs-body">
${renderBlocks(R, p.blocks)}
</div>
<a class="cs-next" href="${n.slug}.html" data-cursor="Next"><small>Next project</small><span>${esc(n.title)} →</span></a>`;
  writeFileSync(join(site, 'work', `${p.slug}.html`), shell({ root: R, title: `${p.title} · Vir Thakkar`, desc: p.lede, og: p.cover ? asset(R, p.cover.src) : '', active: 'work', main, sub, viewer: !!p.viewerHero || hasViewer(p.blocks) }));
});

// eFolio pages
efolios.forEach(ef => {
  const R = '../../';
  const flat = efFlat(ef);
  ef.pages.forEach(pg => {
    // The ENGR 2 final page is written by hand (3D viewer, charts), so the build leaves it alone.
    if (ef.key === 'engr2' && pg.slug === 'final') return;
    const idx = flat.findIndex(f => f[0] === pg.slug);
    const prev = idx > 0 ? flat[idx - 1] : null, next = idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null;
    const cards = pg.cards ? `<section class="efcards"><div class="efcards__grid">${(ef.key === 'engr2'
      ? ef.pages.filter(x => x.card).map(x => ({ href: `${x.slug}.html`, t: x.title, l: x.card.line, img: x.card.src, alt: x.card.alt, k: x.week }))
      : ef.pages.filter(x => x.slug !== 'index').map(x => ({ href: `${x.slug}.html`, t: x.title, l: x.when || x.lede, k: x.group || 'Page' })))
      .map(c => `<a class="efcard${c.img ? '' : ' efcard--text'}" href="${c.href}" data-cursor="Open" data-reveal>${c.img ? `<div class="efcard__img"><img src="${asset(R, smallOf(c.img))}" alt="${esc(c.alt)}" loading="lazy"></div>` : ''}<span class="efcard__k">${esc(c.k)}</span><h3>${esc(c.t)}</h3><p>${esc(c.l)}</p></a>`).join('')}</div></section>` : '';
    const kicker = `<a href="${R}class/index.html">Class Documentation</a> / ${pg.slug === 'index' ? `${esc(ef.course)}, Fall 2026` : `<a href="index.html">${esc(ef.title)}</a>${pg.week ? ` · ${esc(pg.week)}` : ''}`}`;
    const main = `${pageHero({ title: pg.title, kicker, lede: esc(pg.lede), meta: pg.meta || (pg.when ? [['When', pg.when], ['Course', `${ef.course}, Fall 2026`]] : null), status: pg.status })}
${coverFig(R, pg.cover)}
${cards}
<div class="cs-body">
${renderBlocks(R, pg.blocks)}
</div>
<nav class="efpager" aria-label="Previous and next page">
  ${prev ? `<a href="${efHref(R, ef, prev[0])}" data-cursor="Back"><small>Previous</small><span>← ${esc(prev[1])}</span></a>` : '<span></span>'}
  ${next ? `<a href="${efHref(R, ef, next[0])}" data-cursor="Next"><small>Next</small><span>${esc(next[1])} →</span></a>` : `<a href="${R}class/index.html"><small>Done</small><span>Back to Class Documentation →</span></a>`}
</nav>`;
    writeFileSync(join(site, 'efolio', ef.key, `${pg.slug}.html`), shell({ root: R, title: `${pg.title === ef.title ? pg.title : `${pg.title} · ${ef.title}`} · Vir Thakkar`, desc: pg.lede, active: 'class', main, sub: efBar(R, ef, pg.slug), viewer: hasViewer(pg.blocks), bodyClass: `case ef-${ef.key}` }));
  });
});

// experience pages
const rolePages = roles.filter(r => r.page);
rolePages.forEach((r, i) => {
  const R = '../', n = nextOf(rolePages, i);
  let blocks = r.blocks.slice();
  if (r.fusion) { const fb = fusionBlocks(); blocks = [...blocks.slice(0, 2), ...fb, ...blocks.slice(2)]; }
  const main = `${pageHero({ title: r.org, lede: esc(r.lede), summary: r.summary, meta: [['Role', r.role], ['Where', r.place], ['When', r.when]], back: 'All experience', backHref: R + 'experience/index.html', logo: `<div class="cs-logo">${logoMark(R, r)}</div>` })}
${coverFig(R, r.cover)}
<div class="cs-body">
${renderBlocks(R, blocks)}
</div>
<a class="cs-next" href="${n.slug}.html" data-cursor="Next"><small>Next</small><span>${esc(n.org)} →</span></a>`;
  writeFileSync(join(site, 'experience', `${r.slug}.html`), shell({ root: R, title: `${r.org} · Vir Thakkar`, desc: r.lede, active: 'experience', main, viewer: hasViewer(blocks) }));
});

const expRows = (root, linkBase) => `<ol class="xlist">${roles.map(r => {
  const href = r.page ? `${linkBase}${r.slug}.html` : null;
  const inner = `${logoMark(root, r, 'xrow__logo')}<span class="xrow__main"><span class="xrow__org">${esc(r.org)}</span><span class="xrow__role">${esc(r.role)} · ${esc(r.place)}</span><span class="xrow__line">${esc(r.line)}</span></span><span class="xrow__when">${esc(r.when)}</span>${href ? '<span class="xrow__go" aria-hidden="true">→</span>' : '<span></span>'}${r.card ? `<img class="xrow__peek" src="${asset(root, smallOf(r.card))}" alt="" loading="lazy">` : ''}`;
  return `<li class="xrow${href ? '' : ' xrow--static'}" data-reveal>${href ? `<a href="${href}" data-cursor="Open">${inner}</a>` : `<div>${inner}</div>`}</li>`;
}).join('')}</ol>`;
const eduRow = root => `<div class="edu" data-reveal>${logoMark(root, education, 'edu__logo')}<div><b>${esc(education.degree)}</b><span>${esc(education.minor)}</span></div><span class="edu__when">${esc(education.when)}</span></div>`;

{
  const R = '../';
  const main = `<header class="cs-hero"><h1 class="cs-title" data-split>Experience</h1><p class="cs-lede">Two roles on campus now, and five internships in Mumbai and New Delhi, from hardware in Mumbai to a record label.</p></header>
<div class="xwrap">${eduRow(R)}${expRows(R, '')}</div>`;
  writeFileSync(join(site, 'experience', 'index.html'), shell({ root: R, title: 'Experience · Vir Thakkar', desc: 'Internships at ideaForge, Condé Nast India, Alcove Designs, HIT 95 FM and Sony Music India, and campus roles at KSCU and SCU Gaming & Esports.', active: 'experience', main }));
}

// work index: the four featured projects, CAD practice, then smaller builds. Class work lives under Class Documentation.
const tagOf = { epoguard: 'Team project · edge AI', bakeneko65: 'Solo build', 'sports-hub': 'Media · live product', 'cad-studies': 'CAD practice' };
const byP = slug => projects.find(p => p.slug === slug);
const workItems = [
  { href: '../experience/ideaforge.html', title: 'Battery interface, ideaForge', line: 'A quick-swap pack with a blind-mate power interface, from trade study to design review', img: 'img2/ideaforge-farewell-3.jpg', alt: 'Vir with the ideaForge team on his last day', area: ['hardware'], tag: 'Engineer · internship' },
  { href: '../experience/hit-95.html', title: 'Rebrand and website, HIT 95 FM', line: 'Gen Z audience research, then a mobile-first site that brought in eight times the brand inquiries', img: 'img2/conde-wall-1.jpg', alt: '', area: ['media', 'software'], tag: 'Brand · internship', text: 'HIT 95 FM' },
  ...['sports-hub', 'epoguard', 'bakeneko65', 'cad-studies'].map(byP).map(p => ({ href: `${p.slug}.html`, title: p.title, line: p.card.line, img: p.card.src, alt: p.card.alt, area: p.area, tag: tagOf[p.slug] || 'Project' })),
];
{
  const R = '../';
  const chips = [['all', 'Everything'], ['hardware', 'Hardware'], ['software', 'Software'], ['media', 'Media and music']];
  const grid = workItems.map(it => `<a class="wcard" href="${it.href}" data-area="${it.area.join(' ')}" data-cursor="View" data-reveal><div class="wcard__img${it.text ? ' wcard__img--type' : ''}">${it.text ? `<span>${esc(it.text)}</span>` : `<img src="${asset(R, smallOf(it.img))}" alt="${esc(it.alt)}" loading="lazy">`}</div><span class="wcard__tag">${esc(it.tag)}</span><h2>${esc(it.title)}</h2><p>${esc(it.line)}</p></a>`).join('');
  const rows = small.map(s => `<li class="row" data-area="${[...s.area, ...(s.area.includes('music') ? ['media'] : [])].join(' ')}"><h3>${s.href ? `<a href="../${s.href}">${esc(s.title)}</a>` : esc(s.title)}</h3><p>${s.text}</p><span class="row__meta">${esc(s.meta)}</span></li>`).join('');
  const main = `<header class="cs-hero"><h1 class="cs-title" data-split>Work</h1><p class="cs-lede">The projects I’d point you to first, then smaller builds. Filter by area.</p>
<div class="chips" role="group" aria-label="Filter by area">${chips.map(([k, l], i) => `<button type="button" class="chip" data-filter="${k}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div></header>
<div class="wgrid" data-filtered>${grid}</div>
<section class="more"><header class="section-head section-head--tight"><h2 class="display display--md">Smaller builds</h2></header><ul class="rows" data-filtered>${rows}</ul></section>
<a class="cs-deeper cs-deeper--wide" href="../class/index.html" data-cursor="Open"><small>Class projects</small><span>Every class project, week by week, is in Class Documentation →</span></a>`;
  writeFileSync(join(site, 'work', 'index.html'), shell({ root: R, title: 'Work · Vir Thakkar', desc: 'Hardware and software projects by Vir Thakkar, from a battery at ideaForge to a live sports site.', active: 'work', main }));
}

// Class Documentation hub
{
  const R = '../';
  const cardsFor = ef => ef.key === 'engr2'
    ? `<ol class="classhub__list">${ef.menu.filter(m => m[3]).map(m => `<li>${wkLink(R, ef, m)}</li>`).join('')}</ol>`
    : `<ol class="classhub__list">${e110Pages.slice(1).map(m => `<li>${wkLink(R, ef, m)}</li>`).join('')}</ol><p class="classhub__wk"><span class="wk">Weekly updates</span>${e110Weeks(R)}</p>`;
  const img = { engr2: 'img2/kb-step-27.jpg', engr110: 'img/epo-floor.jpg' };
  const main = `<header class="cs-hero"><h1 class="cs-title cs-title--long" data-split>Class documentation</h1><p class="cs-lede">Week-by-week records from two design courses at Santa Clara, rebuilt from my course eFolios. The highlights are under <a href="../work/index.html">Work</a>. This is the full detail.</p></header>
<section class="classhub">${efolios.map(ef => `<article class="classhub__card" data-reveal>
  <a class="classhub__img" href="${efHref(R, ef, 'index')}" tabindex="-1" aria-hidden="true"><img src="${asset(R, smallOf(img[ef.key]))}" alt="" loading="lazy"></a>
  <div class="classhub__copy">
    <p class="classhub__course">${esc(ef.course)} · Fall 2026</p>
    <h2><a href="${efHref(R, ef, 'index')}" data-cursor="Open">${esc(ef.title)}</a></h2>
    <p>${esc(ef.blurb)}</p>
    ${cardsFor(ef)}
  </div>
</article>`).join('')}</section>`;
  writeFileSync(join(site, 'class', 'index.html'), shell({ root: R, title: 'Class documentation · Vir Thakkar', desc: 'Week-by-week records from ENGR 2 and ENGR 110 at Santa Clara University.', active: 'class', main }));
}

// About
{
  const about = read('about.html')
    .replace('<!--EDU-->', eduRow(''))
    .replace('<!--BENCH-->', `${renderBlocks('', benchBlocks)}`)
    .replace('<!--MUSIC-->', renderBlocks('', musicBlocks));
  writeFileSync(join(site, 'about.html'), shell({ root: '', title: 'About · Vir Thakkar', desc: 'Vir Thakkar, General Engineering student at Santa Clara University, between Santa Clara and Mumbai.', active: 'about', main: about }));
}

/* ------------------------------------------------------------------ home */
{
  const R = '';
  const byLogo = logoOrder.map(slug => roles.find(r => r.slug === slug)).filter(Boolean);
  const logos = byLogo.map((r, i) => `    <li style="--i:${i}"><a href="${r.page ? `experience/${r.slug}.html` : 'experience/index.html'}" title="${esc(r.org)}">${logoMark(R, r, 'logos__mark')}</a></li>`).join('\n');
  const expList = `<div class="xwrap">${eduRow(R)}${expRows(R, 'experience/')}</div>`;
  const ideaViewer = fusion?.models?.length ? `    <div class="idea__viewer">${viewerEl(R, { models: fusion.models.slice(0, 5), hint: 'Drag to turn. Click a part.' })}</div>` : '';
  let home = read('index.html')
    .replace('<!--NAV-->', nav(R))
    .replace('<!--FOOTER-->', footer(R))
    .replace('<!--LOGOS-->', logos)
    .replace('<!--EXP-LIST-->', expList)
    .replace('<!--IDEA-VIEWER-->', ideaViewer);
  if (ideaViewer) home = home.replace('</head>', importmap(R) + '\n</head>').replace('<script src="main.js" defer></script>', '<script src="main.js" defer></script>\n<script type="module" src="viewer.js"></script>');
  writeFileSync(join(site, 'index.html'), home);
}

// redirects for pages that moved
for (const [from, to] of Object.entries(moved)) {
  const depth = from.split('/').length - 1, R = '../'.repeat(depth);
  writeFileSync(join(site, from), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved</title><meta http-equiv="refresh" content="0; url=${R}${to}"><link rel="canonical" href="${R}${to}"></head><body><p>This page moved to <a href="${R}${to}">${R}${to}</a>.</p></body></html>`);
}

// the hero's VIR mark is drawn from two static images, so the browser rasterizes it once:
// a faint outline, and a pale orange fill (orange at 28% over the page color, pre-mixed)
const markSvg = attrs => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300.674 110"><g fill-rule="evenodd" ${attrs}>${markSolid}</g></svg>`;
writeFileSync(join(site, 'assets', 'mark-line.svg'), markSvg('fill="none" stroke="#0D1B2A" stroke-opacity=".07" stroke-width=".24"'));
writeFileSync(join(site, 'assets', 'mark-lit.svg'), markSvg('fill="#F7C7B1"'));
writeFileSync(join(site, 'assets', 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 312.674 122"><style>g{fill:#0D1B2A}@media (prefers-color-scheme:dark){g{fill:#F4F1EA}}</style><g fill-rule="evenodd">${markSolid}</g></svg>`);
writeFileSync(join(site, '404.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Not found · Vir Thakkar</title><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/styles.css"></head><body class="case"><main class="cs-hero" style="min-height:80vh;align-content:center"><h1 class="cs-title">Off air</h1><p class="cs-lede">That page doesn’t exist. The rest of the site does.</p><div><a class="btn btn--solid" href="/">Back to the home page</a></div></main></body></html>`);

const nEf = efolios.reduce((a, e) => a + e.pages.length, 0);
console.log(`Built home, ${projects.length} projects, ${nEf} class pages, ${rolePages.length} experience pages, indexes, class hub, about and ${Object.keys(moved).length} redirects` + (fusion ? ` (with ${fusion.models?.length || 0} Fusion models)` : ''));
