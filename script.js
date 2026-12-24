/* ==========================================================================
   Portfolio content — edit these arrays to update the site.
   ========================================================================== */
const CONTACT_EMAIL = "Leoandrei0222@gmail.com";

const PROJECTS = [
  {
    id: "college-hub",
    caption: "A workspace for DLSU students to plan the week around classes, Canvas deadlines and study time.",
    imagePosition: "left top",
    image: "assets/projects/images/college-hub.png", // put your image in assets/projects/images/ (.jpg .png .webp — match the extension here)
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
    id: "laxus-studio",
    caption: "A workspace that takes an engineering project from concept to validated prototype, with must-have requirements checked against tests.",
    imagePosition: "left top",
    image: "assets/projects/images/laxus-studio.png",
    title: "LAXUS Studio",
    subtitle: "Collaborative Engineering Workspace",
    category: "case-study",
    role: "Creator & Sole Developer",
    year: "In development",
    context: "Part of the LAXUS product line",
    team: "Solo",
    summary:
      "Diagrams, calculations, requirements, reviews and test results sit in one project record, so a team can see what still has to be proven before moving on.",
    tags: ["React 19", "TypeScript", "React Flow", "Node.js", "Neon Postgres"],
    problem:
      "Engineering teams often keep requirements, diagrams and test results in separate files. It becomes hard to tell whether a design still meets its requirements, or whether it is ready for the next stage.",
    process: [
      "Built a system canvas, an engineering notebook with live calculations and a research library around a shared project record.",
      "Let teams link each requirement to its design blocks and tests. Each test run updates the verification status of the requirements it covers.",
      "Made stage gates check the record. The app will not advance a project past Prototype until every must-have requirement has a linked test.",
      "Wrote a rule-based risk engine that names the evidence and next action for each risk, and a report builder that works from live project data.",
      "Added version checks to online saves, so a second device cannot silently overwrite newer work.",
    ],
    outcomes: [
      { value: "7 stages", label: "from concept to release, with exit checks between them" },
      { value: "Traceable", label: "requirements linked to designs and tests" },
    ],
    links: [],
  },
  {
    id: "laxus-lab",
    caption: "Version control for physical builds: what changed, what went into each one and how it tested.",
    imagePosition: "left top",
    image: "assets/projects/images/laxus-lab.png",
    title: "LAXUS Lab",
    subtitle: "Version Control for Physical Builds",
    category: "case-study",
    role: "Creator & Sole Developer",
    year: "In development",
    context: "Part of the LAXUS product line",
    team: "Solo",
    summary:
      "Each revision keeps the CAD and PCB files, firmware files or commit, and print settings behind a build together with its print and test results.",
    tags: ["React 19", "TypeScript", "Fastify", "PostgreSQL", "S3"],
    problem:
      "A physical prototype depends on CAD files, board files, firmware and print settings that change separately. Weeks later, it is hard to say exactly which versions went into the part that worked.",
    process: [
      "Modelled each revision as a fixed snapshot of files and build settings. PostgreSQL triggers reject later changes to it.",
      "Let revisions branch, and compare any two to see which files were added, removed or replaced. Files are checked by SHA-256 hash, so uploading an identical file again at the same path does not count as a change.",
      "Logged print and test results against the revision they came from, and let the team mark one revision as the recommended build.",
      "Checked permissions on the server for revisions, files, previews and exports.",
      "Wrote integration tests for permissions, uploads, concurrency and persistence that run on a real PostgreSQL database.",
    ],
    outcomes: [
      { value: "Immutable", label: "revisions, enforced by the database" },
      { value: "One ZIP", label: "exports a revision's original files with a manifest" },
    ],
    links: [],
  },
  {
    id: "laxus-ai",
    caption: "A private AI assistant that runs on one PC, remembers what you approve and quotes its sources.",
    imagePosition: "center",
    image: "assets/projects/images/laxus-ai.png",
    title: "LAXUS AI",
    subtitle: "Local AI Assistant & Research",
    category: "case-study",
    role: "Creator & Sole Developer",
    year: "In development",
    context: "Part of the LAXUS product line",
    team: "Solo",
    summary:
      "An open-weight language model, a memory, a document library and a set of tools behind one chat page, all running offline on a home graphics card.",
    tags: ["Python", "PyTorch", "Transformers", "SQLite", "JavaScript"],
    problem:
      "Most AI assistants run on someone else's servers, and it is hard to see what they remember or where an answer came from. I wanted one I could run, inspect and measure myself.",
    process: [
      "Built autograd, a tokenizer and a small GPT from scratch first, then trained a 5.2 million parameter model to learn how the parts work.",
      "Set up a local runtime around an open 2B model. It works offline on an 8 GB graphics card, and a model can be swapped or rolled back.",
      "Made memory wait for approval. Nothing is remembered until the owner accepts it, and it can be listed or forgotten later.",
      "Added a library with keyword and vector search, so answers can point to the source they came from.",
      "Fine-tuned with LoRA and set the tests before reading the results. The original model still answers in chat until a trained one proves better.",
    ],
    outcomes: [
      { value: "Offline", label: "the model, memory and library stay on one PC" },
      { value: "5.2M", label: "parameters in a GPT written and trained from scratch" },
    ],
    links: [],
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

/* `proof` is the work shown for each skill, best piece first. `in` is a project id
   from PROJECTS, or a product id from laxus-data.js; its picture comes from there.
   Only list work that really shows the skill. */
const SKILLS = [
  {
    name: "Agentic Engineering",
    desc: "Directing AI agents through system design, scoped implementation, testing and code review.",
    tools: ["Claude", "Codex", "LAXUS CMD"],
    icon: "layers",
    proof: [
      { in: "laxed-space", text: "Architecture and decision records behind the agents' work." },
      { in: "cmd", text: "Council runs Claude and Codex as one pipeline." },
      { in: "lab", text: "Integration tests on a real database check what the agents build." },
    ],
  },
  {
    name: "System & Database Architecture",
    desc: "Relational data models, constraints, migrations, API boundaries and access control.",
    tools: ["PostgreSQL", "SQL", "Express", "Fastify"],
    icon: "database",
    proof: [
      { in: "amarra", text: "Tamper-evident Postgres: SHA-256 dataset hashes and append-only audit logs." },
      { in: "eisss-crm", text: "Document approval kept separate from posting, with finance data limited by role." },
      { in: "laxed-space", text: "Role-based access control enforced on the server." },
      { in: "lab", text: "Database triggers keep saved revisions immutable." },
    ],
  },
  {
    name: "Back-End Engineering",
    desc: "Stateless services, careful money math, auditable data and tests that pin numbers down.",
    tools: ["Next.js", "Neon Postgres", "Vitest"],
    icon: "database",
    proof: [
      { in: "eisss-crm", text: "Tax and journals calculated on the server in whole centavos." },
      { in: "amarra", text: "A costing engine in integer cents, checked by golden-number tests." },
      { in: "laxed-space", text: "Account sync that recovers interrupted saves and skips delayed requests." },
    ],
  },
  {
    name: "Frontend Development",
    desc: "Offline-first, keyboard-friendly React apps.",
    tools: ["React", "Tailwind CSS", "Zustand", "Vite"],
    icon: "layers",
    proof: [
      { in: "eisss-website", text: "A technology showroom with category filters and search." },
      { in: "laxed-space", text: "Three views of one task list: Classic, Flow and Workload." },
      { in: "eisss-crm", text: "A read-only demo where reviewers switch roles and inspect the workflow." },
      { in: "hinigram", text: "A live dashboard with seat-level alerts and an event log." },
    ],
  },
  {
    name: "Embedded & Signal Processing",
    desc: "Sensing prototypes from ESP32 hardware to filtered signals.",
    tools: ["ESP32", "WiFi CSI", "Hampel", "FastICA", "Butterworth"],
    icon: "chip",
    proof: [
      { in: "hinigram", text: "Breathing read from WiFi signals on 4 ESP32 nodes, for up to 3 people at once." },
    ],
  },
  {
    name: "Programming Languages",
    desc: "Comfortable across typed, scripting and systems languages.",
    tools: ["Python", "Java", "JavaScript", "TypeScript", "C++", "HTML", "CSS"],
    icon: "code",
    proof: [
      { in: "hinigram", text: "A Python signal pipeline." },
      { in: "amarra", text: "A TypeScript costing engine." },
      { in: "laxed-space", text: "TypeScript on both the React and Express sides." },
      { in: "eisss-crm", text: "TypeScript with PostgreSQL." },
      { in: "eisss-website", text: "HTML, CSS and JavaScript." },
      { in: "cmd", text: "PowerShell 7 and TypeScript." },
    ],
  },
  {
    name: "CI/CD & Deployment",
    desc: "Automated lint, test and build pipelines with continuous deploys.",
    tools: ["GitHub Actions", "Vercel"],
    icon: "deploy",
    proof: [
      { in: "laxed-space", text: "GitHub Actions checks each change. Live at laxed.space." },
      { in: "eisss-website", text: "Live on GitHub Pages." },
    ],
  },
  {
    name: "Design & Presentation",
    desc: "Turning data and workflows into clear decks and dashboards.",
    tools: ["Notion", "Figma", "Canva", "TinkerCAD", "Fusion 360"],
    icon: "pen",
    proof: [
      { in: "pcpug-forum", text: "Philippine energy data turned into dashboards for the 30th PCPUG forum." },
      { in: "notion-relaunch", text: "Four company workflows mapped into Notion and presented company-wide." },
    ],
  },
];

/* Each entry is a chapter, shown in this order. `headline` is the line people should
   remember. With an `image` it becomes a large card; `photo: true` lets a real
   photograph fill the card. Without one it is set in type alone. `figure` adds a
   giant dot-matrix number, and `project` links to a case study in PROJECTS. */
const EXPERIENCE = [
  {
    headline: "Building software for EISSSI.",
    role: "Engineering Learnership · Back-End & Web Apps",
    org: "Energy Integrated Systems and Support Services Inc. (EISSSI) · Laguna",
    date: "Nov 2026 — Now",
    current: true,
    note: "Back-end and full-stack TypeScript (Next.js, Postgres) for integrated SaaS software and the company website.",
    image: "assets/projects/images/eisss-crm.jpg",
    alt: "The EISSS CRM demo dashboard.",
    project: "eisss-crm",
  },
  {
    figure: "3rd",
    headline: "of 18 international teams.",
    role: "3rd Place · LaSalle Port Innovation 2026",
    org: "International Hackathon — TISUR Industry Challenge",
    date: "Nov 2026",
    note: "Amarra, a port labour audit that traced USD 9,595 in shift wages.",
    image: "assets/projects/images/amarra.jpg",
    alt: "The Amarra port labour cost dashboard.",
    position: "right center",
    project: "amarra",
  },
  {
    headline: "Reading breath from WiFi.",
    role: "Participant · PJDSC ’26",
    org: "Public Health Analytics — Team Gengineers",
    date: "Sep 2026",
    note: "Hinigram, a prototype that follows the breathing of up to three people without touching them.",
    image: "assets/projects/images/hinigram.jpg",
    alt: "The Hinigram title screen: Hinigram reads breathing from Wi-Fi signals.",
    position: "center",
    project: "hinigram",
  },
  {
    headline: "Presenting to a room of power-plant engineers.",
    role: "Engineering Cadetship · Presenter & Designer",
    org: "Energy Integrated Systems and Support Services Inc. (EISSSI) · Laguna & Tarlac",
    date: "Jun — Aug 2026",
    note: "Built and presented the 30th PCPUG Technical Forum deck and the Notion re-launch briefing.",
    image: "assets/projects/images/pcpug-forum.jpg",
    alt: "The EISSS presentation on a large screen in front of a seated audience.",
    photo: true,
    project: "pcpug-forum",
  },
  {
    headline: "Idaho and Detroit.",
    role: "Invited Guest · Nuclear Engineering Symposium",
    org: "Curtiss-Wright · Idaho, USA | SAS Global & Airflow Sciences · Detroit, USA",
    date: "Jun 2026 · 3 days",
    note: "Joined site visits with Airflow Sciences and SAS Global and helped prepare EISSSI’s presentation on the Philippine energy industry.",
  },
  {
    headline: "Two US business trips.",
    role: "Intern · US Business Trips",
    org: "EISSSI with Curtiss-Wright & Airflow Sciences",
    date: "Jan 2025 · Jun 2026",
    note: "Recorded meeting minutes and handled flights, accommodation and transport for the delegation.",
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
    q: "How do you use AI in your work?",
    a: "As agentic engineering. I set the system design, database architecture and acceptance criteria, direct Claude and Codex through scoped implementation, then verify the result with tests and code review.",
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
const FEATURED = ["college-hub", "eisss-crm", "laxus-studio", "laxus-lab"];
let currentFilter = "all";

function projectCard(p, i) {
  const kind = p.category === "experiment" ? "Experiment" : "Case study";
  return `<article class="project${FEATURED.includes(p.id) ? " project--feature" : ""}" style="--i:${i};view-transition-name:p-${esc(p.id)}" data-reveal>
    <button class="project__hit" type="button" data-project="${esc(p.id)}" aria-label="Open ${esc(p.title)} case study"></button>
    <div class="project__art">
      <img src="${esc(p.image)}" alt="${esc(p.subtitle)}" loading="lazy" style="object-position:${esc(p.imagePosition || "center")}">
      <span class="project__index" aria-hidden="true">${pad2(PROJECTS.indexOf(p) + 1)}</span>
    </div>
    <div class="project__copy">
      <p class="project__meta"><span>${kind}</span><span>${esc(p.year)}</span></p>
      <h3>${esc(p.title)}</h3>
      <p class="project__sub">${esc(p.subtitle)}</p>
      <p class="project__caption">${esc(p.caption)}</p>
      <p class="project__tags">${p.tags.slice(0, 4).map(LxsTech.tag).join("")}</p>
      <span class="project__cta" aria-hidden="true">Read case study <i>↗</i></span>
    </div>
  </article>`;
}

function renderProjects(filter) {
  const list = PROJECTS.filter((p) => filter === "all" || p.category === filter);
  $("#projects").innerHTML = list.map(projectCard).join("");
  $("#projects-status").textContent = `${list.length} ${list.length === 1 ? "project" : "projects"} shown`;
  observeReveals($("#projects"));
}

function setFilter(button) {
  const filter = button.dataset.filter;
  if (filter === currentFilter) return;
  currentFilter = filter;
  $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  moveThumb(button.closest(".segmented"));
  ring?.setProjects(PROJECTS.filter((p) => filter === "all" || p.category === filter));
  if (currentView === "ring") {
    renderProjects(filter);
    return;
  }
  // Cards that stay morph to their new places; the others fade.
  if (document.startViewTransition && !still()) {
    document.documentElement.classList.add("is-filtering");
    const vt = document.startViewTransition(() => {
      renderProjects(filter);
      $$("#projects .project").forEach((el) => el.classList.add("is-in"));
    });
    vt.finished.finally(() => document.documentElement.classList.remove("is-filtering"));
  } else {
    renderProjects(filter);
  }
}

$('.segmented[aria-label="Filter projects"]').addEventListener("click", (e) => {
  const button = e.target.closest("[data-filter]");
  if (button) setFilter(button);
});

/* Case-study dialog */
const isFigure = (v) => /^[\d.,%$+≥≤~ –—-]+[a-z%]{0,3}$/i.test(v.replace(/^(USD|PHP)\s/, ""));
function openProject(id) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return;
  const kind = p.category === "experiment" ? "Experiment" : "Case study";
  $("#modal-content").innerHTML = `
    <div class="modal__bar">
      <p class="eyebrow">~/work/${esc(p.id)} · ${kind}</p>
      <button class="icon-btn" type="button" data-close aria-label="Close case study">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </div>
    <div class="modal__hero">
      <div>
        <h2 id="modal-title" data-scramble>${esc(p.title)}</h2>
        <p class="lead">${esc(p.subtitle)}</p>
        <p>${esc(p.summary)}</p>
      </div>
      <dl class="modal__facts">
        <div><dt>Role</dt><dd>${esc(p.role)}</dd></div>
        <div><dt>When</dt><dd>${esc(p.year)}</dd></div>
        <div><dt>Context</dt><dd>${esc(p.context)}</dd></div>
        ${p.team ? `<div><dt>Team</dt><dd>${esc(p.team)}</dd></div>` : ""}
      </dl>
    </div>
    <div class="modal__art"><img src="${esc(p.image)}" alt="${esc(p.subtitle)}"></div>
    <div class="modal__body">
      <section><p class="eyebrow">Problem</p><p>${esc(p.problem)}</p></section>
      <section><p class="eyebrow">Contribution &amp; decisions</p><ol class="steps">${p.process.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></section>
    </div>
    <p class="eyebrow">Outcome</p>
    <div class="outcomes">${p.outcomes
      .map((o) => `<div class="outcome"><strong class="${isFigure(o.value) ? "dot-figure dot-figure--sm" : ""}">${esc(o.value)}</strong><span>${esc(o.label)}</span></div>`)
      .join("")}</div>
    <p class="project__tags project__tags--all">${p.tags.map(LxsTech.tag).join("")}</p>
    ${p.links.length ? `<div class="actions">${p.links.map((l) => `<a class="btn ${l === p.links[0] ? "btn--primary" : ""}" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} <span aria-hidden="true">↗</span></a>`).join("")}</div>` : ""}`;
  const modal = $("#project-modal");
  modal.showModal();
  modal.scrollTop = 0;
  $$("[data-scramble]", modal).forEach((el) => scramble(el, { delay: 120 }));
}
$("#projects").addEventListener("click", (e) => {
  const hit = e.target.closest("[data-project]");
  if (hit) openProject(hit.dataset.project);
});

/* ==========================================================================
   Experience and capabilities
   ========================================================================== */
function renderExperience() {
  window.LxsJourney?.mount($("#journey"), EXPERIENCE, { projects: PROJECTS, onOpen: openProject });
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
   Dialogs, contact drawer and form
   ========================================================================== */
$$("dialog").forEach((dialog) =>
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
  }),
);

const drawer = $("#drawer");
$$("[data-open-drawer]").forEach((btn) =>
  btn.addEventListener("click", () => {
    drawer.showModal();
    requestAnimationFrame(() => moveThumb($(".segmented", drawer)));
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
  moveThumb(tab.closest(".segmented"));
}
tabs.forEach((tab) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const next = tabs[(tabs.indexOf(tab) + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    next.focus();
    selectTab(next);
  });
});

const form = $("#pane-message");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const name = data.get("name").trim();
  const email = data.get("email").trim();
  const message = data.get("message").trim();
  const err = $("#form-error");
  if (!name || !message || !email || !form.elements.email.checkValidity()) {
    err.hidden = false;
    return;
  }
  err.hidden = true;
  const subject = encodeURIComponent(`Portfolio message from ${name}`);
  const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  form.reset();
  drawer.close();
  toast("Opening your email app…");
});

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
  thumb.style.transform = `translateX(${on.offsetLeft}px)`;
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

const sections = $$("main > section, main > .intro > section");
const mast = $(".mast");
function updateNav(force = false) {
  let current = null;
  for (const section of sections) if (section.getBoundingClientRect().top <= innerHeight * 0.4) current = section;
  if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
  const id = current && current.id !== "overview" ? current.id : null;
  // The launch stays put while the profile slides over it, so the profile's edge is what counts.
  const cover = $("#profile").getBoundingClientRect().top;
  const over = cover > 72 ? "launch" : "page";
  if (mast.dataset.over !== over) mast.dataset.over = over;
  document.body.classList.toggle("is-past-launch", cover < innerHeight * 0.5);
  if (!force && navAt === id) return; // everything is measured above and written below, once per section
  navAt = id;
  for (const [navSel, markSel] of [[".nav", ".nav__marker"], [".dock", ".dock__marker"]]) {
    const nav = $(navSel);
    let active = null;
    $$("a", nav).forEach((a) => {
      const on = id && a.hash === `#${id}`;
      if (on) {
        a.setAttribute("aria-current", "location");
        active = a;
      } else a.removeAttribute("aria-current");
    });
    placeMarker(nav, $(markSel, nav), active);
  }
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
function tickClocks() {
  const now = new Date();
  const [h, m, s] = manila.format(now).split(":");
  $$("[data-clock]").forEach((el) => {
    const secs = el.hasAttribute("data-seconds");
    el.setAttribute("aria-label", `${spoken.format(now)} in Biñan, Laguna`);
    el.innerHTML = `<span aria-hidden="true">${h}</span><span class="dot-colon blink" aria-hidden="true"></span><span aria-hidden="true">${m}</span>${
      secs ? `<span class="dot-colon" aria-hidden="true"></span><span aria-hidden="true">${s}</span>` : ""
    }`;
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
  $$("[data-scramble]", el).forEach((s, i) => scramble(s, { delay: 140 + i * 120 }));
  if (el.matches("[data-scramble]")) scramble(el, { delay: 140 });
  $$(".dot-figure:not(:has([data-clock]))", el).forEach((f) => scramble(f, { delay: 220, step: 60, pool: DIGITS }));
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
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      )
    : null;
function observeReveals(root = document) {
  $$("[data-reveal]:not(.is-in)", root).forEach((el, i) => {
    if (!el.style.getPropertyValue("--i")) el.style.setProperty("--i", String(i % 6));
    $$("[data-scramble]", el).forEach(prepareScramble);
    $$(".dot-figure:not(:has([data-clock]))", el).forEach(prepareScramble);
    if (revealObserver && !still()) revealObserver.observe(el);
    else arrive(el);
  });
}

/* ==========================================================================
   A light that follows the pointer over tiles and project cards
   ========================================================================== */
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let last = null;
  let frame = 0;
  let ev = null;
  addEventListener(
    "pointermove",
    (e) => {
      ev = e;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const card = ev.target.closest?.(".tile, .project") ?? null;
        if (last && last !== card) last.classList.remove("is-lit");
        last = card;
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${ev.clientX - r.left}px`);
        card.style.setProperty("--my", `${ev.clientY - r.top}px`);
        card.classList.add("is-lit");
      });
    },
    { passive: true },
  );
}

/* ==========================================================================
   The ring and the overview: two ways to look at the same projects
   ========================================================================== */
const work = $("#work");
let ring = null;
let pip = null;
let currentView = "ring";
try {
  currentView = localStorage.getItem("lxs.work-view") === "grid" ? "grid" : "ring";
} catch {}

function setView(view, { focus = false } = {}) {
  currentView = view;
  try {
    localStorage.setItem("lxs.work-view", view);
  } catch {}
  $$("[data-view-btn]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.viewBtn === view)));
  moveThumb($('.segmented[aria-label="View"]'));
  const swap = () => {
    work.dataset.view = view;
    if (view === "grid") {
      $$("#projects .project").forEach((el) => el.classList.remove("is-in"));
      observeReveals($("#projects"));
    } else ring?.refresh();
  };
  if (document.startViewTransition && !still()) document.startViewTransition(swap);
  else swap();
  if (focus && view === "ring") $(".ring__stage").focus({ preventScroll: true });
}
$('.segmented[aria-label="View"]').addEventListener("click", (e) => {
  const b = e.target.closest("[data-view-btn]");
  if (b && b.dataset.viewBtn !== currentView) setView(b.dataset.viewBtn);
});

function showRingProject(p, i, total) {
  if (!p) return;
  $("[data-ring-index]").textContent = pad2(PROJECTS.indexOf(p) + 1);
  $("[data-ring-total]").textContent = `/ ${pad2(PROJECTS.length)}`;
  $("[data-ring-kind]").textContent = p.category === "experiment" ? "Experiment" : "Case study";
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
$('[data-count-projects]').textContent = pad2(PROJECTS.length);
renderProjects("all");
renderSkills();
renderExperience();
renderFaq();
$("#year").textContent = new Date().getFullYear();
observeReveals();
$$(".segmented").forEach(moveThumb);
updateNav(true);

// The launch screen: the field, the signature decoding, and the action holding focus.
const launch = $("#overview");
const fieldCtl = window.LxsField?.mount(launch);

/* The hand-off from the launch to the profile. The launch is sticky; as the
   profile rises over it, the launch content drifts up and dissolves and the
   field dims. --p runs from 0 (launch in full) to 1 (covered). Only opacity,
   transform and filter change, so the browser composites it on the GPU. */
{
  let frame = 0;
  let covered = false;
  let was = -1;
  const update = () => {
    frame = 0;
    const p = Math.min(1, Math.max(0, scrollY / Math.max(1, launch.offsetHeight)));
    if (p === was) return;
    was = p;
    launch.style.setProperty("--p", p.toFixed(4));
    const now = p > 0.995;
    if (now !== covered) {
      covered = now;
      launch.dataset.covered = now ? "1" : "0";
      if (!now) fieldCtl?.wake?.();
    }
  };
  addEventListener("scroll", () => frame || (frame = requestAnimationFrame(update)), { passive: true });
  addEventListener("resize", update);
  update();
}
pip = window.LxsPengwy?.mount($(".ring__floor")) ?? null;
ring =
  window.LxsRing?.mount($("#ring"), PROJECTS, {
    onOpen: (p) => openProject(p.id),
    onChange: showRingProject,
    onSpin: (v) => pip?.spin(v),
  }) ?? null;
$('[data-ring="prev"]').addEventListener("click", () => ring?.prev());
$('[data-ring="next"]').addEventListener("click", () => ring?.next());
$('[data-ring="open"]').addEventListener("click", () => ring && openProject(ring.current().id));
setView(currentView);
$$(".launch [data-scramble]").forEach((el, i) => scramble(el, { delay: 380 + i * 260, step: 34 }));
if (!location.hash) $("[data-launch-action]").focus({ preventScroll: true });
document.fonts?.ready.then(() => {
  $$(".segmented").forEach(moveThumb);
  updateNav(true);
});

/* LAXUS product showcases open the same case studies as the work section. */
addEventListener("lx:open-project", (e) => openProject(e.detail));
