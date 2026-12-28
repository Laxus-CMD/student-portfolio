/* ==========================================================================
   LAXUS: the product line, as data.

   The LAXUS section is drawn from this file alone. To add a product, an agent
   or a whole new generation, add an entry here: the showroom, the council,
   the ecosystem diagram and the counts all follow. Nothing in index.html or
   laxus.js needs to change.
   ========================================================================== */
window.LAXUS = {
  name: "LAXUS",
  line: "Unified Systems",
  statement:
    "An independent product line of software solutions, AI systems and embedded technologies, built to simplify complexity through integrated systems and process engineering.",
  philosophy: ["Different identities.", "Distinct capabilities.", "Unified purpose."],
  principle: ["Don't just build products.", "Build the systems that build products."],

  latin: {
    word: "laxus",
    say: "/ˈlak.sus/",
    forms: "laxus, laxa, laxum",
    part: "adjective · Latin",
    senses: ["wide, spacious, roomy", "loose, slack, unbound", "relaxed, at ease, free"],
    gloss: "Complexity, given room.",
  },

  /* Products. `media` is either a real screenshot or the product's own terminal.
     `wip: true` marks one still being built: it is counted and drawn as in progress. */
  products: [
    {
      code: "LXS-P-001",
      id: "laxed-space",
      name: "Laxed Space",
      kind: "Academic management platform",
      status: "Live",
      summary: "An integrated academic management platform designed to simplify everyday college life.",
      points: [
        "Canvas deadlines, classes and exams on one calendar",
        "One task list, three views: Classic, Flow and Workload",
        "Focus Space sessions and a what-if grade calculator",
      ],
      stack: ["React 19", "TypeScript", "Express", "PostgreSQL"],
      media: { type: "image", src: "assets/projects/images/college-hub.webp", position: "left top", alt: "The Laxed Space overview: study mode, open tasks, term GPA by course and a Pomodoro timer." },
      link: { label: "Visit laxed.space", href: "https://laxed.space/" },
      project: "college-hub",
    },
    {
      code: "LXS-P-002",
      id: "cmd",
      name: "CMD",
      kind: "Agentic engineering command center",
      status: "v1.0.0",
      summary:
        "An agentic engineering command center designed to orchestrate AI agents, development workflows, code reviews, project governance and software lifecycle management.",
      points: [
        "One shell for Windows Terminal and PowerShell, with live system telemetry",
        "Council runs the Generation I agents as one pipeline",
        "Backups, rollbacks, health checks and project jump lists built in",
      ],
      stack: ["PowerShell 7", "TypeScript", "Node.js", "Vitest"],
      media: { type: "terminal" },
    },
    {
      code: "LXS-P-004",
      id: "studio",
      name: "Studio",
      kind: "Collaborative engineering workspace",
      status: "Work in progress",
      wip: true,
      summary: "A collaborative engineering workspace that takes an idea from concept to validated prototype in one place.",
      points: [
        "System canvas, engineering notebook and research library in one project",
        "Requirements traced to designs and tests, with stage gates that check the record",
        "Risk analysis and engineering reports built from live project data",
      ],
      stack: ["React 19", "TypeScript", "React Flow", "Node.js"],
      media: { type: "image", src: "assets/projects/images/laxus-studio.webp", position: "left top", alt: "The LAXUS Studio demo portfolio: active projects, open deliverables, a stage pipeline and project cards with their progress." },
      project: "laxus-studio",
    },
    {
      code: "LXS-P-005",
      id: "lab",
      name: "Lab",
      kind: "Version control for physical builds",
      status: "Work in progress",
      wip: true,
      summary:
        "A version-controlled workspace for mechanical, electrical and firmware projects: what changed, what went into each build, and what happened when it was tested.",
      points: [
        "Immutable revisions that branch and compare, file by file",
        "CAD, PCB, firmware and print settings kept together for every build",
        "Print and test results logged against the revision that earned them",
      ],
      stack: ["React 19", "TypeScript", "Fastify", "PostgreSQL", "S3"],
      media: { type: "image", src: "assets/projects/images/laxus-lab.webp", position: "left top", alt: "A LAXUS Lab demo project: a revision tree for a printed pegboard shelf, its recommended build and the files that changed." },
      project: "laxus-lab",
    },
  ],

  /* How the line is engineered. `proof` names the product where each practice can be seen. */
  method: {
    title: "How it is engineered.",
    lead: "I practise agentic engineering with Claude and Codex. I set the architecture, the data model and the acceptance criteria. The agents implement within them, and their work goes through tests and review before it ships.",
    tools: [
      { name: "Claude", use: "Architecture, planning, implementation" },
      { name: "Codex", use: "Implementation, refactoring, fixes" },
    ],
    steps: [
      { name: "System design", text: "Service boundaries, interfaces and trade-offs are settled first, and the decisions are written down.", proof: "Laxed Space · architecture and decision records" },
      { name: "Database architecture", text: "Relational PostgreSQL schemas with foreign keys, check constraints, indexes and versioned migrations.", proof: "Lab · triggers keep saved revisions immutable" },
      { name: "Agent orchestration", text: "Work is split into scoped tasks, with separate architect, implementer and reviewer roles.", proof: "CMD · Council runs Claude and Codex in one pipeline" },
      { name: "Security", text: "Permissions are enforced on the server, backed by sessions, input validation and rate limits.", proof: "Laxed Space · role-based access control" },
      { name: "Verification", text: "Automated tests cover contracts, permissions, concurrency and persistence.", proof: "Lab · integration tests on a real database" },
      { name: "Delivery", text: "Continuous integration checks each change. Releases are versioned, with a changelog.", proof: "Laxed Space · GitHub Actions" },
    ],
  },

  /* Slots held for what comes next. They show as reserved, never as finished work. */
  reserved: [{ code: "LXS-P-003", name: "Embedded", kind: "Embedded technologies" }],

  generations: [
    {
      id: "I",
      name: "The LAXUS Engineering Council",
      note: "Specialized engineering roles that run inside LAXUS | CMD. Each one directs existing AI models to a single discipline: they are not independently trained models.",
      next: { code: "LXS-F-005", label: "Generation II" },
      /* Listed in the order work flows through them. */
      agents: [
        {
          code: "LXS-F-001",
          name: "PRIME",
          role: "ARA",
          roleName: "Architecture Review Agent",
          stage: "Design",
          accent: "#b9c6ff",
          mandate: "Architectural integrity, technical design validation and risk assessment.",
          duties: [
            "Reviews the design before a line is written",
            "Holds every change to the system's architecture",
            "Names each risk, its reach and the cost of waiting",
          ],
          capabilities: ["Design review", "Dependency mapping", "Risk assessment", "Implementation plans"],
          sigil: "prime",
        },
        {
          code: "LXS-F-004",
          name: "BARBATOS",
          role: "BLD",
          roleName: "Builder Agent",
          stage: "Build",
          accent: "#8fd6a4",
          mandate: "Software implementation, feature development and technical execution.",
          duties: [
            "Turns PRIME's plan into working software",
            "Writes the tests alongside the feature",
            "Fixes what VIDAR sends back, then hands it over again",
          ],
          capabilities: ["Implementation", "Refactoring", "Test authoring", "Fix cycles"],
          sigil: "barbatos",
        },
        {
          code: "LXS-F-003",
          name: "VIDAR",
          role: "CRA",
          roleName: "Code Review Agent",
          stage: "Verify",
          accent: "#ff8a7a",
          mandate: "Code quality, security, reliability and independent verification.",
          duties: [
            "Reviews every change without having written it",
            "Checks security, reliability and the tests themselves",
            "Blocks the release until the findings are fixed",
          ],
          capabilities: ["Code review", "Security review", "Verification", "Findings triage"],
          sigil: "vidar",
        },
        {
          code: "LXS-F-002",
          name: "AEON",
          role: "VLM",
          roleName: "Version Lifecycle Management",
          stage: "Release",
          accent: "#f0cc7e",
          mandate: "Version control, release management and development continuity.",
          duties: [
            "Branches, versions and tags every release",
            "Writes the changelog and the pull request",
            "Keeps a way back: backups and rollbacks",
          ],
          capabilities: ["Branching", "Semantic versions", "Release notes", "Rollback"],
          sigil: "aeon",
        },
      ],
    },
  ],
};
