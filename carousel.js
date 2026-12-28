/* ==========================================================================
   The ring: an endless carousel of projects on the outside of a cylinder.

   You stand in front of the ring. The card under the arrow is the nearest and
   the biggest, at its full size; the others shrink as they curve away. A scan line runs down the
   middle: left of it every card is drawn in ASCII, right of it in full
   colour, and a card that crosses the line is split exactly there.

   Scroll, drag, flick or use the arrow keys. There is no first or last card:
   the ring loops. A few DOM cards are recycled as the ring turns, so the
   cost stays the same however far you spin.
   ========================================================================== */
(() => {
  "use strict";

  const RAMP = " .,:-~=+*x#%@";
  const TAU = Math.PI * 2;
  const MAX_ANGLE = 1.2; // radians either side of the middle, before a card shows its back
  const EYE = 2.2; // how far in front of the middle card you stand, in radiuses
  const SHRINK = 0.16; // how much smaller a card is once it has left the middle
  const clamp = (lo, v, hi) => Math.min(hi, Math.max(lo, v));
  const mod = (n, m) => ((n % m) + m) % m;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  /* ── ASCII versions of the project images ─────────────────────────────── */
  const asciiCache = new Map();
  /* Drawing one takes tens of milliseconds, so they take turns, and each hands the
     main thread back every few milliseconds. Scrolling never waits for a picture. */
  const SLICE = 5;
  let turn = Promise.resolve();
  const breathe = () => (window.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r)));

  // About square, for anyone who asks without a grid of their own.
  const SQUARE = { W: 760, H: 680, cw: 7, ch: 12 };
  /** A 16:10 grid for a card this wide: fewer, larger characters on small cards, so they stay readable. */
  const cardGrid = (cardW) => {
    const cols = cardW > 620 ? 120 : cardW > 400 ? 96 : 64;
    return { W: cols * 12, H: cols * 7.5, cw: 12, ch: 20, lift: true };
  };

  /**
   * Draws an image as characters, light on black, cropped to cover the grid's shape.
   * grid.lift evens out the tones, so dark screenshots still read. Resolves to an object URL, or null.
   */
  function asciiImage(src, position = "center", grid = SQUARE) {
    const { W, H, cw, ch, lift } = grid;
    const key = `${src}|${position}|${W}`;
    if (asciiCache.has(key)) return asciiCache.get(key);
    const job = new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = async () => {
        const before = turn;
        let done;
        turn = new Promise((r) => (done = r));
        try {
          // As a blob, the picture is decoded off the main thread. A page opened from file:// cannot fetch, and uses the image itself.
          const file = location.protocol === "file:" ? null : await fetch(src).then((r) => (r.ok ? r.blob() : null)).catch(() => null);
          if (!file) await img.decode().catch(() => {});
          await before;
          if (document.fonts) await document.fonts.load("600 12px 'Geist Mono Variable'");
          const cols = Math.floor(W / cw), rows = Math.floor(H / ch);
          // Sample the image into one pixel per cell, cropped to cover like the card.
          const sample = document.createElement("canvas");
          sample.width = cols;
          sample.height = rows;
          const sx = sample.getContext("2d", { willReadFrequently: true });
          sx.imageSmoothingQuality = "high";
          const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
          const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
          const [px, py] = parsePosition(position);
          const ox = (W - dw) * px, oy = (H - dh) * py;
          // Shrinking a full screenshot is the slow part, so the browser does it aside where it can.
          const small = await window
            .createImageBitmap?.(file ?? img, Math.round(-ox / scale), Math.round(-oy / scale), Math.round(W / scale), Math.round(H / scale), { resizeWidth: cols, resizeHeight: rows, resizeQuality: "medium" })
            .catch(() => null);
          if (small) sx.drawImage(small, 0, 0);
          else sx.drawImage(img, (ox / W) * cols, (oy / H) * rows, (dw / W) * cols, (dh / H) * rows);
          const data = sx.getImageData(0, 0, cols, rows).data;
          // Stretch the contrast so every screenshot uses the whole ramp.
          let lo = 1, hi = 0;
          const lum = new Float32Array(cols * rows);
          for (let i = 0; i < lum.length; i++) {
            const l = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255;
            lum[i] = l;
            lo = Math.min(lo, l);
            hi = Math.max(hi, l);
          }
          if (lift) lo *= 0.4; // keep flat dark panels faintly there, not black
          const span = Math.max(0.08, hi - lo);
          // Bend the curve so the average tone lands mid-ramp, on dark and light screenshots alike.
          let gamma = 0.9;
          const dim = lift ? 112 : 70; // the grey of the faintest character
          if (lift) {
            let sum = 0;
            for (const l of lum) sum += (l - lo) / span;
            gamma = clamp(0.45, Math.log(0.42) / Math.log(clamp(0.02, sum / lum.length, 0.98)), 1.1);
          }
          const out = document.createElement("canvas");
          out.width = W;
          out.height = H;
          // Kept in memory: on the GPU, reading the finished drawing back would stall the page.
          const ctx = out.getContext("2d", { willReadFrequently: true });
          ctx.fillStyle = "#000";
          ctx.fillRect(0, 0, W, H);
          ctx.font = `600 ${Math.round(ch * 0.92)}px 'Geist Mono Variable', Consolas, monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          let since = performance.now();
          for (let y = 0; y < rows; y++) {
            if (performance.now() - since > SLICE) {
              await breathe();
              since = performance.now();
            }
            for (let x = 0; x < cols; x++) {
              const v = Math.pow(clamp(0, (lum[y * cols + x] - lo) / span, 1), gamma);
              const g = Math.floor(v * (RAMP.length - 1));
              if (g <= 0) continue;
              const tone = Math.round(dim + v * (255 - dim));
              ctx.fillStyle = `rgb(${tone} ${tone} ${Math.min(255, tone + 6)})`;
              ctx.fillText(RAMP[g], x * cw + cw / 2, y * ch + ch / 2 + 0.5);
            }
          }
          // Chromium packs WebP on another thread, and PNG on this one. Quality 1 loses nothing there.
          out.toBlob((blob) => resolve(blob ? URL.createObjectURL(blob) : null), "image/webp", 1);
        } catch {
          // A page opened from file:// cannot read its own images back. The CSS dither stands in.
          resolve(null);
        } finally {
          done();
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
    asciiCache.set(key, job);
    return job;
  }

  function parsePosition(pos) {
    const word = { left: 0, center: 0.5, right: 1, top: 0, bottom: 1 };
    const parts = String(pos).trim().split(/\s+/);
    const read = (p, fallback) => (p == null ? fallback : p.endsWith("%") ? parseFloat(p) / 100 : word[p] ?? fallback);
    return [read(parts[0], 0.5), read(parts[1], 0.5)];
  }

  /* ── The ring ───────────────────────────────────────────────────────── */

  /**
   * Mounts the ring in `root`. Returns { setProjects, next, prev, current }.
   * hooks.onOpen(project) opens a case study, hooks.onChange(project, index, total, byItself)
   * follows the card in the middle, hooks.onSpin(velocity) reports how fast it turns.
   */
  function mount(root, projects, hooks = {}) {
    const stage = root.querySelector(".ring__stage");
    const track = root.querySelector(".ring__track");
    const scan = root.querySelector(".ring__scan");
    const SLOTS = 13;
    let list = projects.slice();

    const slots = Array.from({ length: SLOTS }, () => {
      const el = document.createElement("figure");
      el.className = "slot";
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = `<div class="slot__card">
          <img class="slot__ascii" alt="" draggable="false">
          <img class="slot__color" alt="" draggable="false">
          <span class="slot__index"></span>
          <figcaption class="slot__label"></figcaption>
        </div>`;
      track.appendChild(el);
      return { el, card: el.firstElementChild, ascii: el.querySelector(".slot__ascii"), color: el.querySelector(".slot__color"), index: el.querySelector(".slot__index"), label: el.querySelector(".slot__label"), shows: null, abs: null };
    });

    // Geometry. The stylesheet sizes the card (--card-w); the ring is built around it.
    let W = 0, R = 1000, step = 0.5, cardW = 600, grid = cardGrid(600);
    const measure = () => {
      const w = slots[0].el.offsetWidth;
      if (!w) return; // the overview is showing instead
      W = stage.clientWidth;
      cardW = w;
      R = Math.max(cardW * 1.95, W * 0.62);
      // Cards are flat and meet edge to edge around the ring, with a small gap.
      step = 2 * Math.atan((cardW * 0.515) / R);
      // The ring touches the screen in the middle, so the middle card is drawn at
      // exactly its own size, sharp, and the rest of the ring curves away from you.
      stage.style.perspective = `${R * EYE}px`;
      track.style.transform = `translateZ(${-R}px)`;
      const next = cardGrid(cardW);
      if (next.W !== grid.W) {
        grid = next;
        for (const s of slots) s.shows = null; // redraw the ASCII at the new size
      }
      dirty = true;
    };
    /** Where a point on a card lands on screen, from the middle. x runs from the card's own centre. */
    const project = (theta, x) =>
      ((R * Math.sin(theta) + x * Math.cos(theta)) * EYE) / (EYE + 1 - Math.cos(theta) + (x / R) * Math.sin(theta));

    // Motion state, in card units: offset 3.0 means card 3 is in the middle.
    let offset = 0;
    let velocity = 0; // cards per second
    let target = null; // a card index to settle on
    let dragging = false;
    let hovering = false;
    let lastInput = performance.now() - 10000;
    let drift = 0; // the carousel's own slow turn, in cards a second
    const DRIFT = 0.13;
    let auto = true; // false once the visitor pauses it
    let raf = 0;
    let visible = true;
    let dirty = true;
    let shownIndex = null;

    const assign = (s, abs) => {
      if (s.abs === abs && s.shows === list) return;
      s.abs = abs;
      s.shows = list;
      const p = list[mod(abs, list.length)];
      if (!p) return;
      const pos = p.imagePosition || "center";
      s.color.src = p.image;
      s.color.style.objectPosition = pos;
      s.index.textContent = String(PROJECTS_INDEX(p)).padStart(2, "0");
      s.label.textContent = p.title;
      // The halftone stand-in shows at once; the ASCII version swaps in when drawn.
      s.card.classList.remove("has-ascii");
      s.ascii.src = p.image;
      s.ascii.style.objectPosition = pos;
      const drawn = grid;
      asciiImage(p.image, pos, drawn).then((url) => {
        if (s.abs !== abs || s.shows !== list || grid !== drawn) return;
        if (!url) return;
        s.ascii.src = url;
        s.ascii.style.objectPosition = "center";
        s.card.classList.add("has-ascii");
      });
    };
    // Its number in the whole portfolio, not in the filtered list.
    const PROJECTS_INDEX = (p) => (typeof PROJECTS !== "undefined" ? PROJECTS.indexOf(p) + 1 : list.indexOf(p) + 1);

    const layout = () => {
      const base = Math.round(offset);
      const half = Math.floor(SLOTS / 2);
      for (let i = 0; i < SLOTS; i++) {
        // Slot i always holds the card whose number is i modulo SLOTS, nearest the middle.
        const abs = base + mod(i - base + half, SLOTS) - half;
        const s = slots[i];
        assign(s, abs);
        const theta = (abs - offset) * step;
        const away = clamp(0, Math.abs(abs - offset), 1);
        const size = 1 - SHRINK * away * away * (3 - 2 * away);
        // Gone once its near edge has left the screen, so nothing large is drawn unseen.
        const off = Math.abs(theta) > MAX_ANGLE || project(Math.abs(theta), (-cardW / 2) * size) > W / 2 + 8;
        s.el.style.visibility = off ? "hidden" : "visible";
        if (off) continue;
        // rotateY turns the card to its place; translateZ pushes it out to the rim.
        s.el.style.transform = `rotateY(${theta}rad) translateZ(${R}px) scale(${size})`;
        const edge = clamp(0, (Math.abs(theta) - (MAX_ANGLE - 0.32)) / 0.32, 1);
        s.el.style.opacity = String(1 - edge);
        s.el.classList.toggle("is-center", abs === base);
        // The scan line: colour to its right, ASCII to its left. The line cuts the
        // turned card where its plane crosses the middle; the images sit inside a 1px border.
        const f = clamp(0, 0.5 - (R * Math.tan(theta)) / ((cardW - 2) * size), 1);
        s.color.style.clipPath = `inset(0 0 0 ${(f * 100).toFixed(2)}%)`;
      }
      // The scan line glows harder while a card is crossing it.
      const frac = Math.abs(offset - base);
      scan.style.setProperty("--heat", (1 - clamp(0, frac * 2.2, 1)).toFixed(3));
      const idx = mod(base, list.length);
      if (idx !== shownIndex) {
        shownIndex = idx;
        // The last argument says whether the ring turned by itself.
        hooks.onChange?.(list[idx], idx, list.length, !dragging && target === null && Math.abs(velocity) <= 0.05);
      }
    };

    const tick = (() => {
      let last = performance.now();
      return (now) => {
        raf = 0;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const still = reduce.matches;
        let moving = false;
        if (!dragging) {
          if (target !== null) {
            // Settle on a card: a critically damped ease, no bounce.
            const k = still ? 1 : 1 - Math.exp(-dt * 9);
            const before = offset;
            offset += (target - offset) * k;
            velocity = (offset - before) / Math.max(dt, 0.001);
            moving = true; // the arriving frame has to be drawn too
            if (Math.abs(target - offset) < 0.0008) {
              offset = target;
              target = null;
              velocity = 0;
            }
          } else if (Math.abs(velocity) > 0.05) {
            // A flick keeps turning and slows down, then settles on the nearest card.
            offset += velocity * dt;
            velocity *= Math.exp(-dt * 2.6);
            moving = true;
            if (Math.abs(velocity) < 1.1) target = Math.round(offset + velocity * 0.25);
          } else if (!still && (drift > 0.004 || (auto && !hovering && now - lastInput > 1800))) {
            // By default the ring turns slowly by itself, like a carousel. It
            // eases to a stop under the pointer and picks up again after input.
            const want = auto && !hovering && now - lastInput > 1800 ? DRIFT : 0;
            drift += (want - drift) * (1 - Math.exp(-dt * 1.6));
            if (want === 0 && drift < 0.02) {
              drift = 0;
              target = Math.round(offset);
            } else offset += drift * dt;
            moving = true;
          } else if (Math.abs(offset - Math.round(offset)) > 0.0008) {
            target = Math.round(offset);
            moving = true;
          }
        } else moving = true;
        hooks.onSpin?.(target === null && Math.abs(velocity) <= 0.05 ? drift : velocity);
        if (moving || dirty) {
          layout();
          dirty = false;
        }
        if ((moving || (auto && !still)) && visible && !document.hidden) raf = requestAnimationFrame(tick);
      };
    })();
    const wake = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const touch = () => {
      lastInput = performance.now();
      drift = 0;
      wake();
    };

    /* Input: drag and flick */
    let downX = 0, downOffset = 0, lastX = 0, lastT = 0, moved = 0, pointerId = null;
    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragging = true;
      pointerId = e.pointerId;
      stage.setPointerCapture(e.pointerId);
      downX = lastX = e.clientX;
      lastT = performance.now();
      downOffset = offset;
      moved = 0;
      target = null;
      velocity = 0;
      stage.classList.add("is-dragging");
      touch();
    });
    stage.addEventListener("pointermove", (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      moved += Math.abs(dx);
      offset = downOffset - (e.clientX - downX) / (R * step); // the middle card stays under the pointer
      const dtm = Math.max(1, now - lastT);
      velocity = 0.7 * velocity + 0.3 * (-(dx / (R * step)) / (dtm / 1000));
      lastX = e.clientX;
      lastT = now;
      dirty = true;
      touch();
    });
    const release = (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      stage.classList.remove("is-dragging");
      if (performance.now() - lastT > 90) velocity = 0;
      if (moved < 6 && e.type === "pointerup") {
        // A click: the middle card opens, any other card turns to the middle.
        const hit = document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.classList?.contains("slot__card"));
        const s = hit && slots.find((x) => x.card === hit);
        if (s) {
          if (s.abs === Math.round(offset)) hooks.onOpen?.(list[mod(s.abs, list.length)]);
          else target = s.abs;
        }
      } else if (e.type === "pointercancel" || Math.abs(velocity) < 1.1) target = Math.round(offset);
      touch();
    };
    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);
    stage.addEventListener("pointerenter", () => (hovering = true));
    stage.addEventListener("pointerleave", () => {
      hovering = false;
      touch();
    });

    /* Input: the wheel and trackpads. A sideways swipe turns the ring. Scrolling up
       or down turns it too, but the page keeps scrolling, so nobody gets stuck here. */
    const WHEEL = 1000; // pixels of scroll for one card, whatever its size
    let wheelTimer = 0;
    stage.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey) return; // pinch zoom
        const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        const d = sideways ? e.deltaX : e.deltaY;
        if (!d) return;
        if (sideways) e.preventDefault();
        const px = e.deltaMode === 1 ? d * 32 : d;
        // Move where it is heading, not where it is, so each notch glides into the next.
        target = (target ?? offset) + px / WHEEL;
        clearTimeout(wheelTimer);
        wheelTimer = setTimeout(() => {
          if (!dragging) target = Math.round(target ?? offset);
          wake();
        }, 140);
        touch();
      },
      { passive: false },
    );

    /* Input: keys */
    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") api.next();
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") api.prev();
      else if (e.key === "Enter" || e.key === " ") hooks.onOpen?.(api.current());
      else return;
      e.preventDefault();
    });

    new ResizeObserver(() => {
      measure();
      wake();
    }).observe(stage);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    }).observe(stage);
    document.addEventListener("visibilitychange", wake);
    reduce.addEventListener("change", wake);

    const api = {
      next() {
        target = Math.round(target ?? offset) + 1;
        touch();
      },
      prev() {
        target = Math.round(target ?? offset) - 1;
        touch();
      },
      current: () => list[mod(Math.round(offset), list.length)],
      setProjects(next) {
        list = next.length ? next.slice() : projects.slice();
        shownIndex = null;
        offset = Math.round(offset);
        target = null;
        dirty = true;
        root.classList.add("is-reloading");
        setTimeout(() => root.classList.remove("is-reloading"), 420);
        touch();
      },
      /** Stops or restarts the ring's own slow turn. */
      setAuto(on) {
        auto = on;
        wake();
      },
      refresh() {
        measure();
        touch();
      },
    };
    measure();
    layout();
    wake();
    return api;
  }

  window.LxsRing = { mount, asciiImage };
})();
