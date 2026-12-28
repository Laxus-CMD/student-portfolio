/* ==========================================================================
   LAXUS, the product line: an unveiling in ASCII, a showroom for each
   product, the Engineering Council, and a map of how it all connects.

   Everything below is drawn from window.LAXUS (laxus-data.js). Classic
   script, no dependencies; it renders before script.js runs, so the page's
   reveal and scramble effects pick up what it makes.
   ========================================================================== */
(() => {
  "use strict";

  const L = window.LAXUS;
  const root = document.querySelector("#laxus");
  if (!L || !root) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce.matches;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  /** A technology by name, with its logo where there is one (tech.js). */
  const tech = (s) => window.LxsTech?.tag(s) ?? `<span>${esc(s)}</span>`;
  const pad2 = (n) => String(n).padStart(2, "0");
  const clamp = (lo, v, hi) => Math.min(hi, Math.max(lo, v));
  const agents = L.generations.flatMap((g) => g.agents.map((a) => ({ ...a, gen: g.id })));

  /** Asking for document.fonts.ready lays the page out at once, so it waits until every script has built its part. */
  const whenFontsReady = (fn) => addEventListener("DOMContentLoaded", () => document.fonts?.ready.then(fn));

  /** Runs `fn` while `el` is on screen, and stops it otherwise. */
  function whileVisible(el, start, stop) {
    if (!("IntersectionObserver" in window)) return start();
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "80px" }).observe(el);
  }

  /* ========================================================================
     1. The unveiling: the LAXUS mark, drawn in characters, over a quiet field.
     ======================================================================== */
  function unveil(box) {
    const canvas = $("canvas", box);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const MARK = "-~=+*#%@";
    const FIELD = " ..::-~";
    let font = "";
    let cols = 0, rows = 0, cw = 8, ch = 14, dpr = 1, mask = new Float32Array(0), seed = new Float32Array(0);
    let logo = null;
    let born = 0;
    let raf = 0;
    let nap = 0;
    let last = 0;
    const pointer = { x: -1, y: -1, t: 0 };
    const ripples = [];

    const img = new Image();
    img.onload = () => {
      logo = img;
      refresh();
    };
    img.src = "assets/lxs/logo.svg";

    function build() {
      const w = box.clientWidth, h = box.clientHeight;
      dpr = Math.min(2, devicePixelRatio || 1);
      const size = w < 560 ? 8 : w < 1000 ? 9 : 10;
      font = `600 ${size}px "Geist Mono Variable", Consolas, monospace`;
      ctx.font = font;
      // The exact advance, so a row of text lands on the grid cell for cell.
      cw = ctx.measureText("MMMMMMMMMM").width / 10 || size * 0.6;
      ch = Math.round(size * 1.45);
      cols = Math.ceil(w / cw);
      rows = Math.ceil(h / ch);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      mask = new Float32Array(cols * rows);
      seed = new Float32Array(cols * rows);
      for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
      if (!logo) return;
      // The mark sits high in the panel, about four fifths of the width.
      const fits = (0.4 * h * 662) / 194 / cw; // never taller than two fifths of the panel
      const markCols = Math.round(w < 860 ? cols * 0.88 : Math.min(cols * 0.78, fits));
      const markRows = Math.max(4, Math.round(((markCols * cw) / 662) * 194 / ch));
      const off = document.createElement("canvas");
      off.width = markCols;
      off.height = markRows;
      const o = off.getContext("2d", { willReadFrequently: true });
      o.drawImage(logo, 0, 0, markCols, markRows);
      let data;
      try {
        data = o.getImageData(0, 0, markCols, markRows).data;
      } catch {
        // Opened from file://, the browser will not let a page read its own images: show the mark as drawn.
        $(".lx-unveil__logo", box).hidden = false;
        return;
      }
      const left = Math.floor((cols - markCols) / 2);
      // Narrow screens stack the text under the mark, so its place can't depend on the height.
      const top = w < 860 ? Math.ceil(84 / ch) : Math.max(Math.ceil(88 / ch), Math.round(rows * 0.12));
      box.style.setProperty("--mark-bottom", `${(top + markRows) * ch}px`);
      for (let y = 0; y < markRows; y++)
        for (let x = 0; x < markCols; x++) {
          const a = data[(y * markCols + x) * 4 + 3] / 255;
          const gx = left + x, gy = top + y;
          if (gx >= 0 && gx < cols && gy >= 0 && gy < rows) mask[gy * cols + gx] = a;
        }
    }

    /** Fits the grid to the panel. It is only drawn while someone can see it. */
    function refresh() {
      build();
      if (running) draw(performance.now(), true);
    }

    function draw(now, force) {
      halt(); // one loop, however often it is asked to draw
      if (!force && now - last < 33) return loop();
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.textBaseline = "top";
      ctx.font = font;
      const t = still() ? 4 : now / 1000;
      const age = still() ? 9 : (now - born) / 1000;
      // A band of light crosses the mark every few seconds.
      const sweep = ((t * 0.12) % 1.5) * cols - cols * 0.25;
      for (let i = ripples.length - 1; i >= 0; i--) if (now - ripples[i].t > 1600) ripples.splice(i, 1);
      const field = [], mark = [], hot = [];
      for (let y = 0; y < rows; y++) {
        let f = "", m = "", h = "";
        const fade = 1 - (y / rows) * 0.7;
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const a = mask[i];
          const r = seed[i];
          const n =
            Math.sin(x * 0.11 + t * 0.6 + Math.sin(y * 0.09 + t * 0.35) * 2.4) * Math.cos(y * 0.13 - t * 0.42) * 0.5 + 0.5;
          let wave = 0;
          for (const rp of ripples) {
            const dist = Math.hypot((x - rp.x) * cw, (y - rp.y) * ch);
            const front = ((now - rp.t) / 1000) * 520;
            wave += Math.max(0, 1 - Math.abs(dist - front) / 36) * (1 - (now - rp.t) / 1600);
          }
          if (pointer.x >= 0) wave += Math.max(0, 1 - Math.hypot((x - pointer.x) * cw, (y - pointer.y) * ch) / 150) * 0.6;
          if (a > 0.45 && age * 1.2 > r * 0.8 + (x / cols) * 0.6) {
            // The mark: shaded like the launch figure, brighter where the light passes.
            const band = Math.max(0, 1 - Math.abs(x - sweep) / 7);
            const v = clamp(0, 0.38 + n * 0.4 + band * 0.5 + wave * 0.4 + (r - 0.5) * 0.18, 1);
            const glyph = MARK[Math.min(MARK.length - 1, Math.floor(v * MARK.length))];
            if (band > 0.35 || wave > 0.5) {
              h += glyph;
              m += " ";
            } else {
              m += glyph;
              h += " ";
            }
            f += " ";
          } else {
            // The field: the same fine grid of dots as the launch screen.
            const v = (0.3 + n * 0.5) * fade + wave * 0.7 + (r - 0.5) * 0.25 - (a > 0.45 ? 0.6 : 0);
            f += v > 0.2 ? FIELD[Math.min(FIELD.length - 1, Math.floor(v * FIELD.length))] : " ";
            m += " ";
            h += " ";
          }
        }
        field.push(f);
        mark.push(m);
        hot.push(h);
      }
      ctx.fillStyle = "rgb(255 255 255 / 0.26)";
      field.forEach((line, y) => ctx.fillText(line, 0, y * ch));
      ctx.fillStyle = "rgb(236 236 238 / 0.9)";
      mark.forEach((line, y) => ctx.fillText(line, 0, y * ch));
      ctx.fillStyle = "#fff";
      ctx.shadowColor = "rgb(255 255 255 / 0.7)";
      ctx.shadowBlur = 6;
      hot.forEach((line, y) => line.trim() && ctx.fillText(line, 0, y * ch));
      ctx.shadowBlur = 0;
      if (running && !still()) nap = setTimeout(loop, 26); // the next drawing is 33 ms away
    }
    let running = false;
    function loop() {
      if (running && !still()) raf = requestAnimationFrame(draw);
    }
    function halt() {
      cancelAnimationFrame(raf);
      clearTimeout(nap);
    }
    new ResizeObserver(refresh).observe(box);
    whenFontsReady(refresh);
    whileVisible(
      box,
      () => {
        if (!born) born = performance.now();
        running = true;
        draw(performance.now(), true);
      },
      () => {
        running = false;
        halt();
      },
    );
    box.addEventListener("pointermove", (e) => {
      const r = box.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) / cw;
      pointer.y = (e.clientY - r.top) / ch;
    });
    box.addEventListener("pointerleave", () => (pointer.x = pointer.y = -1));
    box.addEventListener("pointerdown", (e) => {
      const r = box.getBoundingClientRect();
      ripples.push({ x: (e.clientX - r.left) / cw, y: (e.clientY - r.top) / ch, t: performance.now() });
    });
  }

  /* ========================================================================
     2. The text around the unveiling, the Latin and the philosophy.
     ======================================================================== */
  function renderIntro() {
    const lat = L.latin;
    $("[data-lx-latin]", root).innerHTML = `
      <span class="lx-corner" aria-hidden="true">&#x250C;</span>
      <p class="lx-latin__word"><dfn lang="la">${esc(lat.word)}</dfn> <span class="lx-latin__say">${esc(lat.say)}</span></p>
      <p class="lx-latin__part">${esc(lat.part)} · <i lang="la">${esc(lat.forms)}</i></p>
      <ol class="lx-latin__senses">${lat.senses.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      <p class="lx-latin__gloss">${esc(lat.gloss)}</p>
      <span class="lx-corner lx-corner--end" aria-hidden="true">&#x2518;</span>`;
    $("[data-lx-statement]", root).textContent = L.statement;
    $("[data-lx-count]", root).textContent =
      `${pad2(L.products.length)} products · ${pad2(L.products.filter((p) => p.wip).length)} in progress · ${pad2(agents.length)} agents · Gen ${L.generations.map((g) => g.id).join(", ")}`;
    $("[data-lx-philosophy]", root).innerHTML = L.philosophy
      .map((line, i) => `<span class="lx-phil__line" data-reveal style="--i:${i}"><span data-scramble>${esc(line)}</span></span>`)
      .join("");
  }

  /* ========================================================================
     3. The products: a list, and a showcase for the chosen one.
     ======================================================================== */
  const ESC = String.fromCharCode(0);
  function terminalLines() {
    // The real LAXUS | CMD startup screen, line for line, then a Council run.
    const banner = [
      ["e", "██╗      █████╗ ██╗  ██╗██╗   ██╗███████╗"],
      ["s", "██║     ██╔══██╗╚██╗██╔╝██║   ██║██╔════╝"],
      ["2", "██║     ███████║ ╚███╔╝ ██║   ██║███████╗"],
      ["m", "██║     ██╔══██║ ██╔██╗ ██║   ██║╚════██║"],
      ["m", "███████╗██║  ██║██╔╝ ██╗╚██████╔╝███████║"],
      ["b", "╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝"],
    ].map(([c, t]) => `  <span class="t-${c}">${t}</span>`).join("\n");
    const rule = `<span class="t-b">${"─".repeat(62)}</span>`;
    const order = L.generations[0].agents;
    const run = order.slice(0, 3).map((a, i) => {
      const label = ["Architect", "Implementer", "Reviewer"][i];
      const result = ["plan · 6 steps · 2 risks", "9 files · 31 tests", "0 blocking · 2 notes"][i];
      const left = `Pipeline ${i + 1}/3 — ${label} (${a.name})`;
      return `  <span class="t-m">${left.padEnd(40)}</span><span class="t-ok">✓</span> <span class="t-p">${result}</span>`;
    });
    const aeon = order[3];
    return [
      "",
      `<span class="t-banner">${banner}</span>`,
      `  <span class="t-m">UNIFIED SYSTEMS / COMMAND</span>`,
      rule,
      `  <span class="t-m">01 // ENVIRONMENT</span>   <span class="t-p">Windows 11</span>  <span class="t-m">·</span>  <span class="t-s">PS 7.5</span>`,
      `  <span class="t-m">02 // WORKSPACE</span>     <span class="t-p">~\\GitHub\\Laxed-College-Hub</span>  <span class="t-m">[</span><span class="t-s">main</span><span class="t-m">]</span>`,
      `  <span class="t-m">03 // TOOLCHAIN</span>     <span class="t-2">node v22  ·  py 3.13  ·  git 2.49</span>`,
      `  <span class="t-m">   // AI AGENTS</span>     <span class="t-ok">●</span> <span class="t-p">claude  ·  codex  ·  antigravity</span>`,
      `  <span class="t-m">04 // TELEMETRY</span>     <span class="t-p">up 3h 12m</span>  <span class="t-m">·</span>  <span class="t-p">11.2/16 GB</span> <span class="t-s">▮▮▮▮▮▮▮▮</span><span class="t-b">▯▯▯▯</span>`,
      rule,
      `  <span class="t-m">type </span><span class="t-s">lax-help</span><span class="t-m"> for commands  ·  </span><span class="t-s">lax-council</span><span class="t-m"> for AI council</span>`,
      "",
      `<span class="t-e">❯</span> ${ESC}lax-council "add exam countdowns to the planner"`,
      ...run,
      `  <span class="t-m">${`Release — ${aeon.name}`.padEnd(40)}</span><span class="t-ok">✓</span> <span class="t-p">v1.9.1 tagged · changelog written</span>`,
      `<span class="t-e">❯</span> <span class="t-cursor">█</span>`,
    ];
  }

  function terminal(box) {
    const pre = $("pre", box);
    const lines = terminalLines();
    const finish = () => (pre.innerHTML = lines.map((l) => l.replace(ESC, "")).join("\n"));
    if (still()) return finish();
    pre.innerHTML = "";
    let started = false;
    whileVisible(
      box,
      async () => {
        if (started) return;
        started = true;
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        let html = "";
        for (const line of lines) {
          const at = line.indexOf(ESC);
          if (at >= 0) {
            // The command is typed out, a key at a time.
            const typed = line.slice(at + 1);
            const head = line.slice(0, at);
            for (let i = 1; i <= typed.length; i++) {
              pre.innerHTML = html + head + esc(typed.slice(0, i)) + `<span class="t-cursor">█</span>`;
              await sleep(22);
            }
            html += head + esc(typed) + "\n";
            await sleep(380);
          } else {
            html += line + "\n";
            pre.innerHTML = html;
            await sleep(line.includes("Pipeline") || line.includes("Release") ? 420 : 45);
          }
        }
        pre.innerHTML = html.trimEnd();
      },
      () => {},
    );
  }

  function productCard(p, i) {
    const pos = esc(p.media.position || "center");
    const media =
      p.media.type === "image"
        ? `<div class="lx-media lx-media--shot" data-lx-shot>
             <img class="lx-media__ascii" src="${esc(p.media.src)}" alt="" style="object-position:${pos}" loading="lazy" draggable="false">
             <img class="lx-media__color" src="${esc(p.media.src)}" alt="${esc(p.media.alt || p.name)}" style="object-position:${pos}" loading="lazy" draggable="false">
             <span class="lx-media__readout" aria-hidden="true">RENDER <b data-lx-readout>000</b>%</span>
           </div>`
        : `<div class="lx-media lx-media--term" data-lx-term>
             <div class="lx-term__bar" aria-hidden="true"><i></i><i></i><i></i><span>LAXUS Command — pwsh</span></div>
             <pre class="lx-term" role="img" aria-label="The LAXUS CMD startup screen, followed by a Council run: PRIME plans, BARBATOS builds, VIDAR reviews and AEON tags the release."></pre>
           </div>`;
    return `
      <article class="lx-product" id="lx-${esc(p.id)}" role="tabpanel" aria-labelledby="lx-pick-${esc(p.id)}"${i ? " hidden" : ""}>
        <header class="lx-product__head">
          <h3 class="lx-product__name"><span class="lx-product__brand">LAXUS</span><span class="lx-product__bar" aria-hidden="true">|</span><span>${esc(p.name)}</span></h3>
          <p class="lx-product__kind">${esc(p.kind)}</p>
        </header>
        ${media}
        <div class="lx-product__body">
          <p class="lx-product__summary">${esc(p.summary)}</p>
          <ul class="lx-product__points">${p.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          <div class="lx-product__side">
            <div class="chips">${p.stack.map(tech).join("")}</div>
            ${p.link ? `<a class="launch-action launch-action--inline" href="${esc(p.link.href)}" target="_blank" rel="noopener"><span class="launch-bracket" aria-hidden="true">[</span><span class="launch-label">${esc(p.link.label)}</span><span class="launch-bracket" aria-hidden="true">]</span><span class="sr-only"> (opens in a new tab)</span></a>` : ""}
            ${p.project ? `<button class="text-link lx-case" type="button" data-lx-case="${esc(p.project)}" aria-label="Read the case study: ${esc(p.name)}">Read the case study <span aria-hidden="true">↗</span></button>` : ""}
          </div>
        </div>
      </article>`;
  }

  /** A screenshot starts in ASCII and resolves into colour, once, the first time it is seen. */
  function resolveShot(shot) {
    const ascii = $(".lx-media__ascii", shot);
    const readout = $("[data-lx-readout]", shot);
    const show = (p) => {
      shot.style.setProperty("--reveal", p.toFixed(4));
      readout.textContent = String(Math.round(p * 100)).padStart(3, "0");
      shot.classList.toggle("is-done", p === 1); // the counter leaves the picture
    };
    if (still()) return show(1);
    let seen = false;
    whileVisible(
      shot,
      async () => {
        if (seen) return;
        seen = true;
        const url = await window.LxsRing?.asciiImage?.(ascii.getAttribute("src"), ascii.style.objectPosition);
        if (url) {
          ascii.src = url;
          ascii.style.objectPosition = "center";
          shot.classList.add("has-ascii");
        }
        const from = performance.now() + 250;
        const step = (now) => {
          const t = clamp(0, (now - from) / 900, 1);
          show(1 - (1 - t) ** 3);
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      () => {},
    );
  }

  /** Arrow keys, Home and End in a list of tabs. `select(i, true)` also moves the focus. */
  function tabKeys(list, tabs, select) {
    list.addEventListener("keydown", (e) => {
      const at = tabs.indexOf(document.activeElement);
      if (at < 0) return;
      const n = tabs.length;
      const to = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: n - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select((to + n) % n, true);
    });
  }
  const markTabs = (tabs, i, focus) => {
    tabs.forEach((t, j) => {
      t.setAttribute("aria-selected", String(j === i));
      t.tabIndex = j === i ? 0 : -1;
    });
    if (focus) tabs[i].focus();
  };

  function renderProducts() {
    const box = $("[data-lx-products]", root);
    box.innerHTML = `
      <div class="lx-council">
        <div class="lx-council__list">
          <div class="lx-council__tabs" role="tablist" aria-label="Products" aria-orientation="vertical">
            ${L.products
              .map(
                (p, i) => `
              <button class="lx-agent-tab" type="button" role="tab" id="lx-pick-${esc(p.id)}" aria-controls="lx-${esc(p.id)}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">
                <span class="lx-agent-tab__code">${esc(p.code)}</span>
                <span class="lx-agent-tab__name">${esc(p.name)}</span>
                <span class="lx-agent-tab__role">${esc(p.wip ? "In progress" : p.status)}</span>
              </button>`,
              )
              .join("")}
          </div>
          ${L.reserved
            .map(
              (r) => `
            <p class="lx-agent-tab lx-agent-tab--reserved">
              <span class="lx-agent-tab__code">${esc(r.code)}</span>
              <span class="lx-agent-tab__name">${esc(r.name)}</span>
              <span class="lx-agent-tab__role">Reserved</span>
            </p>`,
            )
            .join("")}
        </div>
        <div class="lx-products">${L.products.map(productCard).join("")}</div>
      </div>`;

    const tabs = $$("[role=tab]", box);
    const cards = $$(".lx-product", box);
    const select = (i, focus = false) => {
      markTabs(tabs, i, focus);
      cards.forEach((c, j) => (c.hidden = j !== i));
    };
    tabs.forEach((t, i) => t.addEventListener("click", () => select(i)));
    tabKeys($("[role=tablist]", box), tabs, select);

    $$("[data-lx-term]", box).forEach(terminal);
    $$("[data-lx-shot]", box).forEach(resolveShot);
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-lx-case]");
      if (b) window.dispatchEvent(new CustomEvent("lx:open-project", { detail: b.dataset.lxCase }));
    });
  }

  /** The four parts of the line share one place; the tabs choose which one shows. */
  function mountPanels() {
    const list = $(".lx-tabs", root);
    const tabs = $$("[role=tab]", list);
    const select = (i, focus = false) => {
      markTabs(tabs, i, focus);
      tabs.forEach((t, j) => (document.getElementById(t.getAttribute("aria-controls")).hidden = j !== i));
      window.moveThumb?.(list);
    };
    tabs.forEach((t, i) => t.addEventListener("click", () => select(i)));
    tabKeys(list, tabs, select);
    return { show: (name) => select(tabs.findIndex((t) => t.id === `lx-show-${name}`)) };
  }

  /* ========================================================================
     4. The council: an identity for each agent, chosen from a list.
     ======================================================================== */
  const SIGILS = {
    // Architecture: a structure that repeats at every scale.
    prime: {
      art: ["         /\\         ", "        /__\\        ", "       /\\  /\\       ", "      /__\\/__\\      ", "     /\\      /\\     ", "    /__\\    /__\\    ", "   /\\  /\\  /\\  /\\   ", "  /__\\/__\\/__\\/__\\  "],
      frame(t) {
        const rows = this.art.length;
        return { lines: this.art, hot: t % (rows + 3) };
      },
    },
    // Building: a wall laid one block at a time, from the ground up.
    barbatos: {
      frame(t) {
        const rows = [4, 5, 4, 5, 4];
        const total = rows.reduce((a, b) => a + b, 0);
        const placed = t % (total + 6);
        let k = 0;
        const out = [];
        let hot = -1;
        for (let r = rows.length - 1; r >= 0; r--) {
          let s = "";
          for (let c = 0; c < rows[r]; c++, k++) {
            if (k < placed) s += "[##]";
            else if (k === placed) {
              s += "[..]";
              hot = r;
            } else s += "    ";
          }
          out[r] = (rows[r] === 4 ? "  " + s + "  " : s).padEnd(20);
        }
        out.push("~~~~~~~~~~~~~~~~~~~~");
        return { lines: out, hot };
      },
    },
    // Review: an eye that does not blink often.
    vidar: {
      frame(t) {
        const look = [3, 3, 2, 1, 1, 2, 3, 4, 5, 5, 4, 3];
        const p = look[t % look.length];
        const blink = t % 23 === 0;
        const field = blink ? "  ---  " : " ".repeat(p) + "@" + " ".repeat(6 - p);
        return {
          lines: [
            "     _.-'''''-._     ",
            "   .'  _______  '.   ",
            "  /   /       \\   \\  ",
            " |    |" + field + "|    | ",
            "  \\   \\_______/   /  ",
            "   '._         _.'   ",
            "      '-.....-'      ",
          ],
          hot: 3,
        };
      },
    },
    // Versions: a history with a branch, a merge and a head that moves on.
    aeon: {
      art: ["  *---*---*---*---*---*  ", "       \\         /       ", "        *---*---*        ", "             \\           ", "              *---*---*  "],
      frame(t) {
        const spots = [];
        this.art.forEach((l, y) => [...l].forEach((c, x) => c === "*" && spots.push([y, x])));
        const order = [0, 1, 2, 6, 7, 8, 3, 4, 5, 9, 10, 11];
        const [y, x] = spots[order[t % order.length] % spots.length];
        const lines = this.art.map((l, i) => (i === y ? l.slice(0, x) + "@" + l.slice(x + 1) : l));
        return { lines, hot: y };
      },
    },
  };

  function renderCouncil() {
    const box = $("[data-lx-council]", root);
    const gen = L.generations[0];
    box.innerHTML = `
      <div class="lx-council__head">
        <h3 class="lx-council__title">${esc(gen.name)}</h3>
        <p class="lx-council__note">${esc(gen.note)}</p>
      </div>
      <div class="lx-council">
        <div class="lx-council__list">
          <div class="lx-council__tabs" role="tablist" aria-label="Agents" aria-orientation="vertical">
          ${gen.agents
            .map(
              (a, i) => `
            <button class="lx-agent-tab" type="button" role="tab" id="lx-tab-${a.sigil}" aria-controls="lx-agent" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-agent="${i}" style="--accent:${a.accent}">
              <span class="lx-agent-tab__code">${esc(a.code)}</span>
              <span class="lx-agent-tab__name">${esc(a.name)}</span>
              <span class="lx-agent-tab__role">${esc(a.role)}</span>
              <span class="lx-agent-tab__bar" aria-hidden="true"></span>
            </button>`,
            )
            .join("")}
          </div>
          <p class="lx-agent-tab lx-agent-tab--reserved">
            <span class="lx-agent-tab__code">${esc(gen.next.code)}</span>
            <span class="lx-agent-tab__name">${esc(gen.next.label)}</span>
            <span class="lx-agent-tab__role">Reserved</span>
          </p>
        </div>
        <article class="lx-agent" id="lx-agent" role="tabpanel"></article>
      </div>`;

    const panel = $(".lx-agent", box);
    const tabs = $$("[role=tab]", box);
    let current = -1;
    let tick = 0;
    let timer = 0;

    const paint = () => {
      const a = gen.agents[current];
      const s = SIGILS[a.sigil];
      const { lines, hot } = s.frame(tick);
      $(".lx-agent__sigil", panel).innerHTML = lines
        .map((l, i) => `<span class="${i === hot ? "is-hot" : ""}">${esc(l)}</span>`)
        .join("\n");
    };

    function select(i, focus = false) {
      if (i === current) return;
      current = i;
      const a = gen.agents[i];
      const n = gen.agents.length;
      const from = gen.agents[(i - 1 + n) % n];
      const to = gen.agents[(i + 1) % n];
      markTabs(tabs, i, focus);
      panel.setAttribute("aria-labelledby", tabs[i].id);
      box.style.setProperty("--accent", a.accent);
      const swap = () => {
        panel.innerHTML = `
          <div class="lx-agent__id">
            <p class="eyebrow"><span class="index">${esc(a.code)}</span> ${esc(a.role)} · ${esc(a.roleName)}</p>
            <h4 class="lx-agent__name"><span data-lx-name>${esc(a.name)}</span></h4>
            <p class="lx-agent__mandate">${esc(a.mandate)}</p>
          </div>
          <pre class="lx-agent__sigil" aria-hidden="true"></pre>
          <div class="lx-agent__cols">
            <div>
              <p class="eyebrow">Responsibilities</p>
              <ol class="lx-agent__duties">${a.duties.map((d) => `<li>${esc(d)}</li>`).join("")}</ol>
            </div>
            <div>
              <p class="eyebrow">Capabilities</p>
              <div class="chips">${a.capabilities.map((c) => `<span>${esc(c)}</span>`).join("")}</div>
            </div>
            <div>
              <p class="eyebrow">In the workflow</p>
              <ol class="lx-flow" aria-label="Stage ${i + 1} of ${n}">
                ${gen.agents.map((x, j) => `<li class="${j === i ? "is-here" : ""}" style="--accent:${x.accent}"><span>${pad2(j + 1)}</span>${esc(x.stage)}</li>`).join("")}
              </ol>
              <p class="lx-flow__note">From <b>${esc(from.name)}</b> → to <b>${esc(to.name)}</b></p>
            </div>
          </div>`;
        paint();
        const name = $("[data-lx-name]", panel);
        if (typeof scramble === "function" && !still()) scramble(name, { step: 40 });
      };
      if (document.startViewTransition && !still() && panel.childElementCount) {
        panel.style.viewTransitionName = "lx-agent";
        document.startViewTransition(swap).finished.finally(() => (panel.style.viewTransitionName = ""));
      } else swap();
    }

    tabs.forEach((t, i) => t.addEventListener("click", () => select(i)));
    tabKeys($("[role=tablist]", box), tabs, select);
    select(0);
    whileVisible(
      box,
      () => {
        if (still() || timer) return;
        timer = setInterval(() => {
          tick++;
          paint();
        }, 260);
      },
      () => {
        clearInterval(timer);
        timer = 0;
      },
    );
    return { select };
  }

  /* ========================================================================
     5. The ecosystem: products, agents and the loop they work in.
     ======================================================================== */
  function renderEcosystem(council, panels) {
    const box = $("[data-lx-eco]", root);
    const gen = L.generations[0];
    const host = L.products.find((p) => p.id === "cmd") || L.products.at(-1);
    const ship = L.products.find((p) => p !== host) || host;
    const node = (id, label, sub, extra = "") =>
      `<div class="lx-node ${extra}" data-node="${esc(id)}"><span class="lx-node__label">${label}</span><span class="lx-node__sub">${esc(sub)}</span></div>`;
    box.innerHTML = `
      <svg class="lx-eco__wires" aria-hidden="true"></svg>
      <div class="lx-eco__tier lx-eco__tier--top">
        ${node("eng", "Leo Fuentes", "Computer engineering · process & systems", "lx-node--person")}
      </div>
      <div class="lx-eco__tier">
        ${node("core", "LAXUS <span>|</span> Unified Systems", "The product line", "lx-node--core")}
      </div>
      <div class="lx-eco__tier lx-eco__tier--products">
        ${L.products.map((p) => node(p.id, `LAXUS <span>|</span> ${esc(p.name)}`, p.wip ? p.status : p.kind, p.wip ? "lx-node--wip" : "")).join("")}
        ${L.reserved.map((r) => node(r.code, `LAXUS <span>|</span> ${esc(r.name)}`, "Reserved", "lx-node--reserved")).join("")}
      </div>
      <div class="lx-eco__council" data-node="council">
        <p class="lx-eco__council-label">Engineering Council · Gen ${esc(gen.id)}</p>
        <div class="lx-eco__agents">
          ${gen.agents
            .map(
              (a, i) => `<button class="lx-node lx-node--agent" type="button" data-node="${esc(a.code)}" data-agent="${i}" style="--accent:${a.accent}">
                <span class="lx-node__label">${esc(a.name)}</span><span class="lx-node__sub">${pad2(i + 1)} · ${esc(a.stage)}</span></button>`,
            )
            .join("")}
        </div>
      </div>`;

    const edges = [
      { from: "eng", to: "core", label: "engineers" },
      ...L.products.map((p) => ({ from: "core", to: p.id, dashed: p.wip })),
      ...L.reserved.map((r) => ({ from: "core", to: r.code, dashed: true })),
      { from: host.id, to: "council", label: "orchestrates" },
      ...gen.agents.slice(1).map((a, i) => ({ from: gen.agents[i].code, to: a.code })),
      { from: gen.agents.at(-1).code, to: gen.agents[0].code, kind: "back", label: "next version" },
      { from: "council", to: ship.id, kind: "up", label: "ships" },
    ];

    const svg = $("svg", box);
    const NS = "http://www.w3.org/2000/svg";
    let packets = [];

    function rectOf(id) {
      const el = $(`[data-node="${CSS.escape(id)}"]`, box);
      const b = box.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const x = r.left - b.left, y = r.top - b.top;
      return { el, left: x, top: y, right: x + r.width, bottom: y + r.height, cx: x + r.width / 2, cy: y + r.height / 2 };
    }

    function route(e) {
      const a = rectOf(e.from), b = rectOf(e.to);
      if (e.kind === "up") {
        const cx = Math.min(a.left, b.left) - 30;
        return `M ${a.left} ${a.cy} C ${cx} ${a.cy}, ${cx} ${b.cy}, ${b.left} ${b.cy}`;
      }
      const sameRow = Math.abs(a.cy - b.cy) < 12;
      if (e.kind === "back") {
        if (sameRow) {
          const y = Math.max(a.bottom, b.bottom) + 46;
          return `M ${a.cx} ${a.bottom} C ${a.cx} ${y}, ${b.cx} ${y}, ${b.cx} ${b.bottom}`;
        }
        const x = Math.max(a.right, b.right) + 30;
        return `M ${a.right} ${a.cy} C ${x} ${a.cy}, ${x} ${b.cy}, ${b.right} ${b.cy}`;
      }
      if (sameRow) return `M ${a.right} ${a.cy} L ${b.left} ${b.cy}`;
      const my = (a.bottom + b.top) / 2;
      return `M ${a.cx} ${a.bottom} C ${a.cx} ${my}, ${b.cx} ${my}, ${b.cx} ${b.top}`;
    }

    function wire() {
      if (!box.clientWidth) return; // its panel is closed; opening it resizes the box
      svg.replaceChildren();
      packets.forEach((p) => p.remove());
      packets = [];
      svg.setAttribute("width", box.clientWidth);
      svg.setAttribute("height", box.clientHeight);
      for (const e of edges) {
        const d = route(e);
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", d);
        path.setAttribute("class", `lx-wire${e.dashed ? " lx-wire--dashed" : ""}`);
        path.dataset.from = e.from;
        path.dataset.to = e.to;
        svg.append(path);
        const len = path.getTotalLength();
        if (e.label) {
          const at = path.getPointAtLength(len / 2);
          const text = document.createElementNS(NS, "text");
          // Stacked agents: the loop runs down the right edge, so its label sits inside, between two agents.
          const inside = e.kind === "back" && at.x > box.clientWidth - 90;
          const leftSide = inside || (e.kind === "up" && at.x > 70);
          text.setAttribute("x", at.x + (leftSide ? -8 : 8));
          text.setAttribute("y", at.y + (e.kind === "back" && !inside ? 16 : 4));
          text.setAttribute("class", "lx-wire__label");
          text.setAttribute("text-anchor", leftSide ? "end" : e.kind === "back" ? "middle" : "start");
          text.textContent = e.label;
          svg.append(text);
        }
        if (!e.dashed && !still()) {
          // Signals travel each wire, at the same speed everywhere.
          const dot = document.createElement("i");
          dot.className = "lx-packet";
          dot.style.offsetPath = `path("${d}")`;
          dot.style.animationDuration = `${Math.max(1.4, len / 110)}s`;
          dot.style.animationDelay = `${-Math.random() * 3}s`;
          dot.dataset.from = e.from;
          dot.dataset.to = e.to;
          box.append(dot);
          packets.push(dot);
        }
      }
    }

    // Pointing at a node lights the wires that touch it.
    box.addEventListener("pointerover", (e) => {
      const n = e.target.closest("[data-node]");
      const id = n?.dataset.node;
      box.classList.toggle("has-focus", !!id);
      $$(".lx-wire, .lx-packet", box).forEach((w) =>
        w.classList.toggle("is-hot", !!id && (w.dataset.from === id || w.dataset.to === id)),
      );
    });
    box.addEventListener("pointerleave", () => {
      box.classList.remove("has-focus");
      $$(".is-hot", box).forEach((w) => w.classList.remove("is-hot"));
    });
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-agent]");
      if (!b) return;
      panels.show("council");
      council.select(+b.dataset.agent, true);
      $("#lx-explore").scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "start" });
    });

    let frame = 0;
    const queue = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(wire);
    };
    new ResizeObserver(queue).observe(box);
    whenFontsReady(queue);
    queue();
  }

  /* ========================================================================
     6. The method: the engineering practices behind the line.
     ======================================================================== */
  function renderMethod() {
    const m = L.method;
    $("[data-lx-method]", root).innerHTML = `
      <header class="lx-block__head">
        <h3 class="lx-block__title">${esc(m.title)}</h3>
      </header>
      <div class="lx-method__intro">
        <p class="lx-method__lead">${esc(m.lead)}</p>
        <dl class="pf-spec">${m.tools.map((t) => `<div><dt>${tech(t.name)}</dt><dd>${esc(t.use)}</dd></div>`).join("")}</dl>
      </div>
      <ol class="lx-method">${m.steps
        .map(
          (s) => `
        <li>
          <h4>${esc(s.name)}</h4>
          <p class="lx-method__text">${esc(s.text)}</p>
          <p class="lx-method__proof">${esc(s.proof)}</p>
        </li>`,
        )
        .join("")}</ol>`;
  }

  function renderPrinciple() {
    $("[data-lx-principle]", root).innerHTML = `
      <p class="lx-principle__a" data-reveal><span data-scramble>${esc(L.principle[0])}</span></p>
      <p class="lx-principle__b" data-reveal style="--i:1"><span data-scramble>${esc(L.principle[1])}</span></p>
      <p class="lx-principle__rule" aria-hidden="true" data-reveal style="--i:2">${"=".repeat(24)} <b>LAXUS</b> ${"=".repeat(24)}</p>`;
  }

  renderIntro();
  renderProducts();
  const panels = mountPanels();
  const council = renderCouncil();
  renderEcosystem(council, panels);
  renderMethod();
  renderPrinciple();
  unveil($("[data-lx-unveil]", root));
})();
