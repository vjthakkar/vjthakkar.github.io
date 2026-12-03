# vjthakkar.github.io

This is my portfolio, live at **https://vjthakkar.github.io**.

I'm Vir, a General Engineering student at Santa Clara University. The site holds the things I've built and the jobs I've had, plus the week-by-week records from my Maker Lab and ENGR 110 classes. The one I'm proudest of right now is the [Bakeneko65 keyboard page](https://vjthakkar.github.io/efolio/engr2/final.html), which has a 3D model of the board you can take apart layer by layer.

No framework here. It's plain HTML, CSS and JavaScript, with three.js for the 3D bits, so there's nothing to install.

## How it's put together

`site/` is the website itself. GitHub Actions publishes that folder every time I push to `main`, and nothing else in the repo goes live.

`src/` is where most pages come from. The content lives in `src/content/*.mjs` (projects, roles, the two class records) and `node src/build.mjs` turns it into the HTML in `site/`. A few files I edit by hand instead, and the build leaves them alone:

- `site/styles.css`, `site/main.js` and `site/viewer.js`
- `site/efolio/engr2/final.html` and its `site/assets/kb/` folder, because the keyboard page has its own 3D viewer and charts that the templates can't make

`tools/` has two helpers I use offline. One is a Fusion 360 script that exports every design. The other renders the keyboard product shots.

## Working on it locally

```sh
node src/build.mjs     # only needed after editing src/
npx serve site         # then open the address it prints
```

Open it through a server rather than double-clicking the HTML. The 3D models won't load from a `file://` address.

## Photos and models

Photos are in `site/assets/img`, `img2` and `img3`, and most have a smaller `-sm` copy for cards. The 3D models are in `site/assets/models`. The keyboard ones started as kkatano's STEP files for the [Bakeneko65](https://github.com/kkatano/bakeneko-65), which I converted to meshes for the browser.

Raw photos and exports stay on my laptop and out of this repo.
