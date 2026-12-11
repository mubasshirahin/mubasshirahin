/* Background scenery, two moods on one fixed canvas behind the page.
   Top of the page: a camera viewfinder. Frame brackets, a focus box that
   follows the pointer and locks when it rests, soft bokeh, exposure readout.
   Further down it fades into a pixel arcade: a scrolling star field and a few
   pixel invaders. Click near one and it bursts into pixels. */
(() => {
  const canvas = document.createElement("canvas");
  canvas.className = "scenery";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const INK = "18, 20, 18";
  const ACC = "255, 90, 31";
  const MONO = '500 11px "JetBrains Mono", ui-monospace, Consolas, monospace';

  let W = 0, H = 0, dpr = 1, navH = 64;
  let px = -1, py = -1, lastMove = -1e9; // pointer
  let fx = 0, fy = 0;                    // focus box, eased
  let lock = 0;                          // 0..1 how locked the focus is
  let mix = 0;                           // 0 = viewfinder, 1 = arcade
  let t = 0;

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- photography ---------- */
  const bokeh = Array.from({ length: 14 }, (_, i) => ({
    x: Math.random(), y: Math.random(),
    r: rand(14, 52), z: rand(0.3, 1),
    vx: rand(-0.00004, 0.00004), vy: rand(-0.00003, 0.00003),
    acc: i % 3 === 0,
  }));
  const ISO = [100, 200, 400, 800, 1600];
  const FSTOP = ["1.4", "1.8", "2.0", "2.8", "4.0", "5.6"];
  const SHUT = ["1/60", "1/125", "1/250", "1/500", "1/1000"];
  let expo = { iso: 2, f: 1, s: 2, ev: 0 };
  let shots = 248;

  /* ---------- arcade ---------- */
  const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: rand(0.25, 1) }));
  const SPRITES = [
    [
      "00100000100",
      "00010001000",
      "00111111100",
      "01101110110",
      "11111111111",
      "10111111101",
      "10100000101",
      "00011011000",
    ],
    [
      "00011000",
      "00111100",
      "01111110",
      "11011011",
      "11111111",
      "00100100",
      "01011010",
      "10100101",
    ],
  ];
  const invaders = Array.from({ length: 6 }, (_, i) => spawn(i));
  const sparks = [];

  function spawn(i) {
    return {
      x: Math.random(), y: rand(0.12, 0.85),
      vx: rand(0.00002, 0.00005) * (Math.random() < 0.5 ? -1 : 1),
      ph: Math.random() * 6.28,
      sp: SPRITES[i % SPRITES.length],
      px: 3 + (i % 2),
      acc: i % 3 === 0,
      dead: 0,
    };
  }

  function burst(inv, cx, cy) {
    const s = inv.px;
    inv.sp.forEach((row, r) => [...row].forEach((c, k) => {
      if (c !== "1") return;
      sparks.push({
        x: cx + (k - row.length / 2) * s, y: cy + (r - inv.sp.length / 2) * s,
        vx: rand(-2.2, 2.2), vy: rand(-2.6, 1.2), life: 1, s, acc: inv.acc || Math.random() < 0.3,
      });
    }));
    inv.dead = 1;
    shots = Math.max(0, shots - 1);
  }

  function invaderPos(inv) {
    return { x: inv.x * W, y: inv.y * H + Math.sin(t * 0.0015 + inv.ph) * 10 };
  }

  /* ---------- drawing ---------- */
  function bracket(x, y, w, h, len, color, lw) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
      ctx.moveTo(cx, cy + dy * len); ctx.lineTo(cx, cy); ctx.lineTo(cx + dx * len, cy);
    }
    ctx.stroke();
  }

  function drawViewfinder(a) {
    if (a <= 0.01) return;

    // bokeh: out-of-focus lights
    for (const b of bokeh) {
      const bx = b.x * W, by = b.y * H, r = b.r * (0.6 + b.z * 0.6);
      const g = ctx.createRadialGradient(bx, by, r * 0.55, bx, by, r);
      const c = b.acc ? ACC : INK;
      const al = (b.acc ? 0.11 : 0.04) * b.z * a;
      g.addColorStop(0, `rgba(${c}, ${al})`);
      g.addColorStop(0.85, `rgba(${c}, ${al * 1.6})`);
      g.addColorStop(1, `rgba(${c}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, 6.283); ctx.fill();
    }

    // frame brackets + rule-of-thirds ticks
    const m = W < 640 ? 14 : 28;
    const top = navH + m, left = m, w = W - m * 2, h = H - top - m;
    bracket(left, top, w, h, W < 640 ? 22 : 40, `rgba(${INK}, ${0.35 * a})`, 1.5);
    ctx.fillStyle = `rgba(${INK}, ${0.18 * a})`;
    for (let i = 1; i < 3; i++) {
      for (let j = 1; j < 3; j++) {
        const gx = left + (w * i) / 3, gy = top + (h * j) / 3;
        ctx.fillRect(gx - 6, gy - 0.5, 12, 1);
        ctx.fillRect(gx - 0.5, gy - 6, 1, 12);
      }
    }

    // focus box
    const k = 1 - lock * 0.35;
    const bw = 76 * k, bh = 54 * k;
    const col = lock > 0.6 ? `rgba(${ACC}, ${0.9 * a})` : `rgba(${INK}, ${0.45 * a})`;
    bracket(fx - bw / 2, fy - bh / 2, bw, bh, 10, col, 1.5);
    ctx.fillStyle = col;
    ctx.fillRect(fx - 4, fy - 0.5, 8, 1);
    ctx.fillRect(fx - 0.5, fy - 4, 1, 8);
    ctx.font = MONO;
    if (lock > 0.6) ctx.fillText("AF", fx + bw / 2 + 6, fy - bh / 2 + 9);

    // exposure readout along the bottom edge, shots left top right
    const ev = (expo.ev > 0 ? "+" : expo.ev < 0 ? "−" : "±") + Math.abs(expo.ev).toFixed(1);
    const line = `ISO ${ISO[expo.iso]}   f/${FSTOP[expo.f]}   ${SHUT[expo.s]}   ${ev} EV`;
    ctx.fillStyle = `rgba(${INK}, ${0.5 * a})`;
    if (W >= 640) ctx.fillText(line, left + 14, top + h - 14);
    const right = `RAW  [${shots}]`;
    ctx.fillText(right, left + w - 14 - ctx.measureText(right).width, top + 22);
    ctx.fillText("AF-C  ◉", left + 14, top + 22);

    // light meter
    if (W >= 640) {
      const mx0 = left + 14 + ctx.measureText(line).width + 28, my0 = top + h - 22;
      for (let i = -3; i <= 3; i++) ctx.fillRect(mx0 + (i + 3) * 18, my0, 1, i === 0 ? 8 : 4);
      ctx.fillStyle = `rgba(${ACC}, ${0.85 * a})`;
      ctx.fillRect(mx0 + (expo.ev + 3) * 18 - 2, my0 - 6, 5, 4);
    }
  }

  function drawArcade(a) {
    // star field: faint all the time, brighter in arcade mode
    const sa = 0.1 + a * 0.3;
    for (const s of stars) {
      const sz = s.z > 0.75 ? 3 : 2;
      ctx.fillStyle = `rgba(${INK}, ${sa * s.z})`;
      ctx.fillRect(Math.round(s.x * W), Math.round(s.y * H), sz, sz);
    }
    if (a <= 0.01) return;

    const frameNo = Math.floor(t / 450) % 2;
    for (const inv of invaders) {
      if (inv.dead) continue;
      const { x, y } = invaderPos(inv);
      const s = inv.px, rows = inv.sp;
      ctx.fillStyle = inv.acc ? `rgba(${ACC}, ${0.75 * a})` : `rgba(${INK}, ${0.32 * a})`;
      rows.forEach((row, r) => {
        // second frame flips the legs so they walk
        const src = frameNo && r === rows.length - 1 ? [...row].reverse().join("") : row;
        [...src].forEach((c, k) => {
          if (c === "1") ctx.fillRect(Math.round(x + (k - row.length / 2) * s), Math.round(y + (r - rows.length / 2) * s), s, s);
        });
      });
    }

    for (const p of sparks) {
      ctx.fillStyle = p.acc ? `rgba(${ACC}, ${p.life * a})` : `rgba(${INK}, ${0.5 * p.life * a})`;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }

    // crosshair on the pointer
    if (px >= 0) {
      ctx.strokeStyle = `rgba(${ACC}, ${0.7 * a})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 11, 0, 6.283);
      ctx.moveTo(px - 18, py); ctx.lineTo(px - 6, py);
      ctx.moveTo(px + 6, py); ctx.lineTo(px + 18, py);
      ctx.moveTo(px, py - 18); ctx.lineTo(px, py - 6);
      ctx.moveTo(px, py + 6); ctx.lineTo(px, py + 18);
      ctx.stroke();
    }
  }

  // The scene only lives in the empty margins: anything that carries content
  // (copy, cards, the figure plate, dark sections) gets cut out of it with a
  // feathered edge, so nothing ever sits on top of text.
  const CLEAR = "#plate, .hero__name, .hero__copy, .scroll-cue, .chapter > *, .dark, .footer, .dock-index";
  let clearEls = [];
  function collectClear() { clearEls = [...document.querySelectorAll(CLEAR)]; }

  const FEATHER = [44, 34, 26, 18, 10]; // outer to inner padding
  function cutContent() {
    const zones = [];
    for (const el of clearEls) {
      const r = el.getBoundingClientRect();
      if (!r.width || r.bottom < -50 || r.top > H + 50) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || +cs.opacity < 0.05) continue;
      zones.push(r);
    }
    if (!zones.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    for (const pad of FEATHER) {
      ctx.beginPath();
      for (const r of zones) ctx.roundRect(r.left - pad, r.top - pad, r.width + pad * 2, r.height + pad * 2, 16 + pad / 2);
      ctx.fill();
    }
    ctx.fillStyle = "#000"; // fully clear right around the content
    ctx.beginPath();
    for (const r of zones) ctx.roundRect(r.left - 4, r.top - 4, r.width + 8, r.height + 8, 16);
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawArcade(mix);
    drawViewfinder(1 - mix);
    cutContent();
  }

  /* ---------- motion ---------- */
  function step(dt) {
    t += dt;
    const k = dt / 16.7;

    // focus follows the pointer, or wanders slowly when there isn't one
    const idle = t - lastMove > 2500 || px < 0;
    const tx = idle ? W * (0.55 + Math.sin(t * 0.0004) * 0.25) : px;
    const ty = idle ? H * (0.5 + Math.sin(t * 0.00057 + 1) * 0.2) : py;
    fx += (tx - fx) * 0.12 * k;
    fy += (ty - fy) * 0.12 * k;
    const still = Math.hypot(tx - fx, ty - fy) < 3;
    const was = lock;
    lock = clamp(lock + (still ? 0.04 : -0.12) * k, 0, 1);
    if (was < 0.6 && lock >= 0.6) {
      // new subject in focus: meter again
      expo = {
        iso: (Math.random() * ISO.length) | 0,
        f: (Math.random() * FSTOP.length) | 0,
        s: (Math.random() * SHUT.length) | 0,
        ev: Math.round(rand(-2, 2) * 3) / 3,
      };
    }

    for (const b of bokeh) {
      b.x = (b.x + b.vx * dt + 1) % 1;
      b.y = (b.y + b.vy * dt + 1) % 1;
    }
    for (const s of stars) {
      s.y += 0.00005 * s.z * dt * (0.4 + mix);
      if (s.y > 1) { s.y = 0; s.x = Math.random(); }
    }
    invaders.forEach((inv, i) => {
      if (inv.dead) {
        inv.dead += dt;
        if (inv.dead > 2500) invaders[i] = spawn(i);
        return;
      }
      inv.x += inv.vx * dt;
      if (inv.x < -0.05) inv.x = 1.05;
      if (inv.x > 1.05) inv.x = -0.05;
    });
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx * k; p.y += p.vy * k; p.vy += 0.12 * k;
      p.life -= 0.022 * k;
      if (p.life <= 0) sparks.splice(i, 1);
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth;
    H = window.innerHeight;
    navH = document.getElementById("nav")?.offsetHeight || 64;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!fx) { fx = W * 0.6; fy = H * 0.5; }
    if (reduced) draw();
  }

  function onScroll() {
    mix = clamp((window.scrollY - H * 0.25) / (H * 0.75), 0, 1);
    if (reduced) draw();
  }

  let last = 0, raf = 0, running = false;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (last && now - last < 1000 / 50) return;
    const dt = last ? Math.min(50, now - last) : 16.7;
    last = now;
    step(dt);
    draw();
  }
  function start() { if (!running && !reduced) { running = true; last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  window.addEventListener("resize", () => { collectClear(); resize(); });
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    px = e.clientX; py = e.clientY; lastMove = t;
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { px = -1; });
  window.addEventListener("pointerdown", (e) => {
    if (mix < 0.3 || e.target.closest?.("a, button, input, textarea, select, label, [role=button]")) return;
    for (const inv of invaders) {
      if (inv.dead) continue;
      const p = invaderPos(inv);
      if (Math.hypot(p.x - e.clientX, p.y - e.clientY) < 36) { burst(inv, p.x, p.y); break; }
    }
  }, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  collectClear();
  resize();
  onScroll();
  draw();
  start();
})();
