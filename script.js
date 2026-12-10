/* Mubasshir Ahin — portfolio
   Shared by index.html and education.html. No dependencies. */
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
  let order = photoNumbers.slice();
  let shown = 0;
  const PAGE_SIZE = 24;

  const loadMoreBtn = $("#loadMore");
  const shownCountEl = $("#shownCount");
  const totalCountEl = $("#totalCount");
  if (totalCountEl) totalCountEl.textContent = String(order.length);

  const pad = (n, len) => String(n).padStart(len, "0");
  const thumbSrc = (num) => "assets/img/thumbs/photo" + pad(num, 2) + ".jpg";
  const fullSrc = (num) => "assets/img/photo" + pad(num, 2) + ".jpg";

  function createItem(num, index) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "masonry-item";
    item.setAttribute("aria-label", "Open photo " + num);

    const d = dims.get(num);
    const size = d ? ` width="${d.w}" height="${d.h}"` : "";
    item.innerHTML =
      `<img src="${thumbSrc(num)}" alt="Photograph by Mubasshir Ahin, frame ${num}" loading="lazy" decoding="async"${size} />` +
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
    const next = order.slice(shown, shown + PAGE_SIZE);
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
  const hidePreview = () => certPreview && certPreview.classList.remove("is-on");

  certRows.forEach((row, index) => {
    if (finePointer && certPreview) {
      row.addEventListener("mouseenter", (e) => {
        certPreviewImg.src = row.dataset.cert;
        placePreview(e.clientX, e.clientY);
        certPreview.classList.add("is-on");
      });
      row.addEventListener("mousemove", (e) => placePreview(e.clientX, e.clientY));
      row.addEventListener("mouseleave", hidePreview);
    }
    row.addEventListener("click", () => {
      hidePreview();
      openLightbox(index, "cert");
    });
  });
  window.addEventListener("scroll", hidePreview, { passive: true });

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

  function updateLightbox() {
    if (lbMode === "gallery") {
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
    const total = lbMode === "gallery" ? order.length : certData.length;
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
})();
