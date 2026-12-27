/* ==========================================================================
   Capabilities, as a showcase: a list of skills, and a stage that shows the
   work behind the chosen one. On narrow screens the stage opens under its
   skill. Everything comes from SKILLS in content.js.
   ========================================================================== */
(() => {
  "use strict";

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /** The project or product behind a proof id, with its picture and where it opens. */
  function workFor(ref, projects, products) {
    const product = products.find((p) => p.id === ref);
    const project = projects.find((p) => p.id === (product?.project ?? ref));
    if (!product && !project) return null;
    const media = product?.media?.type === "image" ? product.media : null;
    return {
      title: project?.title ?? `LAXUS ${product.name}`,
      open: project?.id,
      wip: !!product?.wip || /in development|in progress/i.test(project?.year ?? ""),
      image: project?.image ?? media?.src,
      position: project?.imagePosition ?? media?.position ?? "center",
    };
  }

  const ARROW = `<svg class="skill__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

  const picture = (w) =>
    w.image
      ? `<img src="${esc(w.image)}" alt="" decoding="async" loading="lazy" style="object-position:${esc(w.position)}">`
      : `<span class="work__name" aria-hidden="true">${esc(w.title)}</span>`;

  /** The tools as logos with their names. Any without a logo come last, as plain names. */
  function toolRow(tools = []) {
    const { has = () => false, tag = (t) => `<span class="tech">${esc(t)}</span>` } = window.LxsTech ?? {};
    const sorted = [...tools.filter(has), ...tools.filter((t) => !has(t))];
    return sorted.length ? `<ul class="stage__tools" role="list" aria-label="Tools">${sorted.map((t) => `<li>${tag(t)}</li>`).join("")}</ul>` : "";
  }

  function mount(root, skills, { projects = [], products = [], onOpen } = {}) {
    if (!root) return;
    const sets = skills.map((s) =>
      (s.proof ?? []).map((p) => ({ text: p.text, work: workFor(p.in, projects, products) })).filter((p) => p.work),
    );

    root.innerHTML = `<ul class="proof__list">${skills
      .map((s, i) => `<li class="skill">
        <h3><button class="skill__name" type="button" aria-expanded="false" aria-controls="skill-${i}"><span>${esc(s.name)}</span>${ARROW}</button></h3>
        <div class="skill__body"><div class="stage" id="skill-${i}" inert>
          <p class="stage__desc">${esc(s.desc)}</p>
          <div class="stage__works">${sets[i]
            .map((p, k) => `<figure class="work${k ? "" : " is-on"}" data-work="${k}"${k ? " inert" : ""}>
              <div class="work__art">${picture(p.work)}</div>
              <figcaption>
                <p class="work__title">${esc(p.work.title)}${p.work.wip ? ' <span class="work__wip">In progress</span>' : ""}</p>
                <p class="work__text">${esc(p.text)}</p>
                ${p.work.open
                  ? `<button class="text-link work__open" type="button" data-open="${esc(p.work.open)}">Read case study <span aria-hidden="true">↗</span></button>`
                  : `<a class="text-link work__open" href="#laxus">See it in LAXUS <span aria-hidden="true">↓</span></a>`}
              </figcaption>
            </figure>`)
            .join("")}</div>
          ${sets[i].length > 1
            ? `<div class="reel" role="group" aria-label="Work that shows ${esc(s.name)}">${sets[i]
                .map((p, k) => `<button class="reel__pick" type="button" data-pick="${k}" aria-pressed="${k === 0}" aria-label="Show ${esc(p.work.title)}">${picture(p.work)}</button>`)
                .join("")}</div>`
            : ""}
          ${toolRow(s.tools)}
        </div></div>
      </li>`)
      .join("")}</ul><span class="proof__pill" aria-hidden="true"></span>`;

    const items = [...root.querySelectorAll(".skill")];
    const names = items.map((el) => el.querySelector(".skill__name"));
    const pill = root.querySelector(".proof__pill");
    const wide = matchMedia("(min-width: 861px)");
    let active = 0;

    const setOpen = (i, on) => {
      items[i].classList.toggle("is-on", on);
      names[i].setAttribute("aria-expanded", String(on));
      items[i].querySelector(".stage").inert = !on;
    };
    /** Slides the white pill under the chosen name. */
    const movePill = () => {
      if (!wide.matches || !names[active]) return;
      const row = names[active];
      pill.style.height = `${row.offsetHeight}px`;
      pill.style.width = `${row.offsetWidth}px`;
      pill.style.transform = `translateY(${row.getBoundingClientRect().top - root.getBoundingClientRect().top}px)`;
    };
    /** Side by side, one skill is always chosen. */
    const select = (n) => {
      active = n;
      items.forEach((_, i) => setOpen(i, i === n));
      movePill();
    };

    names.forEach((name, i) => {
      // A mouse press answers at once, without waiting for the release.
      name.addEventListener("pointerdown", (e) => {
        if (wide.matches && e.pointerType === "mouse" && e.button === 0) select(i);
      });
      name.addEventListener("click", () => {
        if (wide.matches) return select(i);
        // Stacked, each skill opens and closes by itself, so nothing above it moves.
        active = i;
        setOpen(i, !items[i].classList.contains("is-on"));
      });
      name.addEventListener("keydown", (e) => {
        const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: names.length - 1 }[e.key];
        if (to === undefined || !names[to] || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        names[to].focus();
        if (wide.matches) select(to);
      });
    });
    wide.addEventListener("change", () => wide.matches && select(active));
    new ResizeObserver(movePill).observe(root);

    root.addEventListener("click", (e) => {
      const open = e.target.closest("[data-open]");
      if (open) return onOpen?.(open.dataset.open);
      const pick = e.target.closest("[data-pick]");
      if (!pick) return;
      const stage = pick.closest(".stage");
      for (const b of stage.querySelectorAll("[data-pick]")) b.setAttribute("aria-pressed", String(b === pick));
      for (const w of stage.querySelectorAll("[data-work]")) {
        const on = w.dataset.work === pick.dataset.pick;
        w.classList.toggle("is-on", on);
        w.inert = !on;
      }
    });

    // Fetch and decode every picture as the section comes near, so no switch waits for one.
    const kept = [];
    new IntersectionObserver(
      ([entry], io) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        for (const src of new Set(sets.flat().map((p) => p.work.image).filter(Boolean))) {
          const img = new Image();
          img.src = src;
          img.decode().catch(() => {});
          kept.push(img);
        }
      },
      { rootMargin: "900px" },
    ).observe(root);

    select(0);
  }

  window.LxsProof = { mount };
})();
