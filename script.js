/* Mubasshir Ahin — portfolio
   Shared by index.html, photos.html and travel.html. No dependencies. */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- year + Dhaka clock ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const clockEl = $("#contactClock");
  const navClockEl = $("#navClock");
  if (clockEl || navClockEl) {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit" });
    const tick = () => {
      const now = fmt.format(new Date());
      if (clockEl) clockEl.textContent = now + " GMT+6";
      if (navClockEl) navClockEl.textContent = now;
    };
    tick();
    setInterval(tick, 30000);
  }

  /* ---------- "A · B · C" becomes a row of chips ---------- */
  $$(".chips").forEach((p) => {
    const names = p.textContent.split("·").map((s) => s.trim()).filter(Boolean);
    p.textContent = "";
    names.forEach((n) => {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = n;
      p.appendChild(chip);
    });
  });

  /* ---------- scroll lock ---------- */
  const lockScroll = () => document.body.classList.add("is-locked");
  const unlockScroll = () => document.body.classList.remove("is-locked");

  /* ---------- mobile nav ---------- */
  const nav = $("#nav");
  const navToggle = $("#navToggle");

  function setNav(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (navToggle) {
    navToggle.addEventListener("click", () => setNav(!nav.classList.contains("is-open")));
    $$("#navLinks a").forEach((a) => a.addEventListener("click", () => setNav(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setNav(false);
    });
  }

  /* ---------- gallery ---------- */
  const galleryGrid = $("#galleryGrid");
  const entries = (window.GALLERY_PHOTOS || []).map(([num, w, h]) => ({ num, w, h }));
  const dims = new Map(entries.map((e) => [e.num, e]));
  const photoNumbers = entries.map((e) => e.num);
  // the opening wall: hand-picked frames first, mixed so neighbours differ in
  // colour and subject. The first three open as the lead spread.
  const PICKS = [
    13, 22, 101,
    122, 68, 142, 168, 176, 3, 113, 61, 130, 57, 42, 183, 208, 17, 222, 65, 159, 181, 202, 230, 106,
    // second page keeps going strong before the rest of the roll
    48, 55, 63, 74, 103, 115, 118, 123, 128, 149, 170, 177, 203, 204, 212, 246, 252,
  ].filter((n) => dims.has(n));
  const picked = new Set(PICKS);
  let order = [...PICKS, ...photoNumbers.filter((n) => !picked.has(n))];
  let shown = 0;
  const PAGE_SIZE = 24;
  const galleryLead = $("#galleryLead");
  const LEAD = galleryLead ? 3 : 0;

  const loadMoreBtn = $("#loadMore");
  const shownCountEl = $("#shownCount");
  const totalCountEl = $("#totalCount");
  if (totalCountEl) totalCountEl.textContent = String(order.length);

  const pad = (n, len) => String(n).padStart(len, "0");
  const thumbSrc = (num) => "assets/img/thumbs/photo" + pad(num, 2) + ".jpg";
  const fullSrc = (num) => "assets/img/photo" + pad(num, 2) + ".jpg";

  function createItem(num, index, big) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "masonry-item";
    item.setAttribute("aria-label", "Open photo " + num);

    const d = dims.get(num);
    const size = d ? ` width="${d.w}" height="${d.h}"` : "";
    item.innerHTML =
      `<img src="${big ? fullSrc(num) : thumbSrc(num)}" alt="Photograph by Mubasshir Ahin, frame ${num}" loading="${big ? "eager" : "lazy"}" decoding="async"${size} />` +
      `<span class="masonry-item__no">Fr. ${pad(num, 3)}</span>`;

    const img = $("img", item);
    const loaded = () => item.classList.add("is-loaded");
    if (img.complete) loaded();
    img.addEventListener("load", loaded);
    img.addEventListener("error", () => item.remove());
    item.addEventListener("click", () => openLightbox(index, "gallery"));
    return item;
  }

  // Column layout (story page): items go to the shortest column so each
  // column can move at its own speed on scroll.
  const useColumns = galleryGrid && galleryGrid.classList.contains("gallery");
  let columns = [];
  let colHeights = [];

  function buildColumns() {
    // the gallery sits right of the plate's column, so count by its own width
    const w = galleryGrid.clientWidth || window.innerWidth;
    const count = w >= 900 ? 4 : w >= 560 ? 3 : 2;
    galleryGrid.innerHTML = "";
    columns = Array.from({ length: count }, () => {
      const col = document.createElement("div");
      col.className = "gallery__col";
      galleryGrid.appendChild(col);
      return col;
    });
    colHeights = columns.map(() => 0);
  }

  function placeItem(item, num) {
    if (!useColumns) return galleryGrid.appendChild(item);
    const d = dims.get(num);
    const ratio = d ? d.h / d.w : 0.75;
    const i = colHeights.indexOf(Math.min(...colHeights));
    columns[i].appendChild(item);
    colHeights[i] += ratio + 0.04;
  }

  function renderBatch() {
    if (!galleryGrid) return;
    if (useColumns && !columns.length) buildColumns();
    let room = PAGE_SIZE;
    if (shown === 0 && LEAD) {
      // lead spread: one large frame and two beside it
      galleryLead.innerHTML = "";
      order.slice(0, LEAD).forEach((num, i) => galleryLead.appendChild(createItem(num, i, i === 0)));
      shown = LEAD;
      room -= LEAD;
    }
    const next = order.slice(shown, shown + room);
    next.forEach((num, i) => placeItem(createItem(num, shown + i), num));
    shown += next.length;
    document.dispatchEvent(new CustomEvent("gallery:change"));
    if (shownCountEl) shownCountEl.textContent = String(shown);
    if (loadMoreBtn) {
      const done = shown >= order.length;
      loadMoreBtn.disabled = done;
      loadMoreBtn.textContent = done ? "That's every photo" : "Load more photos";
    }
  }

  if (galleryGrid) {
    renderBatch();
    if (loadMoreBtn) loadMoreBtn.addEventListener("click", renderBatch);

    const shuffleBtn = $("#shuffleBtn");
    if (shuffleBtn) {
      shuffleBtn.addEventListener("click", () => {
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
        galleryGrid.innerHTML = "";
        columns = [];
        shown = 0;
        renderBatch();
      });
    }
  }

  /* ---------- videos ---------- */
  // Cards show the YouTube thumbnail; the player only loads once you hit play.
  const filmsGrid = $("#films-grid");
  if (filmsGrid && window.VIDEOS) {
    const esc = (str) => String(str).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
    window.VIDEOS.forEach(([id, title, len, year, tag], i) => {
      const card = document.createElement("article");
      card.className = "film" + (i === 0 ? " film--lead" : "");
      const thumb = `https://i.ytimg.com/vi/${id}/${i === 0 ? "sddefault" : "hqdefault"}.jpg`;
      card.innerHTML =
        `<button class="film__screen" type="button" aria-label="Play ${esc(title)}">` +
        `<img src="${thumb}" alt="" loading="lazy" decoding="async" />` +
        `<span class="film__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span>` +
        `<span class="film__len">${esc(len)}</span>` +
        `</button>` +
        `<div class="film__meta"><span class="film__tag">${esc(tag)}</span><span>${year}</span></div>` +
        `<h3 class="film__title">${esc(title)}</h3>`;
      const img = $("img", card);
      // sddefault is missing on some uploads; fall back to the one every video has
      img.addEventListener("error", () => { if (!img.src.includes("hqdefault")) img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; });
      $(".film__screen", card).addEventListener("click", (e) => {
        const screen = e.currentTarget;
        const frame = document.createElement("iframe");
        frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
        frame.title = title;
        frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        frame.allowFullscreen = true;
        const box = document.createElement("div");
        box.className = "film__screen is-playing";
        box.appendChild(frame);
        screen.replaceWith(box);
      });
      filmsGrid.appendChild(card);
    });
  }

  /* ---------- certificate hover preview ---------- */
  const certRows = $$(".cert-row");
  const certPreview = $("#certPreview");
  const certPreviewImg = certPreview ? $("img", certPreview) : null;

  const clamp = (min, max, v) => Math.min(max, Math.max(min, v));
  function placePreview(x, y) {
    if (!certPreview) return;
    const px = clamp(16, window.innerWidth - 336, x + 24);
    const py = clamp(16, window.innerHeight - certPreview.offsetHeight - 16, y - 120);
    certPreview.style.transform = `translate(${px}px, ${py}px)`;
  }
  let previewRow = null;
  const hidePreview = () => {
    previewRow = null;
    if (certPreview) certPreview.classList.remove("is-on");
  };

  // The preview follows whatever row is under the pointer, checked on every
  // pointer move and every scroll frame. Smooth scrolling slides rows under a
  // still cursor, so enter/leave events alone miss rows and leave it stuck.
  if (finePointer && certPreview && certRows.length) {
    let px = -1;
    let py = -1;
    let queued = false;
    const showRow = (row) => {
      previewRow = row;
      const src = row.dataset.cert;
      if (certPreviewImg.getAttribute("src") === src) {
        certPreview.classList.add("is-on");
        return;
      }
      // wait for the new image so the last certificate never flashes up
      certPreview.classList.remove("is-on");
      const img = new Image();
      img.src = src;
      img.decode().catch(() => {}).then(() => {
        if (previewRow !== row) return;
        certPreviewImg.src = src;
        placePreview(px, py);
        certPreview.classList.add("is-on");
      });
    };
    const sync = () => {
      queued = false;
      if (px < 0 || (lightbox && !lightbox.hidden)) return hidePreview();
      const hit = document.elementFromPoint(px, py);
      const row = hit && hit.closest(".cert-row");
      if (!row) return previewRow && hidePreview();
      placePreview(px, py);
      if (row !== previewRow) showRow(row);
    };
    const queue = () => {
      if (!queued) { queued = true; requestAnimationFrame(sync); }
    };
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      queue();
    }, { passive: true });
    window.addEventListener("scroll", queue, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => { px = -1; hidePreview(); });
    // warm the cache once the list is near, so the first hover is instant
    const warm = new IntersectionObserver((entries) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      warm.disconnect();
      certRows.forEach((row) => { new Image().src = row.dataset.cert; });
    }, { rootMargin: "600px 0px" });
    warm.observe(certRows[0].parentElement);
  }

  certRows.forEach((row, index) => {
    row.addEventListener("click", () => {
      hidePreview();
      openLightbox(index, "cert");
    });
  });

  const certData = certRows.map((row) => ({
    src: row.dataset.cert,
    title: row.dataset.title,
    issuer: row.dataset.issuer,
    year: row.dataset.year,
  }));

  /* ---------- lightbox ---------- */
  const lightbox = $("#lightbox");
  const lbImage = $("#lbImage");
  const lbTitle = $("#lbTitle");
  const lbCount = $("#lbCount");
  const lbClose = $("#lbClose");
  let lbMode = "gallery";
  let lbIndex = 0;
  let lastFocused = null;
  let travelSet = []; // photos of the travel-log trip that was opened

  const lightboxTotal = () => (lbMode === "gallery" ? order.length : lbMode === "travel" ? travelSet.length : certData.length);

  function updateLightbox() {
    if (lbMode === "travel") {
      const p = travelSet[lbIndex];
      lbImage.src = p.src;
      lbImage.alt = "Photograph by Mubasshir Ahin from " + p.title;
      lbTitle.textContent = p.title;
      lbCount.textContent = lbIndex + 1 + " of " + travelSet.length;
    } else if (lbMode === "gallery") {
      const num = order[lbIndex];
      lbImage.src = fullSrc(num);
      lbImage.alt = "Photograph by Mubasshir Ahin, frame " + num;
      lbTitle.textContent = "Fr. " + pad(num, 3);
      lbCount.textContent = lbIndex + 1 + " of " + order.length;
    } else {
      const c = certData[lbIndex];
      lbImage.src = c.src;
      lbImage.alt = c.title + " certificate from " + c.issuer;
      lbTitle.textContent = c.title + " · " + c.issuer + " · " + c.year;
      lbCount.textContent = lbIndex + 1 + " of " + certData.length;
    }
  }

  function openLightbox(index, mode) {
    if (!lightbox) return;
    lbMode = mode;
    lbIndex = index;
    lastFocused = document.activeElement;
    lightbox.hidden = false;
    lockScroll();
    updateLightbox();
    requestAnimationFrame(() => lightbox.classList.add("is-open"));
    lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove("is-open");
    unlockScroll();
    setTimeout(() => {
      lightbox.hidden = true;
      lbImage.removeAttribute("src");
    }, 240);
    if (lastFocused) lastFocused.focus();
  }

  function stepLightbox(dir) {
    const total = lightboxTotal();
    lbIndex = (lbIndex + dir + total) % total;
    updateLightbox();
  }

  if (lightbox) {
    lbClose.addEventListener("click", closeLightbox);
    $("#lbPrev").addEventListener("click", () => stepLightbox(-1));
    $("#lbNext").addEventListener("click", () => stepLightbox(1));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.classList.contains("lightbox__figure")) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }

  /* ---------- contact form ---------- */
  const form = $("#contactForm");
  const formNote = $("#formNote");

  if (form && formNote) {
    form.addEventListener("submit", async (e) => {
      const action = form.getAttribute("action") || "";
      if (!action.includes("formsubmit.co")) return;
      e.preventDefault();

      const btn = $('button[type="submit"]', form);
      btn.disabled = true;
      btn.textContent = "Sending…";
      formNote.className = "form__note";
      formNote.textContent = "";

      try {
        const res = await fetch(action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form),
        });
        if (!res.ok) throw new Error("Request failed");
        form.reset();
        formNote.textContent = "Sent. Thanks, I'll reply by email.";
      } catch (err) {
        formNote.className = "form__note is-error";
        formNote.textContent = "That didn't go through. Email me at mubasshirahin@gmail.com instead.";
      } finally {
        btn.disabled = false;
        btn.textContent = "Send message";
      }
    });
  }
  /* ---------- travel log (data in assets/travel-data.js) ---------- */
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  const travelList = $("#travelList");
  const trips = window.TRAVEL_LOG || [];
  if (travelList && trips.length) {
    const monthFmt = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });
    const when = (d) => {
      const [y, m] = String(d).split("-");
      return m ? monthFmt.format(new Date(Number(y), Number(m) - 1, 1)) : y;
    };
    const countryOf = (t) => t.country || "Bangladesh";

    // district -> trips, country -> trips
    const byDistrict = new Map();
    const byCountry = new Map();
    (window.HOME_DISTRICTS || []).forEach((d) => byDistrict.set(d, []));
    trips.forEach((t) => {
      (t.districts || []).forEach((d) => byDistrict.set(d, (byDistrict.get(d) || []).concat(t)));
      byCountry.set(countryOf(t), (byCountry.get(countryOf(t)) || []).concat(t));
    });

    const stats = $("#travelStats");
    [
      ["Trips logged", String(trips.length)],
      ["Districts", byDistrict.size + " of 64"],
      ["Countries", String(byCountry.size)],
    ].forEach(([label, value]) => {
      const row = el("div");
      row.append(el("dt", "", label), el("dd", "", value));
      stats.appendChild(row);
    });

    trips.forEach((t, i) => {
      const li = el("li", "trip reveal");
      const time = el("time", "trip__date", when(t.date));
      time.dateTime = String(t.date);
      const head = el("div", "trip__head");
      head.append(el("span", "trip__no", "T." + String(trips.length - i).padStart(2, "0")), time);
      const body = el("div", "trip__body");
      body.appendChild(el("h3", "", t.place));
      if (t.region) body.appendChild(el("span", "trip__region", t.region + (t.country ? " · " + t.country : "")));
      if (t.note) body.appendChild(el("p", "trip__note", t.note));

      const photos = t.photos || [];
      if (photos.length) {
        const strip = el("div", "trip__photos");
        photos.forEach((name, k) => {
          const b = el("button", "trip__photo");
          b.type = "button";
          b.dataset.cursor = "View";
          b.setAttribute("aria-label", "Open photo " + (k + 1) + " from " + t.place);
          const img = el("img");
          img.src = "assets/img/travel/thumbs/" + name + ".jpg";
          img.alt = "";
          img.loading = "lazy";
          img.decoding = "async";
          b.appendChild(img);
          b.addEventListener("click", () => {
            travelSet = photos.map((p) => ({ src: "assets/img/travel/" + p + ".jpg", title: t.place + " · " + when(t.date) }));
            openLightbox(k, "travel");
          });
          strip.appendChild(b);
        });
        body.appendChild(strip);
      }

      li.append(head, body);
      travelList.appendChild(li);
    });

    /* maps (assets/bd-map.js, assets/world-map.js) */
    const frame = $("#travelMapFrame");
    const caption = $("#travelMapCaption");
    const svgEl = (tag, attrs) => {
      const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
      Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
      return n;
    };
    const tripLine = (list) =>
      list.length ? list.length + (list.length === 1 ? " trip" : " trips") + ", latest " + when(list[0].date) : "home";

    const maps = {};
    const defaults = {};

    function addShape(svg, tag, attrs, name, list, key) {
      const been = !!list;
      const node = svgEl(tag, Object.assign({ class: been ? "is-been" : "" }, attrs));
      const title = svgEl("title", {});
      title.textContent = name + (been ? " · " + tripLine(list) : "");
      node.appendChild(title);
      node.addEventListener("mouseenter", () => (caption.textContent = name + (been ? " — " + tripLine(list) : " — not yet")));
      node.addEventListener("mouseleave", () => (caption.textContent = defaults[key]));
      svg.appendChild(node);
      return node;
    }

    if (frame && window.BD_MAP) {
      const m = window.BD_MAP;
      const svg = svgEl("svg", { viewBox: "0 0 " + m.w + " " + m.h, class: "tmap__svg", role: "img", "aria-label": "Map of Bangladesh with the districts I have visited highlighted" });
      m.districts.forEach((d) => addShape(svg, "path", { d: d.d }, d.name, byDistrict.get(d.name), "bd"));
      maps.bd = svg;
      defaults.bd = byDistrict.size + " of 64 districts so far. Hover a district to see the trips.";
    }

    if (frame && window.WORLD_MAP) {
      const m = window.WORLD_MAP;
      const svg = svgEl("svg", { viewBox: "0 0 " + m.w + " " + m.h, class: "tmap__svg", role: "img", "aria-label": "World map with the countries I have visited highlighted" });
      m.countries.forEach((c) => {
        if (c.d) addShape(svg, "path", { d: c.d }, c.name, byCountry.get(c.name), "world");
      });
      // frame the visited countries (2:1, never tighter than ~70° of longitude),
      // so the map zooms out by itself as more countries are added
      const pts = m.countries.filter((c) => byCountry.has(c.name) && c.at).map((c) => c.at);
      let w = m.w;
      if (pts.length) {
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        w = Math.min(m.w, Math.max(160, (Math.max(...xs) - Math.min(...xs)) * 1.8));
        const h = Math.min(m.h, w / 2);
        const x = Math.min(m.w - w, Math.max(0, (Math.min(...xs) + Math.max(...xs)) / 2 - w / 2));
        const y = Math.min(m.h - h, Math.max(0, (Math.min(...ys) + Math.max(...ys)) / 2 - h / 2));
        svg.setAttribute("viewBox", [x, y, w, h].map((v) => v.toFixed(1)).join(" "));
        svg.style.setProperty("--zoom", (m.w / w).toFixed(2));
      }
      // a pin on every visited country, so small ones like Singapore still show
      const pinR = w / 110;
      m.countries.forEach((c) => {
        if (byCountry.has(c.name) && c.at) {
          addShape(svg, "circle", { cx: c.at[0], cy: c.at[1], r: pinR.toFixed(2) }, c.name, byCountry.get(c.name), "world").classList.add("tmap__pin");
        }
      });
      maps.world = svg;
      defaults.world = byCountry.size + " countries: " + Array.from(byCountry.keys()).join(", ") + ". Hover one to see the trips.";
    }

    const mapButtons = $$("[data-map]", $("#travelMap"));
    const showMap = (key) => {
      if (!maps[key]) return;
      frame.replaceChildren(maps[key]);
      frame.dataset.map = key;
      caption.textContent = defaults[key];
      mapButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.map === key)));
      window.ScrollTrigger && window.ScrollTrigger.refresh();
    };
    mapButtons.forEach((b) => b.addEventListener("click", () => showMap(b.dataset.map)));
    if (frame) showMap(maps.bd ? "bd" : "world");
  }
})();
