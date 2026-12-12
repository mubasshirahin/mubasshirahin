# Mubasshir Ahin — Portfolio

A personal portfolio for Mubasshir Ahin: CSE student at AUST, web developer,
photographer and photo editor.

Static HTML, CSS and vanilla JavaScript — no build step, no framework. Ready to
drop on GitHub Pages, Netlify, Vercel or any static host.

## Run locally

Any static server works. A tiny one is included:

```bash
node tools/serve.js
```

Then open <http://localhost:4173>.

## Project structure

```
.
├── index.html                 # Main portfolio page
├── photos.html                # Photo gallery page
├── travel.html                # Travel log page
├── styles.css                 # The whole design: tokens, layout, plate, sections, responsive rules
├── script.js                  # Mobile nav, gallery, lightbox, certificate preview, form
├── story.js                   # GSAP engine: curtain, nine-tile plate, stacking work cards, cursor
├── assets/
│   ├── gallery-data.js        # Photo manifest (number, width, height)
│   ├── travel-data.js         # Travel log entries
│   ├── bd-map.js              # 64-district Bangladesh map (generated)
│   ├── world-map.js           # World countries map (generated)
│   ├── img/projects/          # Project screenshots
│   ├── vendor/                # GSAP, ScrollTrigger and Lenis (loaded by index.html)
│   ├── img/
│   │   ├── avatar.jpg         # Hero portrait
│   │   ├── cert_*.jpg         # Certificate images
│   │   ├── photoXX.jpg        # Full-size gallery photos (lightbox)
│   │   ├── thumbs/photoXX.jpg # Small gallery thumbnails
│   │   └── travel/            # Travel log photos (+ thumbs/)
└── tools/
    ├── serve.js               # Local static server
    ├── build-images.ps1       # Resize raw photos + rebuild the manifest
    └── build-maps.js          # Rebuild bd-map.js / world-map.js from GeoJSON
```

## Pages

- **`index.html`** — hero, about (with education), projects, problem solving,
  skills, certificates and contact form.
- **`photos.html`** — the photo gallery.
- **`travel.html`** — the travel log with the Bangladesh and world maps.

Photos and Travel are linked from the navbar on every page.

They all use `styles.css`, `script.js`, `story.js` and the fonts (Archivo and
JetBrains Mono).

The home page is a scroll story. `story.js` uses GSAP, ScrollTrigger and Lenis
from `assets/vendor/`. A figure made of nine tiles sits in the hero under the name.
It only ever moves through empty space. On wide screens all content sits right of
the `--dock` column, and the figure glides to a new spot in that column (`PATH` in
`story.js`) each time it rebuilds into a new figure. On phones it shrinks inside its
own hero slot, then slides into the empty middle of the nav bar. It rebuilds for each
chapter (`data-shape`) and for smaller moments inside one (`data-beat`). Shapes live in `SHAPES` in `story.js`; the
`clock` shape shows the real time in Dhaka. Click the plate to shake the tiles loose.
The same nine tiles drive the 3×3 HUD in the nav, the curtain that opens each page
and closes it when you go to the other one, and the 3×3 reveal on images marked
`data-tiles`. Work cards stick and stack on wide, tall screens. With reduced motion
turned on, the page skips the animation.

## Deploy to GitHub Pages

1. Create a repository (for example `portfolio`) and push these files to `main`.
2. In the repo: **Settings → Pages → Build and deployment**.
3. Choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then save.
4. The site appears at `https://<username>.github.io/<repo>/`.

The included `.nojekyll` file tells GitHub Pages to serve the assets as-is.

> If you want the site at `https://<username>.github.io/`, name the repository
> `<username>.github.io` instead.

GitHub Pages lets browsers cache CSS and JS for 10 minutes. Every page loads
`styles.css`, `script.js`, `story.js` and `scenery.js` with a `?v=YYYYMMDD` tag.
After changing any of them, bump that tag in all five HTML files so visitors get
the new files straight away instead of a mix of new HTML and old CSS.

## Updating content

- **Text, links, socials, education:** edit `index.html`.
- **Colors, fonts, spacing:** edit the custom properties at the top of `styles.css`.
  Tile colours on the plate are the constants at the top of the shapes block in `story.js`.
- **Projects:** each project is an `<article class="card" data-beat="…">`
  inside `#workList` in `index.html` (`style="--i:N"` sets its place in the
  stack); screenshots go in `assets/img/projects/`.
- **Photos:** add new files to `assets/img/photoNN.jpg` and
  `assets/img/thumbs/photoNN.jpg`, then update `assets/gallery-data.js` (or run
  the image tool below). Keep the numbering contiguous.
- **Travel log:** edit `TRAVEL_LOG` in `assets/travel-data.js` (newest first).
  The counts, the list and both maps are built from it. A trip's `districts` light
  up on the Bangladesh map (names as in `assets/bd-map.js`, e.g. `"Cox's Bazar"`);
  its `country` lights up on the world map, which zooms to fit the visited
  countries. Trip photos go in `assets/img/travel/` (about 1500 px) and
  `assets/img/travel/thumbs/` (about 480 px), listed without `.jpg` in `photos`.
- **Maps:** `assets/bd-map.js` and `assets/world-map.js` are generated from
  [districts.geojson](https://github.com/nuhil/bangladesh-geocode/tree/master/geojson)
  (MIT) and Natural Earth's
  [ne_110m_admin_0_countries.geojson](https://github.com/nvkelso/natural-earth-vector/tree/master/geojson)
  (public domain): `node tools/build-maps.js bd <file>` or
  `node tools/build-maps.js world <file>`.
- **Certificates:** add the image to `assets/img/` and duplicate a
  `.cert-row` block in `index.html`.
- **Contact form:** the form posts to FormSubmit. The first submission to a new
  address requires confirming the activation email from FormSubmit. Replace the
  action URL if you change the destination email.

## Regenerating images

The `tools/build-images.ps1` script expects the original photos in
`assets/raw/` (`avatar.jpg`, `photo01.jpg`… and `cert_*.jpg`). It:

1. Resizes gallery photos to max 1500 px (80% quality) and thumbnails to 640 px.
2. Resizes the portrait and certificates.
3. Rewrites `assets/gallery-data.js` from the files that actually exist.

Run it from the project root:

```powershell
powershell -ExecutionPolicy Bypass -File tools/build-images.ps1
```

To pull gallery photos straight from a folder of numbered originals
(`1.jpg`, `2.png`, …), pass `-PhotoSource`. Each file becomes `photoNN.jpg`,
camera rotation (EXIF) is applied, and PNGs are converted to JPEG. Delete the
old `photo*.jpg` files first if the new set is smaller.

```powershell
powershell -ExecutionPolicy Bypass -File tools/build-images.ps1 -PhotoSource "E:\PHOTOGRAPHY"
```

## CV and resume

There are two documents, both CSE only (no photography, travel or gaming):

| File | Source | Length |
| --- | --- | --- |
| `assets/Mubasshir_Ahin_CV.pdf` | `tools/cv/cv.html` | full CV, two A4 pages |
| `assets/Mubasshir_Ahin_Resume.pdf` | `tools/cv/resume.html` | one A4 page, for developer jobs |

Both share `tools/cv/doc.css`: one column, plain text and standard section
names, so applicant tracking systems can read them. The "Download CV" buttons
serve the CV; the contact section also links the resume. Edit the HTML, then
rebuild both PDFs with headless Edge or Chrome:

```powershell
powershell -ExecutionPolicy Bypass -File tools/build-cv.ps1
```

## Credits

Photography and content © Mubasshir Ahin. Typefaces: Archivo and JetBrains Mono
(Google Fonts). Icons are inline SVG.
