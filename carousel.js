/* ==========================================================================
   The ring: an endless carousel of projects on the inside of a cylinder.

   You stand inside the ring. Cards near the middle sit far away and small,
   cards at the edges swing in close and large. A white scan line runs down
   the middle: left of it every card is drawn in ASCII, right of it in full
   colour, and a card that crosses the line is split exactly there.

   Scroll, drag, flick or use the arrow keys. There is no first or last card:
   the ring loops. A few DOM cards are recycled as the ring turns, so the
   cost stays the same however far you spin.
   ========================================================================== */
(() => {
  "use strict";

  const RAMP = " .,:-~=+*x#%@";
  const TAU = Math.PI * 2;
  const MAX_ANGLE = 1.3; // radians either side of the middle before a card is gone
  const clamp = (lo, v, hi) => Math.min(hi, Math.max(lo, v));
  const mod = (n, m) => ((n % m) + m) % m;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  /* ── ASCII versions of the project images ─────────────────────────────── */
  const asciiCache = new Map();

  /** Draws an image as characters, light on black, cropped like the card. Resolves to an object URL, or null. */
  function asciiImage(src, position = "center") {
    if (asciiCache.has(src)) return asciiCache.get(src);
    const job = new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = async () => {
        try {
          if (document.fonts) await document.fonts.load("600 12px 'Geist Mono Variable'");
          const W = 760, H = 680; // about square, drawn near 2x the card
          const cw = 7, ch = 12;
          const cols = Math.floor(W / cw), rows = Math.floor(H / ch);
          // Sample the image into one pixel per cell, cropped to cover like the card.
          const sample = document.createElement("canvas");
          sample.width = cols;
          sample.height = rows;
          const sx = sample.getContext("2d", { willReadFrequently: true });
          const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
          const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
          const [px, py] = parsePosition(position);
          const ox = (W - dw) * px, oy = (H - dh) * py;
          sx.drawImage(img, (ox / W) * cols, (oy / H) * rows, (dw / W) * cols, (dh / H) * rows);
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
          const span = Math.max(0.08, hi - lo);
          const out = document.createElement("canvas");
          out.width = W;
          out.height = H;
          const ctx = out.getContext("2d");
          ctx.fillStyle = "#000";
          ctx.fillRect(0, 0, W, H);
          ctx.font = `600 ${Math.round(ch * 0.92)}px 'Geist Mono Variable', Consolas, monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
              const v = Math.pow((lum[y * cols + x] - lo) / span, 0.9);
              const g = Math.floor(v * (RAMP.length - 1));
              if (g <= 0) continue;
              const tone = Math.round(70 + v * 185);
              ctx.fillStyle = `rgb(${tone} ${tone} ${Math.min(255, tone + 6)})`;
              ctx.fillText(RAMP[g], x * cw + cw / 2, y * ch + ch / 2 + 0.5);
            }
          }
          out.toBlob((blob) => resolve(blob ? URL.createObjectURL(blob) : null), "image/png");
        } catch {
          // A page opened from file:// cannot read its own images back. The CSS dither stands in.
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
    asciiCache.set(src, job);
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
   * hooks.onOpen(project) opens a case study, hooks.onChange(project, index, total)
   * follows the card in the middle, hooks.onSpin(velocity) reports how fast it turns.
   */
  function mount(root, projects, hooks = {}) {
    const stage = root.querySelector(".ring__stage");
    const track = root.querySelector(".ring__track");
    const scan = root.querySelector(".ring__scan");
    const SLOTS = 17;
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

    // Geometry, from the stage's size.
    let W = 0, H = 0, R = 0, step = 0.2, cardW = 200;
    const measure = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      cardW = clamp(Math.min(210, W * 0.62), W * 0.235, 420);
      const cardH = Math.min(cardW * 0.9, H * 0.66);
      R = Math.max(W * 0.95, cardW * 4.4);
      step = (cardW * 1.08) / R;
      const P = Math.max(900, W * 0.78);
      stage.style.setProperty("--card-w", `${cardW}px`);
      stage.style.setProperty("--card-h", `${cardH}px`);
      stage.style.perspective = `${P}px`;
      // The cylinder's centre sits behind the screen, so the middle card is far and the edges come close.
      track.style.transform = `translateZ(${R * 0.6}px)`;
      dirty = true;
    };

    // Motion state, in card units: offset 3.0 means card 3 is in the middle.
    let offset = 0;
    let velocity = 0; // cards per second
    let target = null; // a card index to settle on
    let dragging = false;
    let hovering = false;
    let lastInput = performance.now() - 10000;
    let drift = 0; // the carousel's own slow turn, in cards a second
    const DRIFT = 0.13;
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
      asciiImage(p.image, pos).then((url) => {
        if (s.abs !== abs || s.shows !== list) return;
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
      const scanX = stage.getBoundingClientRect().left + W / 2;
      for (let i = 0; i < SLOTS; i++) {
        // Slot i always holds the card whose number is i modulo SLOTS, nearest the middle.
        const abs = base + mod(i - base + half, SLOTS) - half;
        const s = slots[i];
        assign(s, abs);
        const theta = (abs - offset) * step;
        const off = Math.abs(theta) > MAX_ANGLE;
        s.el.style.visibility = off ? "hidden" : "visible";
        if (off) continue;
        // rotateY turns the card to face the centre; translateZ pushes it out to the wall.
        s.el.style.transform = `rotateY(${-theta}rad) translateZ(${-R}px)`;
        const edge = clamp(0, (Math.abs(theta) - (MAX_ANGLE - 0.32)) / 0.32, 1);
        s.el.style.opacity = String(1 - edge);
        s.el.classList.toggle("is-center", abs === base);
        // The scan line: colour to its right, ASCII to its left.
        const r = s.card.getBoundingClientRect();
        const f = r.width ? clamp(0, (scanX - r.left) / r.width, 1) : 0;
        s.color.style.clipPath = `inset(0 0 0 ${(f * 100).toFixed(2)}%)`;
        s.card.style.setProperty("--split", f.toFixed(3));
        s.card.style.setProperty("--cut", f > 0.005 && f < 0.995 ? "1" : "0");
      }
      // The scan line glows harder while a card is crossing it.
      const frac = Math.abs(offset - base);
      scan.style.setProperty("--heat", (1 - clamp(0, frac * 2.2, 1)).toFixed(3));
      const idx = mod(base, list.length);
      if (idx !== shownIndex) {
        shownIndex = idx;
        hooks.onChange?.(list[idx], idx, list.length);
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
            if (Math.abs(target - offset) < 0.0008) {
              offset = target;
              target = null;
              velocity = 0;
            } else moving = true;
          } else if (Math.abs(velocity) > 0.05) {
            // A flick keeps turning and slows down, then settles on the nearest card.
            offset += velocity * dt;
            velocity *= Math.exp(-dt * 2.6);
            moving = true;
            if (Math.abs(velocity) < 1.1) target = Math.round(offset + velocity * 0.25);
          } else if (!still && (drift > 0.004 || (!hovering && now - lastInput > 1800))) {
            // By default the ring turns slowly by itself, like a carousel. It
            // eases to a stop under the pointer and picks up again after input.
            const want = !hovering && now - lastInput > 1800 ? DRIFT : 0;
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
        if ((moving || !still) && visible && !document.hidden) raf = requestAnimationFrame(tick);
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
      offset = downOffset - (e.clientX - downX) / (cardW * 1.15);
      const dtm = Math.max(1, now - lastT);
      velocity = 0.7 * velocity + 0.3 * (-(dx / (cardW * 1.15)) / (dtm / 1000));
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
      if (moved < 6) {
        // A click: the middle card opens, any other card turns to the middle.
        const hit = document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.classList?.contains("slot__card"));
        const s = hit && slots.find((x) => x.card === hit);
        if (s) {
          if (s.abs === Math.round(offset)) hooks.onOpen?.(list[mod(s.abs, list.length)]);
          else target = s.abs;
        }
      } else if (Math.abs(velocity) < 1.1) target = Math.round(offset);
      touch();
    };
    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);
    stage.addEventListener("pointerenter", () => (hovering = true));
    stage.addEventListener("pointerleave", () => {
      hovering = false;
      touch();
    });

    /* Input: the wheel and trackpads. Either direction turns the ring. */
    let wheelTimer = 0;
    stage.addEventListener(
      "wheel",
      (e) => {
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (!d) return;
        e.preventDefault();
        const px = e.deltaMode === 1 ? d * 32 : d;
        target = null;
        offset += px / (cardW * 2.4);
        velocity = clamp(-30, (px / (cardW * 2.4)) * 60, 30);
        dirty = true;
        clearTimeout(wheelTimer);
        wheelTimer = setTimeout(() => (target = Math.round(offset)), 140);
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
