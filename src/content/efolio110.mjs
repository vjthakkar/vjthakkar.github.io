// ENGR 110 eFolio (Community-Based Engineering Design, Fall 2026). Rebuilt from virthakkarscu.wixsite.com/engr110efolio.
// Pages become site/efolio/engr110/<slug>.html. The menu follows the Wix site's menu, including its two dropdowns.
// The Wix partner gallery used AI-generated images, so this version uses ePoultry's real footage instead.

const weeks = [1, 2, 3, 4, 5, 6, 7, 8].map(n => [`week-${n}`, `Week ${n}`]);

export const engr110 = {
  key: 'engr110', course: 'ENGR 110', name: 'ePoGuard Design Log', title: 'ePoGuard Design Log',
  blurb: 'Five of us building ePoGuard, a security camera for poultry farms in Kenya, with ePoultry. Written up week by week.',
  menu: [
    ['index', 'Overview'], ['about', 'About'],
    ['project', 'Project', [['project', 'Overview'], ['requirements', 'Requirements'], ['research', 'Research & Empathy'], ['brainstorming', 'Brainstorming'], ['partner', 'Community Partner']]],
    ['team', 'Team'],
    ['week-8', 'Weekly Updates', weeks],
  ],
  pages: [
    {
      slug: 'index', title: 'ePoGuard Design Log', menuLabel: 'Overview',
      lede: 'My record of ENGR 110 at Santa Clara. Over the quarter, five of us are designing ePoGuard with ePoultry, a Kenyan agtech company, and I write up my part each week.',
      cover: { src: 'img/epo-house.jpg', alt: 'Inside a long poultry house in Kenya, from ePoultry’s footage' },
      cards: true,
      blocks: [
        { type: 'text', h: 'The short version', p: [
          'Small poultry farmers in Kenya lose birds to theft and predators. ePoGuard is a camera that spots a threat on the device itself, sounds a local alarm and alerts the farmer through ePoultry’s app. It has to be cheap and it has to work with dust, patchy power and weak signal.',
          'My role on the team is hardware engineering and design. I chose our camera board, set up our development environment and wrote our first detection and alert code. A shorter write-up is on the <a href="../../work/epoguard.html">ePoGuard project page</a>.'] },
      ],
    },
    {
      slug: 'about', title: 'About me', menuLabel: 'About',
      lede: 'I’m a junior in General Engineering with a Product Design concentration at Santa Clara.',
      blocks: [
        { type: 'text', h: 'My role', p: [
          'On the team I own hardware engineering and design. So far that has meant choosing our camera board, setting up the development environment and writing our first detection and alert code.',
          'Before this quarter I spent the summer at ideaForge in Mumbai designing hardware in Fusion 360.'] },
        { type: 'html', html: '<section class="cs-sec"><h2>Elsewhere on the site</h2><div class="txt"><p><a href="../../about.html">The full About page</a>, <a href="../../experience/index.html">my experience</a> and <a href="../../work/index.html">everything else I’ve built</a>.</p></div></section>' },
      ],
    },
    {
      slug: 'project', title: 'Project overview', menuLabel: 'Overview', group: 'Project',
      lede: 'What we set out to build, the targets in our team contract and how the plan changed as we learned more.',
      blocks: [
        { type: 'text', h: 'The challenge', p: [
          'ePoultry supports small poultry farmers in Kenya through its farm management app. They asked us for a camera that detects people or animals entering a coop, day or night, and alerts the farmer. Down the line they also want daily bird counts and flags for birds that may have died.',
          'The hard limits are cost, dust, unreliable power and patchy connectivity. On our first call, their co-founder told us he expected the toughest part to be running a detection model on a low-cost device, not the camera itself.'] },
        { type: 'text', h: 'Early ideas', p: [
          'In Week 3 we brainstormed broadly. I suggested pressure sensors and sound detection and backed the machine learning camera direction. Alarm options ranged from a siren and floodlight to a repurposed fire alarm strobe, and power ranged from solar with a battery to plain external power for the first version. These were ideas, not features we built.'] },
        { type: 'timeline', h: 'Targets in our team contract', items: [
          { when: 'Week 4', title: 'A parts list under $200', text: 'A compatible camera, edge AI, power and alert setup, with sourcing and lead times checked.' },
          { when: 'Week 7', title: 'One threat, one alert', text: 'A simulated threat that triggers one phone notification and one siren, to prove the path from sensor to alarm.' },
          { when: 'Week 9', title: 'Better than 80% accuracy', text: 'A target for detection accuracy, with the dataset and the metric still to be agreed. Nothing here is a tested result yet.' }] },
        { type: 'text', h: 'How the plan changed', p: [
          'After our Week 6 presentation we narrowed the first version to a security camera. It detects a person on the device and drives a local alarm, with notifications through ePoultry once their API was ready. Bird counts and mortality flags moved to later.'] },
      ],
    },
    {
      slug: 'requirements', title: 'Requirements', menuLabel: 'Requirements', group: 'Project',
      lede: 'The starting requirements from our October 2 call with ePoultry, before we turned them into measurable targets.',
      blocks: [
        { type: 'html', html: '<section class="cs-sec"><h2>From the partner</h2><div class="txt"><ul class="ticks"><li>Detect people or animals entering the coop, day and night, and alert the farmer</li><li>Give a daily bird count and flag birds that may have died</li><li>Alert the farmer if the camera is tampered with or loses power</li><li>Run detection on the device and send events to ePoultry’s existing app</li><li>Stay near an early target of $70 to $140 in manufacturing cost per camera</li><li>Use parts with a realistic production path in Kenya</li></ul></div></section>' },
        { type: 'settings', h: 'What we asked for in Week 4', rows: [['Camera', 'Day and night detection, mounted about 2.5 m high'], ['Power', 'Camera first, on adaptable external power, with USB-C proposed'], ['Alerts', 'A local alarm plus SMS and app notifications through ePoultry'], ['Connectivity', 'Wi-Fi or 4G, saving events locally and uploading after reconnecting'], ['Budget', 'Parts under $200 for the prototype, $140 in the notebook BOM']] },
      ],
    },
    {
      slug: 'research', title: 'Research & Empathy', menuLabel: 'Research & Empathy', group: 'Project',
      lede: 'Who ePoGuard affects, and what we asked them before designing anything.',
      blocks: [
        { type: 'text', h: 'Stakeholders', p: [
          'We started with the groups we already knew about. That meant smallholder farmers, poultry vendors, housing designers, the Miller Center and local hardware technicians. Then we used Gemini to look for anyone we’d missed, and it turned up ePoultry’s own app and data team, neighbors who would hear false alarms, and local vets and extension officers. All of them went into one shared table.',
          'From the October 9 interview we learned that ePoultry’s leadership sees people stealing birds as a bigger threat than wildlife. That shaped everything after it.'] },
        { type: 'text', h: 'Interview questions', p: [
          'We pooled our questions into one list covering pains, context, constraints and how we’d validate a design. On the October 2 call we used an AI note taker so all of us could focus on the conversation, then wrote up the goals, constraints and action items together afterward.',
          'Talking to farmers directly is still a gap. So far everything has come through the partner, and real farmer interviews are a next step.'] },
      ],
    },
    {
      slug: 'brainstorming', title: 'Brainstorming', menuLabel: 'Brainstorming', group: 'Project',
      lede: 'The open design questions we took into our Week 3 partner interview.',
      blocks: [
        { type: 'html', html: '<section class="cs-sec"><h2>Questions we brought</h2><div class="txt"><ul class="ticks"><li>Visible light, infrared or another approach for detecting at night</li><li>Which low-cost processor could run a detection model, and be retrained, on the device</li><li>How the camera fits with sirens, alarms and lighting in a full security system</li><li>What belongs in a prototype built in the US against a version that can be made in Kenya</li></ul></div></section>' },
        { type: 'text', h: 'Where they led', p: [
          'Infrared lighting answered the night question. The processor question took two weeks of comparisons and ended with the MaixCAM 2 in Week 5. The alarm question became a siren with a strobe on a MOSFET trigger, and the US against Kenya question hasn’t been settled yet.'] },
      ],
    },
    {
      slug: 'partner', title: 'Community partner', menuLabel: 'Community Partner', group: 'Project',
      lede: 'ePoultry is a Kenyan agtech company that supports smallholder poultry farmers with a farm management app.',
      blocks: [
        { type: 'text', h: 'What they need', p: [
          'Leadership told us in our October 9 interview that human theft, day and night, matters more to them than wildlife. They want a local alarm plus an alert on the farmer’s phone. Heavy dust, little power, patchy signal and very tight budgets are the constraints.',
          'The people affected go beyond the farmer. Farm workers, neighbors who would hear false alarms, local installers and ePoultry’s own software team all have a stake in how it behaves.'] },
        { type: 'text', h: 'Real footage', p: ['ePoultry sent us video from poultry houses in Kenya. These frames show what the camera will actually see. On the Wix version of this page I used illustrations, so I’ve swapped them for the real thing here.'] },
        { type: 'gallery', items: [
          { src: 'img/epo-floor.jpg', alt: 'Young birds under a drinker line on wood-shaving litter', cap: 'Young birds under a drinker line', w: 'w6' },
          { src: 'img/epo-hens.jpg', alt: 'Laying hens around a feeder seen from above', cap: 'Close to what a ceiling camera would see', w: 'w6' },
          { src: 'img/epo-crates.jpg', alt: 'A worker moving chicks with a crate', cap: 'A worker in frame during working hours, which must not set off the alarm', w: 'w4' },
          { src: 'img/epo-house.jpg', alt: 'Inside a long poultry house with an iron sheet roof', cap: 'The kind of house that is easy to break into', w: 'w4' },
          { src: 'img/epo-brooder.jpg', alt: 'Chicks under orange heat lamp brooders', cap: 'Low orange light under the brooders', w: 'w4' }] },
      ],
    },
    {
      slug: 'team', title: 'Team', menuLabel: 'Team',
      lede: 'Five ENGR 110 students working with ePoultry. Our contract was signed by all five of us on October 13.',
      blocks: [
        { type: 'settings', h: 'Team 3', rows: [['Vir Thakkar', 'Hardware engineering and design'], ['Charlie Sturiale', 'Firmware engineering'], ['Beckett Kim', 'Firmware and hardware engineering'], ['Jensen Welton', 'Animal and foreign object detection'], ['Yolanda Zhang', 'ML and computer vision training']] },
        { type: 'text', h: 'How we work', p: [
          'We value communication, deadlines, creativity and openness. Ideas go into a shared notebook and group chat first, anyone can propose one, and we aim for consensus while keeping the partner’s needs separate from our own preferences. When there’s a conflict we pause, listen and adjust.',
          'We meet weekly as a team and every two weeks with the partner. A missed task gets raised in the group chat first, and if we can’t fix it ourselves we ask faculty for help.'] },
      ],
    },
    {
      slug: 'week-1', title: 'Week 1', menuLabel: 'Week 1', group: 'Weekly Updates',
      lede: 'Forming the team.',
      blocks: [
        { type: 'text', h: 'What I did', p: ['I joined our project team as ENGR 110 got started. The week was about forming the group we’d work with for the rest of the quarter.'] },
        { type: 'text', h: 'Next', p: ['The project was still wide open. Before deciding what to design, we needed to understand what our community partner actually needed.'] },
      ],
    },
    {
      slug: 'week-2', title: 'Week 2', menuLabel: 'Week 2', group: 'Weekly Updates', when: 'September 29 – October 5',
      lede: 'Stakeholder research and our first call with ePoultry.',
      blocks: [
        { type: 'text', h: 'What I did', p: [
          'I added to our bank of interview questions and joined our first call with ePoultry on October 2.',
          'The most surprising thing on that call was that the camera might not be the hard part. ePoultry’s co-founder expects the real challenge to be training and running a detection model on a cheap device, so footage gets analyzed locally instead of uploaded. I also learned that some of the app side already exists, so our hardware has to plug into their platform instead of starting from scratch.'] },
        { type: 'text', h: 'Team effort', p: [
          'We built one shared stakeholder table and used Gemini to find groups we had missed. We pooled our questions, used an AI note taker on the call and wrote up the goals, constraints and action items afterward. Beckett Kim joined the team this week.'] },
        { type: 'text', h: 'eFolio changes', p: ['I replaced Wix’s AI-generated placeholder text, roles and images with what we had actually done, and started this weekly log.'] },
      ],
    },
    {
      slug: 'week-3', title: 'Week 3', menuLabel: 'Week 3', group: 'Weekly Updates', when: 'October 6 – 12',
      lede: 'Our partner interview and the first round of ideas.',
      blocks: [
        { type: 'text', h: 'What I did', p: ['After the October 9 interview I put forward pressure sensors and sound detection as ideas, and supported the machine learning camera direction the team leaned toward.'] },
        { type: 'text', h: 'Team effort', p: ['We collected broad ideas in shared docs and chat and compared them against what farmers need. Detection covered people, predators, night vision, PIR wake-up and thermal sensing. Alerts ranged from a siren to a floodlight or a repurposed fire alarm strobe. Power was still open between solar with a battery and external power for a first version.'] },
        { type: 'text', h: 'Next', p: ['Turn the ideas into roles, specifications and a prototype scope.'] },
      ],
    },
    {
      slug: 'week-4', title: 'Week 4', menuLabel: 'Week 4', group: 'Weekly Updates', when: 'October 13 – 19',
      lede: 'A signed contract, specifications and a camera-first plan.',
      blocks: [
        { type: 'timeline', h: 'Dated progress', items: [
          { when: 'Oct 13', title: 'Team contract', text: 'All five of us signed. Targets were parts under $200 by Week 4, one notification and one siren by Week 7, and better than 80% accuracy by Week 9.' },
          { when: 'Oct 16', title: 'Partner call', text: 'We walked through component options with ePoultry.' },
          { when: 'Oct 17–18', title: 'Refined plan', text: 'A camera-first plan on adaptable external power, mounted about 2.5 m high.' }] },
        { type: 'settings', h: 'The options on the table', rows: [['Trail camera parts', 'Reuse its camera, storage, battery, solar and IR. Exploratory'], ['ESP32 camera boards', 'Several in the notebook. Vision capability unverified'], ['MaixCAM plus 4G', 'Recommended in the partner’s plan. Our leading candidate']] },
        { type: 'text', h: 'MVP, target and stretch', p: [
          'For the MVP we proposed an externally powered camera with one agreed detection task, a saved event and a local alarm. The target adds day and night operation and notifications through ePoultry. Bird counts, mortality flags and tamper detection sit in the stretch list.',
          'None of this was a final sign-off, and no scores or weights were invented for the comparison. Prices recorded here were research notes, not quotes.'] },
      ],
    },
    {
      slug: 'week-5', title: 'Week 5', menuLabel: 'Week 5', group: 'Weekly Updates', when: 'October 20 – 26',
      lede: 'Choosing the camera board.',
      blocks: [
        { type: 'text', h: 'What I did', p: [
          'My main contribution this week was redoing our parts selection. I compared MaixCAM Pro and MaixCAM 2 variants, checked their ports and finalized our component list for the next stage. Our purchases had to come from Amazon, so I compared what we could actually buy there. The two options cost the same, so it came down to hardware.'] },
        { type: 'text', h: 'Why the MaixCAM 2', p: [
          'The MaixCAM 2 has much more AI processing headroom, which lets us try larger models on the device. Camera quality still matters for spotting birds and people in bad light, but for a prototype we put compute first. The 3.2× figure is the nominal INT8 throughput, not measured speed.'] },
        { type: 'settings', h: 'MaixCAM Pro against MaixCAM 2', rows: [['Processor', 'SG2002 RISC-V at 1 GHz, against AX630C with two Cortex-A53 cores at 1.2 GHz'], ['AI accelerator', '1 TOPS INT8, against 3.2 TOPS INT8'], ['Memory', '256 MB DDR3, against 1 or 4 GB LPDDR4'], ['Models', 'Common CNNs, against CNNs and Transformers'], ['Camera', 'Up to 5 MP, against up to 8 MP and 4K'], ['Expansion', '12 IO on PMOD, against 20']] },
        { type: 'text', h: 'The rest of the parts', p: [
          'The revised notebook pairs the MaixCAM 2 package (about $97) with an 850 nm infrared light, a 9 to 12 V siren with a red strobe, a MOSFET trigger module and a 12 V adapter for the siren. The alarm’s power and the board’s control output still need to be checked together on the bench.',
          'I also reorganized our shared Drive into folders for briefs, part specs, presentations, client meetings and team meetings, so the evidence behind each decision is easy to find.'] },
        { type: 'gallery', items: [{ src: 'img2/maixcam-box.jpg', alt: 'The MaixCAM 2 box on a desk', cap: 'The board we chose', w: 'w6' }] },
      ],
    },
    {
      slug: 'week-6', title: 'Week 6', menuLabel: 'Week 6', group: 'Weekly Updates', when: 'October 27 – November 2',
      lede: 'Presenting our progress, and narrowing the first version.',
      blocks: [
        { type: 'text', h: 'What I did', p: [
          'I presented the slides on our initial decisions and progress. I explained why we chose an all-in-one development board, so we could spend our time on software and a reliable prototype instead of building a camera from scratch.',
          'My takeaway was that explaining a component choice clearly doesn’t make the whole system clear. I need to explain what happens after detection, and how we’ll test it, just as well.'] },
        { type: 'text', h: 'What the feedback changed', p: [
          'The scope was too broad, so the first version now focuses on detecting relevant objects and driving a local alarm. Growth tracking, a solar hub and face recognition moved out of the prototype.',
          'People couldn’t see what triggers an alert, so we spelled out the chain from camera image to detection to a security rule to the alarm. We also changed the order of work to software first, then hardware integration, then testing them together.'] },
      ],
    },
    {
      slug: 'week-7', title: 'Week 7', menuLabel: 'Week 7', group: 'Weekly Updates', when: 'November 3 – 9',
      lede: 'The board arrives, and a test plan.',
      blocks: [
        { type: 'text', h: 'What I did', p: [
          'I set up MaixVision on our Macs and helped create our shared development environment and repository, so the whole team could develop for the MaixCAM 2.'] },
        { type: 'settings', h: 'Action items', rows: [['Compile footage', 'Jensen, by Nov 9'], ['API endpoint list', 'Charlie, by Nov 13'], ['Model training', 'Yolanda, Vir and Charlie, ongoing'], ['Model and text alert demo', 'Team, around Nov 20']] },
        { type: 'text', h: 'How we’ll test it', p: [
          'The question is whether the camera can tell relevant objects apart and apply security rules without too many misses or false alarms. We’ll run the same labeled clips through the same model version and confidence setting, covering chicken-only scenes, people inside and outside working hours, and predators where we have footage.',
          'For each clip we’ll record the expected event, the prediction, the confidence and the time to alert, then compare errors by scene to guide fine-tuning.'] },
      ],
    },
    {
      slug: 'week-8', title: 'Week 8', menuLabel: 'Week 8', group: 'Weekly Updates', when: 'November 10 – 17',
      lede: 'A report draft, our first detection on the camera and real footage from Kenya.',
      blocks: [
        { type: 'text', h: 'What I did', p: [
          'Starting from Sipeed’s MaixPy examples, I wrote our first camera script. It reads frames, runs a pretrained YOLO detector on the board’s NPU and draws a box, label and confidence on the camera’s screen. Everything runs on the camera, and no video leaves it, which matches ePoultry’s request for small event messages instead of a stream.',
          'For the first version we filter for people, since theft is the main threat. A person seen in the coop outside working hours will be our first alert. In the report draft I wrote the implementation and early testing sections and kept the results honest about what we haven’t measured yet.'] },
        { type: 'timeline', h: 'Connecting to ePoultry', items: [
          { when: 'Provision', title: 'A key for each camera', text: 'An ePoultry admin creates the camera’s record and gets a unique API key, shown once.' },
          { when: 'Register', title: 'Linked to a farmer', text: 'A farmer account links the camera to itself.' },
          { when: 'Check', title: 'Am I registered?', text: 'The camera asks the server with GET /epoguard/cameras/me.' },
          { when: 'Alert', title: 'Something’s wrong', text: 'On a detection it sends a small POST /epoguard/alerts, and ePoultry notifies the farmer in the app, by SMS and by push.' }] },
        { type: 'text', h: 'My part of the pipeline', p: [
          'I checked our alert code against ePoultry’s API reference, flagged six places where the two disagreed and kept the first test alert to their exact format. I built a setup tool that installs a camera’s key without showing or saving it on a laptop, plus a guide for adding more cameras.',
          'Then I tested the camera’s Wi-Fi, secure connection and clock against ePoultry’s real server. Without a key it correctly answers 401, which shows the network path works and we’re only waiting on credentials. SMS goes through an East African provider, so from California we’ll check alerts through push and in-app notifications on a test account.'] },
        { type: 'gallery', items: [
          { src: 'img/epo-floor.jpg', alt: 'Young birds under a drinker line on wood-shaving litter', cap: 'Dense flocks on wood-shaving litter', w: 'w4' },
          { src: 'img/epo-crates.jpg', alt: 'A worker moving chicks with a crate', cap: 'A person in a crowded scene', w: 'w4' },
          { src: 'img/epo-brooder.jpg', alt: 'Chicks under heat lamp brooders', cap: 'Orange, low light', w: 'w4' }] },
        { type: 'text', h: 'Next', p: ['One end-to-end test. Get a camera key and a test farmer account, register the camera, send a test alert from a laptop and then from the camera, and confirm the push arrives. Then tie a real person detection during a staged after-hours event to that alert and time it.'] },
      ],
    },
  ],
};
