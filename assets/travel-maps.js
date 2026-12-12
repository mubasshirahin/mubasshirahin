/* 3D maps for travel.html.
   TravelMaps.bangladesh(): the district map as a tilted slab, visited districts raised and lit,
                            built from stacked SVG layers in CSS 3D. Drag to spin and tilt it.
   TravelMaps.globe():      a dotted globe on canvas, drawn from assets/world-map.js, with flight
                            arcs from home to every country. Drag to spin it. */
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const svgEl = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    return n;
  };
  const div = (cls) => {
    const n = document.createElement("div");
    n.className = cls;
    return n;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // bounding-box centre of an SVG path made of M/L/Z commands
  function pathCentre(d) {
    const nums = d.match(/-?\d+(\.\d+)?/g).map(Number);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < nums.length - 1; i += 2) {
      x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]);
      y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]);
    }
    return [(x0 + x1) / 2, (y0 + y1) / 2];
  }

  /* ---------------------------------------------------------
     Bangladesh: a slab in CSS 3D
     Drag (or swipe sideways) to spin it, drag up and down to tilt.
     --------------------------------------------------------- */
  function bangladesh({ map, been, home, describe, onHover, onPick }) {
    const W = map.w, H = map.h;
    const uid = "bd" + Math.random().toString(36).slice(2, 7);
    const root = div("bd3d");
    const tilt = div("bd3d__tilt");
    tilt.style.aspectRatio = W + " / " + H;
    root.appendChild(tilt);
    root.style.setProperty("--land", "url(#" + uid + "-gl)");
    root.style.setProperty("--lit", "url(#" + uid + "-gb)");

    // shared shapes, drawn once and reused by every layer through <use>
    const defsSvg = svgEl("svg", { width: 0, height: 0, "aria-hidden": "true", class: "bd3d__defs" });
    const defs = svgEl("defs");
    const all = svgEl("path", { id: uid + "-land", d: map.districts.map((d) => d.d).join("") });
    const lit = svgEl("path", { id: uid + "-been", d: map.districts.filter((d) => been.has(d.name)).map((d) => d.d).join("") });
    const grad = (id, stops) => {
      const g = svgEl("linearGradient", { id: uid + "-" + id, x1: "0", y1: "0", x2: "0.4", y2: "1", gradientUnits: "objectBoundingBox" });
      stops.forEach(([o, c]) => g.appendChild(svgEl("stop", { offset: o, "stop-color": c })));
      return g;
    };
    defs.append(
      all, lit,
      grad("gl", [["0", "#4a534d"], ["0.55", "#353c38"], ["1", "#262b28"]]),
      grad("gb", [["0", "#ff8a52"], ["0.5", "#ff5a1f"], ["1", "#d9400c"]])
    );
    defsSvg.appendChild(defs);
    root.appendChild(defsSvg);

    const layer = (cls, z, href, fill) => {
      const s = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "bd3d__layer " + cls, "aria-hidden": "true" });
      s.style.transform = "translateZ(" + z + "px)";
      s.appendChild(svgEl("use", { href: "#" + uid + "-" + href, fill }));
      tilt.appendChild(s);
      return s;
    };

    // floor: grid, sea rings and the neighbours' names, all under the slab
    const floor = div("bd3d__floor");
    tilt.appendChild(floor);
    const sea = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "bd3d__layer bd3d__sea", "aria-hidden": "true" });
    sea.style.transform = "translateZ(-2px)";
    [60, 110, 160].forEach((r, i) => sea.appendChild(svgEl("circle", { cx: 200, cy: 560, r, class: "bd3d__ring", style: "animation-delay:" + i * -1.6 + "s" })));
    [["BAY OF BENGAL", 205, 548, "is-sea"], ["INDIA", 34, 250, ""], ["MYANMAR", 372, 430, ""], ["INDIA", 300, 120, ""]].forEach(([t, x, y, c]) => {
      const n = svgEl("text", { x, y, class: "bd3d__geo " + c, "text-anchor": "middle" });
      n.textContent = t;
      sea.appendChild(n);
    });
    const compass = svgEl("g", { class: "bd3d__compass", transform: "translate(368 40)" });
    compass.appendChild(svgEl("circle", { r: 14 }));
    compass.appendChild(svgEl("path", { d: "M0 -10L4 2L0 0L-4 2Z" }));
    const nt = svgEl("text", { y: -18, "text-anchor": "middle" });
    nt.textContent = "N";
    compass.appendChild(nt);
    sea.appendChild(compass);
    tilt.appendChild(sea);

    const shadow = layer("bd3d__shadow", -1, "land", "#000");
    shadow.style.transform = "translateZ(-2px) translate(10px, 16px)";

    // the slab: side walls stacked up to the top face
    const BASE = 12, STEP = 1.3;
    for (let i = 0; i < BASE; i++) {
      const t = i / (BASE - 1);
      const c = Math.round(lerp(12, 46, t));
      layer("", i * STEP, "land", "rgb(" + c + "," + (c + 5) + "," + (c + 2) + ")");
    }
    const topZ = BASE * STEP;

    // the top face, one path per district so it can be hovered
    const face = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "bd3d__layer bd3d__face", role: "img", "aria-label": "Map of Bangladesh with the districts I have visited raised" });
    face.style.transform = "translateZ(" + topZ + "px)";
    tilt.appendChild(face);

    // visited districts rise above the slab
    const RISE = 9, RSTEP = 1.5;
    for (let i = 1; i <= RISE; i++) {
      const t = i / RISE;
      layer("bd3d__rise", topZ + i * RSTEP, "been", "rgb(" + Math.round(lerp(110, 205, t)) + "," + Math.round(lerp(34, 62, t)) + "," + Math.round(lerp(8, 16, t)) + ")");
    }
    const litZ = topZ + RISE * RSTEP + 0.5;
    const litFace = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "bd3d__layer bd3d__face bd3d__face--lit", "aria-hidden": "true" });
    litFace.style.transform = "translateZ(" + litZ + "px)";
    tilt.appendChild(litFace);

    // a tooltip that follows the pointer
    const tip = div("bd3d__tip");
    tip.setAttribute("aria-hidden", "true");
    root.appendChild(tip);
    const showTip = (name, e) => {
      const info = describe ? describe(name) : { sub: "" };
      tip.innerHTML = "<b></b><small></small>";
      tip.firstChild.textContent = name;
      tip.lastChild.textContent = info.sub;
      tip.className = "bd3d__tip is-on" + (info.kind ? " is-" + info.kind : "");
      moveTip(e);
    };
    const moveTip = (e) => {
      const r = root.getBoundingClientRect();
      tip.style.transform = "translate(" + (e.clientX - r.left + 14) + "px," + (e.clientY - r.top + 14) + "px)";
    };

    let drag = null, moved = false;
    const paths = new Map();
    let active = null;
    map.districts.forEach((d) => {
      const isBeen = been.has(d.name), isHome = home.has(d.name);
      const p = svgEl("path", { d: d.d, class: isHome ? "is-home" : isBeen ? "is-been" : "" });
      p.addEventListener("pointerenter", (e) => {
        if (drag) return;
        p.classList.add("is-hover");
        const b = beams.get(d.name);
        if (b) b.classList.add("is-hover");
        onHover(d.name);
        showTip(d.name, e);
      });
      p.addEventListener("pointermove", (e) => { if (!drag) moveTip(e); });
      p.addEventListener("pointerleave", () => {
        p.classList.remove("is-hover");
        const b = beams.get(d.name);
        if (b) b.classList.remove("is-hover");
        tip.classList.remove("is-on");
        onHover(null);
      });
      p.addEventListener("click", () => { if (!moved) onPick(d.name); });
      (isBeen && !isHome ? litFace : face).appendChild(p);
      paths.set(d.name, p);
    });

    // a beam of light over every visited district, its label always turned to the viewer
    const beams = new Map();
    map.districts.forEach((d) => {
      if (!been.has(d.name) && !home.has(d.name)) return;
      const [x, y] = pathCentre(d.d);
      const b = div("bd3d__beam" + (home.has(d.name) && !been.has(d.name) ? " is-home" : ""));
      b.style.left = (x / W) * 100 + "%";
      b.style.top = (y / H) * 100 + "%";
      b.style.setProperty("--z", (been.has(d.name) ? litZ : topZ) + "px");
      b.innerHTML = "<i></i><span>" + d.name + "</span>";
      tilt.appendChild(b);
      beams.set(d.name, b);
    });

    // rotation: rx is the tilt back from flat, rz the spin around the vertical axis
    const rest = { rx: 52, rz: -14 };
    const cur = { rx: 0, rz: 0 }, aim = { rx: rest.rx, rz: rest.rz };
    let spin = 0, raf = 0, running = false;
    const apply = () => {
      tilt.style.transform = "rotateX(" + cur.rx.toFixed(2) + "deg) rotateZ(" + cur.rz.toFixed(2) + "deg)";
      tilt.style.setProperty("--rz", cur.rz.toFixed(2));
    };
    const loop = () => {
      if (!drag && Math.abs(spin) > 0.01) { aim.rz += spin; spin *= 0.92; }
      const k = drag ? 0.25 : 0.08;
      cur.rx = lerp(cur.rx, aim.rx, k);
      cur.rz = lerp(cur.rz, aim.rz, k);
      apply();
      const busy = drag || Math.abs(spin) > 0.01 || Math.abs(cur.rx - aim.rx) > 0.02 || Math.abs(cur.rz - aim.rz) > 0.02;
      raf = running && busy ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (running && !raf) raf = requestAnimationFrame(loop); };

    root.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest(".bd3d__ctrl")) return;
      drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, id: e.pointerId, t: performance.now() };
      moved = false;
      spin = 0;
    });
    root.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!moved) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
        moved = true;
        root.setPointerCapture(e.pointerId); // only now, so a plain click still reaches the district
        root.classList.add("is-drag");
        tip.classList.remove("is-on");
      }
      const dx = e.clientX - drag.lx, dy = e.clientY - drag.ly;
      const now = performance.now();
      aim.rz -= dx * 0.45;
      aim.rx = clamp(aim.rx - dy * 0.3, 0, 66);
      spin = clamp((-dx * 0.45) / Math.max(1, (now - drag.t) / 16), -6, 6);
      drag.lx = e.clientX; drag.ly = e.clientY; drag.t = now;
      kick();
    });
    const end = (e) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      if (performance.now() - drag.t > 80) spin = 0; // held still before letting go
      drag = null;
      root.classList.remove("is-drag");
      kick();
      setTimeout(() => (moved = false), 0); // let the click after a drag see it, then clear
    };
    root.addEventListener("pointerup", end);
    root.addEventListener("pointercancel", end);
    root.addEventListener("lostpointercapture", end);

    // buttons for people who cannot drag
    const ctrl = div("bd3d__ctrl");
    [["↺", "Rotate left", () => { aim.rz += 45; }], ["⟲", "Reset the view", () => { aim.rx = rest.rx; aim.rz = rest.rz + Math.round((aim.rz - rest.rz) / 360) * 360; }], ["↻", "Rotate right", () => { aim.rz -= 45; }]].forEach(([icon, label, fn]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "bd3d__btn";
      b.textContent = icon;
      b.setAttribute("aria-label", label);
      b.title = label;
      b.addEventListener("click", () => { spin = 0; fn(); kick(); });
      ctrl.appendChild(b);
    });
    root.appendChild(ctrl);

    let focusTimer = 0;
    return {
      el: root,
      start() {
        running = true;
        if (reduced) { cur.rx = aim.rx; cur.rz = aim.rz; apply(); return; }
        if (!cur.rx) { cur.rx = 8; cur.rz = 0; apply(); } // opens from flat the first time
        kick();
      },
      stop() { running = false; cancelAnimationFrame(raf); raf = 0; },
      select(name) {
        if (active) {
          paths.get(active).classList.remove("is-active");
          const b = beams.get(active);
          if (b) b.classList.remove("is-active");
        }
        active = name && paths.has(name) ? name : null;
        if (!active) return;
        paths.get(active).classList.add("is-active");
        const b = beams.get(active);
        if (b) b.classList.add("is-active");
      },
      focus(name) {
        const p = paths.get(name), b = beams.get(name);
        if (!p) return;
        clearTimeout(focusTimer);
        [p, b].forEach((n) => n && n.classList.add("is-focus"));
        onHover(name);
        focusTimer = setTimeout(() => [p, b].forEach((n) => n && n.classList.remove("is-focus")), 2600);
      },
    };
  }

  /* ---------------------------------------------------------
     Globe: dots on a sphere, on canvas
     --------------------------------------------------------- */
  function globe({ map, been, homeCountry, homeAt, places, onHover, onPick }) {
    const root = div("globe");
    const canvas = document.createElement("canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "A globe with the countries I have visited lit in orange and flight arcs from Chattogram");
    root.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    // world-map.js is equirectangular: lon -169..191, lat 84..-57, 800px wide
    const SCALE = map.w / 360, MIN_LON = -169, MAX_LAT = 84;
    const toMap = (lon, lat) => [((lon < MIN_LON ? lon + 360 : lon) - MIN_LON) * SCALE, (MAX_LAT - lat) * SCALE];

    // paint every country in its own colour once, then read which country sits under a point
    const K = 2;
    const idc = document.createElement("canvas");
    idc.width = map.w * K;
    idc.height = map.h * K;
    const ix = idc.getContext("2d", { willReadFrequently: true });
    ix.scale(K, K);
    const names = [];
    map.countries.forEach((c) => {
      if (!c.d) return;
      names.push(c.name);
      const n = names.length;
      ix.fillStyle = "rgb(" + (n & 255) + "," + (n >> 8) + ",9)";
      ix.fill(new Path2D(c.d));
    });
    const idData = ix.getImageData(0, 0, idc.width, idc.height).data;
    const countryAt = (lon, lat) => {
      const [x, y] = toMap(lon, lat);
      const px = Math.round(x * K), py = Math.round(y * K);
      if (px < 0 || py < 0 || px >= idc.width || py >= idc.height) return null;
      const o = (py * idc.width + px) * 4;
      if (idData[o + 3] !== 255 || idData[o + 2] !== 9) return null;
      return names[idData[o] + (idData[o + 1] << 8) - 1] || null;
    };

    // dots on land, spaced evenly over the sphere
    const D2R = Math.PI / 180;
    const dots = [];
    const STEP = 1.5;
    for (let lat = 82; lat >= -56; lat -= STEP) {
      const lonStep = STEP / Math.max(0.2, Math.cos(lat * D2R));
      for (let lon = -180; lon < 180; lon += lonStep) {
        const name = countryAt(lon, lat);
        if (!name) continue;
        dots.push({ lam: lon * D2R, cphi: Math.cos(lat * D2R), sphi: Math.sin(lat * D2R), kind: name === homeCountry ? 2 : been.has(name) ? 1 : 0, name });
      }
    }

    const view = { lon: 100, lat: 18 };
    const vel = { lon: 0, lat: 0 };
    let W = 0, H = 0, R = 0, cx = 0, cy = 0, dpr = 1;
    let hover = null, dragging = false, last = null, idleAt = 0, tween = null, running = false, raf = 0, t0 = performance.now();

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = root.clientWidth;
      H = root.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      R = Math.min(W, H) * 0.42;
      cx = W / 2;
      cy = H / 2;
    }

    // orthographic projection; returns [x, y, depth] with depth > 0 on the near side
    function project(lam, cphi, sphi, lift) {
      const l0 = view.lon * D2R, p0 = view.lat * D2R;
      const dl = lam - l0;
      const cdl = Math.cos(dl);
      const z = Math.sin(p0) * sphi + Math.cos(p0) * cphi * cdl;
      const x = cphi * Math.sin(dl);
      const y = Math.cos(p0) * sphi - Math.sin(p0) * cphi * cdl;
      const k = R * (lift || 1);
      return [cx + x * k, cy - y * k, z];
    }
    const projectLL = (lon, lat, lift) => project(lon * D2R, Math.cos(lat * D2R), Math.sin(lat * D2R), lift);

    function unproject(sx, sy) {
      const x = (sx - cx) / R, y = -(sy - cy) / R;
      const rho = Math.hypot(x, y);
      if (rho > 1) return null;
      if (rho < 1e-6) return [view.lon, view.lat];
      const c = Math.asin(rho), p0 = view.lat * D2R;
      const lat = Math.asin(Math.cos(c) * Math.sin(p0) + (y * Math.sin(c) * Math.cos(p0)) / rho);
      let lon = view.lon * D2R + Math.atan2(x * Math.sin(c), rho * Math.cos(c) * Math.cos(p0) - y * Math.sin(c) * Math.sin(p0));
      lon = ((((lon / D2R) + 540) % 360) - 180);
      return [lon, lat / D2R];
    }

    // great-circle arc from home to a place, lifted off the surface in the middle
    const vec = (lon, lat) => [Math.cos(lat * D2R) * Math.cos(lon * D2R), Math.cos(lat * D2R) * Math.sin(lon * D2R), Math.sin(lat * D2R)];
    function arcPoints(to) {
      const a = vec(homeAt[0], homeAt[1]), b = vec(to[0], to[1]);
      const dot = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1);
      const om = Math.acos(dot), so = Math.sin(om) || 1;
      const pts = [];
      const N = 48;
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const s1 = Math.sin((1 - t) * om) / so, s2 = Math.sin(t * om) / so;
        const v = [a[0] * s1 + b[0] * s2, a[1] * s1 + b[1] * s2, a[2] * s1 + b[2] * s2];
        const lat = Math.asin(clamp(v[2], -1, 1)) / D2R, lon = Math.atan2(v[1], v[0]) / D2R;
        pts.push([lon, lat, 1 + Math.sin(Math.PI * t) * (0.06 + om * 0.16)]);
      }
      return pts;
    }
    const arcs = places.map((p) => ({ ...p, pts: arcPoints(p.at) }));

    function draw(now) {
      const time = (now - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // atmosphere and the sphere itself
      const glow = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.28);
      glow.addColorStop(0, "rgba(255,90,31,0.20)");
      glow.addColorStop(0.4, "rgba(255,90,31,0.06)");
      glow.addColorStop(1, "rgba(255,90,31,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.28, 0, Math.PI * 2); ctx.fill();
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      body.addColorStop(0, "#262c28");
      body.addColorStop(0.7, "#151816");
      body.addColorStop(1, "#0b0d0c");
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.07)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // graticule
      ctx.strokeStyle = "rgba(255,255,255,0.045)";
      ctx.beginPath();
      for (let lon = -180; lon < 180; lon += 30) {
        let pen = false;
        for (let lat = -80; lat <= 80; lat += 4) {
          const [x, y, z] = projectLL(lon, lat);
          if (z > 0) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false;
        }
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        let pen = false;
        for (let lon = -180; lon <= 180; lon += 4) {
          const [x, y, z] = projectLL(lon, lat);
          if (z > 0) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false;
        }
      }
      ctx.stroke();

      // land
      const size = Math.max(1.4, R / 150);
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const [x, y, z] = project(d.lam, d.cphi, d.sphi);
        if (z <= 0.02) continue;
        const shade = 0.25 + z * 0.75;
        const hot = hover && d.name === hover;
        if (d.kind === 1) ctx.fillStyle = hot ? "rgba(255,190,150," + shade + ")" : "rgba(255,90,31," + shade + ")";
        else if (d.kind === 2) ctx.fillStyle = "rgba(244,245,240," + shade + ")";
        else ctx.fillStyle = hot ? "rgba(200,206,200," + shade * 0.9 + ")" : "rgba(150,158,152," + shade * 0.95 + ")";
        const s = size * (0.55 + z * 0.45) * (d.kind ? 1.15 : 1);
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }

      // arcs from home
      ctx.lineCap = "round";
      arcs.forEach((a, k) => {
        ctx.beginPath();
        let pen = false;
        a.pts.forEach(([lon, lat, lift]) => {
          const [x, y, z] = projectLL(lon, lat, lift);
          const off = Math.hypot(x - cx, y - cy) > R;
          if (z > 0 || off) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false;
        });
        ctx.strokeStyle = "rgba(255,138,92,0.85)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([2, 7]);
        ctx.lineDashOffset = -(time * 18 + k * 5);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // pins
      const pin = (at, label, sub, isHome, left) => {
        const [x, y, z] = projectLL(at[0], at[1]);
        if (z <= 0.05) return;
        const pulse = (time * 0.8 + at[0] * 0.01) % 1;
        ctx.strokeStyle = isHome ? "rgba(244,245,240," + (1 - pulse) * 0.7 + ")" : "rgba(255,90,31," + (1 - pulse) * 0.9 + ")";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(x, y, 4 + pulse * 14, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = isHome ? "#f4f5f0" : "#ff5a1f";
        ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = clamp((z - 0.05) * 4, 0, 1);
        ctx.font = "600 12px Archivo, sans-serif";
        ctx.fillStyle = "#f4f5f0";
        ctx.textAlign = left ? "right" : "left";
        const lx = left ? x - 9 : x + 9;
        ctx.fillText(label, lx, y - 3);
        ctx.font = "10px 'JetBrains Mono', monospace";
        ctx.fillStyle = "rgba(244,245,240,0.6)";
        ctx.fillText(sub, lx, y + 10);
        ctx.textAlign = "left";
        ctx.globalAlpha = 1;
      };
      pin(homeAt, "Chattogram", "home", true);
      places.forEach((p) => pin(p.at, p.name, p.sub, false, p.left));
    }

    function tick(now) {
      if (!running) return;
      if (tween) {
        const t = clamp((now - tween.start) / tween.ms, 0, 1);
        const e = 1 - Math.pow(1 - t, 3);
        view.lon = tween.from.lon + tween.dLon * e;
        view.lat = lerp(tween.from.lat, tween.to.lat, e);
        if (t >= 1) tween = null;
      } else if (!dragging) {
        view.lon += vel.lon;
        view.lat = clamp(view.lat + vel.lat, -50, 60);
        vel.lon *= 0.94;
        vel.lat *= 0.94;
        if (!reduced && !hover && now - idleAt > 1800 && Math.abs(vel.lon) < 0.05) view.lon += 0.06;
      }
      draw(now);
      raf = requestAnimationFrame(tick);
    }

    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      tween = null;
      last = [e.clientX, e.clientY, performance.now()];
      canvas.setPointerCapture(e.pointerId);
      root.classList.add("is-drag");
    });
    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      if (dragging && last) {
        const k = 90 / R;
        const dx = e.clientX - last[0], dy = e.clientY - last[1];
        view.lon -= dx * k;
        view.lat = clamp(view.lat + dy * k, -50, 60);
        vel.lon = -dx * k * 0.6;
        vel.lat = dy * k * 0.6;
        last = [e.clientX, e.clientY, performance.now()];
        idleAt = performance.now();
        return;
      }
      const ll = unproject(e.clientX - r.left, e.clientY - r.top);
      const name = ll ? countryAt(ll[0], ll[1]) : null;
      if (name !== hover) {
        hover = name;
        canvas.style.cursor = name ? "pointer" : "grab";
        onHover(name);
      }
    });
    const end = (e) => {
      if (!dragging) return;
      dragging = false;
      idleAt = performance.now();
      root.classList.remove("is-drag");
      if (e && e.type === "pointerup" && last && hover && Math.abs(vel.lon) < 0.2) onPick(hover);
    };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    canvas.addEventListener("pointerleave", () => {
      if (hover) { hover = null; onHover(null); }
    });

    new ResizeObserver(() => { resize(); if (!running) draw(performance.now()); }).observe(root);

    return {
      el: root,
      start() {
        if (running) return;
        resize();
        running = true;
        raf = requestAnimationFrame(tick);
      },
      stop() { running = false; cancelAnimationFrame(raf); },
      focus(lon, lat) {
        let dLon = ((lon - view.lon) % 360 + 540) % 360 - 180;
        tween = { start: performance.now(), ms: reduced ? 1 : 1300, from: { lon: view.lon, lat: view.lat }, to: { lat: clamp(lat, -40, 50) }, dLon };
        idleAt = performance.now() + 2500;
      },
    };
  }

  window.TravelMaps = { bangladesh, globe };
})();
