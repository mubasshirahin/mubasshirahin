/* Background scenery: a low sun on the horizon, rolling ridge lines that keep
   coming toward you, and a few loose tiles drifting in the sky.
   Draws on one fixed canvas behind the page. The sun sinks as you scroll. */
(() => {
  const canvas = document.createElement("canvas");
  canvas.className = "scenery";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = getComputedStyle(document.documentElement);
  const BG = css.getPropertyValue("--bg").trim() || "#eceee9";
  const INK = "18, 20, 18";
  const ACC = "255, 90, 31";

  let W = 0, H = 0, dpr = 1, sunX = 0.86;
  let mx = 0, my = 0, tmx = 0, tmy = 0; // pointer, eased
  let scrollK = 0;

  const ROWS = 26;
  const tiles = Array.from({ length: 14 }, (_, i) => ({
    x: Math.random(),
    y: Math.random() * 0.55,
    s: 8 + Math.random() * 16,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.004,
    vy: 0.00006 + Math.random() * 0.00012,
    z: 0.3 + Math.random() * 0.7,
    acc: i % 5 === 0,
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // the hero copy sits in the middle; park the sun near the right edge
    sunX = W >= 960 ? 0.86 : 0.78;
    if (reduced) draw(0);
  }

  // smooth rolling height field
  function ground(x, z) {
    return (
      Math.sin(x * 0.9 + z * 0.35) * 0.55 +
      Math.sin(x * 2.3 - z * 0.6 + 1.7) * 0.25 +
      Math.sin(x * 0.35 + z * 0.12 + 4.0) * 0.9
    );
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);

    const sx = W * sunX + tmx * 14;
    const horizon = H * 0.64 + tmy * 8;
    const sunR = Math.min(W, H) * 0.15;
    const sunY = horizon - sunR * 0.35 + scrollK * sunR * 1.1;

    // sun: soft halo, warm disc, cut by thin bands on its lower half
    const halo = ctx.createRadialGradient(sx, sunY, sunR * 0.6, sx, sunY, sunR * 2.6);
    halo.addColorStop(0, `rgba(${ACC}, 0.16)`);
    halo.addColorStop(1, `rgba(${ACC}, 0)`);
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.beginPath();
    ctx.arc(sx, sunY, sunR, 0, Math.PI * 2);
    ctx.clip();
    const disc = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
    disc.addColorStop(0, "rgba(255, 196, 107, 0.6)");
    disc.addColorStop(1, `rgba(${ACC}, 0.65)`);
    ctx.fillStyle = disc;
    ctx.fillRect(sx - sunR, sunY - sunR, sunR * 2, sunR * 2);
    ctx.fillStyle = BG;
    const drift = (t * 0.012) % 14;
    for (let y = sunY + 2 - drift; y < sunY + sunR; y += 14) {
      const k = (y - sunY) / sunR; // bands get thicker lower down
      if (k > 0) ctx.fillRect(sx - sunR, y, sunR * 2, 1 + k * 6);
    }
    ctx.restore();

    // tiles drifting in the sky
    for (const p of tiles) {
      const px = p.x * W + tmx * 30 * p.z;
      const py = p.y * horizon + tmy * 20 * p.z;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p.r);
      const s = p.s * p.z;
      ctx.lineWidth = 1.2;
      if (p.acc) {
        ctx.fillStyle = `rgba(${ACC}, ${0.35 * p.z})`;
        ctx.fillRect(-s / 2, -s / 2, s, s);
      } else {
        ctx.strokeStyle = `rgba(${INK}, ${0.22 * p.z})`;
        ctx.strokeRect(-s / 2, -s / 2, s, s);
      }
      ctx.restore();
    }

    // ridges, far to near; each fills with the page colour so it hides what's behind
    const speed = t * 0.00035;
    const step = Math.max(14, W / 70);
    for (let i = ROWS; i >= 1; i--) {
      const zf = (i - (speed % 1)) / ROWS; // 0 near .. 1 far
      if (zf <= 0) continue;
      const persp = 1 / (0.12 + zf * 1.6);
      const baseY = horizon + (H - horizon) * (1 - zf) ** 1.8 * 1.05;
      const amp = 55 * persp * Math.min(1, W / 1000) ** 0.6;
      const zWorld = i + Math.floor(speed);

      ctx.beginPath();
      ctx.moveTo(-10, H + 10);
      for (let x = -step; x <= W + step; x += step) {
        const wx = (x - W / 2) / (Math.max(W, 1000) * 0.18) / persp + tmx * 0.3;
        const y = baseY - Math.max(0, ground(wx, zWorld) + 0.8) * amp;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W + 10, H + 10);
      ctx.closePath();
      ctx.fillStyle = BG;
      ctx.fill();

      const fade = Math.min(1, (1 - zf) * 1.6) * Math.min(1, (1 - zf) * 8);
      const hot = i % 9 === 0;
      ctx.strokeStyle = hot ? `rgba(${ACC}, ${0.55 * fade})` : `rgba(${INK}, ${0.18 * fade})`;
      ctx.lineWidth = hot ? 1.4 : 1;
      ctx.stroke();
    }
  }

  let last = 0, raf = 0, running = false;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 1000 / 45) return; // plenty for a backdrop
    last = now;
    tmx += (mx - tmx) * 0.05;
    tmy += (my - tmy) * 0.05;
    for (const p of tiles) {
      p.y -= p.vy * 16;
      p.r += p.vr;
      if (p.y < -0.05) { p.y = 0.6; p.x = Math.random(); }
    }
    draw(now);
  }
  function start() { if (!running && !reduced) { running = true; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (e) => {
    mx = (e.clientX / W - 0.5) * 2;
    my = (e.clientY / H - 0.5) * 2;
  }, { passive: true });
  window.addEventListener("scroll", () => {
    scrollK = Math.min(1, window.scrollY / (H * 1.5));
    if (reduced) draw(0);
  }, { passive: true });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  resize();
  draw(0);
  start();
})();
