/* ==========================================================================
   Portfolio content — edit these arrays to update the site.
   ========================================================================== */
const CONTACT_EMAIL = "Leoandrei0222@gmail.com";

const PROJECTS = [
  {
    id: "amarra",
    caption: "A port labour audit that traced $9,595 in shift wages. Third place at the LaSalle Port Innovation Hackathon.",
    image: "assets/projects/images/amarra.jpg", // put your image in assets/projects/images/ (.jpg .png .webp — match the extension here)
    title: "Amarra",
    subtitle: "Port Labour Cost & Auditing Platform",
    category: "case-study",
    role: "Back-End Developer",
    year: "Nov 2026",
    context: "LaSalle Port Innovation 2026 Hackathon",
    team: "Hackathon team",
    hue: 195,
    summary:
      "3rd of 18 international teams. A costing and auditing engine that closed a 41.4% unallocated labour-cost blind spot for a Peruvian port terminal.",
    tags: [
      "TypeScript",
      "Next.js",
      "Neon Postgres",
      "Vitest",
      "Vercel AI SDK",
      "Gemini",
    ],
    problem:
      "TISUR Industry Challenge: a real port logistics problem for Terminal Internacional del Sur S.A. (Peru). USD 9,595 of USD 23,158 in shift wages (jornal) couldn’t be traced to the vessels they were spent on.",
    process: [
      "Engineered a stateless TypeScript costing engine with integer-cent arithmetic and half-up rounding to allocate shift wages to vessels.",
      "Built a 6-tier assignment cascade with confidence scoring and fuzzy matching (Jaro-Winkler and Naive Bayes) to parse Spanish free-text field logs, routing low-confidence entries to supervisor review.",
      "Implemented anomaly detection (Isolation Forest on wage-to-headcount discrepancies) and pre-berth crew and cost forecasting, with Google Gemini via Vercel AI Gateway for cross-table auditing.",
      "Designed a tamper-evident Neon Postgres architecture: SHA-256 dataset hashing, append-only audit logs, segregation of duties, OIDC/PKCE SSO, scrypt password hashing and encrypted hourly backups.",
      "Wrote Vitest golden-number test suites for cent-level reconciliation across imports, API mutations and report exports.",
    ],
    outcomes: [
      { value: "3rd", label: "of 18 international teams" },
      { value: "41.4%", label: "unallocated labour cost addressed" },
      { value: "USD 9,595", label: "of 23,158 previously untraced" },
    ],
    links: [],
  },
  {
    id: "college-hub",
    caption: "A workspace for DLSU students to plan the week around classes, Canvas deadlines and study time.",
    imagePosition: "center 22%",
    image: "assets/projects/images/college-hub.jpg", // put your image in assets/projects/images/ (.jpg .png .webp — match the extension here)
    title: "College Hub",
    subtitle: "All-in-One Student Academic Dashboard",
    category: "case-study",
    role: "Creator & Sole Developer",
    year: "Oct 2026 — Now",
    context: "Personal project for DLSU students",
    team: "Solo",
    hue: 255,
    summary:
      "DLSU students can import Canvas deadlines, plan around classes and exams, and see which courses need the most study time.",
    tags: ["React 19", "TypeScript", "Zustand", "Express", "PostgreSQL", "Vitest"],
    problem:
      "A deadline list tells students what is due, but planning a week also means finding time between classes and deciding which assignments to start first.",
    process: [
      "Connected Canvas calendar imports to the academic calendar so students can see classes, exams and deadlines together.",
      "Built three views of the same tasks. Classic groups work by urgency, Flow tracks progress on a board, and Workload shows open tasks and estimated hours by day and course.",
      "Linked tasks to Pomodoro sessions in Focus Space and built a what-if grade calculator for planning the rest of the term.",
      "Added account sync and recovery for interrupted saves. The server tracks save order per tab so a delayed request can be recognized and skipped.",
    ],
    outcomes: [
      { value: "3 views", label: "of one task list" },
      { value: "Cross-device", label: "sync for signed-in students" },
    ],
    links: [
      { label: "Open College Hub", href: "https://laxed.space/" },
      { label: "Source on GitHub", href: "https://github.com/Laxus-CMD/Laxed-College-Hub" },
    ],
  },
  {
    id: "eisss-website",
    caption: "An engineering services directory and searchable technology showroom for Philippine power plants.",
    imagePosition: "64% center",
    image: "assets/projects/images/eisss-website.jpg",
    title: "EISSS Website",
    subtitle: "Engineering Services & Technology Showroom",
    category: "case-study",
    role: "Web Developer",
    year: "Dec 2026",
    context: "Energy Integrated Systems and Support Services Inc.",
    team: "EISSS",
    hue: 205,
    summary:
      "A power plant operator can explore six engineering disciplines, look up a manufacturer and inspect its product lines in the technology showroom.",
    tags: ["HTML", "CSS", "JavaScript", "JSON"],
    problem:
      "Plant teams may arrive with a service need, a product name or a manufacturer in mind. The site needed an entry point for each.",
    process: [
      "Reorganized the homepage around engineering services, industries and technology partners.",
      "Added product detail panels so visitors can inspect a line without losing their place on the page.",
      "Built a showroom from a shared catalog with category filters and search by product name or manufacturer.",
    ],
    outcomes: [
      { value: "6 disciplines", label: "in the services directory" },
      { value: "Showroom", label: "searchable by name or manufacturer" },
    ],
    links: [
      { label: "Visit EISSS", href: "https://laxus-cmd.github.io/eisss-website/" },
    ],
  },
  {
    id: "hinigram",
    caption: "A contactless triage prototype that uses WiFi signals to read breathing patterns from up to three people.",
    image: "assets/projects/images/hinigram.jpg", // put your image in assets/projects/images/ (.jpg .png .webp — match the extension here)
    title: "Hinigram",
    subtitle: "Contactless Respiratory Triage System",
    category: "experiment",
    role: "Co-designer · Team Gengineers",
    year: "2026",
    context: "PJDSC ’26 — Public Health Analytics",
    team: "Team Gengineers",
    hue: 160,
    summary:
      "Reads breathing from WiFi Channel State Information on 4 ESP32 nodes, separating up to 3 people at once without touching them.",
    tags: ["Python", "ESP32", "WiFi CSI", "FastICA", "Signal Processing"],
    problem:
      "Respiratory triage usually needs contact sensors or staff time. Hinigram explores whether ordinary WiFi signals can flag irregular breathing for several seated people at once.",
    process: [
      "Co-designed a contactless triage system reading breathing from WiFi Channel State Information on 4 ESP32 nodes.",
      "Built a Python signal pipeline (Hampel filter, FastICA, 0.2–0.5 Hz Butterworth bandpass) that separates breathing for up to 3 people at once.",
      "Used Hopf oscillator phase-locking to flag irregular breathing.",
      "Developed a live dashboard with seat-level alerts and an event log.",
    ],
    outcomes: [
      { value: "4", label: "ESP32 sensing nodes" },
      { value: "Up to 3", label: "people separated at once" },
      { value: "≥90%", label: "sensitivity (design target)" },
      { value: "≤2 s", label: "alert latency (design target)" },
    ],
    links: [],
  },
  {
    id: "pcpug-forum",
    caption: "A technical forum presentation on the Philippine energy mix, plant capacity and unit efficiency.",
    image: "assets/projects/images/pcpug-forum.jpg", // put your image in assets/projects/images/ (.jpg .png .webp — match the extension here)
    title: "Digital Transformation in Coal-Fired Plants",
    subtitle: "30th PCPUG Technical Forum",
    category: "case-study",
    role: "Presenter & Designer",
    year: "EISSSI",
    context: "30th PCPUG Technical Forum",
    team: "EISSSI",
    hue: 30,
    summary:
      "Designed and built the forum presentation, turning Philippine energy mix, plant capacity and unit efficiency data into dashboards.",
    tags: ["Data Visualization", "Presentation Design", "Energy"],
    problem:
      "The forum’s audience of power-plant engineers needed a clear, data-backed picture of where digital transformation fits in coal-fired generation in the Philippines.",
    process: [
      "Gathered Philippine energy mix, plant capacity and unit efficiency data.",
      "Turned the data into dashboards that anchor the narrative of the talk.",
      "Designed and built the full presentation for EISSSI.",
    ],
    outcomes: [{ value: "30th", label: "PCPUG Technical Forum" }],
    links: [],
  },
  {
    id: "notion-relaunch",
    caption: "Four company workflows translated into Notion databases and live dashboards for a product relaunch.",
    image: "assets/projects/images/notion-relaunch.jpg", // put your image in assets/projects/images/ (.jpg .png .webp — match the extension here)
    title: "Notion Workspace Briefing",
    subtitle: "EISSSI Product Re-launch",
    category: "case-study",
    role: "Presenter",
    year: "EISSSI",
    context: "Company-wide product re-launch",
    team: "EISSSI",
    hue: 280,
    summary:
      "A company-wide briefing positioning Notion against Salesforce, Microsoft 365 and Asana, with four core workflows mapped into databases and live dashboards.",
    tags: ["Notion", "Workflow Design", "Dashboards"],
    problem:
      "For EISSSI’s product re-launch, the company needed to see how Notion compares with the tools teams already know, and what their own workflows would look like inside it.",
    process: [
      "Positioned Notion against Salesforce, Microsoft 365 and Asana.",
      "Mapped four core company workflows into Notion databases.",
      "Built live dashboards on top of those databases and presented them company-wide.",
    ],
    outcomes: [
      { value: "4", label: "core workflows mapped to databases & dashboards" },
    ],
    links: [],
  },
];

const SKILLS = [
  {
    name: "Back-End Engineering",
    desc: "Stateless services, careful money math, auditable data and tests that pin numbers down.",
    tools: ["Next.js", "Neon Postgres", "Vitest"],
    icon: "database",
  },
  {
    name: "Frontend Development",
    desc: "Offline-first, keyboard-friendly React apps.",
    tools: ["React", "Tailwind CSS", "Zustand", "Vite"],
    icon: "layers",
  },
  {
    name: "Embedded & Signal Processing",
    desc: "Sensing prototypes from ESP32 hardware to filtered signals.",
    tools: ["ESP32", "WiFi CSI", "Hampel", "FastICA", "Butterworth"],
    icon: "chip",
  },
  {
    name: "Programming Languages",
    desc: "Comfortable across typed, scripting and systems languages.",
    tools: ["Python", "Java", "JavaScript", "TypeScript", "C++", "HTML", "CSS"],
    icon: "code",
  },
  {
    name: "CI/CD & Deployment",
    desc: "Automated lint, test and build pipelines with continuous deploys.",
    tools: ["GitHub Actions", "Vercel"],
    icon: "deploy",
  },
  {
    name: "Design & Presentation",
    desc: "Turning data and workflows into clear decks and dashboards.",
    tools: ["Notion", "Figma", "Canva", "TinkerCAD", "Fusion 360"],
    icon: "pen",
  },
];

const EXPERIENCE = [
  {
    role: "Engineering Intern · Presenter & Designer",
    org: "Energy Integrated Systems and Support Services Inc. (EISSSI) · Laguna & Tarlac",
    date: "Jan 2025 — Now",
    current: true,
    note: "Cadetship Onboarding Program. Built and presented the Notion re-launch briefing and the 30th PCPUG Technical Forum deck.",
  },
  {
    role: "Secretariat Intern · US Business Trips",
    org: "EISSSI with Curtiss-Wright & Airflow Sciences",
    date: "Jan 2025 · Jun 2026",
    note: "Recorded meeting minutes and handled flights, accommodation and transport for the delegation.",
  },
  {
    role: "Invited Guest · Nuclear Engineering Symposium",
    org: "Curtiss-Wright · Idaho, USA | SAS Global & Airflow Sciences · Detroit, USA",
    date: "3-day symposium",
    note: "Joined site visits with Airflow Sciences and SAS Global and helped prepare EISSSI’s presentation on the Philippine energy industry.",
  },
  {
    role: "3rd Place · LaSalle Port Innovation 2026",
    org: "International Hackathon — TISUR Industry Challenge",
    date: "Nov 2026",
  },
  {
    role: "Participant · PJDSC ’26",
    org: "Public Health Analytics — Team Gengineers",
    date: "2026",
  },
];

const FAQ = [
  {
    q: "What are you studying?",
    a: "BS Computer Engineering at De La Salle University, Laguna Campus in Biñan, Laguna (2026 to present).",
  },
  {
    q: "What kind of work do you do?",
    a: "Mostly back-end and full-stack TypeScript (Next.js, Postgres), React frontends, and embedded / signal-processing prototypes on ESP32.",
  },
  {
    q: "Where can I see your code?",
    a: "My code is on GitHub at github.com/Laxus-CMD. Open the College Hub or EISSS Website case study above for a link to the live site.",
  },
  {
    q: "What’s the best way to reach you?",
    a: "Send a quick message from this panel, or email Leoandrei0222@gmail.com directly.",
  },
];

/* ==========================================================================
   Helpers
   ========================================================================== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

const svg = (paths, extra = "") =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${paths}</svg>`;

const ICONS = {
  arrow: svg('<path d="M7 17 17 7M8 7h9v9"/>'),
  close: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
  pen: svg(
    '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/>',
  ),
  code: svg('<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  layers: svg(
    '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  ),
  play: svg('<path d="M6 4l14 8-14 8z"/>'),
  database: svg(
    '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  ),
  chip: svg(
    '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  ),
  deploy: svg('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'),
};

const CATEGORY_LABEL = { "case-study": "Case Study", experiment: "Experiment" };

// Image hints ("drop your image here") only appear while previewing locally,
// so they never show on the published site.
const IS_LOCAL_PREVIEW =
  location.protocol === "file:" ||
  ["localhost", "127.0.0.1", ""].includes(location.hostname);

/* Project thumbnails: shows p.image if the file exists; otherwise falls back
   to the generated glass mock-up (plus a hint with the expected path when
   previewing locally). */
const thumbMarkup = (p) => `
  <div class="thumb${p.image ? " has-image" : ""}" style="--h:${Number(p.hue) || 230}" aria-hidden="true">
    <div class="thumb__ui">
      <div class="thumb__dots"><i></i><i></i><i></i></div>
      <div class="thumb__side"><i></i><i></i><i></i><i></i></div>
      <div class="thumb__main"><b></b><i></i><i></i><i></i></div>
    </div>
    ${
      p.image
        ? `<img class="thumb__img" src="${esc(p.image)}" alt="" loading="lazy" decoding="async"
             style="object-position:${esc(p.imagePosition || "center")}"
             onload="this.parentNode.classList.add('is-loaded')"
             onerror="this.parentNode.classList.add('is-missing'); this.remove()" />
           ${IS_LOCAL_PREVIEW ? `<span class="thumb__hint">Add image → ${esc(p.image)}</span>` : ""}`
        : ""
    }
  </div>`;

const tagsMarkup = (tags) =>
  `<ul class="tags">${tags.map((t) => `<li class="tag">${esc(t)}</li>`).join("")}</ul>`;

/* ==========================================================================
   Render content
   ========================================================================== */
function renderProjects() {
  applyFilter("all");
  $$("[data-count]").forEach((el) => {
    const f = el.dataset.count;
    el.textContent =
      f === "all"
        ? PROJECTS.length
        : PROJECTS.filter((p) => p.category === f).length;
  });
}

function renderSkills() {
  $("#skills-list").innerHTML = SKILLS.map(
    (s) => `
    <li class="skill">
      <span class="skill__icon">${ICONS[s.icon] ?? ""}</span>
      <div>
        <p class="skill__name">${esc(s.name)}</p>
        <p class="skill__desc">${esc(s.desc)}</p>
        ${tagsMarkup(s.tools)}
      </div>
    </li>`,
  ).join("");
}

function renderExperience() {
  $("#timeline").innerHTML = EXPERIENCE.map(
    (e) => `
    <li class="timeline__item${e.current ? " is-current" : ""}">
      <div>
        <p class="timeline__role">${esc(e.role)}</p>
        <p class="timeline__org">${esc(e.org)}</p>
        ${e.note ? `<p class="timeline__note">${esc(e.note)}</p>` : ""}
      </div>
      <span class="timeline__date">${esc(e.date)}</span>
    </li>`,
  ).join("");
}

function renderFaq() {
  $("#pane-faq").innerHTML = FAQ.map(
    (f, i) =>
      `<details${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`,
  ).join("");
}

/* ==========================================================================
   Segmented controls (sliding indicator)
   ========================================================================== */
function moveIndicator(group) {
  const active = $('[aria-pressed="true"], [aria-selected="true"]', group);
  const ind = $(".segmented__indicator", group);
  if (!active || !ind) return;
  ind.style.width = `${active.offsetWidth}px`;
  ind.style.transform = `translateX(${active.offsetLeft}px)`;
}
const refreshIndicators = () => $$(".segmented").forEach(moveIndicator);

/* ── Project filtering ── */
const filterGroup = $("#work .segmented");

filterGroup.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-filter]");
  if (!btn) return;
  $$("[data-filter]", filterGroup).forEach((b) =>
    b.setAttribute("aria-pressed", String(b === btn)),
  );
  moveIndicator(filterGroup);
  applyFilter(btn.dataset.filter);
});

const showroom = $(".showroom");
const stage = $("#project-stage");
const captions = $("#project-captions");
let projects = [];
let slides = [];
let captionNodes = [];
let position = 0;
let velocity = 0;
let destination = 0;
let frame = 0;
let wheelTimer = 0;
let pointer = null;
let suppressClick = false;
const wrap = (value, length) => ((value % length) + length) % length;

function applyFilter(filter) {
  const previous = projects[wrap(Math.round(position), projects.length)];
  stopMotion();
  pointer = null;
  suppressClick = false;
  projects = PROJECTS.filter(p => filter === "all" || p.category === filter);
  position = destination = Math.max(0, projects.indexOf(previous));
  velocity = 0;
  stage.innerHTML = projects.map(p => `
    <button type="button" class="showroom__slide" data-id="${esc(p.id)}">
      <img draggable="false" alt="" src="${esc(p.image)}">
    </button>`).join("");
  captions.innerHTML = projects.map(p => `
    <div class="showroom__caption">
      <h3>${esc(p.title)}</h3><p>${esc(p.caption)}</p>
      <small>${esc(p.role)} · ${esc(p.year)}</small>
      <button class="showroom__read" type="button" data-read="${esc(p.id)}" aria-haspopup="dialog">View case study <span aria-hidden="true">↗</span></button>
    </div>`).join("");
  slides = [...stage.children];
  captionNodes = [...captions.children];
  $$("[data-step]", showroom).forEach(button => button.hidden = projects.length < 2);
  paintShowroom();
}

// Keep travel unbounded. Only the distance to each artwork wraps, out of view.
function paintShowroom() {
  const count = slides.length;
  const nearest = wrap(Math.round(position), count);
  const visibleDistance = count === 2 ? 1.5 : Math.min(3, count / 2);
  const readingCaption = captions.contains(document.activeElement);
  slides.forEach((slide, i) => {
    const slot = wrap(i - position + count / 2, count) - count / 2;
    const distance = Math.abs(slot);
    // With only two works, return the rear card behind the foreground artwork.
    // Both sides of the wrap meet at the same x coordinate.
    const rear = count === 2 ? Math.max(0, (-slot - .72) / .28) : 0;
    const offset = slot + 2 * rear * rear * (3 - 2 * rear);
    const proximity = Math.max(0, 1 - distance);
    const lift = proximity * proximity * (3 - 2 * proximity);
    const curve = Math.min(2.6, Math.abs(offset));
    slide.hidden = distance >= visibleDistance;
    slide.style.setProperty("--offset", offset);
    slide.style.setProperty("--lift", lift);
    slide.style.setProperty("--turn", `${-Math.sign(offset) * curve * 11}deg`);
    slide.style.setProperty("--wide-arch", 1 + curve * curve * .085);
    slide.style.setProperty("--compact-arch", 1 + Math.min(1.25, curve) ** 2 * .15);
    slide.style.setProperty("--glint", Math.sin(Math.PI * proximity) * .85);
    slide.style.opacity = Math.min(1, Math.max(0, (visibleDistance - distance) * 2));
    slide.style.zIndex = Math.round(100 - distance * 50);
    slide.dataset.stepFromCenter = String(Math.round(slot + position) - Math.round(position));
    const current = i === nearest;
    slide.tabIndex = current ? 0 : -1;
    if (captionNodes[i].classList.contains("is-current") !== current ||
        !slide.hasAttribute("aria-label")) {
      slide.setAttribute("aria-label", (current ? "Open case study: " : "Show ") + projects[i].title);
      if (current) slide.setAttribute("aria-haspopup", "dialog");
      else slide.removeAttribute("aria-haspopup");
      captionNodes[i].classList.toggle("is-current", current);
      captionNodes[i].setAttribute("aria-hidden", String(!current));
    }
  });
  if (stage.contains(document.activeElement) && document.activeElement !== slides[nearest]) {
    slides[nearest].focus({preventScroll: true});
  }
  if (readingCaption && !captionNodes[nearest].contains(document.activeElement)) {
    captionNodes[nearest].querySelector("button").focus({preventScroll: true});
  }
}

function stopMotion() {
  cancelAnimationFrame(frame);
  clearTimeout(wheelTimer);
}

function settle(target) {
  stopMotion();
  destination = target;
  const travel = target - position;
  if (reduceMotion.matches || !travel) {
    position = target;
    velocity = 0;
    paintShowroom();
    return;
  }
  // The analytic spring retains velocity when another input changes the target.
  let last = performance.now();
  function advance(now) {
    const dt = Math.max(0, (now - last) / 1000);
    last = now;
    const frequency = 14;
    const displacement = position - target;
    const impulse = velocity + frequency * displacement;
    const decay = Math.exp(-frequency * dt);
    position = target + (displacement + impulse * dt) * decay;
    velocity = (velocity - frequency * impulse * dt) * decay;
    const moving = Math.abs(position - target) > .0005 || Math.abs(velocity) > .008;
    if (!moving) { position = target; velocity = 0; }
    paintShowroom();
    if (moving) frame = requestAnimationFrame(advance);
  }
  frame = requestAnimationFrame(advance);
}

function step(direction) {
  if (slides.length > 1) {
    pointer = null;
    settle(destination + direction);
  }
}
showroom.addEventListener("keydown", e => {
  if (e.altKey || e.ctrlKey || e.metaKey || slides.length < 2) return;
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  step(e.key === "ArrowRight" ? 1 : -1);
});
showroom.addEventListener("click", e => {
  const read = e.target.closest("[data-read]");
  if (read) {
    const index = projects.findIndex(p => p.id === read.dataset.read);
    settle(Math.round(position));
    return openProject(read.dataset.read, slides[index]);
  }
  const nav = e.target.closest("[data-step]");
  if (nav) return step(Number(nav.dataset.step));
  if (suppressClick && e.detail) return;
  const slide = e.target.closest(".showroom__slide");
  if (!slide) return;
  const index = slides.indexOf(slide);
  if (index !== wrap(Math.round(position), slides.length)) {
    settle(Math.round(position) + Number(slide.dataset.stepFromCenter));
  } else {
    settle(Math.round(position));
    openProject(projects[index].id, slide);
  }
});

const slideTravel = () => Math.max(1, stage.clientWidth * (stage.clientWidth <= 600 ? .4 : .175));
stage.addEventListener("pointerdown", e => {
  if (!e.isPrimary || e.button !== 0 || slides.length < 2) return;
  stopMotion();
  suppressClick = false;
  pointer = {id: e.pointerId, x: e.clientX, y: e.clientY, start: position, dragging: false};
  velocity = 0;
});
stage.addEventListener("pointermove", e => {
  if (pointer?.id !== e.pointerId) return;
  const dx = e.clientX - pointer.x;
  const dy = e.clientY - pointer.y;
  if (!pointer.dragging) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return;
    if (Math.abs(dy) > Math.abs(dx)) return finishPointer(e);
    pointer.dragging = suppressClick = true;
    stage.setPointerCapture(e.pointerId);
  }
  position = pointer.start - dx / slideTravel();
  destination = Math.round(position);
  paintShowroom();
});
function finishPointer(e) {
  if (pointer?.id !== e.pointerId) return;
  pointer = null;
  settle(Math.round(position));
}
window.addEventListener("pointerup", finishPointer);
window.addEventListener("pointercancel", finishPointer);
stage.addEventListener("wheel", e => {
  if (pointer || slides.length < 2 || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault();
  stopMotion();
  velocity = 0;
  const units = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? stage.clientWidth : 1;
  position += e.deltaX * units / slideTravel();
  destination = Math.round(position);
  paintShowroom();
  wheelTimer = setTimeout(() => settle(destination), 120);
}, {passive: false});

/* ==========================================================================
   Dialogs (modal + drawer) with exit animations
   ========================================================================== */
function openDialog(dlg) {
  if (dlg.open) return;
  dlg.classList.remove("is-closing");
  dlg.showModal();
}

function closeDialog(dlg) {
  if (!dlg.open || dlg.classList.contains("is-closing")) return;
  if (reduceMotion.matches) return dlg.close();
  dlg.classList.add("is-closing");
  const panel = dlg.firstElementChild;
  panel.addEventListener(
    "animationend",
    () => {
      dlg.classList.remove("is-closing");
      dlg.close();
    },
    { once: true },
  );
}

$$("dialog").forEach((dlg) => {
  dlg.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeDialog(dlg);
  });
  // click on the backdrop (outside the panel) closes
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) closeDialog(dlg);
    if (e.target.closest("[data-close]")) closeDialog(dlg);
  });
});

/* ── Project modal ── */
const modal = $("#project-modal");

function openProject(id, card) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return;

  $("#modal-content").innerHTML = `
    <div class="modal__hero">
      ${thumbMarkup(p)}
      <span class="card__badge">${CATEGORY_LABEL[p.category] ?? ""}</span>
      <button class="icon-btn modal__close" type="button" data-close aria-label="Close case study">${ICONS.close}</button>
    </div>
    <div class="modal__body">
      <p class="card__meta">${esc(p.role)} · ${esc(p.year)}</p>
      <h2 class="modal__title" id="modal-title">${esc(p.title)}</h2>
      ${p.subtitle ? `<p class="modal__subtitle">${esc(p.subtitle)}</p>` : ""}
      <p class="modal__lede">${esc(p.summary)}</p>

      <dl class="facts">
        <div><dt>Role</dt><dd>${esc(p.role)}</dd></div>
        <div><dt>Context</dt><dd>${esc(p.context)}</dd></div>
        <div><dt>Team</dt><dd>${esc(p.team)}</dd></div>
        <div><dt>When</dt><dd>${esc(p.year)}</dd></div>
      </dl>

      <section class="modal__section">
        <h3>The challenge</h3>
        <p>${esc(p.problem)}</p>
      </section>

      <section class="modal__section">
        <h3>What I did</h3>
        <ol class="steps">${p.process.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      </section>

      <section class="modal__section">
        <h3>Highlights</h3>
        <div class="outcomes">
          ${p.outcomes.map((o) => `<div class="outcome"><strong>${esc(o.value)}</strong><span>${esc(o.label)}</span></div>`).join("")}
        </div>
      </section>

      <section class="modal__section">
        <h3>Built with</h3>
        ${tagsMarkup(p.tags)}
      </section>

      ${
        p.links.length
          ? `<div class="modal__actions">${p.links
              .map(
                (l, i) =>
                  `<a class="btn ${i === 0 ? "btn--primary" : "btn--ghost"}" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} ${ICONS.arrow}</a>`,
              )
              .join("")}</div>`
          : ""
      }
    </div>`;

  openDialog(modal);
  const from = card.getBoundingClientRect();
  const to = modal.getBoundingClientRect();
  modal.style.setProperty("--launch-x", `${from.left + from.width / 2 - to.left - to.width / 2}px`);
  modal.style.setProperty("--launch-y", `${from.top + from.height / 2 - to.top - to.height / 2}px`);
  modal.firstElementChild.scrollTop = 0;
  $(".modal__close", modal).focus();
}


/* ── Contact drawer ── */
const drawer = $("#drawer");
$$("[data-open-drawer]").forEach((btn) =>
  btn.addEventListener("click", () => {
    openDialog(drawer);
    requestAnimationFrame(() => moveIndicator($(".segmented", drawer)));
  }),
);

const tabs = $$('[role="tab"]', drawer);
function selectTab(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    $(`#${t.getAttribute("aria-controls")}`).hidden = !on;
  });
  moveIndicator($(".segmented", drawer));
}
tabs.forEach((tab) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const next =
      tabs[
        (tabs.indexOf(tab) + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) %
          tabs.length
      ];
    next.focus();
    selectTab(next);
  });
});

/* ── Contact form → mailto ── */
const form = $("#pane-message");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const name = data.get("name").trim();
  const email = data.get("email").trim();
  const message = data.get("message").trim();
  const err = $("#form-error");

  if (!name || !message || !form.elements.email.checkValidity() || !email) {
    err.hidden = false;
    return;
  }
  err.hidden = true;

  const subject = encodeURIComponent(`Portfolio message from ${name}`);
  const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

  form.reset();
  closeDialog(drawer);
  toast("Opening your email app…");
});

/* ── Toast ── */
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2600);
}

/* ==========================================================================
   Rail: collapse toggle + scroll spy
   ========================================================================== */
const app = $("#app");
const railToggle = $("#rail-toggle");

function setRail(expanded) {
  app.classList.toggle("is-expanded", expanded);
  railToggle.setAttribute("aria-expanded", String(expanded));
  railToggle.setAttribute(
    "aria-label",
    expanded ? "Collapse sidebar" : "Expand sidebar",
  );
  try {
    localStorage.setItem("rail-expanded", expanded ? "1" : "0");
  } catch {}
}
railToggle.addEventListener("click", () =>
  setRail(!app.classList.contains("is-expanded")),
);
try {
  setRail(localStorage.getItem("rail-expanded") === "1");
} catch {}

const canvas = $("#main");
const links = $$(".rail__link[data-section]");
const sectionTitle = $("#toolbar-section");

const sections = $$(".section", canvas);
let currentSection = "";

function updateSpy() {
  const probe = innerHeight * .35;
  const atBottom =
    scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  let id = sections[0].id;
  for (const s of sections) if (s.getBoundingClientRect().top <= probe) id = s.id;
  if (atBottom) id = sections[sections.length - 1].id;
  if (id === currentSection) return;
  currentSection = id;

  links.forEach((l) => {
    const on = l.dataset.section === id;
    l.classList.toggle("is-active", on);
    on
      ? l.setAttribute("aria-current", "true")
      : l.removeAttribute("aria-current");
    if (on) sectionTitle.textContent = l.textContent.trim();
  });
}

let spyQueued = false;
window.addEventListener(
  "scroll",
  () => {
    if (spyQueued) return;
    spyQueued = true;
    requestAnimationFrame(() => {
      spyQueued = false;
      updateSpy();
    });
  },
  { passive: true },
);

/* ==========================================================================
   Init
   ========================================================================== */
renderProjects();
renderSkills();
renderExperience();
renderFaq();
$("#year").textContent = new Date().getFullYear();
updateSpy();
addEventListener("load", updateSpy);

refreshIndicators();
document.fonts?.ready.then(refreshIndicators);
// keep indicators aligned when fonts load, counts render, or layout changes
if ("ResizeObserver" in window) {
  const ro = new ResizeObserver(refreshIndicators);
  $$(".segmented__btn").forEach((b) => ro.observe(b));
} else {
  addEventListener("resize", refreshIndicators);
}
