/* ==========================================================================
   Helpers
   ========================================================================== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const still = () => reduceMotion.matches;
const pad2 = (n) => String(n).padStart(2, "0");

/* ==========================================================================
   Decoding text. Each letter flickers through characters from the ASCII
   field and settles, left to right. The settled text holds the size and is
   what screen readers get, so nothing moves and nothing is hidden.
   ========================================================================== */
const NOISE = ".:-=+*x#%@/\\<>01";
const DIGITS = "0123456789";

function prepareScramble(el) {
  if (el.dataset.scrambleReady && $(".scramble__live", el)) return;
  el.dataset.scrambleReady = "1";
  const text = el.textContent;
  el.dataset.text = text;
  el.classList.add("scramble");
  el.innerHTML = `<span class="scramble__hold">${esc(text)}</span><span class="scramble__live" aria-hidden="true"></span>`;
  if (!still()) el.classList.add("is-waiting");
}

function scramble(el, { delay = 0, step = 26, pool = NOISE } = {}) {
  prepareScramble(el);
  const text = el.dataset.text;
  const live = $(".scramble__live", el);
  if (still()) {
    el.classList.remove("is-waiting", "is-running");
    return;
  }
  const chars = [...text];
  // A long heading settles as fast as a short one.
  step = Math.min(step, 420 / Math.max(1, chars.length));
  const settleAt = chars.map((_, i) => i * step + Math.random() * step * 3);
  const end = Math.max(0, ...settleAt) + step;
  const start = performance.now() + delay;
  const run = (el._scrambleRun = (el._scrambleRun || 0) + 1);
  let lastSwap = 0;
  const tick = (now) => {
    if (run !== el._scrambleRun || !live.isConnected) return;
    const t = now - start;
    if (t >= end) {
      el.classList.remove("is-waiting", "is-running");
      live.textContent = "";
      return;
    }
    if (t >= 0) el.classList.replace("is-waiting", "is-running");
    if (now - lastSwap > 48) {
      lastSwap = now;
      live.textContent = chars
        .map((ch, i) => (ch === " " || (t >= 0 && t >= settleAt[i]) ? ch : pool[Math.floor(Math.random() * pool.length)]))
        .join("");
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ==========================================================================
   Projects
   ========================================================================== */
let currentFilter = "all";
const shownProjects = () => PROJECTS.filter((p) => currentFilter === "all" || p.category === currentFilter);
const kindOf = (p) => (p.category === "experiment" ? "Experiment" : "Case study");

function projectCard(p, i) {
  return `<article class="project" style="--i:${i % 3};view-transition-name:p-${esc(p.id)}"${i < 3 ? "" : " data-reveal"}>
    <header class="project__head">
      <span class="project__index" aria-hidden="true">${pad2(PROJECTS.indexOf(p) + 1)}</span>
      <h3>${esc(p.title)}</h3>
      <button class="project__open" type="button" data-project="${esc(p.id)}" aria-label="Read case study: ${esc(p.title)}"><span aria-hidden="true">[</span> Read <span aria-hidden="true">]</span></button>
      <p class="project__sub">${esc(p.subtitle)}</p>
    </header>
    <div class="project__art">
      <img src="${esc(p.image)}" alt="" width="1600" height="1000" ${i < 3 ? "" : 'loading="lazy" '}decoding="async" style="object-position:${esc(p.imagePosition || "center")}">
    </div>
    <div class="project__copy">
      <p class="project__caption">${esc(p.caption)}</p>
      <p class="project__meta"><span>${kindOf(p)}</span><span>${esc(p.year)}</span></p>
    </div>
  </article>`;
}

/* Rows of three. When that would strand a card or two, the last row is set in fours or halves. */
function lastRow(n) {
  if (n < 4 || n % 3 === 0) return "";
  return n % 3 === 1 ? "four" : "two";
}

const projectsBox = $("#projects");
const moreButton = $("#projects-more");
const FEW = 4; // on a phone, how many show before "Show all"
function renderProjects() {
  const list = shownProjects();
  projectsBox.innerHTML = list.map(projectCard).join("");
  projectsBox.dataset.lastRow = lastRow(list.length);
  projectsBox.classList.toggle("is-short", list.length > FEW);
  moreButton.hidden = list.length <= FEW;
  moreButton.textContent = `Show all ${list.length} projects`;
  observeReveals(projectsBox);
}
moreButton.addEventListener("click", () => {
  projectsBox.classList.remove("is-short");
  moreButton.hidden = true;
  $$(".project__open", projectsBox)[FEW]?.focus();
});

function setFilter(button) {
  const filter = button.dataset.filter;
  if (filter === currentFilter) return;
  currentFilter = filter;
  $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  moveThumb(button.closest(".segmented"));
  const n = shownProjects().length;
  $("#projects-status").textContent = `${n} ${n === 1 ? "project" : "projects"} shown`;
  ring?.setProjects(shownProjects());
  if (currentView === "ring") return renderProjects();
  // Cards that stay morph to their new places; the others fade.
  if (document.startViewTransition && !still()) {
    document.documentElement.classList.add("is-filtering");
    const vt = document.startViewTransition(() => {
      renderProjects();
      $$(".project", projectsBox).forEach((el) => el.classList.add("is-in"));
    });
    vt.finished.finally(() => document.documentElement.classList.remove("is-filtering"));
  } else renderProjects();
}
$('.segmented[aria-label="Filter projects"]').addEventListener("click", (e) => {
  const button = e.target.closest("[data-filter]");
  if (button) setFilter(button);
});

/* Pointing at a card, or tabbing to it, sends one band of ASCII across the picture.
   At rest the screenshot is always in full colour, so it can be read. */
async function sweep(card) {
  if (still() || card.dataset.sweeping) return;
  card.dataset.sweeping = "1";
  const art = $(".project__art", card);
  let ascii = $(".project__ascii", art);
  if (!ascii) {
    const img = $("img", art);
    const url = await window.LxsRing?.asciiImage(img.getAttribute("src"), img.style.objectPosition, { W: 768, H: 480, cw: 12, ch: 20, lift: true });
    if (url) {
      ascii = document.createElement("img");
      ascii.className = "project__ascii";
      ascii.alt = "";
      ascii.src = url;
      await ascii.decode().catch(() => {});
      art.append(ascii);
    }
  }
  await ascii
    ?.animate([{ clipPath: "inset(0 100% 0 -30%)" }, { clipPath: "inset(0 -30% 0 100%)" }], { duration: 900, easing: "cubic-bezier(0.45, 0, 0.15, 1)" })
    .finished.catch(() => {});
  delete card.dataset.sweeping;
}
projectsBox.addEventListener("pointerover", (e) => {
  const card = e.pointerType === "mouse" && e.target.closest(".project");
  if (card && !card.contains(e.relatedTarget)) sweep(card);
});
projectsBox.addEventListener("focusin", (e) => e.target.matches(":focus-visible") && sweep(e.target.closest(".project")));

/* Case-study dialog */
const isFigure = (v) => /^[\d.,%$+≥≤~ –—-]+[a-z%]{0,3}$/i.test(v.replace(/^(USD|PHP)\s/, ""));
const modal = $("#project-modal");
let openIndex = 0;
function showProject(p) {
  openIndex = PROJECTS.indexOf(p);
  $("#modal-count").innerHTML = `<span aria-hidden="true">${pad2(openIndex + 1)} / ${pad2(PROJECTS.length)}</span><span class="sr-only">${esc(p.title)}, project ${openIndex + 1} of ${PROJECTS.length}</span>`;
  $("#modal-content").innerHTML = `
    <div class="modal__hero">
      <div>
        <h2 id="modal-title" tabindex="-1">${esc(p.title)}</h2>
        <p class="lead">${esc(p.subtitle)}</p>
        <p>${esc(p.summary)}</p>
        ${p.links.length ? `<div class="actions">${p.links.map((l, i) => `<a class="btn ${i ? "" : "btn--primary"}" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>`).join("")}</div>` : ""}
      </div>
      <dl class="modal__facts">
        <div><dt>Type</dt><dd>${kindOf(p)}</dd></div>
        <div><dt>Role</dt><dd>${esc(p.role)}</dd></div>
        <div><dt>When</dt><dd>${esc(p.year)}</dd></div>
        <div><dt>Context</dt><dd>${esc(p.context)}</dd></div>
        ${p.team ? `<div><dt>Team</dt><dd>${esc(p.team)}</dd></div>` : ""}
      </dl>
    </div>
    <div class="modal__art"><img src="${esc(p.image)}" alt="Screenshot of ${esc(p.title)}"></div>
    <div class="modal__body">
      <section><h3>Problem</h3><p>${esc(p.problem)}</p></section>
      <section><h3>Contribution and decisions</h3><ol class="steps">${p.process.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></section>
    </div>
    <section>
      <h3>Outcome</h3>
      <dl class="outcomes">${p.outcomes.map((o) => `<div class="outcome"><dt class="${isFigure(o.value) ? "dot-figure dot-figure--sm" : ""}">${esc(o.value)}</dt><dd>${esc(o.label)}</dd></div>`).join("")}</dl>
    </section>
    <p class="project__tags">${p.tags.map(LxsTech.tag).join("")}</p>`;
  modal.scrollTop = 0;
}
function openProject(id) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return;
  showProject(p);
  modal.showModal(); // the browser gives the focus back to the opener on close
  $("#modal-title").focus({ preventScroll: true });
}
modal.addEventListener("click", (e) => {
  const b = e.target.closest("[data-step]");
  if (b) showProject(PROJECTS[(openIndex + Number(b.dataset.step) + PROJECTS.length) % PROJECTS.length]);
});
$("#projects").addEventListener("click", (e) => {
  const hit = e.target.closest("[data-project]");
  if (hit) openProject(hit.dataset.project);
});

/* ==========================================================================
   Experience and capabilities
   ========================================================================== */
function renderExperience() {
  window.LxsJourney?.mount($("#journey"), EXPERIENCE, { shots: $("#journey-shots"), onOpen: openProject });
}

function renderSkills() {
  window.LxsProof?.mount($("#proof"), SKILLS, { projects: PROJECTS, products: window.LAXUS?.products ?? [], onOpen: openProject });
}

function renderFaq() {
  $("#pane-faq").innerHTML = FAQ.map(
    (f, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(f.q)}<i aria-hidden="true"></i></summary><p>${esc(f.a)}</p></details>`,
  ).join("");
}

/* ==========================================================================
   Dialogs and the menu
   ========================================================================== */
$$("dialog").forEach((dialog) => {
  // Only a press that starts on the backdrop closes it, so selecting text and letting go outside does not.
  let pressed = false;
  dialog.addEventListener("pointerdown", (e) => (pressed = e.target === dialog));
  dialog.addEventListener("click", (e) => {
    if ((pressed && e.target === dialog) || e.target.closest("[data-close]")) dialog.close();
  });
});

const menu = $("#menu");
$("[data-open-menu]").addEventListener("click", () => menu.showModal());
menu.addEventListener("click", (e) => e.target.closest("a") && menu.close());
matchMedia("(min-width: 961px)").addEventListener("change", (e) => e.matches && menu.close());

let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2600);
}

/* ==========================================================================
   Sliding markers: the segmented thumbs and the nav markers
   ========================================================================== */
function moveThumb(group) {
  if (!group) return;
  const thumb = $(".segmented__thumb", group);
  const on = $('[aria-pressed="true"], [aria-selected="true"]', group);
  if (!thumb || !on) return;
  thumb.style.width = `${on.offsetWidth}px`;
  thumb.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop - thumb.offsetTop}px)`;
}

function placeMarker(nav, marker, link) {
  if (!link) {
    marker.style.opacity = "0";
    return;
  }
  marker.style.opacity = "1";
  marker.style.width = `${link.offsetWidth}px`;
  marker.style.transform = `translateX(${link.offsetLeft}px)`;
}

const sections = $$("main > section");
const mast = $(".mast");
const introName = $("#intro-name");
function updateNav(force = false) {
  let current = null;
  for (const section of sections) if (section.getBoundingClientRect().top <= innerHeight * 0.4) current = section;
  if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
  // Clear at the top, solid once the large name slides under it, and holding the name once that is gone.
  const name = introName.getBoundingClientRect();
  const over = name.bottom <= mast.offsetHeight ? "page" : scrollY > 8 ? "name" : "launch";
  if (mast.dataset.over !== over) mast.dataset.over = over;
  const id = current && current.id !== "overview" ? current.id : null;
  if (!force && navAt === id) return; // measured above, written below, once per section
  navAt = id;
  $$(".nav a, .menu__links a").forEach((a) => {
    if (id && a.hash === `#${id}`) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
  const nav = $(".nav");
  placeMarker(nav, $(".nav__marker"), $("a[aria-current]", nav));
}
let navFrame = 0;
let navAt; // the section the menus show now
const queueNav = () => {
  if (!navFrame) navFrame = requestAnimationFrame(() => ((navFrame = 0), updateNav()));
};
addEventListener("scroll", queueNav, { passive: true });
addEventListener("resize", () => {
  updateNav(true);
  $$(".segmented").forEach(moveThumb);
});

/* ==========================================================================
   Live clocks: Biñan, Laguna (Asia/Manila), in the Doto dot-matrix face
   ========================================================================== */
const manila = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
const spoken = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" });
const pair = (n) => `<span>${n}</span>`;
function tickClocks() {
  const now = new Date();
  const [h, m, s] = manila.format(now).split(":");
  const said = `${spoken.format(now)} in Biñan, Laguna`;
  $$("[data-clock]").forEach((el) => {
    const secs = el.hasAttribute("data-seconds");
    const shows = secs ? h + m + s : h + m;
    if (el.dataset.shows === shows) return;
    el.dataset.shows = shows;
    el.dateTime = `${h}:${m}`;
    el.innerHTML = `<span class="sr-only">${said}</span><span class="dot-clock__digits" aria-hidden="true">${pair(h)}<span class="dot-colon blink"></span>${pair(m)}${
      secs ? `<span class="dot-colon"></span>${pair(s)}` : ""
    }</span>`;
  });
}
tickClocks();
setInterval(tickClocks, 1000);

/* ==========================================================================
   Arriving: things rise into place as they scroll in, one after another,
   and their headings decode. Dot-matrix figures roll their digits.
   ========================================================================== */
function arrive(el) {
  el.classList.add("is-in");
  $$("[data-scramble]", el).forEach((s, i) => scramble(s, { delay: i * 60 }));
  if (el.matches("[data-scramble]")) scramble(el);
  $$(".dot-figure:not(:has([data-clock]))", el).forEach((f) => scramble(f, { step: 60, pool: DIGITS }));
}
const revealObserver =
  "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            revealObserver.unobserve(entry.target);
            arrive(entry.target);
          }),
        { rootMargin: "0px 0px -4% 0px" },
      )
    : null;
function observeReveals(root = document) {
  $$("[data-reveal]:not(.is-in)", root).forEach((el, i) => {
    if (!el.style.getPropertyValue("--i")) el.style.setProperty("--i", String(i % 3));
    $$("[data-scramble]", el).forEach(prepareScramble);
    $$(".dot-figure:not(:has([data-clock]))", el).forEach(prepareScramble);
    if (revealObserver && !still()) revealObserver.observe(el);
    else arrive(el);
  });
}

/* ==========================================================================
   The ring and the overview: two ways to look at the same projects
   ========================================================================== */
const work = $("#work");
let ring = null;
let pip = null;
let currentView = "grid";
let ringPaused = false;
const VIEW_KEY = "lxs.view"; // written only when the visitor picks a view

const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
function hintFor(view) {
  if (view !== "ring") return "";
  return finePointer.matches
    ? "Drag the ring, or use the arrow keys. Everything left of the line is ASCII."
    : "Swipe the ring, or use the arrow buttons. Everything left of the line is ASCII.";
}

/* The ring draws thirteen cards and their ASCII, so it is built the first time someone opens it. */
function buildRing() {
  if (ring) return;
  pip = window.LxsPengwy?.mount($(".ring__floor"), { onSpeak: (line) => ($("#projects-status").textContent = line) }) ?? null;
  ring =
    window.LxsRing?.mount($("#ring"), PROJECTS, {
      onOpen: (p) => openProject(p.id),
      onChange: showRingProject,
      onSpin: (v) => pip?.spin(v),
    }) ?? null;
  if (currentFilter !== "all") ring?.setProjects(shownProjects());
}

function setView(view, { instant = false } = {}) {
  currentView = view;
  $$("[data-view-btn]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.viewBtn === view)));
  moveThumb($('.segmented[aria-label="View"]'));
  const swap = () => {
    work.dataset.view = view;
    const hint = $("#work-hint");
    hint.textContent = hintFor(view);
    hint.hidden = !hint.textContent;
    if (view === "ring") {
      buildRing();
      ring?.refresh();
    }
  };
  if (!instant && document.startViewTransition && !still()) document.startViewTransition(swap);
  else swap();
}
$('.segmented[aria-label="View"]').addEventListener("click", (e) => {
  const b = e.target.closest("[data-view-btn]");
  if (!b || b.dataset.viewBtn === currentView) return;
  setView(b.dataset.viewBtn);
  try {
    localStorage.setItem(VIEW_KEY, currentView);
  } catch {}
});

function showRingProject(p, i, total, byItself) {
  if (!p) return;
  // Announced when the visitor turns the ring, not while it drifts.
  if (!byItself) $("#projects-status").textContent = `${p.title}, ${p.subtitle}`;
  $("[data-ring-index]").textContent = pad2(PROJECTS.indexOf(p) + 1);
  $("[data-ring-total]").textContent = `/ ${pad2(PROJECTS.length)}`;
  $("[data-ring-kind]").textContent = kindOf(p);
  $("[data-ring-year]").textContent = p.year;
  $("[data-ring-sub]").textContent = p.subtitle;
  $("[data-ring-tech]").innerHTML = p.tags
    .filter(LxsTech.has)
    .map((t) => `<li class="tech" title="${esc(t)}">${LxsTech.icon(t)}<span class="ring__tech-name">${esc(t)}</span></li>`)
    .join("");
  const title = $("[data-ring-title]");
  delete title.dataset.scrambleReady;
  title.textContent = p.title;
  title.style.setProperty("--chars", p.title.length);
  scramble(title, { step: 18 });
  pip?.announce(p);
}

/* ==========================================================================
   Start
   ========================================================================== */
$("[data-count-projects]").textContent = PROJECTS.length;
renderProjects();
renderSkills();
renderExperience();
renderFaq();
$("#year").textContent = new Date().getFullYear();
let savedView = null;
try {
  savedView = localStorage.getItem(VIEW_KEY);
} catch {}
if (savedView === "ring") setView("ring", { instant: true });
observeReveals();
$$(".segmented").forEach(moveThumb);
updateNav(true);

window.LxsField?.mount($("#overview"));
$$(".launch [data-scramble]").forEach((el) => scramble(el));

$('[data-ring="prev"]').addEventListener("click", () => ring?.prev());
$('[data-ring="next"]').addEventListener("click", () => ring?.next());
$('[data-ring="open"]').addEventListener("click", () => ring && openProject(ring.current().id));
$('[data-ring="pause"]').addEventListener("click", (e) => {
  ringPaused = !ringPaused;
  ring?.setAuto(!ringPaused);
  e.currentTarget.textContent = ringPaused ? "Let the ring turn" : "Pause the ring";
});
$("[data-parade]").addEventListener("click", () => window.LxsPengwy?.parade());

document.fonts?.ready.then(() => {
  $$(".segmented").forEach(moveThumb);
  updateNav(true);
});

/* LAXUS product showcases open the same case studies as the work section. */
addEventListener("lx:open-project", (e) => openProject(e.detail));
