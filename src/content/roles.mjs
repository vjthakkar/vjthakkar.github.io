// Experience pages. Each entry with `page: true` becomes site/experience/<slug>.html.
// ideaForge rules from Vir: no product category, no platform or drone type, no vendor names,
// no figures from internal documents, never the internal project name. Models are view-only.
// logo: a mask PNG in site/assets/logos (drawn in the current text color). logoText: used when there is no logo file.

export const roles = [
  {
    slug: 'kscu', page: true, area: ['software', 'music'], role: 'Web Director', org: 'KSCU 103.3 FM', place: 'Santa Clara', when: 'Sep 2026 – now',
    logo: 'kscu', card: 'img/kscu-sports.jpg',
    line: 'I run kscu.org and its DJ schedule, and I built the live Sports Hub.',
    lede: 'I look after the website for Santa Clara’s student radio station. This fall I also built it a live home for every Broncos team.',
    cover: { src: 'img/kscu-sports.jpg', alt: 'The KSCU Sports Hub on kscu.org' },
    blocks: [
      { type: 'text', h: 'The job', p: [
        'kscu.org is a Hugo site on Netlify with TinaCMS for editing. I keep it current and run the DJ schedule behind it. When staff ask for a new show, a rename or a co-host, I turn the request into a schedule update through a spreadsheet that feeds the site.'] },
      { type: 'text', h: 'The Sports Hub', p: [
        'In November I launched the <a href="../work/sports-hub.html">KSCU Sports Hub</a>. It has a page for all 18 Broncos teams with live scores during games, and an hourly pipeline keeps it current without anyone touching it.'] },
      { type: 'gallery', items: [
        { src: 'img/sign-glow.jpg', alt: 'The KSCU ON AIR sign glowing blue', cap: 'An ON AIR sign I made for the studio in the Maker Lab', w: 'w4' },
        { src: 'img/kscu-sports-m.jpg', alt: 'The Sports Hub on a phone', cap: 'The Sports Hub on a phone', w: 'w4' },
        { src: 'img2/sign-laser-file.jpg', alt: 'The station logo in laser software', cap: 'Station logo, ready for the laser', w: 'w4' }] },
    ],
  },
  {
    slug: 'esports', page: false, area: ['media'], role: 'Events Director', org: 'SCU Gaming & Esports', place: 'Santa Clara', when: 'Sep 2026 – now',
    logo: 'scu-esports',
    line: 'I plan the club’s events and tournaments and look after the equipment.',
    summary: 'I plan and run the club’s events and tournaments, including the scheduling and the equipment.',
  },
  {
    slug: 'ideaforge', page: true, area: ['hardware'], role: 'Engineering Design Intern', org: 'ideaForge Technology', place: 'Mumbai', when: 'Jul – Aug 2026',
    logo: 'ideaforge-wide', card: 'img2/ideaforge-farewell-3.jpg',
    line: 'In charge of the battery for a new product category, from connector trade study to design review in Fusion 360.',
    lede: 'I was in charge of the battery for a new product category, which meant designing both the pack and the interface that receives it, and I carried it from the first sketch in Fusion 360 through to the design review.',
    summary: [['My role', 'Engineering Design Intern, in charge of the battery for a new product category'], ['Methods', 'Connector trade study, tolerance and load-path analysis, design review'], ['When', 'July to August 2026, Mumbai'], ['Delivered', 'The pack and its quick-swap interface modeled in Fusion 360, a scored connector shortlist and a written review of three retention concepts']],
    fusion: true,
    blocks: [
      { type: 'text', h: 'The brief', p: [
        'The pack had to be swappable by hand in a single axial push, latching mechanically and making its high-current electrical connection in the same motion. It also had to ride out vibration and shock in service and still release cleanly when someone in the field wanted it off.',
        'I owned the design in Fusion 360 from the first sketch onward, which covered the mechanical packaging of the cells, the blind-mate electrical interface and the retention features that hold the two together.'] },
      { type: 'text', h: 'Choosing the connector', p: [
        'The connector family we started with was rated well below the current the pack needed, so I widened the search to industrial power connectors. I built the shortlist from distributor parametric-search exports and manufacturers’ drawings and application specs, then scored every candidate on the four criteria below. Server-style power blades and hyperboloid-socket contacts made the shortlist, while an open interface standard I looked at was ruled out because its mate slides sideways instead of inserting axially.'] },
      { type: 'spec', caption: 'Every connector candidate was scored on', rows: [['Contact resistance', 'heat and voltage drop under load'], ['Mating force', 'what a hand can push in the field'], ['Stack height', 'the room left inside the airframe'], ['Cycle life', 'how many swaps before it wears']] },
      { type: 'text', h: 'Rules for the interface', p: [
        'A few rules shaped every concept after that. Guide features engage before any contact touches, so the guides do the aiming and the pins never take a side load, and the frame-side connector floats on its mount to soak up the tolerance stack-up you get from printed parts.',
        'The contacts are staggered so ground mates first and main power last, which keeps the pack from arcing as it seats, and the keying is asymmetric so a pack can’t go on backwards. The retention features carry the shear, moment and axial loads, which means the connector is never the thing holding the pack on.'] },
      { type: 'concepts', h: 'Three retention concepts, and the review', intro: 'I wrote the design review as a slide deck, with the design intent, the iteration history and the reasons each concept was set aside.', items: [
        { tag: 'V1', title: 'Printed snap-fit', text: 'Cantilever claws formed into the plate edge, one printed part per side with nothing to lose, which made it the simplest of the three. The arms are loaded in bending at the root, which on an FDM part is exactly where layer adhesion is weakest, and releasing the pack meant pulling both arms outward at once.' },
        { tag: 'V2', title: 'Dovetail with a spring detent', text: 'Adapted from a monitor-mount quick release whose STEP files I pulled into Fusion to study. The detent is four loose pieces, a latch, a cover, a ball and a spring, and a mount designed for a load in one direction doesn’t suit vibration and shock on all three axes.' },
        { tag: 'V3', title: 'Axial insertion with ball detents', text: 'Straight-down insertion onto a flat datum face, with guide pins that engage before the contacts and ball-detent plungers providing preload. It keeps the swap one-handed and keeps every load path off the connector.' }] },
      { type: 'text', h: 'Inside the pack', p: [
        'My first cell holder was a single plate, and it left no room to run the nickel strip that joins the cells, so I split it into a two-plate holder. Charging also needed balance contacts the first housing didn’t have, which led to a separate charging dock concept that reuses the pack’s contact face.',
        'Alongside the CAD I put together a feasibility and market analysis for the new category.'] },
      { type: 'tools', h: 'Tools I used and tried', items: [
        ['Fusion 360', 'Multi-body assemblies, imported manufacturer STEP models, heat-set insert and fastener features, and section views along the insertion axis to check that guides engage before contacts'],
        ['Parametric search exports', 'Filtered a CSV export of high-current connectors down to a shortlist before reading drawings'],
        ['Datasheets and application specs', 'Contact resistance, mating force, float allowance and rated mating cycles for each candidate'],
        ['Open-source mechanism files', 'Imported editable quick-release and latch designs into Fusion to see how their detents and lead-ins work'],
        ['Design review deck', 'Design intent, image callouts and rejection rationale for each concept'],
        ['Claude', 'A sounding board for reading connector datasheets and pressure-testing mechanism trade-offs']] },
      { type: 'gallery', items: [
        { src: 'img2/ideaforge-farewell-3.jpg', alt: 'Vir with two colleagues holding a cake on his last day', cap: 'Last day, with the team', w: 'w4' },
        { src: 'img2/ideaforge-farewell-1.jpg', alt: 'Vir and a colleague with a farewell cake', cap: 'End of August', w: 'w4' },
        { src: 'img2/ideaforge-farewell-2.jpg', alt: 'Vir and two colleagues with a cake in the office', cap: 'Cake, and goodbyes', w: 'w4' }] },
    ],
  },
  {
    slug: 'conde-nast', page: true, area: ['media'], role: 'Brand & Content Strategy Intern', org: 'Condé Nast India', place: 'Mumbai', when: 'Jul – Sep 2025',
    logo: 'conde-nast', card: 'img2/conde-wall-1.jpg',
    line: 'Competitive and content-performance research behind brand pitches, plus support on GQ brand film shoots.',
    lede: 'I did research for brand pitches and helped on shoots across GQ, Vogue and Architectural Digest.',
    cover: { src: 'img2/conde-wall-1.jpg', alt: 'Vir standing in front of the Condé Nast living wall in Mumbai' },
    blocks: [
      { type: 'text', h: 'The work', p: [
        'Most of my time went into research for automotive brand pitches. I looked at what competitors were running and how their content performed, and that fed the campaign plan behind each pitch.',
        'On the production side I helped on brand film shoots for GQ India, working between the editorial, production and client teams.'] },
      { type: 'gallery', items: [
        { src: 'img2/conde-team.jpg', alt: 'A group of interns and staff in the Condé Nast office', cap: 'The office in Mumbai', w: 'w6' },
        { src: 'img2/conde-wall-2.jpg', alt: 'Vir in front of the Condé Nast wall', cap: 'September 2025', w: 'w6' }] },
    ],
  },
  {
    slug: 'alcove', page: true, area: ['media', 'hardware'], role: 'Design & Strategy Intern', org: 'Alcove Designs', place: 'Mumbai', when: 'May – Sep 2024',
    logo: 'alcove',
    line: 'Office interiors, from a client’s brief to wireframes and concepts.',
    lede: 'Alcove designs workplaces in Mumbai. I worked on office projects from the client’s brief through to implementation.',
    blocks: [
      { type: 'text', h: 'The work', p: [
        'Each project started with what the client needed the space to do. I helped turn that into wireframes and concepts and then followed them into implementation, working inside the client’s functional limits the whole way.',
        'One office wove the client’s brand and history into the space itself, so the place told the company’s story and still worked as somewhere to get things done.'] },
    ],
  },
  {
    slug: 'hit-95', page: true, area: ['media', 'software', 'music'], role: 'Product & Audience Research Intern', org: 'HIT 95 FM', place: 'New Delhi', when: 'Aug 2023 – Apr 2024',
    logoText: 'HIT 95 FM',
    line: 'Gen Z audience research that made the case for a rebrand, then a mobile-first website that brought in eight times the brand inquiries.',
    lede: 'A New Delhi station wanted to know how Gen Z listens to radio. I ran the audience research, used it to make the case for a rebrand, and then rebuilt the station’s website around what the research found.',
    summary: [['My role', 'Product and audience research, then owner of the website redesign from requirements to launch'], ['Stack', 'HTML, CSS, JavaScript and Python on AWS and Netlify, with Tina CMS for editing'], ['When', 'August 2023 to April 2024, New Delhi'], ['Result', 'More than 20 brand inquiries in the first year after launch, eight times the number before the redesign']],
    blocks: [
      { type: 'facts', items: [['8×', 'more brand inquiries'], ['66%', 'of sessions on phones'], ['~870', 'unique visitors in year one'], ['1,500+', 'page views']] },
      { type: 'text', h: 'Research first', p: [
        'I segmented Gen Z listeners by income, education and geography to understand how each group sees radio next to streaming, and that research became the station’s case for its rebrand as well as the requirements document for the new site.',
        'I also produced two on-air promos featuring emerging Hindi and Haryanvi hip hop artists, aimed at the younger audience the research pointed to.'] },
      { type: 'text', h: 'Then the website', p: [
        'I owned the redesign from requirements through launch. The site is built in HTML, CSS and JavaScript with some Python, hosted on AWS and Netlify, and runs Tina CMS so station staff can edit content without touching code.',
        'Because most of the audience the research described would arrive on a phone, I designed it mobile-first, and the analytics bore that out with 66% of sessions on mobile. The contact and brand-inquiry flows I added are what brought partners in, with more than 20 inquiries in the first year, eight times as many as before the redesign.'] },
      { type: 'tools', h: 'Tools I used and tried', items: [
        ['Audience research', 'Segmented Gen Z listeners by income, education and geography to set requirements'],
        ['HTML, CSS, JavaScript', 'A responsive, mobile-first front end'],
        ['Python', 'Supporting scripts for the site'],
        ['Tina CMS', 'Git-backed content editing so staff could update pages themselves'],
        ['AWS and Netlify', 'Hosting and deploys'],
        ['Site analytics', 'Tracked visitors, page views, device split and inquiries through the first year after launch']] },
    ],
  },
  {
    slug: 'sony-music', page: true, area: ['media', 'music'], role: 'Market Research & Strategy Intern', org: 'Sony Music India', place: 'Mumbai', when: 'Jul – Aug 2023',
    logo: 'sony-music',
    line: 'How music gets licensed into video games, and how a label could earn from it.',
    lede: 'Sony Music India wanted to understand gaming, so I spent the summer working out how music gets into games and how a label could make money from it.',
    blocks: [
      { type: 'text', h: 'The question', p: [
        'I researched how recorded and original music is licensed into games and turned it into a market-entry and monetization proposal for a gaming vertical.',
        'Part of the proposal looked at how a label could use social media and radio to get original tracks heard, and paid for.'] },
    ],
  },
];

// Order of the logo bar on the home page, best known first.
export const logoOrder = ['sony-music', 'conde-nast', 'ideaforge', 'hit-95', 'alcove', 'kscu'];

// Education, shown on the home page and the About page.
export const education = {
  school: 'Santa Clara University', logo: 'scu',
  degree: 'B.S. General Engineering, Product Design concentration',
  minor: 'Minor in Technical Innovation, Design Thinking & Entrepreneurial Mindset',
  when: 'Graduating June 2028',
};
