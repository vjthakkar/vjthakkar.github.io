// Maker Lab Projects: the ENGR 2 eFolio (Introduction to Engineering Design, Fall 2026), rebuilt from
// virthakkarscu.wixsite.com/maker-site. It sits under Class Documentation, ordered by week.
// Pages become site/efolio/engr2/<slug>.html. Menu entries are [slug, label, subItems|null, weekLabel].
// Week numbers count from Week 1 starting September 22, 2026.
// Blocks use the same types as projects.mjs, plus log {rows[[date, activity, time, note]]}.

export const engr2 = {
  key: 'engr2', course: 'ENGR 2', name: 'Maker Lab Projects', title: 'Maker Lab Projects',
  blurb: 'A project for each machine in Santa Clara’s Maker Lab, week by week, ending in a keyboard.',
  menu: [
    ['index', 'Overview'], ['notebook', 'Notebook', null, 'Wk 2'], ['sign', 'Sign', null, 'Wk 3–4'], ['box', '2D to 3D', null, 'Wk 5'],
    ['phone-stand', 'Phone Stand', null, 'Wk 7'], ['nameplate', 'Nameplate', null, 'Wk 8–9'], ['final', 'Final keyboard', null, 'Wk 8–10'],
  ],
  pages: [
    {
      slug: 'index', title: 'Maker Lab Projects', menuLabel: 'Overview',
      lede: 'My record of ENGR 2 at Santa Clara, week by week. Each project put me on a different machine in the Maker Lab, and each one taught me something the screen didn’t.',
      cover: { src: 'img2/makerlab-1.jpg', alt: 'The Santa Clara Maker Lab with workstations and machines' },
      cards: true,
      blocks: [
        { type: 'text', h: 'How to read this', p: [
          'The projects are in the order I made them, labeled by the week of the quarter. Each page has the goal, the process with photos, the machine settings I used and what I’d do differently. The final project, a mechanical keyboard, has the most detail, and there’s a shorter <a href="../../work/bakeneko65.html">case study</a> of it too.'] },
      ],
    },
    {
      slug: 'notebook', week: 'Week 2', title: 'Design notebook', menuLabel: 'Notebook', machine: 'Silhouette Cameo',
      card: { src: 'img/notebook.jpg', alt: 'A notebook cover with a vinyl India flag and a cricket bat', line: 'Layered vinyl on the Silhouette Cameo' },
      lede: 'A notebook cover about two things that are a big part of me, India and cricket, cut in layered vinyl.',
      meta: [['Week', '2'], ['Machine', 'Silhouette Cameo'], ['Software', 'Silhouette Studio'], ['When', 'Fall 2026']],
      cover: { src: 'img/notebook.jpg', alt: 'The finished notebook cover with a vinyl India flag, a cricket bat and hand-drawn patterns' },
      blocks: [
        { type: 'text', h: 'The goal', p: ['I wanted the notebook to feel personal, and I wanted to get comfortable taking an image from my computer all the way to something I could cut, layer and apply cleanly.'] },
        { type: 'text', h: 'India', p: [
          'Where I’m from is a big part of who I am, so I put the Indian flag inside the shape of the country, about 6 × 6 in. Most designs I found had tiny slivers of orange and white that would have been painful to weed, so I traced a simpler one in Silhouette Studio and cut it at setting 3.',
          'My biggest mistake was laying down the dark green first when I should have started with white. That made lining up the blue circle much harder. I also wanted every spoke of the Ashoka Chakra, but it was far too fiddly at that size, so it became a plain circle.'] },
        { type: 'text', h: 'Cricket', p: [
          'I’ve played cricket since I was four. I tried a soccer graphic first and learned quickly that it was too complex to cut. A simple bat and ball came out much cleaner, and by then I’d worked out that tweezers make weeding small pieces easy.',
          'The cover still looked plain, so I filled the space with South Asian patterns drawn by hand. The layering isn’t perfect, but I’m proud of how it turned out.'] },
        { type: 'gallery', items: [{ src: 'img/notebook-cut.jpg', alt: 'Cut vinyl for a soccer ball and a cricket bat', cap: 'The soccer graphic I dropped, next to the bat', w: 'w12' }] },
        { type: 'text', h: 'What I learned', p: ['More detail doesn’t make a better design when you actually have to make it. Planning the order of my layers would have saved me most of the trouble on the India sticker.'] },
      ],
    },
    {
      slug: 'sign', week: 'Weeks 3–4', title: 'KSCU ON AIR', menuLabel: 'Sign', machine: 'Epilog laser',
      card: { src: 'img/sign-glow.jpg', alt: 'An edge-lit acrylic ON AIR sign glowing blue', line: 'An edge-lit acrylic sign for the studio' },
      lede: 'An edge-lit acrylic sign for the KSCU studio, and my first project on the Epilog laser.',
      meta: [['Week', '3–4'], ['Machine', 'Epilog laser'], ['Material', '⅛ in laserable acrylic'], ['When', 'October 2026']],
      cover: { src: 'img/sign-glow.jpg', alt: 'The finished KSCU ON AIR sign glowing blue in its LED base', contain: true },
      blocks: [
        { type: 'text', h: 'The idea', p: [
          'I’m Web Director at KSCU 103.3 FM, so a classic on-air light felt right, and it gave the project a real use. I based it on the station’s logo and tried four layouts. In the final one, ON AIR is knocked out of a solid pill in Bungee, a bold display face, so it reads like a broadcast light when it’s lit from below.'] },
        { type: 'text', h: 'Making it', p: [
          'I measured the slot in the LED base and left a blank tab at the bottom of the sign so it would seat cleanly. The file is split into black fills for raster engraving and red hairlines for vector cutting, and the laser picks power and speed by color. When I made the outline, the cut nearly took off the antenna on the logo. I caught it before cutting.',
          'A test on scrap acrylic came out clean, so the final piece went straight after.'] },
        { type: 'settings', rows: [['Vector cut', '100% power, 50% speed, 5000 Hz'], ['Raster engrave', '30% power, 100% speed, 500 DPI'], ['Typeface', 'Bungee'], ['Layouts tried', '4']] },
        { type: 'gallery', items: [
          { src: 'img2/sign-laser-file.jpg', alt: 'The KSCU logo in laser software', cap: 'Prepping the file', w: 'w4' },
          { src: 'img/sign-laser.jpg', alt: 'The Epilog laser in the Maker Lab', cap: 'The Maker Lab’s Epilog', w: 'w4' },
          { src: 'img/sign-engrave.jpg', alt: 'The engraved sign under protective film', cap: 'Fresh off the laser', w: 'w4' },
          { src: 'img/sign-file.jpg', alt: 'The KSCU ON AIR design open on screen', cap: 'The final layout, ON AIR knocked out of the pill', w: 'w12' }] },
        { type: 'log', rows: [['Oct 7', 'Concept and measuring the LED base', '8:30 AM'], ['Oct 13–14', 'Four design layouts', '4 PM'], ['Oct 14', 'Learning raster against vector', '5 PM'], ['Oct 14', 'Test cut on scrap acrylic', '6 PM'], ['Oct 14', 'Final cut and fit in the base', '6:30 PM']] },
        { type: 'text', h: 'Looking back', p: ['The blank tab and the split between engraving and cutting mattered as much as the graphic. I’m proud of the sign but less of my process. Next time I’d measure and test earlier, and plan around Maker Lab hours so there’s room for another round.'] },
      ],
    },
    {
      slug: 'box', week: 'Week 5', title: 'Flat to box', menuLabel: '2D to 3D', machine: 'Epilog laser',
      card: { src: 'img/box-hero.jpg', alt: 'A finger-jointed plywood box with a cross in the lid', line: 'A laser-cut plywood box, saved from a machine offset' },
      lede: 'A finger-jointed plywood box cut flat on the laser, rescued halfway through by rearranging the pieces on scrap.',
      meta: [['Week', '5'], ['Machine', 'Epilog 40 W laser'], ['Software', 'CorelDRAW 2020'], ['When', 'October 2026']],
      cover: { src: 'img/box-hero.jpg', alt: 'The finished plywood coffin box with a cross cut into its lid' },
      blocks: [
        { type: 'text', h: 'Starting point', p: ['I wanted to make a treasure chest, but a working hinge was beyond me at that point. A classmate told me they had customized an existing box file, so I did the same. I found a coffin design and adjusted its size, thickness and settings for our laser and material.'] },
        { type: 'text', h: 'The offset', p: [
          'I packed the panels onto one 12 × 24 in sheet of ⅛ in plywood in CorelDRAW. The first cut came out with the top and bottom pieces cut short, because I hadn’t allowed for a 0.25 in offset in the Y axis on the 40 W cutter.',
          'I rotated the replacement panels diagonally to fit the plywood I had left and recut them. The fit came out tight enough that the box holds together without any extra support.'] },
        { type: 'settings', rows: [['Material', '⅛ in plywood, 24 × 12 in'], ['Cut', 'Vector, 25% speed, 100% power, 500 Hz'], ['Y-axis offset', '0.25 in'], ['Software', 'CorelDRAW 2020']] },
        { type: 'text', h: 'Decoration', p: ['I planned an Indian-inspired pattern for the lid, but Weston pointed out it would take longer to engrave than the lab was open. So I wrote math equations around the sides by hand, like hieroglyphics, and engraved a short message instead.'] },
        { type: 'gallery', items: [
          { src: 'img/box-panels.jpg', alt: 'Cut plywood panels laid out on a table', cap: 'Panels after the recut', w: 'w8' },
          { src: 'img/box-lid.jpg', alt: 'The lid and base pieces', cap: 'Lid and base', w: 'w4' },
          { src: 'img/box-equations.jpg', alt: 'The box sides covered in handwritten equations', cap: 'Equations by hand instead of an engraving', w: 'w12' }] },
        { type: 'text', h: 'Looking back', p: ['I spent too much class time designing and not enough cutting, even though we get priority on the laser during class. The bigger lesson was to learn the machine before starting production. The offset cost me material, and it taught me to leave margin on the sheet whether or not I expect an error.'] },
      ],
    },
    {
      slug: 'phone-stand', week: 'Week 7', title: 'Phone stand', menuLabel: 'Phone Stand', machine: 'Prusa MINI',
      card: { src: 'img/stand-heart.jpg', alt: 'Fusion 360 model of a phone stand with a heart on the back', line: 'A birthday gift for my mom, modeled in Fusion 360' },
      lede: 'A birthday present for my mom. She’s a doctor who sees patients online, and her old stand was due for a replacement.',
      meta: [['Week', '7'], ['Software', 'Fusion 360, PrusaSlicer'], ['Printer', 'Prusa MINI'], ['When', 'November 2026']],
      cover: { src: 'img/stand-heart.jpg', alt: 'Fusion 360 render of the stand’s back, engraved with a heart and rings' },
      blocks: [
        { type: 'text', h: 'From speaker to stand', p: [
          'My first idea was a stand that charges the phone and works as a passive speaker. Weston in the Maker Lab pointed out how hard it would be to print, so I picked a simpler stand and put the time into making it personal.',
          'The STL I started with came in as a mesh body, which is hard to edit, so I found a STEP file instead. I tried Onshape and then moved to Fusion 360, which I already knew.'] },
        { type: 'text', h: 'Making it hers', p: ['Her name is on the front. The back has a heart with rings beaming out of it, with a short message from me underneath, all engraved about 1 mm deep. I designed around an iPhone 16 so her phone would sit properly.'] },
        { type: 'settings', rows: [['Phone', 'iPhone 16, 147.6 × 71.6 × 7.80 mm'], ['Engraving depth', 'about 1 mm'], ['Profile', '0.15 mm STRUCTURAL, generic PLA'], ['Infill and supports', '20%, supports everywhere'], ['Estimate', '6 h 15 min, 68 g']] },
        { type: 'gallery', items: [
          { src: 'img2/stand-cad-screen.jpg', alt: 'The stand open in Fusion 360 on a monitor', cap: 'Modeling in Fusion', w: 'w4' },
          { src: 'img/stand-rings.jpg', alt: 'The stand modeled in Fusion 360', cap: 'The stand in Fusion 360', w: 'w4' },
          { src: 'img/stand-slicer.jpg', alt: 'The Prusa MINI screen with print time', cap: 'Sliced for the Prusa MINI', w: 'w4' },
          { src: 'img/stand-name.jpg', alt: 'Her name modeled onto the front of the stand in Fusion 360', cap: 'Her name on the front', w: 'w6' },
          { src: 'img/stand-printer.jpg', alt: 'The Prusa MINI in the Maker Lab', cap: 'The Prusa MINI', w: 'w6' }] },
        { type: 'text', h: 'Looking back', p: ['I spent a while on the speaker idea before seeing how hard it would be to print. Running into the mesh problem myself made the class warning about STL files make sense, and switching to software I knew let me focus on the design.'] },
      ],
    },
    {
      slug: 'nameplate', week: 'Weeks 8–9', title: 'VIR nameplate', menuLabel: 'Nameplate', machine: 'Carvey CNC',
      card: { src: 'img/vir-r.jpg', alt: 'A clear acrylic registered mark in a maple pocket', line: 'Hard maple on the Carvey, clear acrylic on the laser' },
      lede: 'My name in symbols. A victory hand for the V, an info icon for the I and a registered mark for the R, carved into hard maple and inlaid with clear acrylic.',
      meta: [['Week', '8–9'], ['Machines', 'Carvey CNC, Epilog laser'], ['Software', 'Easel, CorelDRAW'], ['When', 'November 2026']],
      cover: { src: 'img/vir-r.jpg', alt: 'A clear acrylic registered mark sitting in its carved maple pocket' },
      blocks: [
        { type: 'text', h: 'The idea', p: [
          'I’ve always liked logos, the way one simple shape can say a lot without words. A lot of that comes from the designer Allan Peters, whose work strips a mark down to its simplest form. So instead of carving the letters of my name, I found SVGs of symbols that already look like them and modified them to work as inlays.',
          'It reads like a small personal logo, and it became the mark at the top of this site.'] },
        { type: 'gallery', items: [
          { src: 'img2/vir-easel-2.jpg', alt: 'The three symbols in Easel', cap: 'Setting cut types in Easel', w: 'w6' },
          { src: 'img2/vir-carvey-2.jpg', alt: 'The Carvey carving the board', cap: 'Carving the maple', w: 'w6' }] },
        { type: 'text', h: 'Two machines that had to agree', p: [
          'Each symbol needed its own cut type in Easel. The hand cuts on the path, the i circle cuts outside the path and the ® clears out as a full pocket. I filled in the inside of the R on purpose so its inlay could be one solid piece.',
          'The Carvey took a little over an hour with a ⅛ in downcut bit at 0.015 in per pass. The i circle and the ® circle were so close that the bit broke through the thin wall between them and left a small notch.'] },
        { type: 'settings', rows: [['Stock', 'Hard maple, 12 × 6 × ½ in'], ['Bit', '⅛ in downcut'], ['Feed and plunge', '10 and 9 in per min'], ['Depth per pass', '0.015 in'], ['Inlays', '⅛ in clear acrylic, laser cut'], ['Carve time', 'about 1 hour']] },
        { type: 'text', h: 'Fit', p: [
          'The solid i and R pieces dropped straight in. The hand outline and the rings were too tight and sat on top of their pockets, because thin acrylic doesn’t flex at all. I glued in the i and R and recut the thin pieces in five graded sizes to find the fit.',
          'Bit size and laser kerf matter far more on skinny parts than on big shapes. Next time I’d cut one test pocket and one test ring before committing the whole board.'] },
        { type: 'gallery', items: [
          { src: 'img2/vir-board-3.jpg', alt: 'Close-up of the carved R pocket', cap: 'The ® pocket', w: 'w4' },
          { src: 'img2/vir-fit-2.jpg', alt: 'Measuring the acrylic hand inlay', cap: 'Measuring the hand inlay', w: 'w4' },
          { src: 'img2/vir-board-4.jpg', alt: 'The full board with all three symbols', cap: 'All three symbols', w: 'w4' },
          { src: 'img/vir-variants.jpg', alt: 'Five graded versions of the hand and ring inlays', cap: 'The recut file, with five graded sizes', w: 'w12' }] },
        { type: 'gallery', items: [
          { src: 'img/vir-easel.jpg', alt: 'The nameplate laid out in Easel on a monitor', cap: 'The board in Easel', w: 'w4' },
          { src: 'img/vir-carvey.jpg', alt: 'The Carvey carving the maple board', cap: 'The Carvey at work', w: 'w4' },
          { src: 'img/vir-bit.jpg', alt: 'The downcut bit in the Carvey spindle', cap: 'The ⅛ in downcut bit', w: 'w4' },
          { src: 'img2/vir-board-1.jpg', alt: 'The carved maple board on the lab table', cap: 'Pockets carved, inlays still to come', w: 'w6' },
          { src: 'img/vir-ring.jpg', alt: 'Close-up of the ring pockets around the i and the registered mark', cap: 'Where the bit broke through between the two circles', w: 'w6' },
          { src: 'img/vir-fit.jpg', alt: 'Measuring the acrylic hand outline with a steel rule', cap: 'Checking the hand outline against the pocket', w: 'w12' }] },
        { type: 'log', rows: [['Nov 9–13', 'Found and edited the SVGs', 'Evenings'], ['Nov 16', 'Set up cut types in Easel', '3 PM'], ['Nov 16', 'Carved the maple', '4:30 PM'], ['Nov 16', 'Laser cut the acrylic inlays', '5:30 PM'], ['Nov 16', 'Fit test and glue-up', 'Until close'], ['Nov 17', 'Recut the hand and rings', 'In class']] },
      ],
    },
    {
      slug: 'final', week: 'Weeks 8–10', title: 'Bombayneko65 build log', menuLabel: 'Final keyboard',
      card: { src: 'img2/kb-step-41.jpg', alt: 'The finished keyboard in its white printed case', line: 'The final project, a keyboard built step by step' },
      lede: 'The final project. A 65% mechanical keyboard with a printed case, a birch backplate engraved with Mumbai and every switch soldered by hand, documented one photo at a time.',
      meta: [['Week', '8–10'], ['Where', 'The Maker Lab, and my desk'], ['When', 'November 2026'], ['Base design', 'Open-source Bakeneko65']],
      cover: { src: 'img2/kb-render-exploded.jpg', alt: 'A render of the white printed case with the engraved birch backplate floating above it' },
      blocks: [
        { type: 'text', h: 'About this log', p: [
          'This is every step of the build with my photos, in the order I took them. For the short version with the 3D models and the three backplate designs, see the <a href="../../work/bakeneko65.html">Bakeneko65 case study</a>.'] },
        { type: 'build', h: 'The build, in order', intro: 'These are my photos from the build, in the order I took them.', phases: [
          { when: 'Nov 17', where: 'Fusion 360', title: 'Picking the case', intro: 'There were two revisions of the case file, so I compared them in CAD before printing. They share the same PCB pocket and O-ring mount, and the newer one lets the plate flex more near the arrow keys.',
            steps: [
              { img: 'img2/kb-render-top.jpg', alt: 'A render of the empty white case from above', title: 'The flexier case', text: 'A render of the newer revision. The plate and PCB sit on an O-ring instead of screws, which gives the typing a bit of bounce.' }] },
          { when: 'Nov 19', where: 'Maker Lab', title: 'Printing the case', intro: 'I sent the case file to Weston in the Maker Lab, and it printed on a Prusa XL.',
            steps: [
              { img: 'img2/kb-step-01.jpg', alt: 'The case printing on a large Prusa XL printer', title: 'On the printer', text: 'Printed in white PLA with a 0.4 mm nozzle at 0.2 mm layers.' },
              { img: 'img2/kb-step-02.jpg', alt: 'The Prusa XL screen showing the print finished at 100 percent', title: 'Done', text: 'The slicer estimate was a little over 17 hours, and the print used 265 g of PLA.' },
              { img: 'img2/kb-step-03.jpg', alt: 'The printed case on a table with support material, flush cutters and tweezers', title: 'Supports off', text: 'I picked the support material out of the pockets with flush cutters and tweezers.' }] },
          { when: 'Nov 29', where: 'At my desk', title: 'Parts and prep', intro: 'Ten days later the rest of the parts were in, and I spent the evening getting everything ready to go together.',
            steps: [
              { img: 'img2/kb-step-04.jpg', alt: 'Keyboard parts laid out on a desk, including switches, a plate, stabilizers, O-rings, a PCB and the case', title: 'Everything out', text: 'Gateron switches, the plate, stabilizers, O-rings, the PCB still in its bag, and the case with its USB daughterboard.' },
              { img: 'img2/kb-step-06.jpg', alt: 'A small USB-C daughterboard seated in the case with a JST cable', title: 'Daughterboard in', text: 'The USB-C port lives on a small daughterboard in the case, wired to the PCB with a JST cable. It went in first.' },
              { img: 'img2/kb-step-07.jpg', alt: 'Stabilizers clipped into a board', title: 'Test-fitting stabilizers', text: 'A first fit of the stabilizers for the long keys, before I took them apart again to lube them.' },
              { img: 'img2/kb-step-08.jpg', alt: 'A black keyboard plate with square switch cutouts', title: 'The plate', text: 'The plate holds every switch in line. It sits between the keycaps and the PCB.' },
              { img: 'img2/kb-step-09.jpg', alt: 'A tray of cream Gateron switches held in a hand', title: 'Switches', text: 'A tray of Gateron switches, enough for the whole board.' },
              { img: 'img2/kb-step-10.jpg', alt: 'A few switches pressed into the plate', title: 'Dry fit', text: 'I pressed a few switches into the plate to check the fit before committing.' },
              { img: 'img2/kb-step-11.jpg', alt: 'Lubing a stabilizer housing with a small brush', title: 'Lubing the stabilizers', text: 'Each stabilizer got a thin coat of lube with a brush. It’s what stops the spacebar and other long keys from rattling.' },
              { img: 'img2/kb-step-12.jpg', alt: 'A close-up of a stabilizer housing being brushed with lube', title: 'Up close', text: 'A closer look at the brush on a stabilizer housing.' },
              { img: 'img2/kb-step-13.jpg', alt: 'Stabilizer parts and a pot of lube on a table', title: 'All of them', text: 'Same treatment for every stabilizer before they went back in.' },
              { img: 'img2/kb-step-14.jpg', alt: 'A teal PCB with stabilizers installed next to the plate', title: 'Stabilizers on the PCB', text: 'Lubed stabilizers installed on the PCB, with the plate next to it ready to go on top.' },
              { img: 'img2/kb-step-15.jpg', alt: 'An orange Backspace keycap on a stabilizer next to switches', title: 'Checking a long key', text: 'I dropped a Backspace keycap onto its stabilizer to make sure it pressed evenly before going further.' },
              { img: 'img2/kb-step-17.jpg', alt: 'Pressing switches through the plate into the PCB by hand', title: 'Switches in', text: 'Then each switch went through the plate and into the PCB, one at a time.' },
              { img: 'img2/kb-step-18.jpg', alt: 'The plate fully loaded with switches', title: 'All switches seated', text: 'Every switch seated. Nothing was soldered yet, so this was the moment to catch a bent pin.' },
              { img: 'img2/kb-step-19.jpg', alt: 'The loaded plate next to the empty white case', title: 'Next to the case', text: 'The assembly next to the case it would eventually live in.' }] },
          { when: 'Nov 30', where: 'Maker Lab', title: 'Engraving the backplate', intro: 'The backplate sits in a pocket on the bottom of the case. I first planned a metal back weight, then acrylic, and ended up cutting it in birch.',
            steps: [
              { img: 'img2/kb-step-23.jpg', alt: 'The street map design open in CorelDRAW', title: 'The file', text: 'The street map in CorelDRAW, sized to the pocket with the four screw holes in place.' },
              { img: 'img2/kb-step-21.jpg', alt: 'The Epilog Zing print settings dialog', title: 'Laser settings', text: 'A combined job on the Epilog Zing, raster engraving the streets and vector cutting the outline. The settings are in the table below.' },
              { img: 'img2/kb-step-22.jpg', alt: 'A birch sheet on the bed of the Epilog Zing laser', title: 'On the bed', text: 'A sheet of birch on the Zing’s bed.' },
              { img: 'img2/kb-step-24.jpg', alt: 'The laser engraving the street map into birch', title: 'Engraving', text: 'The raster pass works line by line, so the map fills in from the bottom up.' },
              { img: 'img2/kb-step-25.jpg', alt: 'A close-up of the laser head over the half-engraved map', title: 'Halfway', text: 'The streets burn in darker than the blocks around them, which is the whole point of the birch.' },
              { img: 'img2/kb-step-27.jpg', alt: 'The engraved birch backplate screwed into the bottom of the case', title: 'Fitted', text: 'Straight off the laser and into the case pocket, held with four screws.' },
              { img: 'img2/kb-step-29.jpg', alt: 'The case seen from below with the engraved backplate', title: 'From the back', text: 'The bottom of the keyboard, with Mumbai on it.' }] },
          { when: 'Nov 30', where: 'Maker Lab', title: 'Soldering and first test', intro: 'Later that afternoon I moved to the soldering bench.',
            steps: [
              { img: 'img2/kb-step-30.jpg', alt: 'A soldering iron on the pins of the PCB', title: 'First joints', text: 'Two pins per switch, soldered from the back of the PCB.' },
              { img: 'img2/kb-step-31.jpg', alt: 'Soldering the board wearing gloves next to a fume extractor', title: 'Row by row', text: 'Gloves on, working across the board row by row.' },
              { img: 'img2/kb-step-33.jpg', alt: 'The fully switched board on a blue soldering mat', title: 'Every switch soldered', text: 'The whole board, soldered.' },
              { img: 'img2/kb-step-34.jpg', alt: 'The keyboard plugged in with a USB cable', title: 'Plugged in', text: 'First time on power.' },
              { img: 'img2/kb-step-35.jpg', alt: 'The underside of the PCB with the JST cable running to the daughterboard', title: 'Cable to the daughterboard', text: 'The JST cable from the PCB to the USB daughterboard in the case.' },
              { img: 'img2/kb-step-36.jpg', alt: 'The keyboard in its case connected to a laptop running a keyboard tester', title: 'Testing', text: 'Into the case and onto KeyboardTester.com to check the keys.' },
              { img: 'img2/kb-step-38.jpg', alt: 'Holding the PCB up to show the solder joints and the controller chip', title: 'Checking joints', text: 'Looking over the joints and the controller chip in the light.' },
              { img: 'img2/kb-step-40.jpg', alt: 'A close-up of the PCB with the programming header labels', title: 'Up close', text: 'The controller and its programming header, with my joints around them.' },
              { img: 'img2/kb-step-41.jpg', alt: 'The finished keyboard in the white case on a table', title: 'Built', text: 'The finished board in its case.' }] },
        ] },
        { type: 'settings', h: 'Machine settings', rows: [['Printer', 'Prusa XL, 0.4 mm nozzle, 0.2 mm layers, PLA'], ['Print', 'about 17 hours, 265 g of PLA'], ['Laser', 'Epilog Zing 40 W, combined raster and vector'], ['Raster', '500 DPI, 70% speed, 100% power, bottom-up'], ['Vector', '25% speed, 25% power, 500 Hz'], ['Backplate', '264.75 × 86.24 mm, birch']] },
        { type: 'gallery', items: [
          { src: 'img2/kb-render-plate.jpg', alt: 'A render of the engraved birch backplate standing upright', cap: 'Render of the backplate', w: 'w8' },
          { src: 'img2/kb-step-42.jpg', alt: 'The finished keyboard with a screwdriver beside it', cap: 'Finished, November 30', w: 'w4' }] },
      ],
    },
  ],
};
