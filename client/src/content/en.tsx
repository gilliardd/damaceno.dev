import type { Conteudo } from "./pt";

/** Site em inglês. Mesmas chaves de pt.tsx. */
export const en: Conteudo = {
  nav: {
    rotulo: "Main",
    inicio: "damaceno.dev, home",
    idiomas: "Language",
    redes: "Social media",
    seguranca: "Security",
    projetos: "Projects",
    arquitetura: "Architecture",
    experiencia: "Experience",
    stack: "Stack",
    aprendendo: "Learning",
    contato: "Contact",
  },

  hero: {
    lead: "I build the product, the API, the app and the server it all runs on. And I audit the code before it reaches production, mine and other people's.",
    verSeguranca: "See security",
    verProjetos: "See projects",
    verArquitetura: "See architecture",
    cargo: "Senior full-stack developer and tech lead",
  },

  seguranca: {
    rotulo: "01 — Security",
    titulo: "Active defense from code to kernel.",
    texto:
      "I don't treat security as a checklist after deploy. I design the architecture to resist and react: closed perimeter, isolated internal network, code audited before it ships and active defense monitoring processes and behavior in production.",
    cardRotulo: "4-layer defense architecture",
    dica: "Select a layer",
    grupo: "Defense layers",
    camadas: [
      {
        nome: "Perimeter & Network",
        desc: "Reduce the attack surface before the first packet reaches the application. Public traffic filtered at the edge, admin access only through a private mesh and physical separation of roles per server.",
        tags: ["Cloudflare + WAF", "Tailscale mesh", "CSF / nftables", "Isolated VPS (DB / API / Front)"],
        fluxo: "internet -> Cloudflare -> reverse proxy -> Tailscale private network -> isolated services",
      },
      {
        nome: "Code & Application",
        desc: "Authorization resolved on the server on every route. Multi-tenant scope taken from the session, sensitive data encrypted with a blind index for search and automated scanning before merge.",
        tags: ["Multi-tenant RBAC", "2FA (TOTP / OTP)", "PII encryption + blind index", "CI/CD audit"],
        fluxo: "request -> JWT + scope in session -> route validation -> tenant-filtered query",
      },
      {
        nome: "Runtime & Detection",
        desc: "Continuous visibility into what runs in production. Syscalls and processes watched in real time by Falco, edge alerts in CrowdSec and incremental reading of JSONL trails without noise.",
        tags: ["Falco (kernel/runtime)", "CrowdSec", "JSONL delta reading", "Per-host correlation"],
        fluxo: "anomalous syscall -> Falco -> runtime.jsonl + audit.jsonl -> incremental correlation",
      },
      {
        nome: "Active Containment",
        desc: "React in seconds without blindly taking the operation down. Immediate blocking of the source in nftables/Cloudflare, controlled suspension of the suspicious process (SIGSTOP) for forensics and correlated alerts.",
        tags: ["nftables / Cloudflare blocking", "Forensic SIGSTOP", "Deterministic response", "Triage with guardrails"],
        fluxo: "confirmed event -> edge ban + SIGSTOP on the process -> forensic collection -> alert to the operator",
      },
    ],
    rodape: "Live operation on 14+ nodes",
    abrirSoc: "Open Íris Defesa simulator (SOC) ↗",
    construo: {
      rotulo: "What I build",
      itens: [
        "Real-time active defense correlating Falco, CrowdSec, nftables and Cloudflare",
        "Network and infrastructure isolation (Tailscale mesh, separate VPS for database, API and front end)",
        "API security audits with real hypothesis validation, no false positives",
        "Multi-tenant permissions, 2FA (TOTP/OTP), PII encryption and blind index",
        "CI/CD pipelines with security scanning before merging into the main branch",
      ],
    },
    principios: {
      rotulo: "Principles I follow",
      itens: [
        "Defense in depth: if the perimeter fails, the application and the runtime hold",
        "Identity and scope always resolved on the server — never trusted to the client",
        "A route without explicit permission denies by default; nothing stays open by oversight",
        "Surgical, verifiable containment in production; offensive testing only on an isolated copy",
      ],
    },
  },

  projetos: {
    rotulo: "02 — Projects",
    titulo: "From business model to deploy.",
    texto: "My own products and tools I built from scratch — architecture, code, infrastructure and operations.",
    assistir: "▶ Watch demo",
    emBreve: "Demo coming soon",
    log: {
      tag: "Own product",
      tipo: "Delivery marketplace for mid-sized cities",
      texto:
        "Core API, courier and business apps, admin panel and management dashboard. Includes a dynamic pricing engine on a sliding window with hysteresis and cooldown that looks for more couriers before raising the price.",
      stack: "Node.js, TypeScript, PostgreSQL, Redis, Flutter",
    },
    move: {
      tag: "Own product",
      tipo: "Ride-hailing app",
      texto: "00Labs' mobility vertical, built on the 00log foundation, with its own database, dispatch and infrastructure.",
      stack: "Node.js, TypeScript, PostgreSQL, Flutter",
    },
    shield: {
      tag: "Own product · 00Labs",
      tipo: "Automated pentest for people who code with AI",
      texto:
        "Connects to the repository and audits the code in levels of depth. At the highest level, it spins up an isolated copy of the system with a test database and validates each hypothesis in a real environment, instead of just pointing at suspicions.",
      niveis: [
        { rotulo: "Level 1", nome: "First scan", texto: "Typical flaws of AI-generated code." },
        { rotulo: "Level 2", nome: "Full scan", texto: "Every route and role in the system." },
        { rotulo: "Level 3", nome: "Deep scan", texto: "Subtle business-logic flaws." },
        { rotulo: "Level 4", nome: "Real validation", texto: "Isolated copy of the system, every hypothesis tested." },
      ],
      stack: "Node.js, Docker, Automated Auditing",
    },
    docs: {
      tag: "Tool",
      tipo: "Versioned code documentation plugin",
      texto:
        "Generates and maintains the technical documentation alongside the repository so any AI assistant can read it before touching the code. I built it because I couldn't find anything like it.",
      stack: "Works with any AI",
    },
    agenda: {
      tag: "Automation",
      nome: "AI Scheduling",
      tipo: "Automated customer service and scheduling",
      texto: "An assistant that talks to the customer, checks availability in real time and books the slot with no human intervention.",
    },
  },

  arquitetura: {
    rotulo: "03 — Architecture",
    titulo: "Living systems, not just slides.",
    texto:
      "Interactive maps of the architectures I design and run in production. Each simulator opens on demand with step-by-step flows and a technical inspector.",
    abrir: "Open simulator",
    bloco1: "Engineering, Infrastructure & Security",
    bloco1Nota: "3 independent simulators",
    defesa: {
      rotulo: "SOC · Runtime",
      tag: "6 layers",
      nome: "Íris Defesa",
      texto: (
        <>
          100% deterministic containment (<span className="mono">SIGSTOP</span> / locks), incremental JSONL reading, anti-noise filters, per-host correlation and LLM triage with guardrails across 14+ Tailscale nodes.
        </>
      ),
    },
    micro: {
      rotulo: "Microservices",
      tag: "8 isolated DBs",
      nome: "Visiun API",
      texto:
        "Strangler Fig extraction with Reverse Proxy, Payment Hub (Asaas/Revolut), Fines (Beemon), Outbox with no P2028 timeout, Redis/BullMQ and sub-millisecond live session.",
    },
    dev: {
      rotulo: "Multi-Agent",
      tag: "8 stages",
      nome: "Autonomous Dev Pipeline",
      texto:
        "Full flow from request to deploy: Atlas → Apolo (@cto) → Orca bots (Ghost, Pixel, Orbit) → Reviewer → QA → Shield → Íris (DevOps), with a simulated rework loop.",
    },
    bloco2: "Separate front · Marketing Operation",
    bloco2Nota: "Pipeline isolated from engineering",
    mkt: {
      rotulo: "Creatives & Media",
      tag: "7 stages · 74 skills",
      nome: "Autonomous Marketing Pipeline",
      texto:
        "Independent operation led by Atena (@cmo): briefing and casting → Copy → approval and cost gate → Static / UGC Video production → CMO QA → Media Hub → performance lab in a loop.",
    },
  },

  claro: {
    rotulo: "How I work",
    a: "I build end to end. ",
    b: "And then I try to break what I built.",
  },

  experiencia: {
    rotulo: "04 — Experience",
    imprimir: "Print résumé",
    titulo: "Where I did it.",
    atalho: "Explore the Visiun microservices map ↗",
    itens: [
      {
        quando: "2024 to present",
        nome: "00Labs",
        cargo: "Founder and technical lead",
        texto:
          "Own products: 00log, 00move, Shield and docs-kit. Infrastructure on separate VPS, active defense with Falco/CrowdSec/nftables, CI/CD with GitHub Actions and self-hosted runners, staging and production with branch-based deploys.",
        tags: ["00log", "00move", "Shield", "docs-kit", "Íris Defesa"],
        atalho: false,
      },
      {
        quando: "11/2024 to 12/2026",
        nome: "Informind — contractor for LocAgora",
        cargo: "Senior full-stack developer and tech lead",
        texto:
          "Technical leadership of the Visiun ERP and CRM used by the largest motorcycle rental company in Brazil (~1,200+ franchises, 15,000+ motorcycles, 17,000+ contracts). I completed the ERP, migrated the database from Supabase to dedicated PostgreSQL, designed the multi-tenant permission model, ran the API security audit, cut memory usage in production and led the expansion to Portugal and Spain. Directly for LocAgora, I built the Flutter app published on Google Play and the App Store, and created and rolled out the CRM and the financial system integrated with the Omie ERP.",
        tags: ["Visiun Platform", "LocAgora App (iOS/Android)", "CRM & Finance (Omie)", "PostgreSQL Migration", "Portugal & Spain Expansion"],
        atalho: true,
      },
      {
        quando: "01/2023 to 10/2024",
        nome: "Social Distribuidora",
        cargo: "Full-stack developer",
        texto:
          "B2B auto parts sales app with offline-first operation and catalog sync, a WMS used at scale to manage the warehouses, and a rewrite of the legacy PHP API to the monorepo's REST standard.",
        tags: ["B2B Sales Force App", "WMS", "REST API Rewrite"],
        atalho: false,
      },
      {
        quando: "2020 to 2023",
        nome: "Yoolo",
        cargo: "Founder and technical lead",
        texto:
          "Delivery app for small inland cities. I validated the thesis and the market, but the platform never became profitable and I shut the operation down. I came out of it with five accelerator programs and a lot of learning.",
        tags: [],
        atalho: false,
      },
      {
        quando: "2015 to 2019",
        nome: "Transition to software development",
        cargo: "Career change",
        texto:
          "I left IT support for software development. I saw that was where the market offered more opportunity and went after it.",
        tags: [],
        atalho: false,
      },
      {
        quando: "Age 18 to 2015",
        nome: "IT technician and instructor",
        cargo: "",
        texto:
          "I worked at several companies as an IT technician. I started with computer and printer maintenance, moved on to servers and networks and then to Linux and firewalls. I also taught at training schools: basic computing, basic and advanced Excel, graphic design and computer assembly and maintenance.",
        tags: [],
        atalho: false,
      },
    ],
  },

  stack: {
    rotulo: "05 — Stack",
    titulo: "What I work with.",
    itens: [
      {
        dt: "Security & Defense",
        dd: "Falco (runtime), CrowdSec, nftables, CSF firewall, Cloudflare WAF, Tailscale mesh, API audits, multi-tenant RBAC, 2FA (TOTP/OTP), PII encryption, blind index, API and Linux hardening",
      },
      { dt: "Backend", dd: "Node.js, TypeScript, NestJS, Fastify, Express, REST, WebSocket (Socket.IO), Prisma, Redis, BullMQ, PHP" },
      { dt: "Front end & mobile", dd: "React, Next.js, Flutter (Android and iOS), PWA" },
      { dt: "Database", dd: "PostgreSQL (modeling, tuning, replication, CTE, materialized views), Supabase, SQL" },
      {
        dt: "Infra & DevOps",
        dd: "Linux (Ubuntu/AlmaLinux), VPS, Apache and Nginx as reverse proxy, load balancer, PM2, Docker, GitHub Actions (self-hosted runners), Let's Encrypt, AWS, Google Cloud",
      },
      {
        dt: "Integrations",
        dd: "Payment providers (Asaas, Revolut), Omie, digital signature (PlugSign), tax invoicing (PlugNotas), CPF and traffic fine lookup (Beemon), WhatsApp (Baileys, Evolution API, official API), Firebase",
      },
      { dt: "Automation & AI", dd: "Self-hosted agents, multi-agent orchestration, Claude Code, Cursor, Codex, LLM integration, n8n" },
    ],
  },

  aprendendo: {
    rotulo: "06 — Learning",
    titulo: "What I'm learning.",
    itens: [
      { rotulo: "01 · Languages", nome: "English and Spanish for conversation and technical use", texto: "Private tutor (superProf.com.br)" },
      { rotulo: "02 · Offense & Defense", nome: "Advanced security", texto: "Hack The Box — International reference" },
      { rotulo: "03 · Cloud", nome: "AWS certifications", texto: "Cantrill — International reference" },
      { rotulo: "04 · Infra & Containers", nome: "Assorted training", texto: "LINUXtips — Brazilian reference" },
    ],
    graduacao: "Undergraduate degrees",
    cursos: [
      { dt: "Data Science", dd: "Uninter — Graduating in 2029" },
      { dt: "Economics", dd: "Uninter — Graduating in 2030" },
    ],
  },

  contato: {
    rotulo: "07 — Contact",
    chamadaA: "I take on contract (B2B) work in development, technical leadership and security auditing.",
    chamadaB: "Drop me a line and let's talk.",
    copiar: "Copy email",
    copiado: "Email copied: ",
  },

  modal: {
    demonstracao: "Demo",
    arquitetura: "Architecture",
    fecharVideo: "Close video",
    fecharMapa: "Close simulator",
  },

  demos: {
    log: { title: "00log — Delivery marketplace", sub: "Node.js · TypeScript · PostgreSQL · Redis · Flutter" },
    move: { title: "00move — Ride-hailing app", sub: "Node.js · TypeScript · PostgreSQL · Flutter" },
    shield: { title: "Shield — Automated pentest", sub: "Node.js · Docker · Automated Auditing" },
    docs: { title: "docs-kit — Versioned code documentation", sub: "Works with any AI" },
    agendamento: { title: "AI Scheduling", sub: "Automated customer service and scheduling" },
  },

  mapas: {
    defesa: "Íris Defesa — SOC Architecture",
    microservicos: "Visiun API — Microservices Map",
    dev: "Autonomous Dev Pipeline · 00Labs",
    mkt: "Autonomous Marketing Pipeline · 00Labs",
  },

  naoEncontrada: {
    rotulo: "Error 404",
    titulo: "Page not found.",
    voltar: "Back to home",
  },
};
