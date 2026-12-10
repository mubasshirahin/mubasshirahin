/* Mubasshir Ahin — scroll story
   Nine cube tiles rebuild themselves into a new figure for every chapter.
   Needs gsap, ScrollTrigger and (optionally) Lenis. */
(() => {
  "use strict";
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  /* ---------------------------------------------------------
     Smooth scroll
     --------------------------------------------------------- */
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ lerp: 0.12, smoothWheel: true, wheelMultiplier: 1.1, touchMultiplier: 1.4 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const offset = id === "#projects" || id === "#home" || id === "#overview" ? 0 : -24;
      if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
      else target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
  });

  // pause smooth scroll while the lightbox is open
  const lightbox = $("#lightbox");
  if (lightbox && lenis) {
    new MutationObserver(() => (lightbox.hidden ? lenis.start() : lenis.stop())).observe(lightbox, {
      attributes: true,
      attributeFilter: ["hidden"],
    });
  }

  /* ---------------------------------------------------------
     The figure: shapes
     Each shape is nine tiles: x, y (centre), w, h, r (radius),
     rot (deg), fill, o (opacity) in a 400 × 400 box.
     --------------------------------------------------------- */
  const INK = "#ece8e0";
  const MUT = "#75726b";
  const SUR = "#2b2b28";
  const BG = "#0f0f0e";
  const ACC = "#e8a04a";
  const ACC2 = "#c4813a";
  const PAPER = "#cfcac1";
  const LETTER = "#f4f1ea";
  const RED = "#cf5741";
  const C = { W: "#e9e6df", Y: "#e6c34a", R: "#cf5741", O: "#e0873a", B: "#4572b8", G: "#52a066" };

  const t = (x, y, w, h, r = 0, rot = 0, fill = INK, o = 1) => ({ x, y, w, h, r, rot, fill, o });
  const c = (x, y, d, fill) => t(x, y, d, d, d / 2, 0, fill);
  const z = (x = 200, y = 200, fill = INK) => t(x, y, 0, 0, 0, 0, fill, 0);

  const cube = () => {
    const order = [C.W, C.R, C.B, C.Y, C.G, C.W, C.O, C.B, C.R];
    return order.map((fill, i) => t(116 + (i % 3) * 84, 116 + Math.floor(i / 3) * 84, 78, 78, 12, 0, fill));
  };

  const aperture = () => {
    const tiles = [c(200, 200, 300, SUR)];
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      tiles.push(t(200 + 72 * Math.cos(a), 200 + 72 * Math.sin(a), 150, 58, 4, k * 60 + 108, k % 2 ? PAPER : INK));
    }
    tiles.push(c(200, 200, 82, BG), c(214, 186, 10, INK));
    return tiles;
  };

  const SHAPES = {
    // >_  a prompt waiting for input
    prompt: {
      tiles: [
        ...Array.from({ length: 6 }, (_, i) => t(116 + i * 28, 320, 10, 10, 2, 0, MUT)),
        t(150, 170, 112, 22, 11, 36.87, INK),
        t(150, 230, 112, 22, 11, -36.87, INK),
        t(265, 255, 90, 22, 4, 0, ACC),
      ],
    },
    camera: {
      tiles: [
        t(200, 128, 96, 40, 10, 0, INK),
        t(200, 215, 270, 160, 26, 0, INK),
        t(112, 165, 34, 16, 5, 0, BG),
        c(200, 222, 128, BG),
        c(200, 222, 100, SUR),
        c(200, 222, 56, BG),
        c(214, 208, 14, INK),
        t(292, 128, 40, 14, 6, 0, ACC),
        z(200, 222),
      ],
    },
    house: {
      tiles: [
        t(200, 190, 156, 156, 10, 45, ACC),
        t(200, 250, 200, 120, 6, 0, INK),
        t(200, 280, 40, 60, 4, 0, BG),
        t(145, 232, 36, 36, 4, 0, BG),
        t(255, 232, 36, 36, 4, 0, BG),
        t(265, 118, 24, 46, 3, 0, INK),
        t(200, 316, 290, 6, 3, 0, MUT),
        c(86, 300, 26, MUT),
        c(316, 302, 20, MUT),
      ],
    },
    pin: {
      tiles: [
        t(200, 205, 100, 100, 6, 45, ACC),
        c(200, 160, 150, ACC),
        c(200, 160, 54, BG),
        c(150, 300, 12, MUT),
        c(112, 288, 12, MUT),
        c(86, 260, 12, MUT),
        c(78, 224, 12, MUT),
        c(84, 188, 12, MUT),
        c(96, 148, 24, INK),
      ],
    },
    book: {
      tiles: [
        t(144, 205, 122, 166, 10, -5, INK),
        t(256, 205, 122, 166, 10, 5, INK),
        t(200, 212, 10, 176, 5, 0, ACC),
        t(140, 160, 84, 8, 4, -5, MUT),
        t(142, 186, 84, 8, 4, -5, MUT),
        t(145, 212, 60, 8, 4, -5, MUT),
        t(260, 160, 84, 8, 4, 5, MUT),
        t(258, 186, 70, 8, 4, 5, MUT),
        t(272, 306, 14, 44, 3, 0, ACC),
      ],
    },
    coins: {
      tiles: [
        t(168, 292, 128, 28, 14, 0, ACC2),
        t(172, 266, 128, 28, 14, 0, ACC),
        t(166, 240, 128, 28, 14, 0, ACC2),
        t(170, 214, 128, 28, 14, 0, ACC),
        c(272, 168, 46, ACC),
        c(306, 104, 38, ACC2),
        c(330, 54, 30, ACC),
        t(272, 210, 4, 22, 2, 0, MUT),
        t(306, 138, 4, 16, 2, 0, MUT),
      ],
    },
    card: {
      tiles: [
        t(220, 182, 236, 148, 14, -10, MUT),
        t(192, 218, 236, 148, 14, 0, INK),
        t(124, 210, 38, 30, 6, 0, ACC),
        t(118, 258, 34, 8, 4, 0, MUT),
        t(162, 258, 34, 8, 4, 0, MUT),
        t(206, 258, 34, 8, 4, 0, MUT),
        t(250, 258, 34, 8, 4, 0, MUT),
        c(282, 172, 34, C.G),
        t(136, 168, 70, 10, 5, 0, SUR),
      ],
    },
    heart: {
      tiles: [
        t(128, 146, 36, 36, 2, 0, RED),
        t(164, 146, 36, 36, 2, 0, RED),
        t(236, 146, 36, 36, 2, 0, RED),
        t(272, 146, 36, 36, 2, 0, RED),
        t(200, 182, 180, 36, 2, 0, RED),
        t(200, 218, 108, 36, 2, 0, RED),
        t(200, 254, 36, 36, 2, 0, RED),
        t(126, 142, 12, 12, 1, 0, INK),
        t(318, 104, 12, 12, 1, 0, ACC),
      ],
    },
    tree: {
      edges: 1,
      tiles: [
        z(200, 110),
        z(200, 110),
        c(200, 110, 40, ACC),
        c(130, 200, 40, ACC),
        c(270, 200, 40, INK),
        c(95, 290, 40, INK),
        c(165, 290, 40, ACC),
        c(235, 290, 40, INK),
        c(305, 290, 40, INK),
      ],
    },
    cube: { tiles: cube() },
    cert: {
      tiles: [
        t(188, 196, 212, 262, 10, -3, INK),
        t(186, 104, 124, 14, 7, -3, SUR),
        t(186, 142, 156, 7, 3, -3, MUT),
        t(186, 166, 136, 7, 3, -3, MUT),
        t(188, 190, 156, 7, 3, -3, MUT),
        t(246, 318, 18, 62, 3, 18, ACC2),
        t(274, 318, 18, 62, 3, -18, ACC2),
        c(260, 282, 64, ACC),
        c(260, 282, 38, ACC2),
      ],
    },
    aperture: { tiles: aperture() },
    // education: mortarboard over a rolled diploma
    cap: {
      tiles: [
        t(200, 204, 156, 76, 14, 0, INK),
        t(200, 176, 156, 10, 2, 0, SUR),
        t(200, 150, 290, 26, 6, -4, INK),
        c(200, 145, 18, ACC),
        t(326, 186, 4, 66, 2, 0, ACC),
        t(326, 228, 16, 30, 5, 0, ACC),
        t(200, 304, 190, 34, 17, -6, PAPER),
        t(200, 304, 14, 44, 3, -6, ACC2),
        c(86, 96, 10, MUT),
      ],
    },
    // SSC, HSC, BSc: three steps up
    steps: {
      tiles: [
        t(120, 290, 78, 60, 8, 0, MUT),
        t(200, 260, 78, 120, 8, 0, PAPER),
        t(280, 225, 78, 190, 8, 0, INK),
        t(200, 326, 300, 6, 3, 0, MUT),
        t(280, 104, 4, 52, 2, 0, INK),
        t(297, 88, 32, 20, 3, 0, ACC),
        c(120, 244, 14, ACC2),
        c(200, 184, 14, ACC2),
        c(240, 150, 8, MUT),
      ],
    },
    // a processor: pin strips under the package
    chip: {
      tiles: [
        t(200, 168, 250, 12, 6, 0, MUT),
        t(200, 232, 250, 12, 6, 0, MUT),
        t(168, 200, 12, 250, 6, 0, MUT),
        t(232, 200, 12, 250, 6, 0, MUT),
        t(200, 200, 160, 160, 18, 0, INK),
        t(200, 200, 86, 86, 10, 0, SUR),
        c(200, 200, 26, ACC),
        c(140, 140, 10, MUT),
        z(200, 200),
      ],
    },
    // </> for the programming card
    code: {
      tiles: [
        t(120, 170, 96, 22, 11, -36.87, INK),
        t(120, 230, 96, 22, 11, 36.87, INK),
        t(280, 170, 96, 22, 11, 36.87, INK),
        t(280, 230, 96, 22, 11, -36.87, INK),
        t(200, 200, 150, 22, 11, -68, ACC),
        c(170, 320, 12, MUT),
        c(200, 320, 12, MUT),
        c(230, 320, 12, MUT),
        z(200, 200),
      ],
    },
    // a browser window
    browser: {
      tiles: [
        t(200, 205, 280, 210, 16, 0, SUR),
        t(200, 222, 256, 152, 8, 0, INK),
        c(124, 123, 12, RED),
        c(146, 123, 12, C.Y),
        c(168, 123, 12, C.G),
        t(260, 123, 110, 14, 7, 0, MUT),
        t(170, 190, 150, 16, 4, 0, SUR),
        t(156, 218, 122, 8, 4, 0, MUT),
        t(132, 258, 64, 22, 11, 0, ACC),
      ],
    },
    // a stack of database servers
    database: {
      tiles: [
        t(200, 130, 200, 70, 30, 0, INK),
        t(200, 210, 200, 70, 30, 0, INK),
        t(200, 290, 200, 70, 30, 0, INK),
        t(158, 130, 76, 8, 4, 0, MUT),
        t(158, 210, 76, 8, 4, 0, MUT),
        t(158, 290, 76, 8, 4, 0, MUT),
        c(262, 130, 14, ACC),
        c(262, 210, 14, C.G),
        c(262, 290, 14, ACC),
      ],
    },
    // a controller for the esports line
    gamepad: {
      tiles: [
        c(120, 245, 96, INK),
        c(280, 245, 96, INK),
        t(200, 210, 260, 130, 60, 0, INK),
        t(130, 200, 52, 16, 3, 0, SUR),
        t(130, 200, 16, 52, 3, 0, SUR),
        c(262, 182, 22, ACC),
        c(292, 210, 22, RED),
        c(232, 210, 22, C.B),
        c(262, 238, 22, C.G),
      ],
    },
    // a chat bubble, someone is typing
    chat: {
      tiles: [
        t(130, 258, 44, 44, 6, 45, INK),
        t(200, 180, 260, 170, 40, 0, INK),
        c(150, 180, 22, MUT),
        c(200, 180, 22, MUT),
        c(250, 180, 22, ACC),
        t(292, 304, 120, 56, 28, 0, ACC),
        t(292, 304, 64, 8, 4, 0, ACC2),
        z(292, 304),
        z(200, 180),
      ],
    },
    // bar chart of judges, Codeforces in front
    bars: {
      tiles: [
        t(200, 320, 280, 6, 3, 0, MUT),
        t(110, 217, 44, 200, 6, 0, ACC),
        t(170, 277, 44, 80, 6, 0, INK),
        t(230, 292, 44, 50, 6, 0, INK),
        t(290, 297, 44, 40, 6, 0, INK),
        c(110, 92, 28, ACC),
        t(220, 150, 150, 8, 4, -28, ACC2),
        c(300, 100, 10, MUT),
        c(326, 76, 8, MUT),
      ],
    },
    // a ladybug: it's not a bug, it's a feature
    bug: {
      tiles: [
        t(176, 92, 4, 44, 2, -30, INK),
        t(224, 92, 4, 44, 2, 30, INK),
        c(200, 132, 72, INK),
        c(200, 222, 176, RED),
        t(200, 230, 6, 160, 3, 0, BG),
        c(158, 196, 30, BG),
        c(242, 196, 30, BG),
        c(150, 258, 26, BG),
        c(250, 258, 26, BG),
      ],
    },
    // a medal for the GPA line
    medal: {
      tiles: [
        t(176, 112, 34, 112, 4, -18, C.B),
        t(224, 112, 34, 112, 4, 18, RED),
        t(200, 166, 60, 16, 4, 0, MUT),
        c(200, 246, 150, ACC),
        c(200, 246, 110, ACC2),
        c(200, 246, 74, ACC),
        t(200, 246, 40, 40, 4, 0, INK),
        t(200, 246, 40, 40, 4, 45, INK),
        c(306, 150, 10, INK),
      ],
    },
    // signal bars, the last two never quite light up
    signal: {
      tiles: [
        t(130, 275, 36, 50, 6, 0, INK),
        t(180, 250, 36, 100, 6, 0, INK),
        t(230, 225, 36, 150, 6, 0, SUR),
        t(280, 200, 36, 200, 6, 0, SUR),
        t(205, 316, 220, 6, 3, 0, MUT),
        t(318, 96, 54, 12, 6, 45, RED),
        t(318, 96, 54, 12, 6, -45, RED),
        c(90, 120, 10, MUT),
        z(205, 250),
      ],
    },
    envelope: {
      tiles: [
        t(200, 160, 170, 170, 10, 45, PAPER),
        t(200, 150, 186, 124, 6, 0, LETTER),
        t(200, 236, 244, 152, 12, 0, INK),
        t(200, 112, 116, 8, 4, 0, MUT),
        t(186, 132, 88, 8, 4, 0, MUT),
        c(200, 236, 36, ACC),
        c(306, 92, 12, MUT),
        c(332, 68, 9, MUT),
        c(352, 48, 6, MUT),
      ],
    },
    // the signature: the same nine tiles spell MA
    ma: {
      tiles: [
        t(82, 200, 22, 150, 11, 0, INK),
        t(188, 200, 22, 150, 11, 0, INK),
        t(108, 168, 104, 22, 11, 55.5, INK),
        t(162, 168, 104, 22, 11, -55.5, INK),
        t(250, 200, 150, 22, 11, -70.35, INK),
        t(300, 200, 150, 22, 11, 70.35, INK),
        t(275, 228, 60, 18, 4, 0, ACC),
        c(350, 268, 18, ACC),
        t(205, 316, 280, 6, 3, 0, MUT),
      ],
    },
  };

  // each tile drifts its own way while a shape dissolves into the next
  const seeds = Array.from({ length: 9 }, (_, k) => ({
    x: Math.cos(k * 2.399),
    y: Math.sin(k * 2.399),
    r: (((k * 37) % 9) - 4) / 4,
  }));

  /* ---------------------------------------------------------
     The figure: DOM
     --------------------------------------------------------- */
  const stage = $("#stage");
  const tilesG = $("#stageTiles");
  const edges = $("#stageEdges");
  const backdrop = $("#stageBackdrop");
  const caption = $("#stageCaption");
  const captionNo = $("#stageNo");
  const captionLabel = $("#stageLabel");
  const heroSlot = $("#heroSlot");
  const projNo = $("#projNo");
  const stageFile = $("#stageFile");
  const stageFrame = $("#stageFrame");
  const hudCells = $$("#hud i");
  if (!stage || !tilesG) return;

  const NS = "http://www.w3.org/2000/svg";
  const rects = Array.from({ length: 9 }, () => {
    const r = document.createElementNS(NS, "rect");
    tilesG.appendChild(r);
    return r;
  });

  /* ---------------------------------------------------------
     Stops: where each figure is fully formed, in scroll pixels
     --------------------------------------------------------- */
  let stops = [];
  // the projects track moves faster than the scroll so the pin does not drag
  const PIN_SPEED = 0.6;
  let pinST = null;
  const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;

  function placeFor(kind) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw < 900;

    if (kind === "hero" && heroSlot) {
      const r = heroSlot.getBoundingClientRect();
      const top = r.top + window.scrollY;
      const size = mobile ? Math.min(r.width * 0.78, r.height * 0.86) : Math.min(r.width, r.height) * 0.86;
      return { cx: r.left + r.width / 2, cy: top + r.height / 2, size };
    }
    if (mobile) return { cx: vw - 48, cy: vh - 48, size: 60 };
    if (kind === "left") {
      const intro = $(".projects-pin__intro");
      const r = intro.getBoundingClientRect();
      return { cx: r.left + r.width / 2, cy: vh * 0.66, size: Math.min(vw * 0.24, vh * 0.4, 360) };
    }
    if (kind === "corner") return { cx: vw - 96, cy: vh - 96, size: 120 };
    return { cx: vw * 0.74, cy: vh * 0.52, size: Math.min(vw * 0.34, vh * 0.58, 500) };
  }

  function buildStops() {
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const list = [
      {
        pos: 0,
        shape: (heroSlot && heroSlot.dataset.shape) || "prompt",
        place: placeFor("hero"),
        no: "01",
        label: (heroSlot && heroSlot.dataset.label) || "Hello, world",
      },
    ];

    $$(".chapter[data-shape]").forEach((sec) => {
      list.push({
        pos: docTop(sec) - vh * 0.3,
        shape: sec.dataset.shape,
        place: placeFor(sec.dataset.place || "right"),
        no: (sec.querySelector(".eyebrow")?.textContent.match(/\d+/) || ["00"])[0],
        label: sec.dataset.label,
      });
    });

    // beats: smaller moments inside a chapter that get a figure of their own
    $$("[data-beat]").forEach((el) => {
      if (!SHAPES[el.dataset.beat]) return;
      const sec = el.closest(".chapter");
      list.push({
        pos: docTop(el) - vh * 0.5,
        shape: el.dataset.beat,
        place: placeFor(el.dataset.place || (sec && sec.dataset.place) || "right"),
        no: el.dataset.no || ((sec && sec.querySelector(".eyebrow")?.textContent.match(/\d+/)) || ["00"])[0],
        label: el.dataset.label,
      });
    });

    const track = $("#ptrack");
    const panels = $$(".panel[data-shape]");
    if (pinST && track) {
      const x = gsap.getProperty(track, "x");
      const total = pinST.end - pinST.start;
      panels.forEach((p, j) => {
        const shift = p.getBoundingClientRect().left - x - vw * 0.44;
        list.push({
          pos: pinST.start + Math.min(total, Math.max(0, shift * PIN_SPEED)),
          shape: p.dataset.shape,
          place: placeFor("left"),
          no: "03",
          label: p.dataset.label,
          panel: j,
        });
      });
    } else {
      panels.forEach((p, j) => {
        list.push({ pos: docTop(p) - vh * 0.4, shape: p.dataset.shape, place: placeFor("right"), no: "03", label: p.dataset.label, panel: j });
      });
    }

    stops = list.sort((a, b) => a.pos - b.pos);
    lastKey = "";
    stops[0].pos = Math.min(0, stops[0].pos);
  }

  /* ---------------------------------------------------------
     Render loop
     --------------------------------------------------------- */
  const intro = { p: reduced ? 1 : 0 };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let lastLabel = "";
  let lastPanel = -1;
  let lastKey = "";

  // cheap hex colour mix, cached per colour
  const rgbCache = {};
  const rgb = (hex) =>
    rgbCache[hex] || (rgbCache[hex] = [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16)));
  const mix = (h1, h2, t) => {
    if (h1 === h2) return h1;
    const a = rgb(h1);
    const b = rgb(h2);
    return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
  };

  if (finePointer && !reduced) {
    window.addEventListener(
      "pointermove",
      (e) => {
        mouse.tx = (e.clientX / window.innerWidth - 0.5) * 18;
        mouse.ty = (e.clientY / window.innerHeight - 0.5) * 18;
      },
      { passive: true }
    );
  }

  function render() {
    if (!stops.length) return;
    const y = window.scrollY;

    let i = stops.length - 1;
    for (let k = 0; k < stops.length - 1; k++) {
      if (y < stops[k + 1].pos) {
        i = k;
        break;
      }
    }
    const a = stops[i];
    const b = stops[i + 1] || a;
    let m = 0;
    // hold the current figure while its chapter is read; rebuild as the next one arrives
    if (b !== a && y > a.pos) {
      const len = Math.min(window.innerHeight * 0.6, (b.pos - a.pos) * 0.8);
      m = easeInOut(clamp01((y - (b.pos - len)) / len));
    }

    // follow the pointer, then bail out early if nothing on screen would change
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    const mx = Math.round(mouse.x * 2) / 2;
    const my = Math.round(mouse.y * 2) / 2;
    const key = i + "|" + m.toFixed(4) + "|" + intro.p.toFixed(3) + "|" + mx + "|" + my;
    if (key === lastKey) return;
    const tilesDirty = key.split("|").slice(0, 3).join("|") !== lastKey.split("|").slice(0, 3).join("|");
    lastKey = key;

    const A = SHAPES[a.shape];
    const B = SHAPES[b.shape];
    const bump = Math.sin(m * Math.PI);
    const scatter = 1 - intro.p;

    for (let k = 0; tilesDirty && k < 9; k++) {
      const p = A.tiles[k];
      const q = B.tiles[k];
      const s = seeds[k];
      const w = Math.max(0, lerp(p.w, q.w, m));
      const h = Math.max(0, lerp(p.h, q.h, m));
      const cx = lerp(p.x, q.x, m) + s.x * (46 * bump + 220 * scatter);
      const cy = lerp(p.y, q.y, m) + s.y * (46 * bump + 220 * scatter);
      const rot = lerp(p.rot, q.rot, m) + s.r * (40 * bump + 160 * scatter);
      const r = Math.min(lerp(p.r, q.r, m), w / 2, h / 2);
      const fill = m <= 0 ? p.fill : m >= 1 ? q.fill : mix(p.fill, q.fill, m);
      const el = rects[k];
      el.setAttribute("x", (cx - w / 2).toFixed(2));
      el.setAttribute("y", (cy - h / 2).toFixed(2));
      el.setAttribute("width", w.toFixed(2));
      el.setAttribute("height", h.toFixed(2));
      el.setAttribute("rx", Math.max(0, r).toFixed(2));
      el.setAttribute("transform", `rotate(${rot.toFixed(2)} ${cx.toFixed(2)} ${cy.toFixed(2)})`);
      el.setAttribute("fill", fill);
      el.setAttribute("opacity", (lerp(p.o, q.o, m) * intro.p).toFixed(3));
      // the nav HUD mirrors every tile's colour
      const cell = hudCells[k];
      if (cell) {
        cell.style.backgroundColor = fill;
        cell.style.opacity = Math.max(0.18, lerp(p.o, q.o, m)).toFixed(2);
      }
    }

    edges.style.opacity = lerp(A.edges || 0, B.edges || 0, m) * intro.p * (1 - bump * 0.6);

    // position and size of the whole figure
    const size = lerp(a.place.size, b.place.size, m);
    const cx = lerp(a.place.cx, b.place.cx, m) + mx;
    const cy = lerp(a.place.cy, b.place.cy, m) + my;
    stage.style.transform = `translate(${(cx - size / 2).toFixed(1)}px, ${(cy - size / 2).toFixed(1)}px) scale(${(size / 400).toFixed(4)})`;

    backdrop.style.opacity = clamp01((220 - size) / 80);
    const big = clamp01((size - 200) / 80);
    caption.style.opacity = (big * (0.2 + 0.8 * Math.abs(1 - 2 * m)) * intro.p).toFixed(3);
    // the viewfinder pulls out of focus while the tiles rebuild
    if (stageFrame) {
      stageFrame.style.opacity = (big * intro.p * (1 - bump * 0.5)).toFixed(3);
      stageFrame.style.transform = `scale(${(1 + bump * 0.08 + (1 - intro.p) * 0.2).toFixed(4)})`;
    }

    const now = m < 0.5 ? a : b;
    if (now.label !== lastLabel) {
      lastLabel = now.label;
      captionNo.textContent = now.no;
      captionLabel.textContent = now.label;
      if (stageFile) stageFile.textContent = now.shape + ".fig";
    }
    if (projNo && now.panel != null && now.panel !== lastPanel) {
      lastPanel = now.panel;
      projNo.textContent = String(now.panel + 1).padStart(2, "0");
    }
  }

  gsap.ticker.add(render);
  ScrollTrigger.addEventListener("refresh", buildStops);

  /* ---------------------------------------------------------
     Hero: entrance and exit
     --------------------------------------------------------- */
  function splitWords(el) {
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else {
              const span = document.createElement("span");
              span.className = "w";
              span.textContent = part;
              frag.appendChild(span);
            }
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    walk(el);
    return $$(".w", el);
  }

  const heroTitle = $("#heroTitle");
  const heroWords = heroTitle ? splitWords(heroTitle) : [];

  if (!reduced) {
    gsap.from(heroWords, { yPercent: 50, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.035, delay: 0 });
    gsap.from(".hero__in", { y: 12, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.06, delay: 0.15 });
    gsap.to(intro, { p: 1, duration: 1, ease: "power3.out", delay: 0 });

    gsap.to(".hero__copy", {
      y: -96,
      opacity: 0,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 20%", scrub: true },
    });
    gsap.to("#scrollCue", {
      opacity: 0,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "+=160", scrub: true },
    });
  }

  /* ---------------------------------------------------------
     Chapter labels decode like a terminal as they arrive.
     Only letters scramble; chapter numbers stay put because
     buildStops reads them.
     --------------------------------------------------------- */
  const GLYPHS = "<>/_#*+=~{}[]";
  if (!reduced) {
    $$(".chapter .eyebrow, .projects-pin__intro .eyebrow").forEach((el) => {
      const final = el.textContent;
      const run = () => {
        const state = { p: 0 };
        el.classList.add("is-decoding");
        gsap.to(state, {
          p: 1,
          duration: 0.9,
          ease: "power2.out",
          onUpdate: () => {
            const keep = Math.floor(state.p * final.length);
            let out = "";
            for (let i = 0; i < final.length; i++) {
              const ch = final[i];
              out += i < keep || !/[a-z]/i.test(ch) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
            }
            el.textContent = out;
          },
          onComplete: () => {
            el.textContent = final;
            el.classList.remove("is-decoding");
          },
        });
      };
      ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: run });
    });
  }

  /* ---------------------------------------------------------
     Hero: one word keeps recompiling itself
     --------------------------------------------------------- */
  const rotor = $("#rotor");
  if (rotor && !reduced) {
    const words = (rotor.dataset.words || "full‑stack web apps|campus tools|pixel‑art games|rental platforms|booking systems").split("|");
    let w = 0;
    const swap = () => {
      const from = words[w];
      w = (w + 1) % words.length;
      const to = words[w];
      const len = Math.max(from.length, to.length);
      const state = { p: 0 };
      rotor.classList.add("is-decoding");
      gsap.to(state, {
        p: 1,
        duration: 0.9,
        ease: "power2.inOut",
        onUpdate: () => {
          const keep = Math.floor(state.p * len);
          let out = "";
          for (let i = 0; i < len; i++) {
            const ch = i < keep ? to[i] : from[i];
            if (ch === undefined) continue;
            out += i < keep || ch === " " ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          }
          rotor.textContent = out;
        },
        onComplete: () => {
          rotor.textContent = to;
          rotor.classList.remove("is-decoding");
        },
      });
    };
    let timer = setInterval(swap, 3200);
    document.addEventListener("visibilitychange", () => {
      clearInterval(timer);
      if (!document.hidden) timer = setInterval(swap, 3200);
    });
  }

  /* ---------------------------------------------------------
     Hero stats count up once
     --------------------------------------------------------- */
  $$(".stat b[data-count]").forEach((b) => {
    const end = Number(b.dataset.count);
    const fmt = (v) => Math.round(v).toLocaleString("en-US");
    b.textContent = fmt(end);
    if (reduced) return;
    const counter = { v: 0 };
    b.textContent = "0";
    gsap.to(counter, { v: end, duration: 1.6, ease: "power3.out", delay: 0.5, onUpdate: () => (b.textContent = fmt(counter.v)) });
  });

  /* ---------------------------------------------------------
     Chapter rail follows the reader
     --------------------------------------------------------- */
  const railLinks = $$("#rail a[data-for]");
  const railSecs = railLinks.map((l) => document.getElementById(l.dataset.for));
  let railOn = -1;
  // live rects stay right even while the projects section is pinned
  const updateRail = () => {
    const mid = window.innerHeight * 0.55;
    let on = 0;
    railSecs.forEach((sec, k) => {
      if (sec && sec.getBoundingClientRect().top <= mid) on = k;
    });
    if (on === railOn) return;
    railOn = on;
    railLinks.forEach((l, k) => l.classList.toggle("is-active", k === on));
  };
  if (railLinks.length) {
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: updateRail, onRefresh: updateRail });
  }

  /* ---------------------------------------------------------
     Tile reveal: images uncover through the same 3×3 grid
     the figure is made of
     --------------------------------------------------------- */
  const tileMasks = new Map();
  if (!reduced) {
    $$("[data-tiles]").forEach((el) => {
      const mask = document.createElement("span");
      mask.className = "tmask";
      mask.setAttribute("aria-hidden", "true");
      for (let k = 0; k < 9; k++) mask.appendChild(document.createElement("i"));
      el.appendChild(mask);
      tileMasks.set(el, $$("i", mask));
    });
  }
  const TILE_OUT = { scale: 0, rotate: 90, ease: "power2.inOut", stagger: { grid: [3, 3], from: "random", amount: 0.5 } };

  tileMasks.forEach((cells, el) => {
    if (el.closest(".panel")) return; // panels are handled with the pinned track
    gsap.set(cells, { scale: 1, rotate: 0 });
    ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      once: true,
      onEnter: () => gsap.to(cells, { ...TILE_OUT, duration: 0.6 }),
    });
  });

  /* ---------------------------------------------------------
     Skills: cards flip up, tools pop in as chips
     --------------------------------------------------------- */
  $$(".skill .skill__tools").forEach((p) => {
    const names = p.textContent.split("·").map((s) => s.trim()).filter(Boolean);
    p.textContent = "";
    p.classList.add("is-chips");
    names.forEach((n) => {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = n;
      p.appendChild(chip);
    });
  });

  const skills = $$(".skill");
  if (!reduced && skills.length) {
    skills.forEach((s) => s.classList.remove("reveal"));
    gsap.set(skills, { opacity: 0, rotateX: -65, y: 24, transformOrigin: "50% 0%" });
    gsap.set(".skill .chip", { opacity: 0, scale: 0.6 });
    ScrollTrigger.batch(skills, {
      start: "top 88%",
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, { opacity: 1, rotateX: 0, y: 0, duration: 0.9, ease: "back.out(1.4)", stagger: 0.12 });
        batch.forEach((card, k) =>
          gsap.to($$(".chip", card), { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2.5)", stagger: 0.04, delay: 0.35 + k * 0.12 })
        );
      },
    });
  }

  /* ---------------------------------------------------------
     Words light up as you read
     --------------------------------------------------------- */
  $$("[data-split]").forEach((el) => {
    const words = splitWords(el);
    if (reduced) return;
    gsap.fromTo(
      words,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 88%", end: "top 48%", scrub: true },
      }
    );
  });

  if (!reduced) {
    if ($(".reveal")) gsap.set(".reveal", { opacity: 0, y: 28 });
    ScrollTrigger.batch(".reveal", {
      start: "top 90%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08 }),
    });

    if ($(".cert-table")) gsap.set(".cert-table .cert-row", { opacity: 0, x: -24 });
    ScrollTrigger.batch(".cert-table .cert-row", {
      start: "top 92%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, x: 0, duration: 0.7, ease: "power3.out", stagger: 0.06 }),
    });
  }

  /* ---------------------------------------------------------
     Problem solving: bars grow and numbers count with scroll
     --------------------------------------------------------- */
  const cpList = $("#cpList");
  if (cpList) {
    const st = { trigger: cpList, start: "top 85%", end: "top 40%", scrub: true };
    if (reduced) {
      $$("b[data-count]", cpList).forEach((b) => (b.textContent = b.dataset.count));
    } else {
      gsap.fromTo($$("li", cpList), { "--g": 0 }, { "--g": 1, ease: "power2.out", stagger: 0.12, scrollTrigger: st });
      $$("b[data-count]", cpList).forEach((b) => {
        const counter = { v: 0 };
        gsap.to(counter, {
          v: Number(b.dataset.count),
          ease: "power2.out",
          scrollTrigger: st,
          onUpdate: () => (b.textContent = String(Math.round(counter.v))),
        });
      });
    }
  }

  /* ---------------------------------------------------------
     Projects: pinned, the track slides sideways
     --------------------------------------------------------- */
  const mm = gsap.matchMedia();
  mm.add("(min-width: 900px)", () => {
    const track = $("#ptrack");
    const section = $("#projects");
    if (!track || !section) return;
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => "+=" + distance() * PIN_SPEED,
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
    pinST = tween.scrollTrigger;

    if (!reduced) {
      $$(".panel__media img", track).forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -6 },
          {
            xPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: img.closest(".panel"), containerAnimation: tween, start: "left right", end: "right left", scrub: true },
          }
        );
      });
      // each screenshot uncovers tile by tile as its panel slides in
      $$(".panel__media", track).forEach((media) => {
        const cells = tileMasks.get(media);
        if (!cells) return;
        gsap.fromTo(
          cells,
          { scale: 1, rotate: 0 },
          {
            ...TILE_OUT,
            scrollTrigger: { trigger: media.closest(".panel"), containerAnimation: tween, start: "left 96%", end: "left 58%", scrub: true },
          }
        );
      });
      $$(".panel", track).forEach((panel) => {
        gsap.fromTo(
          panel,
          { opacity: 0.3, scale: 0.94 },
          {
            opacity: 1,
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: panel, containerAnimation: tween, start: "left 98%", end: "left 55%", scrub: true },
          }
        );
      });
    }

    return () => {
      pinST = null;
    };
  });

  // small screens: projects stack, screenshots uncover once
  mm.add("(max-width: 899px)", () => {
    tileMasks.forEach((cells, el) => {
      if (!el.closest(".panel")) return;
      gsap.set(cells, { scale: 1, rotate: 0 });
      ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => gsap.to(cells, { ...TILE_OUT, duration: 0.6 }) });
    });
  });

  /* ---------------------------------------------------------
     Photos: columns drift at different speeds
     --------------------------------------------------------- */
  let galleryTweens = [];
  let refreshTimer = null;
  const speeds = [40, -60, 70, -30];

  function setupGallery() {
    galleryTweens.forEach((tw) => tw.scrollTrigger && tw.scrollTrigger.kill());
    galleryTweens.forEach((tw) => tw.kill());
    galleryTweens = [];
    if (reduced) return;
    $$(".gallery__col").forEach((col, k) => {
      const s = speeds[k % speeds.length];
      galleryTweens.push(
        gsap.fromTo(
          col,
          { y: -s },
          { y: s, ease: "none", scrollTrigger: { trigger: "#galleryGrid", start: "top bottom", end: "bottom top", scrub: true } }
        )
      );
    });
  }

  document.addEventListener("gallery:change", () => {
    setupGallery();
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120);
  });
  setupGallery();

  /* ---------------------------------------------------------
     Scroll fast and things lean into it, then settle back
     --------------------------------------------------------- */
  if (!reduced) {
    const lean = { v: 0 };
    const setPanels = $(".panel") ? gsap.quickSetter(".panel", "skewX", "deg") : null;
    const setGallery = $("#galleryGrid") ? gsap.quickSetter("#galleryGrid", "skewY", "deg") : null;
    const apply = () => {
      if (setPanels) setPanels(lean.v);
      if (setGallery) setGallery(lean.v * -0.4);
    };
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const v = gsap.utils.clamp(-5, 5, self.getVelocity() / -350);
        if (Math.abs(v) > Math.abs(lean.v)) {
          lean.v = v;
          gsap.to(lean, { v: 0, duration: 0.8, ease: "power3.out", overwrite: true, onUpdate: apply });
        }
      },
    });
  }

  /* ---------------------------------------------------------
     Marquee: runs the way you scroll, faster when you scroll faster
     --------------------------------------------------------- */
  const marqueeRow = $("#marqueeRow");
  if (marqueeRow && !reduced) {
    const loop = gsap.to(marqueeRow, { xPercent: -50, ease: "none", duration: 24, repeat: -1, paused: true });
    loop.totalTime(loop.duration() * 500); // room to run backwards
    let dir = 1;
    ScrollTrigger.create({
      trigger: ".marquee",
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
      onUpdate: (self) => {
        dir = self.direction;
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 180, 9);
        gsap.to(loop, { timeScale: dir * boost, duration: 0.15, overwrite: true });
        gsap.to(loop, { timeScale: dir, duration: 1.2, ease: "power2.out", delay: 0.2 });
      },
    });
  }

  /* ---------------------------------------------------------
     Contact: how far did you scroll to get here
     --------------------------------------------------------- */
  const odoM = $("#odoMeters");
  const odoP = $("#odoPhones");
  if (odoM && odoP) {
    // CSS pixels are 1/96 inch; a phone screen is about 15 cm tall
    const tick = () => {
      const m = (window.scrollY * 0.0254) / 96;
      odoM.textContent = m.toFixed(1);
      odoP.textContent = String(Math.round(m / 0.15));
    };
    ScrollTrigger.create({ trigger: "#odometer", start: "top bottom", end: "bottom top", onUpdate: tick, onEnter: tick, onEnterBack: tick });
  }

  /* ---------------------------------------------------------
     Reading progress
     --------------------------------------------------------- */
  const progress = $("#progress");
  if (progress) {
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => (progress.style.transform = `scaleX(${self.progress.toFixed(4)})`),
    });
  }

  /* ---------------------------------------------------------
     Keep everything measured after fonts and images settle
     --------------------------------------------------------- */
  ScrollTrigger.refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
