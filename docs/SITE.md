# Mubasshir Ahin — Portfolio

A personal portfolio for Mubasshir Ahin: CSE student, web developer,
photographer and editor.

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
├── education.html             # Academic record page
├── styles.css                 # Design system + layout + responsive rules (shared)
├── story.css                  # Scroll-story layer for index.html (figure, pinned projects, chapters)
├── education.css              # Education-page-specific layout
├── script.js                  # Mobile nav, gallery, lightbox, certificate preview, form (both pages)
├── story.js                   # GSAP scroll engine: morphing figure, pinned projects, scroll effects
├── assets/
│   ├── gallery-data.js        # Photo manifest (number, width, height)
│   ├── img/projects/          # Project screenshots
│   ├── vendor/                # GSAP, ScrollTrigger and Lenis (loaded by index.html)
│   ├── img/
│   │   ├── avatar.jpg         # Hero portrait
│   │   ├── cert_*.jpg         # Certificate images
│   │   ├── photoXX.jpg        # Full-size gallery photos (lightbox)
│   │   └── thumbs/photoXX.jpg # Small gallery thumbnails
└── tools/
    ├── serve.js               # Local static server
    └── build-images.ps1       # Resize raw photos + rebuild the manifest
```

## Pages

- **`index.html`** — hero, about, projects, skills, certificates, photos and
  contact form.
- **`education.html`** — academic summary, timeline, CSE coursework and the
  certificate list.

Both pages share `styles.css`, `script.js` and the fonts. The education page
adds `education.css`.

The home page is a scroll story. `story.js` uses GSAP, ScrollTrigger and Lenis
from `assets/vendor/`. A figure made of nine tiles stays fixed on screen and
rebuilds itself into a new shape for each chapter. Each chapter sets its shape
with `data-shape` (shapes are defined in `SHAPES` in `story.js`). Projects scroll
sideways in a pinned section, and each project panel gets its own shape.
The same nine tiles drive a few smaller pieces: the 3×3 HUD in the nav mirrors their colours live, images marked `data-tiles` uncover through a 3×3 grid, and the last chapter (`data-shape="ma"`) spells the signature. The chapter rail on wide screens follows the section under the middle of the screen. With reduced motion turned on, the page skips the animation.

## Deploy to GitHub Pages

1. Create a repository (for example `portfolio`) and push these files to `main`.
2. In the repo: **Settings → Pages → Build and deployment**.
3. Choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then save.
4. The site appears at `https://<username>.github.io/<repo>/`.

The included `.nojekyll` file tells GitHub Pages to serve the assets as-is.

> If you want the site at `https://<username>.github.io/`, name the repository
> `<username>.github.io` instead.

## Updating content

- **Text, links, socials:** edit `index.html`; education copy lives in
  `education.html`.
- **Colors, fonts, spacing:** edit the custom properties at the top of `styles.css`.
- **Projects:** each project is an `<article class="panel" data-shape="…">`
  inside `#ptrack` in `index.html`; screenshots go in `assets/img/projects/`.
- **Education layout:** edit `education.css`.
- **Photos:** add new files to `assets/img/photoNN.jpg` and
  `assets/img/thumbs/photoNN.jpg`, then update `assets/gallery-data.js` (or run
  the image tool below). Keep the numbering contiguous.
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

## CV

The "Download CV" buttons serve `assets/Mubasshir_Ahin_CV.pdf`. Its source is
`tools/cv/cv.html` (one A4 page). Edit the HTML, then rebuild the PDF with
headless Edge or Chrome:

```powershell
powershell -ExecutionPolicy Bypass -File tools/build-cv.ps1
```

## Credits

Photography and content © Mubasshir Ahin. Typefaces: Instrument Serif, Geist and Geist Mono
(Google Fonts). Icons are inline SVG.
