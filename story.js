/* Mubasshir Ahin — scroll story
   Nine tiles on a dark plate rebuild themselves into a new figure for every
   chapter. Also runs the curtain, hero, stacking cards and the cursor.
   Needs gsap, ScrollTrigger and (optionally) Lenis. */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const curtainEl = $("#curtain");

  if (!window.gsap || !window.ScrollTrigger) {
    if (curtainEl) curtainEl.classList.add("is-done");
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  // start at the top on reload so the intro plays from the prompt
  if ("scrollRestoration" in history && !location.hash) history.scrollRestoration = "manual";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  // speeds up over the first fifth, holds one steady speed, then settles over
  // the last fifth: for long trips, where easeInOut would rush the middle
  const glide = (t, r = 0.2) => {
    const v = 1 / (1 - r);
    if (t < r) return (v * t * t) / (2 * r);
    if (t > 1 - r) return 1 - (v * (1 - t) * (1 - t)) / (2 * r);
    return v * (t - r / 2);
  };
  const WIDE = 960;

  /* ---------------------------------------------------------
     Smooth scroll
     --------------------------------------------------------- */
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ lerp: 0.11, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
    window.__lenis = lenis;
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
      if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
      else target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
  });

  const lightbox = $("#lightbox");
  if (lightbox && lenis) {
    new MutationObserver(() => (lightbox.hidden ? lenis.start() : lenis.stop())).observe(lightbox, {
      attributes: true,
      attributeFilter: ["hidden"],
    });
  }

  /* ---------------------------------------------------------
     Curtain: nine panels open the page, and close it when you
     leave for the other page
     --------------------------------------------------------- */
  const curtainCells = curtainEl ? $$(".curtain__grid i", curtainEl) : [];
  const curtainCount = $("#curtainCount");
  const curtainMeta = curtainEl ? $(".curtain__meta", curtainEl) : null;
  const introQueue = [];
  const onIntro = (fn) => introQueue.push(fn);

  function openCurtain() {
    const run = () => introQueue.splice(0).forEach((fn) => fn());
    if (!curtainEl || reduced) {
      if (curtainEl) curtainEl.classList.add("is-done");
      run();
      return;
    }
    const first = !sessionStorage.getItem("ma-seen");
    sessionStorage.setItem("ma-seen", "1");
    const counter = { v: 0 };
    const tl = gsap.timeline();
    tl.to(counter, {
      v: 100,
      duration: first ? 1.1 : 0.35,
      ease: "power2.inOut",
      onUpdate: () => curtainCount && (curtainCount.textContent = String(Math.round(counter.v)).padStart(3, "0")),
    })
      .to(curtainMeta, { opacity: 0, duration: 0.25 })
      .to(curtainCells, {
        scaleY: 0,
        transformOrigin: (k) => (Math.floor(k / 3) % 2 ? "50% 100%" : "50% 0%"),
        duration: 0.75,
        ease: "power3.inOut",
        stagger: { grid: [3, 3], from: "center", amount: 0.3 },
        onStart: () => setTimeout(run, 180),
      }, "<0.05")
      .add(() => curtainEl.classList.add("is-done"));
  }

  function closeCurtain(href) {
    if (!curtainEl || reduced) {
      window.location.href = href;
      return;
    }
    curtainEl.classList.remove("is-done");
    gsap.set(curtainMeta, { opacity: 0 });
    gsap.fromTo(
      curtainCells,
      { scaleY: 0, transformOrigin: (k) => (Math.floor(k / 3) % 2 ? "50% 0%" : "50% 100%") },
      {
        scaleY: 1,
        duration: 0.55,
        ease: "power3.inOut",
        stagger: { grid: [3, 3], from: "edges", amount: 0.25 },
        onComplete: () => (window.location.href = href),
      }
    );
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
    const url = new URL(a.href, window.location.href);
    if (url.origin !== window.location.origin || !/\.html$/.test(url.pathname)) return;
    if (url.pathname === window.location.pathname) return;
    e.preventDefault();
    closeCurtain(a.href);
  });

  // coming back through the history: the page may still have the curtain down
  window.addEventListener("pageshow", (e) => {
    if (e.persisted && curtainEl) {
      gsap.set(curtainCells, { scaleY: 0 });
      curtainEl.classList.add("is-done");
    }
  });

  /* ---------------------------------------------------------
     The figure: shapes
     Each shape is nine tiles: x, y (centre), w, h, r (radius),
     rot (deg), fill, o (opacity) in a 400 × 400 box.
     --------------------------------------------------------- */
  const INK = "#eceee8";
  const MUT = "#6c726d";
  const SUR = "#2a2e2b";
  const BG = "#121412";
  const ACC = "#ff5a1f";
  const ACC2 = "#c8441a";
  const PAPER = "#c9cdc6";
  const LETTER = "#f7f8f4";
  const RED = "#e5484d";
  const FLAME = "#ffc46b";
  // shapes are drawn for a dark ground; on the light page the same tiles are
  // re-inked so the figure reads without a plate behind it
  const ON_LIGHT = {
    [INK]: "#121412",
    [MUT]: "#9aa09a",
    [SUR]: "#c9cdc5",
    [BG]: "#eceee9",
    [PAPER]: "#6e746f",
    [LETTER]: "#353a36",
    [FLAME]: "#ff9a3d",
  };
  const C = { W: "#eceee8", Y: "#f2c94c", R: "#e5484d", O: "#ff8a3d", B: "#3f7bf0", G: "#3dbb78" };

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

  // a clock that tells the real time in Dhaka
  const hand = (deg, len, w, fill) => {
    const a = (deg * Math.PI) / 180;
    return t(200 + Math.sin(a) * len * 0.42, 200 - Math.cos(a) * len * 0.42, w, len, w / 2, deg, fill);
  };
  const clock = () => {
    let h = 10;
    let m = 10;
    try {
      const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      h = Number(parts.find((p) => p.type === "hour").value);
      m = Number(parts.find((p) => p.type === "minute").value);
    } catch (e) { /* keep 10:10 */ }
    return [
      t(200, 64, 60, 20, 10, 0, MUT),
      c(200, 205, 260, INK),
      t(200, 100, 8, 24, 4, 0, SUR),
      t(200, 310, 8, 24, 4, 0, SUR),
      t(95, 205, 24, 8, 4, 0, SUR),
      t(305, 205, 24, 8, 4, 0, SUR),
      { ...hand(((h % 12) + m / 60) * 30, 64, 14, BG), y: 200 - Math.cos((((h % 12) + m / 60) * 30 * Math.PI) / 180) * 64 * 0.42 + 5 },
      { ...hand(m * 6, 96, 8, ACC), y: 200 - Math.cos((m * 6 * Math.PI) / 180) * 96 * 0.42 + 5 },
      c(200, 205, 20, ACC),
    ];
  };

  const SHAPES = {
    // >_  a prompt waiting for input
    prompt: {
      tiles: [
        ...Array.from({ length: 6 }, (_, i) => t(130 + i * 28, 320, 10, 10, 2, 0, MUT)),
        t(160, 170, 112, 22, 11, 36.87, INK),
        t(160, 230, 112, 22, 11, -36.87, INK),
        t(275, 255, 90, 22, 4, 0, ACC),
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
    // a little player for the videos page: screen, play button, scrub bar
    film: {
      tiles: [
        t(200, 180, 300, 190, 26, 0, INK),
        c(200, 180, 96, ACC),
        t(196, 166, 40, 13, 6.5, 36.87, BG),
        t(196, 194, 40, 13, 6.5, -36.87, BG),
        c(82, 112, 14, ACC),
        t(200, 316, 300, 10, 5, 0, MUT),
        t(130, 316, 160, 10, 5, 0, ACC),
        c(210, 316, 26, INK),
        z(200, 180),
      ],
    },
    // a ringed planet for the about chapter, head in the sky
    planet: {
      tiles: [
        // ring behind: an orange ellipse with the middle punched out
        t(200, 205, 344, 92, 46, -16, ACC),
        t(200, 205, 300, 54, 27, -16, BG),
        c(200, 200, 168, INK),
        t(182, 162, 108, 13, 6.5, -16, SUR),
        // the near edge of the ring crossing in front of the planet
        t(209, 240, 168, 16, 8, -16, ACC),
        c(88, 100, 34, PAPER),
        c(320, 88, 12, MUT),
        c(84, 310, 8, MUT),
        c(330, 320, 7, PAPER),
      ],
    },
    // a rocket for the work chapter
    rocket: {
      tiles: [
        t(150, 262, 34, 84, 12, -18, ACC),
        t(250, 262, 34, 84, 12, 18, ACC),
        t(200, 318, 40, 62, 20, 0, ACC),
        t(200, 312, 18, 34, 9, 0, FLAME),
        t(200, 196, 96, 196, 48, 0, INK),
        c(200, 168, 48, SUR),
        c(208, 160, 12, INK),
        c(312, 96, 10, MUT),
        c(92, 150, 8, MUT),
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
    // a suitcase on wheels for the travel log
    suitcase: {
      tiles: [
        t(200, 128, 96, 44, 14, 0, INK),
        t(200, 134, 60, 22, 6, 0, BG),
        t(200, 228, 240, 170, 20, 0, ACC),
        t(144, 228, 14, 170, 2, 0, ACC2),
        t(256, 228, 14, 170, 2, 0, ACC2),
        t(200, 222, 64, 40, 6, -8, LETTER),
        c(132, 322, 24, INK),
        c(268, 322, 24, INK),
        t(200, 338, 300, 6, 3, 0, MUT),
      ],
    },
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
    clock: { tiles: clock() },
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
  const plate = $("#plate");
  const tilesG = $("#stageTiles");
  const edges = $("#stageEdges");
  const heroSlot = $("#heroSlot");
  const hudCells = $$("#hud i");
  const hasStage = !!(stage && tilesG);

  const NS = "http://www.w3.org/2000/svg";
  const rects = hasStage
    ? Array.from({ length: 9 }, () => {
        const r = document.createElementNS(NS, "rect");
        tilesG.appendChild(r);
        return r;
      })
    : [];

  // the clock keeps time while the page is open
  setInterval(() => {
    SHAPES.clock.tiles = clock();
    lastKey = "";
  }, 30000);

  /* ---------------------------------------------------------
     Stops: where each figure is fully formed, in scroll pixels
     --------------------------------------------------------- */
  let stops = [];
  const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;
  const navH = () => ($("#nav") ? $("#nav").offsetHeight : 64);
  // --dock is a clamp(), so read it back through an element
  const dockProbe = document.createElement("div");
  dockProbe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;height:0;width:var(--dock)";
  document.body.appendChild(dockProbe);
  const dockW = () => dockProbe.offsetWidth;

  // sticky cards move while stuck, so measure them from where they sit in the flow
  function naturalTop(el) {
    const card = el.closest(".card");
    if (!card) return docTop(el);
    const list = card.parentElement;
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    let y = docTop(list);
    for (const sib of list.children) {
      if (sib === card) break;
      y += sib.offsetHeight + gap;
    }
    return y;
  }

  /* The figure only travels through empty space:
     - wide screens: it rides up with its hero slot, then holds in the left
       column, which no content ever uses;
     - phones: it shrinks inside the part of its slot still on screen, then
       slides up into the blank middle of the nav bar. */
  let geo = null;
  function measure() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const y = window.scrollY;
    const wide = vw >= WIDE;
    const g = Math.max(20, Math.min(40, vw * 0.03));
    const nh = navH();
    let H = null;
    if (heroSlot) {
      const r = heroSlot.getBoundingClientRect();
      const size = Math.min(r.width, r.height);
      const cy = r.top + y + r.height / 2;
      H = { cx: r.left + r.width / 2, cy, bottom: cy + size / 2, size };
    }
    if (wide) {
      const dock = dockW();
      const top = nh + 28;
      const bottom = vh - 64;
      // the empty column the figure is free to wander in: on the left, or on
      // the right for flipped chapters, whose content moves over to the left
      const Z = { left: g, top, w: dock - g * 2, h: bottom - top };
      const right = vw - dock + g;
      const size = Math.min(Z.w, Z.h * 0.6, 380);
      if (!H) H = { cx: Z.left + Z.w / 2, cy: Z.top + Z.h / 2, size };
      return { wide, H, Z, right, size, nh };
    }
    const S = 40;
    const toggle = $("#navToggle");
    const tr = toggle && toggle.offsetParent ? toggle.getBoundingClientRect() : null;
    const T = { cx: tr ? tr.left - 14 - S / 2 : vw - g - 70, cy: nh / 2, size: S };
    if (!H) H = { cx: T.cx, cy: nh + 40, bottom: nh + 60, size: S };
    return { wide, H, T, nh };
  }

  // where in the column each figure settles, as fractions of the free space
  const PATH = [
    [0.15, 0.1], [0.85, 0.9], [0.2, 0.75], [0.8, 0.2], [0.5, 0.5],
    [0.1, 0.9], [0.9, 0.12], [0.3, 0.45], [0.75, 0.65],
  ];
  function spot(at, scale, side) {
    const { Z } = geo;
    const size = geo.size * scale;
    const left = side ? geo.right : Z.left;
    return { cx: left + size / 2 + at[0] * (Z.w - size), cy: Z.top + size / 2 + at[1] * (Z.h - size), size };
  }

  function placeAt(y, a, b, m, t) {
    const { H } = geo;
    if (geo.wide) {
      const A = spot(a.at, a.scale, a.side);
      const B = spot(b.at, b.scale, b.side);
      // glide between spots on a slight curve, and breathe while idle
      const lift = Math.sin(m * Math.PI);
      let P = {
        cx: lerp(A.cx, B.cx, m) + lift * 18 * (B.cy > A.cy ? 1 : -1),
        cy: lerp(A.cy, B.cy, m) + Math.sin(t * 0.9) * 6 * (1 - lift),
        size: lerp(A.size, B.size, m) * (1 - lift * 0.06),
      };
      /* Changing sides follows a road: the empty strip between two chapters.
         The figure slides along its own (empty) column down to that strip,
         shrinking to fit it, travels across it to the other column while it
         changes shape, then rises into place on the new side. The strip
         scrolls with the page, so the figure rides inside it the whole way. */
      const EDGE = 20;
      const w = a.nextSw; // the next side change
      const L = a.switch ? a : a.lastSw; // the last one
      // rising out of the last strip into the new column, whichever stop is on
      const rise = (Q) => {
        if (!L || y >= L.y1 + L.lv) return Q;
        const p = easeInOut(clamp01((y - L.y1) / L.lv));
        return { cx: Q.cx, cy: lerp(L.mid - y, Q.cy, p), size: lerp(L.s, Q.size, p) };
      };
      const trip = !!w && y >= w.y0 - w.ap;
      if (trip) {
        // start from wherever the figure is now (short chapters may still be
        // rising from the last strip), so the trip never jumps
        const from = rise(b === w ? A : P);
        const road = w.mid - y; // the strip's centre line on screen
        if (y < w.y0) {
          const p = easeInOut(clamp01((y - (w.y0 - w.ap)) / w.ap));
          P = { cx: from.cx, cy: lerp(from.cy, road, p), size: lerp(from.size, w.s, p) };
        } else {
          const c = glide(clamp01((y - w.y0) / (w.y1 - w.y0)));
          P = { cx: lerp(from.cx, spot(w.at, w.scale, w.side).cx, c), cy: road, size: w.s };
        }
        // never below the strip: that is where the next chapter begins
        P.cy = Math.min(P.cy, w.gapBot - y - EDGE - P.size / 2);
      } else {
        P = rise(P);
        // waiting on the old side: stay clear of the next chapter coming up
        if (w) P.cy = Math.min(P.cy, w.gapBot - y - EDGE - P.size / 2);
        // and once on the new side, clear of the chapter it left
        if (L) P.cy = Math.max(P.cy, L.gapTop - y + EDGE + P.size / 2);
      }
      // at first it rides up with its hero slot, then takes over
      const span = Math.max(window.innerHeight * 0.3, H.cy - spot(stops[0].at, stops[0].scale, 0).cy);
      const k = easeInOut(clamp01(y / span));
      return { cx: lerp(H.cx, P.cx, k), cy: lerp(H.cy - y, P.cy, k), size: lerp(H.size, P.size, k) };
    }
    const { T, nh } = geo;
    const bottom = H.bottom - y; // the slot's lower edge on screen
    const size = Math.max(T.size, Math.min(H.size, bottom - nh));
    const k = H.size > T.size ? (H.size - size) / (H.size - T.size) : 1;
    const cy = size > T.size ? bottom - size / 2 : Math.max(T.cy, bottom - T.size / 2);
    return { cx: lerp(H.cx, T.cx, easeInOut(k)), cy, size };
  }

  function buildStops() {
    if (!hasStage) return;
    const vh = window.innerHeight;
    geo = measure();
    const list = [
      {
        pos: 0,
        len: 0,
        shape: (heroSlot && heroSlot.dataset.shape) || "prompt",
        no: "01",
        label: (heroSlot && heroSlot.dataset.label) || "Hello, world",
        side: 0,
      },
    ];
    const sideOf = (sec) => (sec && sec.classList.contains("is-flip") ? 1 : 0);
    const numberOf = (sec) => ((sec && sec.querySelector(".eyebrow")?.textContent.match(/\d+/)) || ["00"])[0];

    // a chapter's figure only starts changing once its heading is well on screen
    // (60% down) and finishes as the heading reaches the top quarter
    // (side changes are decided by chapter order, not by the stop before)
    let prevSide = 0;
    // the hero counts as the chapter before the first one, so a first chapter
    // on the right still gets a real strip to cross (below the hero), not one
    // that starts at the top of the page and drags the figure upward
    let prevSec = heroSlot ? heroSlot.closest("section") : null;
    $$(".chapter[data-shape]").forEach((sec) => {
      const head = sec.querySelector(".eyebrow, h2") || sec;
      const flips = sideOf(sec) !== prevSide;
      prevSide = sideOf(sec);
      // the empty strip between the last content of the chapter before and
      // this chapter's heading
      // (the hero is a full screen tall, so its copy is what ends it)
      const heroCopy = prevSec && prevSec.classList.contains("hero") ? prevSec.querySelector(".hero__copy") : null;
      const gapTop = heroCopy
        ? docTop(heroCopy) + heroCopy.offsetHeight
        : prevSec
          ? docTop(prevSec) + prevSec.offsetHeight - parseFloat(getComputedStyle(prevSec).paddingBottom)
          : 0;
      const gapBot = docTop(head);
      prevSec = sec;
      list.push({ pos: docTop(head) - vh * 0.25, len: vh * 0.35, shape: sec.dataset.shape, no: numberOf(sec), label: sec.dataset.label, side: sideOf(sec), top: docTop(sec), chapter: true, flips, gapTop, gapBot });
    });

    // a beat finishes forming as its element reaches the middle of the screen
    $$("[data-beat]").forEach((el) => {
      if (!SHAPES[el.dataset.beat]) return;
      const sec = el.closest(".chapter");
      list.push({ pos: naturalTop(el) - vh * 0.55, len: vh * 0.32, shape: el.dataset.beat, no: el.dataset.no || numberOf(sec), label: el.dataset.label, side: sideOf(sec) });
    });

    stops = list.sort((a, b) => a.pos - b.pos);
    stops[0].pos = Math.min(0, stops[0].pos);
    stops.forEach((st, i) => {
      st.at = i === 0 ? [0.5, 0.5] : PATH[(i - 1) % PATH.length];
      st.scale = i === 0 ? 1 : st.len > vh * 0.33 ? 1 : 0.86; // beats sit a little smaller
      if (!geo.wide || i === 0 || !st.chapter) return;
      // a chapter's figure sits in the middle band, clear of the content
      // still leaving at the top and arriving at the bottom
      st.at = [st.at[0], 0.2 + st.at[1] * 0.35];
      // a side change: the figure crosses while the strip between the two
      // chapters moves from 50% down the screen to 25%, close to the band the
      // figure rests in, so it never dives or shoots up. Before that it has
      // ap pixels of scroll to reach the strip, after it lv to settle.
      if (st.flips) {
        st.switch = true;
        // the road is the chapter's divider line itself, so the figure rides
        // right along it, sized to clear the content above and below
        st.mid = st.top;
        const room = 2 * Math.min(st.mid - st.gapTop, st.gapBot - st.mid);
        st.s = Math.max(56, Math.min(geo.size, room - 40));
        st.y0 = st.mid - vh * 0.5;
        st.y1 = st.mid - vh * 0.25;
        st.ap = vh * 0.45;
        st.lv = vh * 0.45;
        st.pos = st.y1; // the shape changes during the crossing
        st.len = st.y1 - st.y0;
      }
    });
    // the whole trip needs room. A beat that lands while the figure is still
    // heading for the strip is pulled forward so it finishes just before the
    // trip starts; a beat that lands during the crossing itself is dropped.
    const switches = stops.filter((st) => st.switch);
    stops = stops
      .filter((st, i) => {
        if (i === 0 || st.chapter) return true;
        const w = switches.find((sw) => st.pos > sw.y0 - sw.ap && st.pos < sw.y1 + sw.lv);
        if (!w) return true;
        if (st.pos >= w.y0) return false;
        st.pos = w.y0 - w.ap - 1;
        return st.pos > 0;
      })
      .sort((a, b) => a.pos - b.pos);
    // for each stop, the next and the last side change
    let next = null;
    for (let i = stops.length - 1; i >= 0; i--) {
      stops[i].nextSw = next;
      if (stops[i].switch) next = stops[i];
    }
    let last = null;
    for (let i = 0; i < stops.length; i++) {
      stops[i].lastSw = last;
      if (stops[i].switch) last = stops[i];
    }
    lastKey = "";
  }

  /* ---------------------------------------------------------
     Render loop
     --------------------------------------------------------- */
  const intro = { p: reduced ? 1 : 0 };
  const tone = { d: 0 }; // 0 = light page, 1 = dark ground
  let toneTarget = 0;
  const darkEl = $(".dark");
  const kick = { v: 0 };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let lastKey = "";

  const rgbCache = {};
  const rgb = (col) =>
    col[0] !== "#"
      ? col.match(/\d+/g).slice(0, 3).map(Number)
      : rgbCache[col] || (rgbCache[col] = [1, 3, 5].map((n) => parseInt(col.slice(n, n + 2), 16)));
  const mix = (h1, h2, k) => {
    if (h1 === h2) return h1;
    const a = rgb(h1);
    const b = rgb(h2);
    return `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)},${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(a[2] + (b[2] - a[2]) * k)})`;
  };

  if (finePointer && !reduced) {
    window.addEventListener(
      "pointermove",
      (e) => {
        mouse.tx = (e.clientX / window.innerWidth - 0.5) * 14;
        mouse.ty = (e.clientY / window.innerHeight - 0.5) * 14;
      },
      { passive: true }
    );
  }

  const LAG = [0.24, 0.12, 0.24, 0.12, 0, 0.12, 0.24, 0.12, 0.24];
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
    let raw = 0;
    if (b !== a && y > a.pos) {
      const len = Math.max(1, b.switch ? Math.min(b.len, b.pos - a.pos) : Math.min(b.len, (b.pos - a.pos) * 0.8));
      raw = clamp01((y - (b.pos - len)) / len);
    }
    const m = easeInOut(raw);

    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    const mx = mouse.x;
    const my = mouse.y;
    // where is the figure going to sit, and on what
    const at = placeAt(y, a, b, m, reduced ? 0 : performance.now() / 1000);
    const size = at.size;
    const cx = at.cx + (geo.wide ? mx : 0);
    const cy = at.cy + (geo.wide ? my : 0);
    const detail = clamp01((size - 160) / 100);
    const darkTop = darkEl ? darkEl.getBoundingClientRect().top : Infinity;
    const want = darkTop <= (geo.wide ? cy : geo.nh) ? 1 : 0;
    if (want !== toneTarget) {
      toneTarget = want;
      plate.classList.toggle("is-dark", !!want);
      if (reduced) tone.d = want;
      else gsap.to(tone, { d: want, duration: 0.5, ease: "power2.out", overwrite: true });
    }

    const key = i + "|" + raw.toFixed(4) + "|" + intro.p.toFixed(3) + "|" + kick.v.toFixed(3) + "|" + tone.d.toFixed(3) + "|" + cx.toFixed(2) + "|" + cy.toFixed(2) + "|" + size.toFixed(2);
    if (key === lastKey) return;
    const tilesDirty = key.split("|").slice(0, 5).join("|") !== lastKey.split("|").slice(0, 5).join("|");
    const ink = (hex) => (tone.d >= 1 ? hex : mix(ON_LIGHT[hex] || hex, hex, tone.d));
    lastKey = key;

    const A = SHAPES[a.shape];
    const B = SHAPES[b.shape];
    const scatter = 1 - intro.p;

    for (let k = 0; tilesDirty && k < 9; k++) {
      const p = A.tiles[k];
      const q = B.tiles[k];
      const s = seeds[k];
      // tiles set off one after another, centre first, corners last
      const m = easeInOut(clamp01((raw - LAG[k]) / (1 - 0.24)));
      const bump = Math.sin(m * Math.PI);
      const spread = 46 * bump + 220 * scatter + 120 * kick.v;
      const twist = 40 * bump + 160 * scatter + 140 * kick.v;
      const w = Math.max(0, lerp(p.w, q.w, m));
      const h = Math.max(0, lerp(p.h, q.h, m));
      const cx = lerp(p.x, q.x, m) + s.x * spread;
      const cy = lerp(p.y, q.y, m) + s.y * spread;
      const rot = lerp(p.rot, q.rot, m) + s.r * twist;
      const r = Math.min(lerp(p.r, q.r, m), w / 2, h / 2);
      const fill = m <= 0 ? p.fill : m >= 1 ? q.fill : mix(p.fill, q.fill, m);
      const el = rects[k];
      el.setAttribute("x", (cx - w / 2).toFixed(2));
      el.setAttribute("y", (cy - h / 2).toFixed(2));
      el.setAttribute("width", w.toFixed(2));
      el.setAttribute("height", h.toFixed(2));
      el.setAttribute("rx", Math.max(0, r).toFixed(2));
      el.setAttribute("transform", `rotate(${rot.toFixed(2)} ${cx.toFixed(2)} ${cy.toFixed(2)})`);
      el.setAttribute("fill", m <= 0 ? ink(p.fill) : m >= 1 ? ink(q.fill) : mix(ink(p.fill), ink(q.fill), m));
      el.setAttribute("opacity", (lerp(p.o, q.o, m) * intro.p).toFixed(3));
      const cell = hudCells[k];
      if (cell) {
        cell.style.backgroundColor = fill;
        cell.style.opacity = Math.max(0.18, lerp(p.o, q.o, m)).toFixed(2);
      }
    }

    edges.style.opacity = lerp(A.edges || 0, B.edges || 0, m) * intro.p * (1 - Math.sin(m * Math.PI) * 0.6);

    stage.style.transform = `translate(${(cx - size / 2).toFixed(2)}px, ${(cy - size / 2).toFixed(2)}px) scale(${(size / 400).toFixed(4)})`;

    plate.style.setProperty("--detail", detail.toFixed(3));
  }

  if (hasStage) {
    gsap.ticker.add(render);
    ScrollTrigger.addEventListener("refresh", buildStops);

    // click the plate and the tiles shake loose, then find their way back
    plate.addEventListener("click", () => {
      seeds.forEach((s) => {
        const a = Math.random() * Math.PI * 2;
        s.x = Math.cos(a);
        s.y = Math.sin(a);
        s.r = Math.random() * 2 - 1;
      });
      if (reduced) return;
      gsap.fromTo(kick, { v: 1 }, { v: 0, duration: 1.4, ease: "elastic.out(1, 0.45)", overwrite: true });
    });
  }

  /* ---------------------------------------------------------
     Text helpers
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
        } else if (child.nodeType === 1 && !child.classList.contains("rotor")) walk(child);
      });
    };
    walk(el);
    return $$(".w", el);
  }

  function splitChars(el) {
    const text = el.textContent;
    el.textContent = "";
    return Array.from(text).map((ch) => {
      const s = document.createElement("span");
      s.className = "c";
      s.textContent = ch;
      el.appendChild(s);
      return s;
    });
  }

  /* ---------------------------------------------------------
     Hero: the name fills the width, letters rise, the two
     words drift apart as you leave
     --------------------------------------------------------- */
  const heroName = $(".hero__name");
  const nameParts = heroName ? $$(":scope > span", heroName) : [];

  function fitName() {
    if (!heroName || !nameParts.length) return;
    const first = nameParts[0];
    const last = nameParts[nameParts.length - 1];
    const cs = getComputedStyle(heroName);
    const fs = parseFloat(cs.fontSize);
    const avail = heroName.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const used = last.offsetLeft + last.offsetWidth - first.offsetLeft;
    if (used > 0) heroName.style.fontSize = Math.min(fs * (avail / used) * 0.995, 460) + "px";
  }
  fitName();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitName(); ScrollTrigger.refresh(); });
  let fitTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(fitTimer);
    fitTimer = setTimeout(fitName, 80);
  });

  const nameChars = nameParts.flatMap((p) => splitChars(p));
  const heroTitle = $("#heroTitle");
  const heroWords = heroTitle ? splitWords(heroTitle) : [];

  if (!reduced) {
    gsap.set(nameChars, { yPercent: 105 });
    gsap.set(heroWords, { yPercent: 40, opacity: 0 });
    gsap.set(".hero__in", { y: 14, opacity: 0 });
  }

  onIntro(() => {
    if (reduced) return;
    gsap.to(intro, { p: 1, duration: 1.2, ease: "power3.out" });
    gsap.to(nameChars, { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.035 });
    gsap.to(heroWords, { yPercent: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.03, delay: 0.1 });
    gsap.to(".hero__in", { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.07, delay: 0.25 });
    countUp();
  });

  if (!reduced && nameParts.length) {
    const out = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
    if (nameParts.length > 1) {
      gsap.to(nameParts[0], { xPercent: -14, ease: "none", scrollTrigger: out });
      gsap.to(nameParts[nameParts.length - 1], { xPercent: 22, ease: "none", scrollTrigger: out });
    } else {
      gsap.to(nameParts[0], { xPercent: -10, ease: "none", scrollTrigger: out });
    }
  }

  if (!reduced) {
    const heroMM = gsap.matchMedia();
    heroMM.add(`(min-width: ${WIDE}px)`, () => {
      gsap.to(".hero__copy", {
        y: -80,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "60% top", scrub: true, invalidateOnRefresh: true },
      });
    });
    // on phones the copy sits low in a tall hero, so it stays fully readable
    // and only fades while it is actually leaving the top of the screen
    heroMM.add(`(max-width: ${WIDE - 1}px)`, () => {
      gsap.to(".hero__copy", {
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: ".hero__copy", start: "40% top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      });
    });
    gsap.to("#scrollCue", { opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "+=160", scrub: true } });
  }

  /* ---------------------------------------------------------
     Hero: one phrase keeps recompiling itself
     --------------------------------------------------------- */
  const GLYPHS = "<>/_#*+=~{}[]";
  const rotor = $("#rotor");
  if (rotor && !reduced) {
    const words = (rotor.dataset.words || "full‑stack web apps|campus tools|rental platforms|booking systems|pixel‑art games").split("|");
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
     Numbers count up
     --------------------------------------------------------- */
  const fmt = (v) => Math.round(v).toLocaleString("en-US");
  function countUp() {
    $$(".spec b[data-count]").forEach((b) => {
      const end = Number(b.dataset.count);
      const counter = { v: 0 };
      gsap.to(counter, { v: end, duration: 1.6, ease: "power3.out", delay: 0.3, onUpdate: () => (b.textContent = fmt(counter.v)) });
    });
  }
  if (!reduced) $$(".spec b[data-count]").forEach((b) => (b.textContent = "0"));

  $$(".readout b[data-count]").forEach((b) => {
    if (reduced) return;
    const end = Number(b.dataset.count);
    const counter = { v: 0 };
    b.textContent = "0";
    gsap.to(counter, {
      v: end,
      duration: 1.8,
      ease: "power3.out",
      scrollTrigger: { trigger: b, start: "top 88%", once: true },
      onUpdate: () => (b.textContent = fmt(counter.v)),
    });
  });

  /* ---------------------------------------------------------
     Chapter labels decode like a terminal as they arrive
     --------------------------------------------------------- */
  if (!reduced) {
    $$(".chapter .eyebrow span").forEach((el) => {
      const final = el.textContent;
      const run = () => {
        const state = { p: 0 };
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
          onComplete: () => (el.textContent = final),
        });
      };
      ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: run });
    });

    // the hairline above each chapter draws itself in
    $$(".chapter").forEach((sec) => {
      gsap.fromTo(sec, { "--rule": 0 }, { "--rule": 1, ease: "none", scrollTrigger: { trigger: sec, start: "top 95%", end: "top 45%", scrub: true } });
    });
  }

  /* ---------------------------------------------------------
     Where am I: chapter index, nav links, dark nav
     --------------------------------------------------------- */
  const dockIndex = $("#dockIndex");
  const dockLabel = $("#dockLabel");
  const indexLinks = $$("#dockIndex a[data-for]");
  const indexSecs = indexLinks.map((l) => document.getElementById(l.dataset.for));
  const navLinks = $$("#navLinks a[href*='#']");
  const nav = $("#nav");
  const darkZone = $(".dark");
  let activeOn = -1;

  const labelOf = (sec) => {
    if (!sec) return "";
    const s = sec.querySelector(".eyebrow span");
    return s ? s.textContent.replace(/^\/\s*/, "") : sec.id === "home" ? "hello" : "overview";
  };

  const updateWhere = () => {
    const vh = window.innerHeight;
    const mid = vh * 0.5;
    let on = 0;
    indexSecs.forEach((sec, k) => {
      if (sec && sec.getBoundingClientRect().top <= mid) on = k;
    });
    const darkTop = darkZone ? darkZone.getBoundingClientRect().top : Infinity;
    if (nav) nav.classList.toggle("is-dark", darkTop <= navH());
    if (dockIndex) {
      const sec = indexSecs[on];
      dockIndex.classList.toggle("is-on", window.scrollY > vh * 0.6);
      dockIndex.classList.toggle("is-dark", darkTop <= vh - 40);
      // the index sits under the figure, so it changes sides with it
      dockIndex.classList.toggle("is-right", !!(sec && sec.classList.contains("is-flip")));
    }
    if (on === activeOn) return;
    activeOn = on;
    indexLinks.forEach((l, k) => l.classList.toggle("is-active", k === on));
    if (dockLabel) dockLabel.textContent = labelOf(indexSecs[on]);
    const id = indexSecs[on] ? "#" + indexSecs[on].id : "";
    navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href").endsWith(id) && id !== "#home"));
  };
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: updateWhere, onRefresh: updateWhere });

  /* ---------------------------------------------------------
     Tile reveal: images uncover through the same 3×3 grid
     --------------------------------------------------------- */
  const TILE_OUT = { scale: 0, rotate: 90, ease: "power2.inOut", stagger: { grid: [3, 3], from: "random", amount: 0.5 } };
  if (!reduced) {
    $$("[data-tiles]").forEach((el) => {
      const mask = document.createElement("span");
      mask.className = "tmask";
      mask.setAttribute("aria-hidden", "true");
      for (let k = 0; k < 9; k++) mask.appendChild(document.createElement("i"));
      el.appendChild(mask);
      const cells = $$("i", mask);
      ScrollTrigger.create({
        trigger: el,
        start: "top 82%",
        once: true,
        onEnter: () => gsap.to(cells, { ...TILE_OUT, duration: 0.7, onComplete: () => mask.remove() }),
      });
    });
  }

  /* About photo: drifts inside its frame on scroll, tilts toward the cursor */
  const shot = $("#aboutShot");
  if (shot && !reduced) {
    const img = $("img", shot);
    gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, {
      yPercent: 5,
      scale: 1.12,
      ease: "none",
      scrollTrigger: { trigger: shot, start: "top bottom", end: "bottom top", scrub: true },
    });
    if (finePointer) {
      shot.addEventListener("pointermove", (e) => {
        const r = shot.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        shot.classList.add("is-tilting");
        shot.style.setProperty("--ry", `${(px - 0.5) * 8}deg`);
        shot.style.setProperty("--rx", `${(0.5 - py) * 8}deg`);
        shot.style.setProperty("--gx", `${px * 100}%`);
        shot.style.setProperty("--gy", `${py * 100}%`);
      });
      shot.addEventListener("pointerleave", () => {
        shot.classList.remove("is-tilting");
        shot.style.setProperty("--rx", "0deg");
        shot.style.setProperty("--ry", "0deg");
      });
    }
  }

  /* Education and campus roles: each timeline draws in once it is on screen */
  if (!reduced && "IntersectionObserver" in window) {
    document.querySelectorAll(".edu").forEach((edu) => {
      edu.classList.add("is-pending");
      const io = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        setTimeout(() => edu.classList.remove("is-pending"), 250);
        io.disconnect();
      }, { threshold: 0.35 });
      io.observe(edu);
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
      { opacity: 0.15 },
      { opacity: 1, ease: "none", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 88%", end: "top 50%", scrub: true } }
    );
  });

  if (!reduced) {
    if ($(".reveal")) gsap.set(".reveal", { opacity: 0, y: 32 });
    ScrollTrigger.batch(".reveal", {
      start: "top 90%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08 }),
    });

    if ($(".cert-row")) gsap.set(".cert-row", { opacity: 0, x: -28 });
    ScrollTrigger.batch(".cert-row", {
      start: "top 92%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, x: 0, duration: 0.7, ease: "power3.out", stagger: 0.06 }),
    });

    // skill cards flip up like cards on a desk; then the language tiles, the
    // stack layers and their chips pop in one after another
    const modules = $$(".kit__card");
    if (modules.length) {
      gsap.set(modules, { opacity: 0, rotateX: -60, y: 24, transformOrigin: "50% 0%" });
      ScrollTrigger.batch(modules, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, { opacity: 1, rotateX: 0, y: 0, duration: 0.9, ease: "back.out(1.4)", stagger: 0.12, clearProps: "transform" });
          batch.forEach((card, k) => {
            const d = 0.3 + k * 0.12;
            gsap.fromTo($$(".kit__langs li, .kit__layer", card), { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.6, ease: "power3.out", stagger: 0.08, delay: d });
            gsap.fromTo($$(".chip", card), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2.5)", stagger: 0.035, delay: d + 0.25 });
          });
        },
      });
    }
  }

  /* ---------------------------------------------------------
     Problem solving: bars grow and numbers count with scroll
     --------------------------------------------------------- */
  const cpList = $("#cpList");
  if (cpList) {
    const st = { trigger: cpList, start: "top 85%", end: "top 40%", scrub: true };
    if (reduced) {
      $$("li", cpList).forEach((li) => li.style.setProperty("--grow", 1));
      $$("b[data-count]", cpList).forEach((b) => (b.textContent = b.dataset.count));
    } else {
      gsap.fromTo($$("li", cpList), { "--grow": 0 }, { "--grow": 1, ease: "power2.out", stagger: 0.12, scrollTrigger: st });
      $$("b[data-count]", cpList).forEach((b) => {
        const counter = { v: 0 };
        gsap.to(counter, { v: Number(b.dataset.count), ease: "power2.out", scrollTrigger: st, onUpdate: () => (b.textContent = String(Math.round(counter.v))) });
      });
    }
  }

  /* ---------------------------------------------------------
     Work: cards stick and stack, the one underneath sinks back
     --------------------------------------------------------- */
  const mm = gsap.matchMedia();
  mm.add("(min-width: 1180px) and (min-height: 720px)", () => {
    if (reduced) return;
    const cards = $$(".work .card");
    cards.forEach((card, k) => {
      const next = cards[k + 1];
      if (!next) return;
      let shade = $(".card__shade", card);
      if (!shade) {
        shade = document.createElement("span");
        shade.className = "card__shade";
        card.appendChild(shade);
      }
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: next,
          start: "top bottom",
          end: () => "top " + (navH() + 28 + (k + 1) * 14) + "px",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      tl.to(card, { scale: 0.92 + k * 0.012, ease: "none" }, 0).to(shade, { opacity: 0.55, ease: "none" }, 0);
    });
    return () => $$(".card__shade").forEach((s) => s.remove());
  });

  // phones and tablets: a card is often taller than the screen, so each one
  // scrolls until its bottom (the links) is in view, then pins there while the
  // next card slides over it and the one underneath sinks back
  mm.add("(max-width: 1179px)", () => {
    if (reduced) return;
    const work = $(".work");
    const cards = $$(".work .card");
    if (!work || cards.length < 2) return;
    const tops = [];
    const place = () => {
      cards.forEach((card, k) => {
        tops[k] = Math.round(Math.min(navH() + 12 + k * 10, window.innerHeight - card.offsetHeight - 12));
        card.style.top = tops[k] + "px";
      });
    };
    work.classList.add("is-stacking");
    place();
    // re-measure before every refresh (resize, fonts loading, images settling)
    ScrollTrigger.addEventListener("refreshInit", place);
    const shades = [];
    cards.forEach((card, k) => {
      const next = cards[k + 1];
      if (!next) return;
      const shade = document.createElement("span");
      shade.className = "card__shade";
      card.appendChild(shade);
      shades.push(shade);
      gsap
        .timeline({
          scrollTrigger: {
            trigger: next,
            start: "top bottom",
            end: () => "top " + tops[k + 1] + "px",
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        .to(card, { scale: 0.94, ease: "none" }, 0)
        .to(shade, { opacity: 0.5, ease: "none" }, 0);
    });
    ScrollTrigger.refresh();
    return () => {
      ScrollTrigger.removeEventListener("refreshInit", place);
      work.classList.remove("is-stacking");
      cards.forEach((card) => (card.style.top = ""));
      shades.forEach((s) => s.remove());
    };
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
        gsap.fromTo(col, { y: -s }, { y: s, ease: "none", scrollTrigger: { trigger: "#galleryGrid", start: "top bottom", end: "bottom top", scrub: true } })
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
     Scroll fast and the gallery leans into it
     --------------------------------------------------------- */
  if (!reduced && $("#galleryGrid")) {
    const lean = { v: 0 };
    const setGallery = gsap.quickSetter("#galleryGrid", "skewY", "deg");
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const v = gsap.utils.clamp(-4, 4, self.getVelocity() / -400);
        if (Math.abs(v) > Math.abs(lean.v)) {
          lean.v = v;
          gsap.to(lean, { v: 0, duration: 0.8, ease: "power3.out", overwrite: true, onUpdate: () => setGallery(lean.v * 0.5) });
        }
      },
    });
  }

  /* ---------------------------------------------------------
     Lights off: the dark ending opens up as it arrives
     --------------------------------------------------------- */
  if (darkZone && !reduced) {
    gsap.fromTo(
      darkZone,
      { clipPath: "inset(0% 4% 0% 4% round 48px)" },
      { clipPath: "inset(0% 0% 0% 0% round 32px)", ease: "none", scrollTrigger: { trigger: darkZone, start: "top bottom", end: "top 35%", scrub: true } }
    );
  }

  /* ---------------------------------------------------------
     Contact: how far did you scroll to get here
     --------------------------------------------------------- */
  const odoM = $("#odoMeters");
  const odoP = $("#odoPhones");
  if (odoM && odoP) {
    const tick = () => {
      const m = (window.scrollY * 0.0254) / 96; // CSS px are 1/96 inch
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
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => (progress.style.transform = `scaleX(${self.progress.toFixed(4)})`) });
  }

  /* ---------------------------------------------------------
     Cursor: a small square that grows a label over things
     you can open
     --------------------------------------------------------- */
  const cursor = $("#cursor");
  const cursorText = $("#cursorText");
  if (cursor && finePointer && !reduced) {
    document.documentElement.classList.add("has-cursor");
    const xTo = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3.out" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3.out" });
    window.addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    document.addEventListener("pointerover", (e) => {
      const el = e.target.closest("[data-cursor], .masonry-item, .plate, .cert-row, a, button, input, textarea");
      let label = "";
      if (el) {
        if (el.dataset.cursor) label = el.dataset.cursor;
        else if (el.classList.contains("masonry-item")) label = "View";
        else if (el.classList.contains("cert-row")) label = "Open";
      }
      cursorText.textContent = label;
      cursor.classList.toggle("is-label", !!label);
      cursor.classList.toggle("is-hover", !label && !!el && !el.matches("input, textarea"));
      cursor.classList.toggle("is-hidden", !!el && el.matches("input, textarea"));
    });
    document.addEventListener("pointerleave", () => cursor.classList.add("is-hidden"));
    document.addEventListener("pointerenter", () => cursor.classList.remove("is-hidden"));
  }

  /* ---------------------------------------------------------
     Keep everything measured after fonts and images settle,
     then lift the curtain
     --------------------------------------------------------- */
  ScrollTrigger.refresh();
  window.addEventListener("load", () => ScrollTrigger.refresh());
  openCurtain();
})();
