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
    122, 68, 142, 176, 3, 113, 61, 130, 57, 42, 183, 208, 17, 222, 65, 159, 181, 202, 230, 106,
    // second page keeps going strong before the rest of the roll
    48, 55, 74, 103, 115, 118, 123, 128, 149, 170, 177, 203, 204, 212, 246, 252,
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
      lbImage.alt = p.alt || "Photograph by Mubasshir Ahin from " + p.title;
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
        // FormSubmit can answer 200 and still reject the message ({ success: "false", message }),
        // e.g. when the inbox was never confirmed, so only a clear success counts as sent.
        const data = await res.json().catch(() => ({}));
        if (String(data.success) !== "true") throw new Error(data.message || "Not accepted");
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
  /* ---------- travel log (data in assets/travel-data.js, maps in assets/travel-maps.js) ---------- */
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
    const yearOf = (d) => String(d).slice(0, 4);
    const countryOf = (t) => t.country || "Bangladesh";
    const homeDistricts = new Set(window.HOME_DISTRICTS || []);
    const places = window.TRAVEL_PLACES || {};

    // district -> trips, country -> trips
    const byDistrict = new Map();
    const byCountry = new Map();
    trips.forEach((t, i) => {
      t.index = i;
      (t.districts || []).forEach((d) => byDistrict.set(d, (byDistrict.get(d) || []).concat(t)));
      byCountry.set(countryOf(t), (byCountry.get(countryOf(t)) || []).concat(t));
    });
    const districtsSeen = new Set([...byDistrict.keys(), ...homeDistricts]);
    const visitCount = trips.reduce((n, t) => n + 1 + (t.visits ? t.visits.length : 0), 0);
    const firstYear = Math.min(...trips.map((t) => Number(yearOf(t.date))).concat(...trips.map((t) => (t.visits || []).map((v) => Number(yearOf(v))))));

    const stats = $("#travelStats");
    if (stats) {
      [
        [String(visitCount), "trips since " + firstYear],
        [String(districtsSeen.size), "of 64 districts"],
        [String(byCountry.size), "countries"],
        [String(trips.reduce((n, t) => n + (t.photos || []).length, 0)), "frames in the log"],
      ].forEach(([value, label]) => {
        const row = el("div");
        row.append(el("dd", "", value), el("dt", "", label));
        stats.appendChild(row);
      });
    }

    /* the cards, grouped by year */
    const cards = new Map();
    let lastYear = null;
    const openTrip = (t, k) => {
      travelSet = t.photos.map((p) => ({ src: "assets/img/travel/" + p + ".jpg", title: t.place + " · " + when(t.date) }));
      openLightbox(k, "travel");
    };
    trips.forEach((t, i) => {
      const y = yearOf(t.date);
      if (y !== lastYear) {
        const mark = el("p", "journeys__year reveal");
        mark.append(el("span", "", y), el("i"));
        travelList.appendChild(mark);
        lastYear = y;
      }
      const card = el("article", "journey reveal" + (i === 0 ? " journey--lead" : ""));
      card.id = "trip-" + (trips.length - i);
      const photos = t.photos || [];

      const media = el("button", "journey__media");
      media.type = "button";
      media.dataset.cursor = "View";
      media.setAttribute("aria-label", "Open the photos from " + t.place);
      if (photos.length) {
        const img = el("img");
        img.src = "assets/img/travel/" + photos[0] + ".jpg";
        img.alt = "";
        img.loading = i < 2 ? "eager" : "lazy";
        img.decoding = "async";
        media.appendChild(img);
        media.addEventListener("click", () => openTrip(t, 0));
      }
      media.append(el("span", "journey__count", photos.length + " frames"));
      const pinBtn = el("span", "journey__where", countryOf(t) === "Bangladesh" ? (t.districts || []).join(" · ") : countryOf(t));
      media.appendChild(pinBtn);

      const body = el("div", "journey__body");
      const meta = el("div", "journey__meta");
      const time = el("time", "", when(t.date));
      time.dateTime = String(t.date);
      meta.append(el("span", "journey__no", "T." + String(trips.length - i).padStart(2, "0")), time);
      if (t.country) meta.append(el("span", "journey__flag", "abroad"));
      body.append(meta, el("h3", "journey__title", t.place));
      if (t.region) body.appendChild(el("p", "journey__region", t.region));
      if (t.note) body.appendChild(el("p", "journey__note", t.note));
      if (t.visits && t.visits.length) {
        const v = el("p", "journey__visits");
        v.appendChild(el("span", "", "Also here"));
        t.visits.concat(t.date).forEach((d) => v.appendChild(el("b", "", yearOf(d))));
        body.appendChild(v);
      }

      const strip = el("div", "journey__strip");
      const SHOW = 5;
      photos.slice(1, SHOW + 1).forEach((name, n) => {
        const k = n + 1;
        const b = el("button", "journey__thumb");
        b.type = "button";
        b.dataset.cursor = "View";
        b.setAttribute("aria-label", "Open photo " + (k + 1) + " from " + t.place);
        const img = el("img");
        img.src = "assets/img/travel/thumbs/" + name + ".jpg";
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        b.appendChild(img);
        if (n === SHOW - 1 && photos.length > SHOW + 1) b.appendChild(el("span", "journey__more", "+" + (photos.length - SHOW - 1)));
        b.addEventListener("click", () => openTrip(t, k));
        strip.appendChild(b);
      });
      if (strip.children.length) body.appendChild(strip);

      const actions = el("div", "journey__actions");
      const show = el("button", "btn btn--line btn--sm", "Show on the map");
      show.type = "button";
      show.addEventListener("click", () => focusTrip(t));
      actions.appendChild(show);
      body.appendChild(actions);

      card.append(media, body);
      travelList.appendChild(card);
      cards.set(t, card);

      // the cover leans toward the pointer
      if (window.matchMedia("(hover: hover)").matches) {
        media.addEventListener("pointermove", (e) => {
          const r = media.getBoundingClientRect();
          media.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2) + "deg");
          media.style.setProperty("--rx", (((e.clientY - r.top) / r.height - 0.5) * -8).toFixed(2) + "deg");
        });
        media.addEventListener("pointerleave", () => { media.style.removeProperty("--rx"); media.style.removeProperty("--ry"); });
      }
    });

    const scrollToCard = (t) => {
      const card = cards.get(t);
      if (!card) return;
      if (window.__lenis) window.__lenis.scrollTo(card, { offset: -110 });
      else card.scrollIntoView({ behavior: "smooth", block: "center" });
      card.classList.remove("is-flash");
      void card.offsetWidth;
      card.classList.add("is-flash");
    };

    /* the maps */
    const frame = $("#travelMapFrame");
    const caption = $("#travelMapCaption");
    const hint = $("#atlasHint");
    const placesBox = $("#atlasPlaces");
    const tripLine = (list) => list.length + (list.length === 1 ? " trip" : " trips") + ", latest " + when(list[0].date);
    const maps = {};
    const defaults = {};
    let current = null;

    if (frame && window.TravelMaps && window.BD_MAP) {
      const panel = $("#atlasPanel");
      const divisionOf = new Map(window.BD_MAP.districts.map((d) => [d.name, d.division]));
      // every dated visit to a district, the same month counted once
      const districtVisits = (name) => {
        const dates = new Set();
        (byDistrict.get(name) || []).forEach((t) => [t.date].concat(t.visits || []).forEach((d) => dates.add(String(d))));
        return [...dates].sort();
      };
      const describe = (name) => {
        if (homeDistricts.has(name) && !byDistrict.has(name)) return { kind: "home", sub: "home · click to see" };
        const v = districtVisits(name);
        if (!v.length) return { kind: "none", sub: "not yet" };
        const ys = [...new Set(v.map(yearOf))];
        return { kind: "been", sub: v.length + (v.length === 1 ? " trip" : " trips") + " · " + (ys.length > 1 ? ys[0] + "–" + ys[ys.length - 1] : ys[0]) };
      };

      const closePanel = () => {
        if (!panel) return;
        panel.classList.remove("is-open");
        panel.hidden = true;
        panel.parentNode.classList.remove("has-panel");
        maps.bd.select(null);
      };
      const openPanel = (name) => {
        if (!panel) return;
        maps.bd.select(name);
        const list = byDistrict.get(name) || [];
        const v = districtVisits(name);
        const isHome = homeDistricts.has(name);
        panel.replaceChildren();

        const head = el("div", "dpanel__head");
        const titles = el("div");
        titles.append(el("p", "dpanel__kicker", (divisionOf.get(name) || "") + " division" + (isHome ? " · home" : "")), el("h3", "dpanel__title", name));
        const close = el("button", "dpanel__close", "×");
        close.type = "button";
        close.setAttribute("aria-label", "Close");
        close.addEventListener("click", closePanel);
        head.append(titles, close);
        panel.appendChild(head);

        if (!v.length) {
          panel.appendChild(el("p", "dpanel__empty", isHome ? "Home. I live here, so the trips start from here rather than to it." : "Not been yet. It is on the list."));
        } else {
          const years = [...new Set(v.map(yearOf))];
          const stats = el("dl", "dpanel__stats");
          [[String(v.length), v.length === 1 ? "trip" : "trips"], [String(years.length), years.length === 1 ? "year" : "years"], [String(list.reduce((n, t) => n + (t.photos || []).length, 0)), "frames"]].forEach(([a, b]) => {
            const r = el("div");
            r.append(el("dd", "", a), el("dt", "", b));
            stats.appendChild(r);
          });
          panel.appendChild(stats);

          const yrs = el("div", "dpanel__years");
          years.forEach((y) => {
            const n = v.filter((d) => yearOf(d) === y).length;
            const chip = el("span", "dpanel__year", y);
            if (n > 1) chip.appendChild(el("small", "", "×" + n));
            yrs.appendChild(chip);
          });
          panel.appendChild(yrs);

          list.forEach((t) => {
            const trip = el("section", "dpanel__trip");
            const meta = el("p", "dpanel__meta");
            meta.append(el("b", "", t.place), el("span", "", when(t.date)));
            trip.appendChild(meta);
            const grid = el("div", "dpanel__grid");
            (t.photos || []).forEach((p, k) => {
              const b = el("button", "dpanel__ph" + (k === 0 ? " is-cover" : ""));
              b.type = "button";
              b.dataset.cursor = "View";
              b.setAttribute("aria-label", "Open photo " + (k + 1) + " from " + t.place);
              const img = el("img");
              img.src = "assets/img/travel/" + (k === 0 ? "" : "thumbs/") + p + ".jpg";
              img.alt = "";
              img.loading = "lazy";
              img.decoding = "async";
              b.appendChild(img);
              b.addEventListener("click", () => openTrip(t, k));
              grid.appendChild(b);
            });
            trip.appendChild(grid);
            const go = el("button", "dpanel__go", "Read the trip ↓");
            go.type = "button";
            go.addEventListener("click", () => scrollToCard(t));
            trip.appendChild(go);
            panel.appendChild(trip);
          });
        }
        panel.hidden = false;
        panel.parentNode.classList.add("has-panel");
        panel.scrollTop = 0;
        requestAnimationFrame(() => panel.classList.add("is-open"));
        // on phones the panel sits under the map, so bring it into view
        if (window.matchMedia("(max-width: 900px)").matches) {
          if (window.__lenis) window.__lenis.scrollTo(panel, { offset: -90 });
          else panel.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };

      defaults.bd = districtsSeen.size + " of 64 districts. Drag to rotate, click a district to see its photos.";
      maps.bd = window.TravelMaps.bangladesh({
        map: window.BD_MAP,
        been: new Set(byDistrict.keys()),
        home: homeDistricts,
        describe,
        onHover: (name) => {
          if (!name) return (caption.textContent = defaults.bd);
          caption.textContent = name + " — " + describe(name).sub.replace(" · click to see", "");
        },
        onPick: openPanel,
      });
      maps.bd.closePanel = closePanel;
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel && !panel.hidden && (!lightbox || lightbox.hidden)) closePanel(); });
    }

    if (frame && window.TravelMaps && window.WORLD_MAP) {
      const abroad = [...byCountry.keys()].filter((c) => c !== "Bangladesh" && places[c]);
      defaults.world = byCountry.size + " countries: " + [...byCountry.keys()].join(", ") + ". Drag to spin, click one to jump to it.";
      maps.world = window.TravelMaps.globe({
        map: window.WORLD_MAP,
        been: new Set(byCountry.keys()),
        homeCountry: "Bangladesh",
        homeAt: (window.TRAVEL_HOME && window.TRAVEL_HOME.at) || [91.83, 22.36],
        places: abroad.map((c) => ({ name: c, at: places[c], left: places[c][2] === "left", sub: byCountry.get(c).map((t) => when(t.date)).join(" · ") })),
        onHover: (name) => {
          if (!name) return (caption.textContent = defaults.world);
          const list = byCountry.get(name);
          caption.textContent = name + " — " + (name === "Bangladesh" ? "home, " + tripLine(list) : list ? tripLine(list) : "not yet");
        },
        onPick: (name) => { const list = byCountry.get(name); if (list) scrollToCard(list[0]); },
      });
      if (placesBox) {
        abroad.forEach((c) => {
          const b = el("button", "atlas__place");
          b.type = "button";
          b.append(el("span", "", c), el("small", "", byCountry.get(c).map((t) => yearOf(t.date)).join(" · ")));
          b.addEventListener("click", () => { maps.world.focus(places[c][0], places[c][1]); caption.textContent = c + " — " + tripLine(byCountry.get(c)); });
          placesBox.appendChild(b);
        });
      }
    }

    const mapButtons = $$("[data-map]", $("#travelMap"));
    let visible = false;
    const showMap = (key) => {
      if (!maps[key]) return;
      if (current && current !== key) maps[current].stop();
      if (current !== key) {
        frame.replaceChildren(maps[key].el);
        frame.dataset.map = key;
        caption.textContent = defaults[key];
        current = key;
        if (hint) hint.textContent = key === "bd" ? "drag to rotate · click a district" : "drag to spin";
        if (key !== "bd" && maps.bd && maps.bd.closePanel) maps.bd.closePanel();
        if (placesBox) placesBox.hidden = key !== "world";
        mapButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.map === key)));
        if (visible) maps[key].start();
      }
    };
    mapButtons.forEach((b) => b.addEventListener("click", () => showMap(b.dataset.map)));

    function focusTrip(t) {
      const atlas = $("#atlas");
      if (atlas) {
        if (window.__lenis) window.__lenis.scrollTo(frame, { offset: -140 });
        else frame.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (t.country && maps.world && places[t.country]) {
        showMap("world");
        setTimeout(() => maps.world.focus(places[t.country][0], places[t.country][1]), 400);
        caption.textContent = t.place + " — " + when(t.date);
      } else if (maps.bd) {
        showMap("bd");
        setTimeout(() => (t.districts || []).forEach((d) => maps.bd.focus(d)), 500);
      }
    }

    if (frame) {
      showMap(maps.bd ? "bd" : "world");
      // only animate while the map is on screen
      new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          visible = e.isIntersecting;
          if (!current) return;
          visible ? maps[current].start() : maps[current].stop();
        });
      }, { threshold: 0.15 }).observe(frame);
    }
  }

  /* ---------- gaming page (data in assets/gaming-data.js) ---------- */
  const gProfiles = $("#gamingProfiles");
  if (gProfiles && window.GAMING_PROFILES) {
    window.GAMING_PROFILES.forEach((p) => {
      const a = el("a", "gcard gcard--steam reveal");
      a.href = p.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.dataset.cursor = "Open";
      const head = el("div", "gcard__head");
      head.append(el("span", "gcard__tag", p.name), el("span", "gcard__arrow", "↗"));
      a.append(head, el("p", "gcard__handle", p.handle));
      const meta = el("p", "gcard__meta");
      p.meta.forEach((m) => meta.appendChild(el("span", "", m)));
      a.appendChild(meta);
      gProfiles.appendChild(a);
    });
    const phone = el("div", "gcard gcard--phone reveal");
    const head = el("div", "gcard__head");
    head.append(el("span", "gcard__tag", "On the phone"), el("span", "gcard__arrow", String((window.GAMING_MOBILE || []).length).padStart(2, "0")));
    phone.appendChild(head);
    const list = el("ul", "gmobile");
    (window.GAMING_MOBILE || []).forEach((g) => {
      const li = el("li");
      li.append(el("b", "", g.name), el("span", "", g.note));
      list.appendChild(li);
    });
    phone.appendChild(list);
    gProfiles.appendChild(phone);
  }

  const steamTop = $("#steamTop");
  if (steamTop && window.STEAM_TOP) {
    window.STEAM_TOP.forEach(([name, share], i) => {
      const row = el("div", "gtop__row reveal");
      row.style.setProperty("--share", share + "%");
      row.append(el("span", "gtop__rank", "#" + (i + 1)), el("b", "gtop__name", name), el("span", "gtop__share", share + "% of 2025"));
      row.appendChild(el("i", "gtop__bar"));
      steamTop.appendChild(row);
    });
  }
  // one cover card for the game shelves; id is a Steam app id for the cover art, or null
  const gameCard = (id, href, cursor, name, kind, tags, eager) => {
    const li = el("li", "glib__item reveal");
    const a = el("a", "glib__card");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    a.dataset.cursor = cursor;
    const cover = el("span", "glib__cover");
    cover.appendChild(el("span", "glib__fallback", name));
    if (id) {
      const img = el("img");
      img.src = "https://cdn.cloudflare.steamstatic.com/steam/apps/" + id + "/header.jpg";
      img.alt = "";
      img.loading = eager ? "eager" : "lazy";
      img.decoding = "async";
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", () => img.remove());
      cover.appendChild(img);
    }
    const body = el("span", "glib__body");
    body.append(el("b", "glib__name", name));
    const meta = el("span", "glib__meta");
    meta.appendChild(el("span", "", kind));
    tags.forEach((t) => meta.appendChild(el("i", "", t)));
    body.appendChild(meta);
    a.append(cover, body);
    li.appendChild(a);
    return li;
  };

  const shelf = $("#steamShelf");
  if (shelf && window.STEAM_GAMES) {
    const games = window.STEAM_GAMES;
    const items = games.map(([id, name, kind, years], i) => {
      const li = gameCard(id, "https://store.steampowered.com/app/" + id + "/", "Steam", name, kind, years.map(String), i < 8);
      shelf.appendChild(li);
      return li;
    });

    const filter = $("#steamFilter");
    if (filter) {
      const years = [...new Set(games.flatMap((g) => g[3]))].sort((a, b) => b - a);
      ["all"].concat(years).forEach((y) => {
        const n = y === "all" ? games.length : games.filter((g) => g[3].includes(y)).length;
        const b = el("button", "gfilter__btn", (y === "all" ? "All " : y + " · ") + n);
        b.type = "button";
        b.setAttribute("aria-pressed", String(y === "all"));
        b.addEventListener("click", () => {
          items.forEach((li, i) => (li.hidden = y !== "all" && !games[i][3].includes(y)));
          $$(".gfilter__btn", filter).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        });
        filter.appendChild(b);
      });
    }
  }

  const otherShelf = $("#otherShelf");
  if (otherShelf && window.OTHER_GAMES) {
    window.OTHER_GAMES.forEach(([id, name, kind, status, href]) => {
      otherShelf.appendChild(gameCard(id, href, "Open", name, kind, [status], false));
    });
  }

  const eGrid = $("#esportsGrid");
  const eList = window.ESPORTS || [];
  if (eGrid && eList.length) {
    const fmt = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });
    const when = (d) => {
      if (!d) return "";
      const [y, m] = d.split("-");
      return m ? fmt.format(new Date(Number(y), Number(m) - 1, 1)) : y;
    };
    const tiers = { win: "Wins", podium: "Podiums", final: "Finals", award: "Awards" };
    const count = (t) => eList.filter((e) => e.tier === t).length;
    // one per event: a certificate and a poster of the same result count once
    const events = (t) => new Set(eList.filter((e) => e.tier === t).map((e) => e.same || e.img)).size;

    const stats = $("#esportsStats");
    if (stats) {
      [[events("win"), "wins"], [events("podium"), "podium finishes"], [events("final"), "finals reached"], [events("award"), "fan favourite award"]].forEach(([v, l]) => {
        const row = el("div");
        row.append(el("dd", "", String(v)), el("dt", "", l));
        stats.appendChild(row);
      });
    }

    let shown = eList;
    const cards = eList.map((e, i) => {
      const b = el("button", "gcert reveal gcert--" + e.tier);
      b.type = "button";
      b.dataset.cursor = "View";
      b.setAttribute("aria-label", e.result + ", " + e.event + ". Open full size");
      const fig = el("span", "gcert__img");
      const img = el("img");
      img.src = "assets/img/gaming/thumbs/" + e.img + ".jpg";
      img.alt = "";
      img.loading = i < 6 ? "eager" : "lazy";
      img.decoding = "async";
      fig.append(img, el("span", "gcert__kind", e.kind));
      const body = el("span", "gcert__body");
      body.append(el("span", "gcert__result", e.result), el("span", "gcert__event", e.event));
      const meta = el("span", "gcert__meta");
      meta.append(el("span", "", e.team));
      if (e.date) meta.append(el("span", "", when(e.date)));
      body.appendChild(meta);
      b.append(fig, body);
      b.addEventListener("click", () => {
        travelSet = shown.map((x) => ({
          src: "assets/img/gaming/" + x.img + ".jpg",
          title: x.result + " · " + x.event + (x.date ? " · " + when(x.date) : ""),
          alt: x.kind + " for " + x.team + ": " + x.result + ", " + x.event,
        }));
        openLightbox(shown.indexOf(e), "travel");
      });
      eGrid.appendChild(b);
      return b;
    });

    const filter = $("#esportsFilter");
    if (filter) {
      const keys = ["all"].concat(Object.keys(tiers).filter((t) => count(t)));
      keys.forEach((k) => {
        const b = el("button", "gfilter__btn", k === "all" ? "All " + eList.length : tiers[k] + " " + count(k));
        b.type = "button";
        b.setAttribute("aria-pressed", String(k === "all"));
        b.addEventListener("click", () => {
          shown = k === "all" ? eList : eList.filter((e) => e.tier === k);
          cards.forEach((c, i) => (c.hidden = !shown.includes(eList[i])));
          $$(".gfilter__btn", filter).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        });
        filter.appendChild(b);
      });
    }
  }
})();
