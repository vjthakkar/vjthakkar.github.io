// Featured projects. Each entry becomes site/work/<slug>.html.
// Blocks: text {h, p[]} · settings {h?, rows[[k,v]]} · gallery {items[{src,alt,cap,w}]} · viewer {models[], caption, hint}
//         timeline {h, items[{when,title,text}]} · facts {items[[big,small]]} · build {phases[...]} · versions {h, intro, items[]} · html {html}
// summary: rows shown in the "At a glance" box under the title, for someone reading in thirty seconds.
// Class names stay off these pages. The week-by-week records live under Class Documentation (efolio2.mjs, efolio110.mjs).

export const projects = [
  {
    slug: 'epoguard', area: ['hardware', 'software'], title: 'ePoGuard',
    card: { src: 'img/epo-house.jpg', alt: 'A poultry house in Kenya', line: 'Edge-AI security camera for poultry farms in Kenya, with person detection running on the camera’s NPU' },
    lede: 'A low-cost security camera for small poultry farms in Kenya, built by five of us at Santa Clara with the agtech company ePoultry, that runs its detection model on the device and sends alerts through ePoultry’s platform.',
    summary: [['My role', 'Hardware engineering and design, including board selection, on-device detection and the camera side of the alert pipeline'], ['Team', 'Five students, with the Kenyan agtech company ePoultry'], ['Stack', 'Sipeed MaixCAM 2, MaixPy, MaixVision, a pretrained YOLO11n detector, ePoultry’s REST API, GitHub'], ['When', 'Fall 2026, prototype in progress'], ['So far', 'Person detection runs in real time on the camera, and alerts reach ePoultry’s live server']],
    status: 'Prototype in progress',
    cover: { src: 'img/epo-house.jpg', alt: 'Inside a long poultry house in Kenya' },
    blocks: [
      { type: 'text', h: 'The problem', p: [
        'Small poultry farmers in Kenya lose birds to theft and predators at all hours, and when we interviewed ePoultry’s leadership they told us people stealing birds is a bigger problem than wildlife. Whatever we build has to cope with dust, unreliable power and weak signal, and it has to stay cheap, with an early target of roughly $70 to $140 a camera.',
        'After our progress presentation we narrowed the first version to detecting a threat on the camera itself and alerting the farmer, and moved to a software-first plan so the team wasn’t blocked waiting on hardware.'] },
      { type: 'text', h: 'Picking the board', p: [
        'I redid our parts list and moved us from the MaixCAM Pro to the MaixCAM 2. They cost the same, but the 2 has an AXERA AX630C with 3.2 TOPS of INT8 compute on its NPU against the Pro’s 1, plus far more memory, which leaves room to run larger models on the device. ePoultry’s own brief had already ruled out a plain microcontroller for vision.'] },
      { type: 'settings', h: 'The board', rows: [['Processor', 'AXERA AX630C, two Cortex-A53 cores'], ['AI accelerator', '3.2 TOPS INT8'], ['Our configuration', '1 GB, 2K camera, 32 GB'], ['Camera package', 'about $97']] },
      { type: 'flow', h: 'How a detection becomes an alert', items: [
        ['Camera frame', 'Read from the sensor in MaixPy'],
        ['YOLO11n on the NPU', 'Pretrained detector, boxes and confidence scores drawn on the camera’s screen'],
        ['Class filter', 'Keep only “person”, the threat ePoultry ranked first'],
        ['Event, not video', 'A small event message instead of a stream, since footage never leaves the device'],
        ['ePoultry API', 'Sent with the camera’s API key, which lives in a config file and never in the repo']] },
      { type: 'text', h: 'What I built', p: [
        'Once the board arrived I flashed Sipeed’s system image, got the camera onto Wi-Fi with the MaixPy runtime, and set up MaixVision on our laptops so the team could push scripts to the board and watch the live preview. Starting from Sipeed’s MaixPy examples I wrote our first camera script, which runs a pretrained YOLO11n detector on the NPU and filters its output to people.',
        'I also built the camera side of the alert pipeline on its own alert-pipeline branch, tested it against ePoultry’s live server, and made the camera report its own state on screen, showing its serial number when it has no API key or hasn’t been registered to a farmer yet.'] },
      { type: 'gallery', items: [{ src: 'img2/maixcam-box.jpg', alt: 'The MaixCAM 2 box on a desk', cap: 'The board arrives', w: 'w6' }, { src: 'img/epo-brooder.jpg', alt: 'Chicks under a brooder lamp', cap: 'Low orange light under brooder lamps is one of the conditions the model has to handle. Footage from ePoultry', w: 'w6' }] },
      { type: 'text', h: 'Where it stands', p: [
        'The camera boots, runs our code and reaches ePoultry’s server, but we haven’t measured accuracy, night performance or alert latency yet. Night work will need a no-IR-cut lens with infrared illuminators and its own training footage, and predators that aren’t in the detector’s COCO classes will need a fine-tuned model. The next milestone is a staged after-hours intrusion that ends with a real notification on a farmer’s phone.',
        'Every week of the project is written up in the <a href="../efolio/engr110/index.html">ePoGuard design log</a>, from the first partner call to the API work.'] },
      { type: 'tools', h: 'Tools I used and tried', items: [
        ['MaixPy', 'Sipeed’s Python framework for the camera, the nn detector, image and GPIO APIs'],
        ['MaixVision', 'Pushing scripts to the board over Wi-Fi and checking the live preview'],
        ['YOLO11n', 'The nano detector, chosen over larger variants for speed and power on a solar budget'],
        ['REST API', 'Event payloads and device registration against ePoultry’s endpoints'],
        ['Git and GitHub', 'Feature branches on a shared team repository, with the alert work kept on its own branch']] },
      { type: 'gallery', items: [
        { src: 'img/epo-hens.jpg', alt: 'Hens gathered at a feeder', cap: 'Footage from ePoultry', w: 'w4' },
        { src: 'img/epo-crates.jpg', alt: 'A worker kneeling over crates of chicks', cap: 'Footage from ePoultry', w: 'w4' },
        { src: 'img/epo-floor.jpg', alt: 'Chicks spread across a wood-shaving floor', cap: 'Footage from ePoultry', w: 'w4' }] },
    ],
  },
  {
    slug: 'bakeneko65', area: ['hardware'], title: 'Bombayneko65',
    card: { src: 'img2/kb-step-41.jpg', alt: 'The finished keyboard in its white printed case', line: 'A printed case, a birch map of Mumbai and every switch soldered by hand' },
    lede: 'A 65% mechanical keyboard I built over two weeks. The case is printed, the backplate is birch engraved with a street map of Mumbai, and I soldered every switch myself.',
    summary: [['My role', 'Solo build, from choosing the case file to the last solder joint'], ['Tools', 'Fusion 360, CorelDRAW, Prusa XL, Epilog Zing laser, soldering iron'], ['When', 'November 2026, two weeks'], ['Result', 'A working keyboard, checked key by key, with Mumbai engraved on the back']],
    cover: { src: 'img2/kb-render-exploded.jpg', alt: 'A render of the white printed case with the engraved birch backplate floating above it' },
    blocks: [
      { type: 'text', h: 'Why a keyboard', p: [
        'I’ve been into mechanical keyboards for about six years and have built plenty of them. I had never made a case or soldered a PCB, so for my final design project this fall I did both.',
        'I started from the open-source Bakeneko65 files instead of drawing a case from nothing. That let me spend my time on the parts that make it mine, the backplate most of all.'] },
      { type: 'html', html: '</div><section class="scene scene--dark scene--kbd cs-kbd" data-live><div class="kbd" data-kbd aria-hidden="true"></div><p class="kbd__hint"><span class="hint-fine">Type something. The board follows your keys.</span><span class="hint-touch">Tap the keys.</span> <span class="kbd__echo" aria-hidden="true"></span></p></section><div class="cs-body">' },
      { type: 'viewer', models: [
        { src: 'models/kb-case-flexy.glb', label: 'Case, the flexier revision', mat: 'pla' },
        { src: 'models/kb-case.glb', label: 'Case, the earlier revision', mat: 'pla' },
        { src: 'models/kb-backplate-logo.glb', label: 'Backplate outline from the open-source files', mat: 'birch' }], hint: 'Drag to turn. Click a part to bring it forward.', caption: 'The case files I compared before printing' },
      { type: 'text', h: 'The decisions that mattered', p: [
        'There were two revisions of the case. Both share the same PCB pocket and O-ring mount, and the newer one lets the plate flex more near the arrow keys, so I printed that one in white PLA on a Prusa XL. It took a little over 17 hours.',
        'The backplate was the part I designed. I first planned a metal back weight, then acrylic, and ended up engraving birch on the laser so the streets would burn in darker than the blocks around them.'] },
      { type: 'versions', h: 'Three versions of the backplate', intro: 'The map changed twice before it hit the laser. Tap through them.', items: [
        { src: 'svg/backplate-terrain.svg', label: 'Malabar Hill', cap: 'The first idea, Malabar Hill in Mumbai with its terrain shaded in layers and the coordinates in the corner.' },
        { src: 'svg/backplate-streets.svg', label: 'Streets', cap: 'Then just the streets, cut down to clean lines that a laser can engrave well.' },
        { src: 'svg/backplate-birch.svg', label: 'Final, for birch', cap: 'The final file, inverted so the streets burn in and the blocks stay light. This is the one I cut.' }] },
      { type: 'gallery', items: [
        { src: 'img2/kb-step-25.jpg', alt: 'A close-up of the laser head over the half-engraved map', cap: 'Engraving the birch', w: 'w4' },
        { src: 'img2/kb-step-31.jpg', alt: 'Soldering the board wearing gloves next to a fume extractor', cap: 'Soldering, row by row', w: 'w4' },
        { src: 'img2/kb-step-36.jpg', alt: 'The keyboard in its case connected to a laptop running a keyboard tester', cap: 'Testing every key', w: 'w4' }] },
      { type: 'tools', h: 'Tools I used and tried', items: [
        ['Fusion 360', 'Comparing the two case revisions and checking the PCB pocket and O-ring mount'],
        ['Prusa XL', 'Printed in the Maker Lab in white PLA at 0.2 mm layers with a 0.4 mm nozzle, a little over 17 hours'],
        ['CorelDRAW and an Epilog Zing', 'Sizing the street map to the case pocket, then a combined raster engrave and vector cut at 500 DPI'],
        ['Soldering iron', 'Every switch hand-soldered, then each key checked on a keyboard tester']] },
      { type: 'html', html: '<a class="cs-deeper" href="../efolio/engr2/final.html" data-cursor="Open"><small>Want every step?</small><span>The full build log, all 34 steps in order →</span></a>' },
    ],
  },
  {
    slug: 'sports-hub', area: ['software', 'media'], title: 'KSCU Sports Hub',
    card: { src: 'img/kscu-sports.jpg', alt: 'The KSCU Sports page', line: 'A live sports platform for a radio station, kept current by an hourly data pipeline' },
    lede: 'A live sports platform for KSCU 103.3 FM, Santa Clara’s student radio station, which I designed and shipped in November as the station’s Web Director. It covers every Broncos team and keeps itself current without anyone maintaining it by hand.',
    summary: [['My role', 'Web Director at KSCU 103.3 FM, designed and built the hub end to end'], ['Stack', 'Hugo, JavaScript, Python, GitHub Actions, Netlify, ESPN’s public API, the Mixlr API, SVG and CSS animation'], ['When', 'November 2026'], ['Result', 'Live on kscu.org, with Netlify builds cut from hourly to about four a month']],
    link: ['Open kscu.org/sports', 'https://kscu.org/sports/'],
    cover: { src: 'img/kscu-sports.jpg', alt: 'The KSCU Sports page with a sport picker, broadcast status and a final score card' },
    blocks: [
      { type: 'facts', items: [['720 → 4', 'Netlify builds a month, after moving data off the main branch'], ['10 s', 'live score polling during games'], ['Hourly', 'scrape and commit on GitHub Actions'], ['Weekly', 'automated health check on the pipeline']] },
      { type: 'text', h: 'What it does', p: [
        'KSCU broadcasts Santa Clara games, and the hub gives each of the 18 Broncos teams a page with its schedule, results and roster, plus a page for every game with period scores and team stats. During a game the score card polls ESPN’s public API every ten seconds and shows live play-by-play, leaders and win probability.',
        'When the Broncos score, the card plays an animation in the team’s own colors, written in SVG and CSS for basketball, soccer, volleyball and baseball, with guards against stale data, catch-up replays and background tabs. I also fixed the station’s live-broadcast banner, which used to stay up after a broadcast ended, by checking the Mixlr streaming API.'] },
      { type: 'flow', h: 'The data pipeline', items: [
        ['Python scrapers', 'Schedules, box scores and rosters from Santa Clara Athletics, with ESPN’s team list for short codes'],
        ['GitHub Actions', 'An hourly cron job runs the scrapers and keeps the last good data if a source fails'],
        ['Data branch', 'Fresh JSON is committed to a separate branch, so data changes never trigger a site build'],
        ['Hugo on Netlify', 'The static site reads that branch at runtime and only rebuilds when the code changes'],
        ['Browser', 'Polls ESPN every ten seconds while a game is live']] },
      { type: 'text', h: 'Built to run without me', p: [
        'Before this change the site rebuilt every hour, which works out to roughly 720 Netlify builds a month. Moving the data to its own branch brought that down to about four, which also keeps the station from paying for Netlify builds.',
        'A weekly health check opens a GitHub issue when something breaks and closes it once it recovers, a keepalive stops GitHub from disabling the scheduled jobs after 60 days of repository inactivity, a rollover job handles the start of each season, and Dependabot keeps the dependencies patched. I cleaned up the repository’s git history while I was there and moved it to a single-branch workflow.'] },
      { type: 'tools', h: 'Tools I used and tried', items: [
        ['Hugo', 'Templates and layouts on the station’s existing static site'],
        ['Python', 'Scrapers for the athletics site, with partial-failure handling'],
        ['GitHub Actions', 'Cron workflows for the refresh, the health check, the keepalive and the season rollover'],
        ['ESPN public API', 'Live scores, play-by-play, leaders and win probability'],
        ['Mixlr API', 'Live-broadcast status for the station banner'],
        ['SVG and CSS animation', 'Team-colored scoring animations, including a goal net that bulges where the ball hits'],
        ['Claude Code', 'Pair-programming the hub and its pipeline']] },
      { type: 'gallery', items: [{ src: 'img/kscu-sports-m.jpg', alt: 'The Sports Hub on a phone', cap: 'The hub on a phone', w: 'w6' }] },
    ],
  },
  {
    slug: 'cad-studies', area: ['hardware'], title: 'CAD studies',
    card: { src: 'img2/makerlab-1.jpg', alt: 'A CAD workstation in the lab', line: 'Parts modeled from technical drawings' },
    lede: 'Small parts I modeled from dimensioned technical drawings while learning SolidWorks and Fusion 360, as practice in building fully constrained sketches that update predictably when a dimension changes.',
    meta: [['Tools', 'SolidWorks, Fusion 360'], ['When', 'Fall 2026'], ['Focus', 'Fully defined sketches']],
    viewerHero: { models: [
      { src: 'models/anglelock.glb', label: 'Angle lock', mat: 'alu' },
      { src: 'models/cclip.glb', label: 'C-clip', mat: 'orange' }], hint: 'Drag to turn. Click a part to bring it forward.' },
    blocks: [
      { type: 'text', h: 'What these are', p: [
        'Each part starts as a dimensioned drawing. The work is getting every sketch fully defined, so the model changes the way you expect when a dimension does.',
        'They’re small, and they’re where the habits behind the bigger CAD on this site come from.'] },
    ],
  },
];

// Smaller builds, shown as rows on the work index.
export const small = [
  { title: 'Volti', area: ['software', 'music'], text: 'An iPad web app that turns the page of your sheet music when you tilt your head, so both hands stay on the instrument. It tracks face landmarks with MediaPipe FaceMesh, drives page turns through a four-state finite state machine and renders the score with PDF.js. The name comes from <i>volti subito</i>, the marking that tells a player to turn quickly.', meta: 'JavaScript · MediaPipe FaceMesh · PDF.js' },
  { title: 'Motion Activated Caddy', area: ['hardware'], text: 'An Arduino golf caddy for putting practice, built with my first-year team. I handled the servos and hardware design. When one servo couldn’t hold the queued balls, I traced the failure and we rebuilt the release as a two-stage escapement with a second servo.', meta: 'Arduino · servos · Spring 2026' },
  { title: 'HIT 95 FM website', area: ['software', 'media'], text: 'A New Delhi radio station’s site, redesigned from audience research through launch. About 870 unique visitors and 1,500+ page views in the first year, most of them on phones, and eight times the brand inquiries.', meta: 'HTML · CSS · JavaScript · 2023–24', href: 'experience/hit-95.html' },
  { title: 'Jargonaut', area: ['software'], text: 'A browser tool that listens through the Web Speech API, scores each word by its Zipf frequency against a threshold that scales with the listener’s level, and pulls definitions and synonyms for the rare ones through asynchronous API calls, caching words it has already flagged.', meta: 'JavaScript · Web Speech API · REST APIs' },
];

// Old URLs that now live elsewhere. The build writes a small redirect page for each.
export const moved = {
  'work/keyboard.html': 'work/bakeneko65.html',
  'areas/index.html': 'about.html',
  'areas/hardware.html': 'about.html#toolbox',
  'areas/software.html': 'about.html#toolbox',
  'areas/media.html': 'about.html#before',
  'areas/music.html': 'about.html#music',
  'work/vir-nameplate.html': 'efolio/engr2/nameplate.html',
  'work/on-air-sign.html': 'efolio/engr2/sign.html',
  'work/coffin.html': 'efolio/engr2/box.html',
  'work/phone-stand.html': 'efolio/engr2/phone-stand.html',
  'work/notebook.html': 'efolio/engr2/notebook.html',
};
