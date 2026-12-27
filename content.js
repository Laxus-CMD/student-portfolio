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

/* The timeline, newest first. `current: true` swaps the check for a clock and
   `project` links to a case study in PROJECTS. An entry with an `image` also puts
   that picture, with its `caption`, under the heading: `wide` gives it the full
   column, and `photo` marks a real photograph, the only kind shown on phones. */
const EXPERIENCE = [
  {
    role: "Engineering Learnership · Back-End & Web Apps",
    org: "Energy Integrated Systems and Support Services Inc. (EISSSI) · Laguna",
    date: "Nov 2026 — Now",
    current: true,
    note: "Back-end and full-stack TypeScript (Next.js, Postgres) for integrated SaaS software and the company website.",
    image: "assets/projects/images/eisss-crm.jpg",
    alt: "The EISSS CRM demo dashboard.",
    caption: "EISSS CRM, demo data",
    wide: true,
    project: "eisss-crm",
  },
  {
    role: "3rd Place · LaSalle Port Innovation 2026",
    org: "International Hackathon — TISUR Industry Challenge",
    date: "Nov 2026",
    note: "Amarra, a port labour audit that traced USD 9,595 in shift wages.",
    image: "assets/projects/images/amarra.jpg",
    alt: "The Amarra port labour cost dashboard.",
    caption: "Amarra",
    position: "right center",
    project: "amarra",
  },
  {
    role: "Participant · PJDSC ’26",
    org: "Public Health Analytics — Team Gengineers",
    date: "Sep 2026",
    note: "Hinigram, a prototype that follows the breathing of up to three people without touching them.",
    image: "assets/projects/images/hinigram.jpg",
    alt: "The Hinigram title screen: Hinigram reads breathing from Wi-Fi signals.",
    caption: "Hinigram",
    position: "center",
    project: "hinigram",
  },
  {
    role: "Engineering Cadetship · Presenter & Designer",
    org: "Energy Integrated Systems and Support Services Inc. (EISSSI) · Laguna & Tarlac",
    date: "Jun — Aug 2026",
    note: "Built and presented the 30th PCPUG Technical Forum deck and the Notion re-launch briefing.",
    image: "assets/projects/images/pcpug-forum.jpg",
    alt: "The EISSS presentation on a large screen in front of a seated audience.",
    caption: "30th PCPUG Technical Forum",
    position: "center",
    wide: true,
    photo: true,
    project: "pcpug-forum",
  },
  {
    role: "Invited Guest · Nuclear Engineering Symposium",
    org: "Curtiss-Wright · Idaho, USA | SAS Global & Airflow Sciences · Detroit, USA",
    date: "Jun 2026 · 3 days",
    note: "Joined site visits with Airflow Sciences and SAS Global and helped prepare EISSSI’s presentation on the Philippine energy industry.",
  },
  {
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
    a: "My code is on GitHub at github.com/Laxus-CMD. Open the Laxed Space or EISSS Website case study in Selected work for a link to the live site.",
  },
  {
    q: "What’s the best way to reach you?",
    a: "Send a quick message from this panel, or email Leoandrei0222@gmail.com directly.",
  },
];
