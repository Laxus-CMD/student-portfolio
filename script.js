/* ==========================================================================
   Portfolio content — edit these arrays to update the site.
   ========================================================================== */
const CONTACT_EMAIL = "Leoandrei0222@gmail.com";

const PROJECTS = [
  {
    id: "college-hub",
    caption: "A workspace for DLSU students to plan the week around classes, Canvas deadlines and study time.",
    imagePosition: "center 22%",
    image: "assets/projects/images/college-hub.jpg", // put your image in assets/projects/images/ (.jpg .png .webp — match the extension here)
    title: "Laxed Space",
    subtitle: "College Hub · Student Academic Dashboard",
    category: "case-study",
    role: "Creator & Sole Developer",
    year: "Oct 2026 — Now",
    context: "Personal project for DLSU students",
    team: "Solo",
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
    image: "assets/projects/images/eisss-crm.jpg",
    id: "eisss-crm", title: "EISSS CRM", subtitle: "CRM & accounting redesign",
    role: "CRM redesign", year: "In development", category: "case-study",
    context: "Energy Integrated Systems and Support Services Inc.",
    caption: "An account workspace that connects sales activity, invoices and outstanding balances.",
    summary: "A read-only demo brings sales and finance into one customer record using synthetic data.",
    problem: "Sales and finance need to follow the same account while keeping financial information within the right roles.",
    process: ["Grouped deals and activities around the customer account. Receivables appear alongside them for people with permission to read them.", "Separated document approval from posting and calculated tax and journals on the server using whole centavos.", "Built a read-only demo with invented records so reviewers can switch roles and inspect the workflow."],
    outcomes: [{value:"Customer 360", label:"deals, activities and receivables in one view"}, {value:"Read-only demo", label:"synthetic data throughout"}],
    tags: ["TypeScript", "PostgreSQL"], links: []
  },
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
    a: "My code is on GitHub at github.com/Laxus-CMD. Open the Laxed Space or EISSS Website case study above for a link to the live site.",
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

function artwork(p) {
  return `<img src="${esc(p.image)}" alt="${esc(p.subtitle)}" loading="lazy">`;
}
function renderProjects(filter) {
  $("#projects").innerHTML = PROJECTS.filter(p => filter === "all" || p.category === filter).map(p =>
    `<article class="project ${["college-hub","eisss-crm"].includes(p.id) ? "feature" : ""}">
      <div class="art">${artwork(p)}</div><div class="project-copy"><p class="meta">${esc(p.role)} · ${esc(p.year)}</p>
      <h3>${esc(p.title)}</h3><p>${esc(p.caption)}</p><button data-project="${p.id}" aria-label="Open ${esc(p.title)} case study">Read case study <span aria-hidden="true">↗</span></button></div></article>`
  ).join("");
}
$(".filters").onclick = e => {
  const active = e.target.closest("button");
  if (!active) return;
  $$("[data-filter]").forEach(b => b.setAttribute("aria-pressed", b === active));
  renderProjects(active.dataset.filter);
};
const openDialog = dialog => dialog.showModal();
const closeDialog = dialog => dialog.close();
$$("dialog").forEach(dialog => dialog.onclick = e => {
  if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
});
$("#projects").onclick = e => {
  const button = e.target.closest("[data-project]");
  if (!button) return;
  const p = PROJECTS.find(p => p.id === button.dataset.project);
  $("#modal-content").innerHTML = `<div class="detail-top"><p class="meta">Selected work / ${p.category === "experiment" ? "Experiment" : "Case study"}</p><button data-close aria-label="Close case study">Close ×</button></div>
    <h2 id="modal-title">${esc(p.title)}</h2><p class="lead">${esc(p.subtitle)}</p><p>${esc(p.summary)}</p>
    <p class="meta">${esc(p.role)} · ${esc(p.year)}<br>${esc(p.context)}</p>
    <h3>Problem</h3><p>${esc(p.problem)}</p>
    <div class="decisions"><div class="art">${artwork(p)}</div><div><h3>Contribution &amp; decisions</h3><ul>${p.process.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></div>
    <h3>Outcome</h3><div class="outcomes">${p.outcomes.map(o => `<p><strong>${esc(o.value)}</strong> ${esc(o.label)}</p>`).join("")}</div>
    <p class="meta">${p.tags.map(esc).join(" · ")}</p><div class="actions">${p.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("")}</div>`;
  openDialog($("#project-modal"));
  $("#project-modal").scrollTop = 0;
};
function renderSkills() {
  $("#skills-list").innerHTML = SKILLS.map(
    (s) => `
    <li class="skill">

      <div>
        <p class="skill__name">${esc(s.name)}</p>
        <p class="skill__desc">${esc(s.desc)}</p>
        <small>${s.tools.map(esc).join(" · ")}</small>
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
   Contact drawer
   ========================================================================== */
const drawer = $("#drawer");
$$("[data-open-drawer]").forEach((btn) =>
  btn.addEventListener("click", () => {
    openDialog(drawer);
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


renderProjects("all");
renderSkills();
renderExperience();
renderFaq();
$("#year").textContent = new Date().getFullYear();
const sections = $$("main > section");
function updateNav() {
  let current = sections[0];
  for (const section of sections) if (section.getBoundingClientRect().top <= innerHeight * .35) current = section;
  if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight) current = sections.at(-1);
  $$("nav a").forEach(a => a.hash === "#" + current.id ? a.setAttribute("aria-current","location") : a.removeAttribute("aria-current"));
}
addEventListener("scroll", updateNav, {passive:true});
addEventListener("resize", updateNav);
updateNav();

// Draw a static isometric surface at the display's pixel density.
function drawMesh() {
  const canvas = $("#mesh"), ctx = canvas.getContext("2d");
  const w = canvas.clientWidth, h = canvas.clientHeight, scale = devicePixelRatio;
  canvas.width = w * scale; canvas.height = h * scale;
  ctx.scale(scale, scale);
  function point(x,y) {
    const z = Math.exp(-((x-.15)**2*3+(y+.12)**2*3))*1.55 + .12*Math.sin(4*x+2*y);
    return [w*(.5+.23*(x-y)), h*(.64+.14*(x+y)-.32*z)];
  }
  for(let j=0;j<30;j++) for(let i=0;i<30;i++) {
    const x=i/15-1, y=j/15-1, step=1/15;
    const corners=[point(x,y), point(x+step,y),point(x+step,y+step),point(x,y+step)];
    ctx.beginPath(); corners.forEach(([a,b],k)=>k?ctx.lineTo(a,b):ctx.moveTo(a,b)); ctx.closePath();
    ctx.fillStyle="#151515";ctx.fill();ctx.lineWidth=.8;ctx.strokeStyle="#aaa";ctx.stroke();
  }
}
new ResizeObserver(drawMesh).observe($("#mesh"));
