/* ==========================================================================
   The opened project.

   Every case study is a page in one row. The row scrolls sideways, so a swipe,
   an arrow key or a button moves between projects. Opening carries the picture
   and the title from where they were on the page to their place in the case
   study. Closing carries them back. Reduced motion opens and closes at once.
   ========================================================================== */
(() => {
  "use strict";

  const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  const OPEN = 620;
  const CLOSE = 460;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const isFigure = (v) => /^[\d.,%$+≥≤~ –—-]+[a-z%]{0,3}$/i.test(v.replace(/^(USD|PHP)\s/, ""));

  function page(p, i, total, kind) {
    const fact = (name, value) => (value ? `<div><dt>${name}</dt><dd>${esc(value)}</dd></div>` : "");
    return `<article class="case" data-case="${esc(p.id)}" inert>
      <div class="case__art"><img src="${esc(p.image)}" alt="Screenshot of ${esc(p.title)}" width="1600" height="1000" loading="lazy" decoding="async" style="object-position:${esc(p.imagePosition || "center")}"></div>
      <div class="case__in">
        <div class="case__lead">
          <p class="case__no" aria-hidden="true">${pad2(i + 1)} / ${pad2(total)}</p>
          <h2 tabindex="-1">${esc(p.title)}</h2>
          <p class="lead">${esc(p.subtitle)}</p>
          <p class="case__summary">${esc(p.summary)}</p>
          ${p.links.length ? `<div class="actions">${p.links.map((l, n) => `<a class="btn ${n ? "" : "btn--primary"}" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>`).join("")}</div>` : ""}
        </div>
        <dl class="case__facts">${fact("Role", p.role)}${fact("When", p.year)}${fact("Context", p.context)}${fact("Team", p.team)}${fact("Type", kind)}</dl>
        <section class="case__problem"><h3>Problem</h3><p>${esc(p.problem)}</p></section>
        <section class="case__work"><h3>Contribution and decisions</h3><ol class="steps">${p.process.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></section>
        <section class="case__outcome">
          <h3>Outcome</h3>
          <dl class="outcomes">${p.outcomes.map((o) => `<div class="outcome"><dt class="${isFigure(o.value) ? "dot-figure dot-figure--sm" : ""}">${esc(o.value)}</dt><dd>${esc(o.label)}</dd></div>`).join("")}</dl>
          <p class="project__tags">${p.tags.map(LxsTech.tag).join("")}</p>
        </section>
      </div>
    </article>`;
  }

  /**
   * Mounts the case studies in `dialog`. Returns { open(id) }.
   * hooks.kindOf(project) names its type.
   * hooks.placeOf(id, returning) says where a project sits on the page now, as
   * { art, title, ascii, around, focus }, or null when it is not on screen.
   * hooks.onToggle(isOpen) runs as the dialog opens and once it has closed.
   */
  function mount(dialog, projects, { kindOf, placeOf, onToggle } = {}) {
    const track = $(".cases__track", dialog);
    const status = $("[data-case-status]", dialog);
    const prev = $('[data-step="-1"]', dialog);
    const next = $('[data-step="1"]', dialog);
    const controls = $$("button", dialog);
    const total = projects.length;
    let pages = [];
    let at = 0;
    let steering = false; // a button or key is scrolling the row, so its position is not read
    let cameFromCard = false;
    let motion = null; // { anims, tidy, closing } while something moves

    /* ── Which project is in front ──────────────────────────────────────── */
    function show(i) {
      at = i;
      pages.forEach((el, n) => {
        const on = n === i;
        el.classList.toggle("is-current", on);
        const h = $("h2", el);
        if (on) h.id = "modal-title";
        else h.removeAttribute("id");
        // Its picture and its neighbours' are ready before they slide in.
        if (Math.abs(n - i) < 2) $("img", el).loading = "eager";
      });
      pages[i].inert = false;
      const before = projects[(i - 1 + total) % total], after = projects[(i + 1) % total];
      prev.setAttribute("aria-label", `Previous project: ${before.title}`);
      $("[data-next-name]", next).textContent = after.title;
      status.textContent = `${projects[i].title}, project ${i + 1} of ${total}`;
    }
    /** Once the row rests: only the page in front can be read, tabbed or clicked. */
    function settle() {
      steering = false;
      const lost = pages.some((el, n) => n !== at && el.contains(document.activeElement));
      if (lost) $("h2", pages[at]).focus({ preventScroll: true });
      pages.forEach((el, n) => {
        el.inert = n !== at;
        if (n !== at) el.scrollTop = 0;
      });
    }
    const stride = () => (total > 1 ? pages[1].offsetLeft - pages[0].offsetLeft : 1);
    const place = (i, behavior = "instant") => track.scrollTo({ left: i * stride(), behavior });

    function step(by) {
      if (motion?.closing) return;
      if (motion) {
        // Pressed while still opening: the opening ends here, so no press is lost.
        const run = motion;
        motion = null;
        run.tidy();
      }
      const to = (at + by + total) % total;
      const wraps = Math.abs(to - at) > 1;
      const jump = reduce.matches || wraps;
      steering = true;
      track.style.scrollSnapType = "";
      show(to);
      place(to, jump ? "instant" : "smooth");
      if (!jump) return rest(400); // in case the row was there already and no scroll event comes
      settle();
      if (reduce.matches) return;
      // Firefox snaps to where the moving page is drawn and stays there, so snapping waits for it to arrive.
      track.style.scrollSnapType = "none";
      const slide = pages[to].animate([{ opacity: 0, transform: `translateX(${by * 48}px)` }, {}], { duration: 380, easing: EASE });
      slide.onfinish = () => (track.style.scrollSnapType = "");
    }

    let restTimer;
    function rest(ms) {
      clearTimeout(restTimer);
      restTimer = setTimeout(() => dialog.open && settle(), ms);
    }
    track.addEventListener(
      "scroll",
      () => {
        if (!dialog.open || motion) return;
        if (!steering) {
          const i = Math.min(total - 1, Math.max(0, Math.round(track.scrollLeft / stride())));
          if (i !== at) show(i);
        }
        rest(140);
      },
      { passive: true },
    );
    // A finger or a wheel takes over from a button.
    for (const type of ["touchstart", "wheel"]) track.addEventListener(type, () => (steering = false), { passive: true });
    new ResizeObserver(() => dialog.open && place(at)).observe(track);

    /* ── Opening and closing ────────────────────────────────────────────── */
    const box = (el) => el.getBoundingClientRect();
    const oneLine = (el) => box(el).height < parseFloat(getComputedStyle(el).fontSize) * 1.9;

    /** Moves everything between the page and the case study. Resolves when it rests. */
    function travel(from, closing) {
      const el = pages[at];
      const p = projects[at];
      const art = $(".case__art", el);
      const title = $("h2", el);
      const dur = closing ? CLOSE : OPEN;
      const anims = [];
      const made = [];
      const hidden = [];
      const go = (node, frames, options) =>
        anims.push(node.animate(frames, { duration: dur, easing: EASE, fill: "both", direction: closing ? "reverse" : "normal", ...options }));
      const hide = (node) => {
        node.style.opacity = "0"; // not visibility, which would drop the focus from the title
        hidden.push(node);
      };
      const fly = (node) => {
        node.classList.add("cases__fly");
        node.setAttribute("aria-hidden", "true");
        dialog.append(node);
        made.push(node);
        return node;
      };

      go(dialog, [{ backgroundColor: "rgb(0 0 0 / 0)" }, { backgroundColor: "rgb(0 0 0)" }], { duration: dur * 0.75 });
      const parts = [...$(".case__in", el).children].flatMap((c) => (c.matches(".case__lead") ? [...c.children] : [c]));
      let titleFlies = false;

      if (from) {
        const a = box(from.art), b = box(art);
        // Read far down, the picture comes back from just above the screen.
        const top = Math.max(b.top, -b.height);
        const px = (r, t) => ({ left: `${r.left}px`, top: `${t}px`, width: `${r.width}px`, height: `${r.height}px` });
        const frames = [
          { ...px(a, a.top), borderRadius: getComputedStyle(from.art).borderRadius },
          { ...px(b, top), borderRadius: getComputedStyle(art).borderRadius },
        ];
        const picture = (src, position) => {
          const img = document.createElement("img");
          img.src = src;
          img.alt = "";
          img.style.objectPosition = position;
          return fly(img);
        };
        go(picture(p.image, p.imagePosition || "center"), frames);
        if (from.ascii) {
          // The ring draws the left half as characters. They clear as the picture leaves.
          const ascii = picture(from.ascii.src, from.ascii.style.objectPosition);
          ascii.style.clipPath = "inset(0 50% 0 0)";
          go(ascii, frames);
          go(ascii, [{ opacity: 1 }, { opacity: 0 }], { duration: dur * 0.5 });
        }
        hide(from.art);
        hide(art);

        if (from.title && oneLine(from.title) && oneLine(title)) {
          titleFlies = true;
          const s = getComputedStyle(from.title), t = getComputedStyle(title);
          const word = document.createElement("span");
          word.textContent = p.title;
          word.style.cssText = `font:${t.fontWeight} ${t.fontSize}/${t.lineHeight} ${t.fontFamily};letter-spacing:${t.letterSpacing}`;
          word.className = "cases__word";
          fly(word);
          const k = parseFloat(s.fontSize) / parseFloat(t.fontSize);
          const c = box(from.title), d = box(title);
          const h = word.offsetHeight;
          go(word, [
            { transform: `translate(${c.left}px, ${c.top + (c.height - h * k) / 2}px) scale(${k})` },
            { transform: `translate(${d.left}px, ${Math.max(d.top, -h * 2)}px) scale(1)` },
          ]);
          hide(from.title);
          hide(title);
        }
        // The page steps back around the middle of the screen.
        for (const card of from.around ?? []) {
          const r = box(card);
          if (r.bottom < 0 || r.top > innerHeight) continue;
          const origin = `${innerWidth / 2 - r.left}px ${innerHeight / 2 - r.top}px`;
          go(card, [{ transformOrigin: origin, transform: "none" }, { transformOrigin: origin, transform: "scale(0.94)" }]);
        }
        go(el, [{ backgroundColor: "rgb(12 12 13 / 0)" }, {}], { duration: dur * 0.6 });
      } else {
        go(el, [{ opacity: 0, transform: "translateY(40px)" }, {}]);
      }

      const rise = [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }];
      parts
        .filter((part) => !(titleFlies && part === title))
        .forEach((part, n) => go(part, rise, closing ? { duration: 160 } : { duration: 420, delay: 200 + Math.min(n, 7) * 45 }));
      // The projects either side slide in from further out.
      for (const n of [at - 1, at + 1]) {
        if (!pages[n]) continue;
        const r = box(pages[n]);
        if (r.right < 1 || r.left > innerWidth - 1) continue;
        go(pages[n], [{ opacity: 0, transform: `translateX(${(n - at) * 90}px)` }, {}], closing ? { duration: 200 } : { duration: 480, delay: 140 });
      }
      for (const c of controls) go(c, [{ opacity: 0 }, { opacity: 1 }], closing ? { duration: 160 } : { duration: 320, delay: 280 });

      const tidy = () => {
        made.forEach((n) => n.remove());
        hidden.forEach((n) => (n.style.opacity = ""));
        anims.forEach((a) => a.cancel());
      };
      motion = { anims, tidy, closing };
      return Promise.all(anims.map((a) => a.finished)).catch(() => {});
    }

    function open(id) {
      const i = projects.findIndex((p) => p.id === id);
      if (i < 0 || dialog.open) return;
      if (!pages.length) {
        track.innerHTML = projects.map((p, n) => page(p, n, total, kindOf(p))).join("");
        pages = [...track.children];
      }
      show(i);
      onToggle?.(true);
      dialog.showModal(); // the browser gives the focus back to the opener on close
      place(i);
      settle();
      $("h2", pages[i]).focus({ preventScroll: true });
      const from = placeOf(id, false);
      cameFromCard = Boolean(from);
      if (reduce.matches) return;
      const mine = travel(from, false);
      const run = motion;
      mine.then(() => {
        if (motion !== run) return;
        if (run.closing) return dialog.close(); // turned back halfway
        motion = null;
        run.tidy();
      });
    }

    function close() {
      if (!dialog.open || motion?.closing) return;
      if (motion) {
        // Closed while still opening: it turns round where it is.
        motion.closing = true;
        motion.anims.forEach((a) => a.reverse());
        return;
      }
      clearTimeout(restTimer);
      // After a swipe the picture goes back to its own card, not to the one that was opened.
      const to = cameFromCard ? placeOf(projects[at].id, true) : null;
      const finish = () => {
        dialog.close();
        to?.focus?.focus({ preventScroll: true });
      };
      if (reduce.matches) return finish();
      const mine = travel(to, true);
      const run = motion;
      mine.then(() => motion === run && finish());
    }

    // Also runs when something else closes the dialog, so nothing is left hidden.
    dialog.addEventListener("close", () => {
      motion?.tidy();
      motion = null;
      steering = false;
      track.style.scrollSnapType = "";
      onToggle?.(false);
    });
    dialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      close();
    });

    /* ── Controls ───────────────────────────────────────────────────────── */
    dialog.addEventListener("click", (e) => {
      if (e.target.closest("[data-case-close]")) return close();
      const b = e.target.closest("[data-step]");
      if (b) step(Number(b.dataset.step));
    });
    // The pages at the sides are inert, so a press on them lands on the row itself.
    let pressed = false;
    track.addEventListener("pointerdown", (e) => (pressed = e.target === track));
    track.addEventListener("click", (e) => {
      if (!pressed || e.target !== track) return;
      const hit = pages.findIndex((el) => {
        const r = box(el);
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top;
      });
      if (hit < 0) close();
      else if (hit !== at) step(hit - at);
    });
    dialog.addEventListener("keydown", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    });

    return { open };
  }

  window.LxsCase = { mount };
})();
