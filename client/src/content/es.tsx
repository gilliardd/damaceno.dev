import type { Conteudo } from "./pt";

/** Site em espanhol. Mesmas chaves de pt.tsx. */
export const es: Conteudo = {
  nav: {
    rotulo: "Principal",
    inicio: "damaceno.dev, inicio",
    idiomas: "Idioma",
    redes: "Redes sociales",
    seguranca: "Seguridad",
    projetos: "Proyectos",
    arquitetura: "Arquitectura",
    experiencia: "Experiencia",
    stack: "Stack",
    aprendendo: "Aprendiendo",
    contato: "Contacto",
  },

  hero: {
    lead: "Hago el producto, la API, la app y el servidor donde todo corre. Y audito el código antes de que llegue a producción, el mío y el de otros.",
    verSeguranca: "Ver seguridad",
    verProjetos: "Ver proyectos",
    verArquitetura: "Ver arquitectura",
    cargo: "Desarrollador full-stack sénior y líder técnico",
  },

  seguranca: {
    rotulo: "01 — Seguridad",
    titulo: "Defensa activa del código al kernel.",
    texto:
      "No trato la seguridad como un checklist después del deploy. Diseño la arquitectura para resistir y reaccionar: perímetro cerrado, red interna aislada, código auditado antes de subir y defensa activa monitoreando procesos y comportamiento en producción.",
    cardRotulo: "Arquitectura de defensa en 4 capas",
    dica: "Selecciona una capa",
    grupo: "Capas de defensa",
    camadas: [
      {
        nome: "Perímetro & Red",
        desc: "Reducir la superficie de ataque antes de que el primer paquete llegue a la aplicación. Tráfico público filtrado en el borde, acceso administrativo solo por malla privada y separación física de roles por servidor.",
        tags: ["Cloudflare + WAF", "Tailscale mesh", "CSF / nftables", "VPS aislados (DB / API / Front)"],
        fluxo: "internet -> Cloudflare -> reverse proxy -> red privada Tailscale -> servicios aislados",
      },
      {
        nome: "Código & Aplicación",
        desc: "Autorización resuelta en el servidor en todas las rutas. Alcance multi-tenant extraído de la sesión, datos sensibles cifrados con blind index para búsqueda y escaneo automatizado antes del merge.",
        tags: ["RBAC multi-tenant", "2FA (TOTP / OTP)", "Cifrado de PII + blind index", "Auditoría CI/CD"],
        fluxo: "solicitud -> JWT + alcance en la sesión -> validación de ruta -> query filtrada por tenant",
      },
      {
        nome: "Runtime & Detección",
        desc: "Visibilidad continua de lo que corre en producción. Syscalls y procesos observados en tiempo real por Falco, alertas de borde en CrowdSec y lectura incremental de trazas JSONL sin ruido.",
        tags: ["Falco (kernel/runtime)", "CrowdSec", "Lectura delta JSONL", "Correlación por host"],
        fluxo: "syscall anómala -> Falco -> runtime.jsonl + audit.jsonl -> correlación incremental",
      },
      {
        nome: "Contención Activa",
        desc: "Reaccionar en segundos sin tumbar la operación a ciegas. Bloqueo inmediato del origen en nftables/Cloudflare, suspensión controlada del proceso sospechoso (SIGSTOP) para peritaje y alertas correlacionadas.",
        tags: ["Bloqueo nftables / Cloudflare", "SIGSTOP pericial", "Respuesta determinista", "Triaje con guardrails"],
        fluxo: "evento confirmado -> baneo en el borde + SIGSTOP al proceso -> recolección forense -> alerta al operador",
      },
    ],
    rodape: "Operación real en 14+ nodos",
    abrirSoc: "Abrir simulador Íris Defesa (SOC) ↗",
    construo: {
      rotulo: "Lo que construyo",
      itens: [
        "Defensa activa en tiempo real con correlación entre Falco, CrowdSec, nftables y Cloudflare",
        "Aislamiento de red e infraestructura (Tailscale mesh, VPS separados para base de datos, API y front)",
        "Auditoría de seguridad de APIs con validación real de hipótesis, sin falsos positivos",
        "Permisos multi-tenant, 2FA (TOTP/OTP), cifrado de PII y blind index",
        "Pipelines de CI/CD con escaneo de seguridad antes del merge a la rama principal",
      ],
    },
    principios: {
      rotulo: "Principios que sigo",
      itens: [
        "Defensa en profundidad: si el perímetro falla, la aplicación y el runtime aguantan",
        "Identidad y alcance siempre resueltos en el servidor — nunca confiados al cliente",
        "Ruta sin permiso explícito niega por defecto; nada queda abierto por olvido",
        "Contención quirúrgica y verificable en producción; prueba ofensiva solo en copia aislada",
      ],
    },
  },

  projetos: {
    rotulo: "02 — Proyectos",
    titulo: "Del modelo de negocio al deploy.",
    texto: "Productos propios y herramientas que construí desde cero — arquitectura, código, infraestructura y operación.",
    assistir: "▶ Ver demo",
    emBreve: "Demo próximamente",
    log: {
      tag: "Producto propio",
      tipo: "Marketplace de entregas para ciudades medianas",
      texto:
        "API central, apps del repartidor y de la empresa, panel administrativo y dashboard de gestión. Incluye un motor de tarifa dinámica en ventana móvil con histéresis y cooldown que busca más repartidores antes de subir el precio.",
      stack: "Node.js, TypeScript, PostgreSQL, Redis, Flutter",
    },
    move: {
      tag: "Producto propio",
      tipo: "Aplicación de viajes",
      texto: "Vertical de movilidad de 00Labs, construida sobre la base de 00log, con base de datos, despacho e infraestructura propios.",
      stack: "Node.js, TypeScript, PostgreSQL, Flutter",
    },
    shield: {
      tag: "Producto propio · 00Labs",
      tipo: "Pentest automatizado para quien programa con IA",
      texto:
        "Se conecta al repositorio y audita el código en niveles de profundidad. En el nivel más alto, levanta una copia aislada del sistema con base de datos de prueba y valida cada hipótesis en un entorno real, en vez de solo señalar sospechas.",
      niveis: [
        { rotulo: "Nivel 1", nome: "Primer escaneo", texto: "Fallas típicas de código generado por IA." },
        { rotulo: "Nivel 2", nome: "Escaneo completo", texto: "Todas las rutas y roles del sistema." },
        { rotulo: "Nivel 3", nome: "Escaneo profundo", texto: "Fallas sutiles de regla de negocio." },
        { rotulo: "Nivel 4", nome: "Validación real", texto: "Copia aislada del sistema, cada hipótesis probada." },
      ],
      stack: "Node.js, Docker, Auditoría Automatizada",
    },
    docs: {
      tag: "Herramienta",
      tipo: "Plugin de documentación de código versionado",
      texto:
        "Genera y mantiene la documentación técnica junto al repositorio para que cualquier asistente de IA la lea antes de tocar el código. Lo hice porque no encontré nada igual.",
      stack: "Funciona con cualquier IA",
    },
    agenda: {
      tag: "Automatización",
      nome: "Agendamiento con IA",
      tipo: "Atención y agenda automatizadas",
      texto: "Asistente que conversa con el cliente, verifica la disponibilidad en tiempo real y cierra el horario sin intervención humana.",
    },
  },

  arquitetura: {
    rotulo: "03 — Arquitectura",
    titulo: "Sistemas vivos, no solo slides.",
    texto:
      "Mapas interactivos de las arquitecturas que diseño y opero en producción. Cada simulador se abre bajo demanda con flujos paso a paso e inspector técnico.",
    abrir: "Abrir simulador",
    bloco1: "Ingeniería, Infraestructura & Seguridad",
    bloco1Nota: "3 simuladores independientes",
    defesa: {
      rotulo: "SOC · Runtime",
      tag: "6 capas",
      nome: "Íris Defesa",
      texto: (
        <>
          Contención 100% determinista (<span className="mono">SIGSTOP</span> / bloqueos), lectura incremental JSONL, filtros anti-ruido, correlación por host y triaje LLM con guardrails en 14+ nodos Tailscale.
        </>
      ),
    },
    micro: {
      rotulo: "Microservicios",
      tag: "8 DBs aisladas",
      nome: "Visiun API",
      texto:
        "Extracción por Strangler Fig con Reverse Proxy, Payment Hub (Asaas/Revolut), Multas (Beemon), Outbox sin timeout P2028, Redis/BullMQ y sesión viva sub-milisegundo.",
    },
    dev: {
      rotulo: "Multi-Agentes",
      tag: "8 etapas",
      nome: "Pipeline Autónomo de Desarrollo",
      texto:
        "Flujo completo de la solicitud al deploy: Atlas → Apolo (@cto) → Bots Orca (Ghost, Pixel, Orbit) → Revisor → QA → Shield → Íris (DevOps) con simulación de vuelta de ajustes.",
    },
    bloco2: "Frente separado · Operación de Marketing",
    bloco2Nota: "Pipeline aislado de la ingeniería",
    mkt: {
      rotulo: "Creativos & Medios",
      tag: "7 etapas · 74 skills",
      nome: "Pipeline Autónomo de Marketing",
      texto:
        "Operación independiente conducida por Atena (@cmo): briefing y casting → Copy → puerta de aprobación y costo → producción Estático / Video UGC → QA de la CMO → Central de Medios → laboratorio de performance en loop.",
    },
  },

  claro: {
    rotulo: "Cómo trabajo",
    a: "Construyo de punta a punta. ",
    b: "Y después intento romper lo que construí.",
  },

  experiencia: {
    rotulo: "04 — Experiencia",
    imprimir: "Imprimir CV",
    titulo: "Dónde lo hice.",
    atalho: "Explorar mapa de microservicios Visiun ↗",
    itens: [
      {
        quando: "2024 hasta hoy",
        nome: "00Labs",
        cargo: "Fundador y responsable técnico",
        texto:
          "Productos propios: 00log, 00move, Shield y docs-kit. Infraestructura en VPS separados, defensa activa con Falco/CrowdSec/nftables, CI/CD con GitHub Actions y runners self-hosted, staging y producción con deploy por rama.",
        tags: ["00log", "00move", "Shield", "docs-kit", "Íris Defesa"],
        atalho: false,
      },
      {
        quando: "11/2024 a 12/2026",
        nome: "Informind — proveedora de LocAgora",
        cargo: "Desarrollador full-stack sénior y líder técnico",
        texto:
          "Liderazgo técnico del ERP y CRM Visiun usado por la mayor empresa de alquiler de motos de Brasil (~1.200+ franquicias, 15 mil+ motos, 17 mil+ contratos). Terminé el ERP, migré la base de datos de Supabase a PostgreSQL dedicado, diseñé el sistema de permisos multi-tenant, ejecuté la auditoría de seguridad de la API, reduje el consumo de memoria en producción y conduje la expansión a Portugal y España. Directamente para LocAgora, desarrollé la aplicación Flutter publicada en Google Play y App Store, además de crear e implantar el CRM y el sistema financiero integrados al ERP Omie.",
        tags: ["Plataforma Visiun", "App LocAgora (iOS/Android)", "CRM & Finanzas (Omie)", "Migración PostgreSQL", "Expansión Portugal & España"],
        atalho: true,
      },
      {
        quando: "01/2023 a 10/2024",
        nome: "Social Distribuidora",
        cargo: "Desarrollador full-stack",
        texto:
          "Aplicación B2B de ventas de autopartes con funcionamiento offline-first y sincronización de catálogo, sistema WMS usado a escala en la gestión de los almacenes y reescritura de la API legada en PHP al estándar REST del monorepo.",
        tags: ["App Fuerza de Ventas B2B", "Sistema WMS", "Reescritura API REST"],
        atalho: false,
      },
      {
        quando: "2020 a 2023",
        nome: "Yoolo",
        cargo: "Fundador y responsable técnico",
        texto:
          "Aplicación de entregas para ciudades del interior. Validé la tesis y el mercado, pero la plataforma no llegó a ser rentable y cerré la operación. Salí con cinco programas de aceleración y mucho aprendizaje.",
        tags: [],
        atalho: false,
      },
      {
        quando: "2015 a 2019",
        nome: "Transición al desarrollo",
        cargo: "Cambio de carrera",
        texto:
          "Cambié el soporte técnico por el desarrollo de software. Vi que ahí era donde el mercado abría más oportunidades y fui por ello.",
        tags: [],
        atalho: false,
      },
      {
        quando: "De los 18 años a 2015",
        nome: "Técnico en informática y profesor",
        cargo: "",
        texto:
          "Trabajé en varias empresas como técnico en informática. Empecé en el mantenimiento de computadoras e impresoras, pasé a servidores y redes y después a Linux y firewall. También di clases en academias de cursos: informática básica, Excel básico y avanzado, diseño gráfico y montaje y mantenimiento de computadoras.",
        tags: [],
        atalho: false,
      },
    ],
  },

  stack: {
    rotulo: "05 — Stack",
    titulo: "Con qué trabajo.",
    itens: [
      {
        dt: "Seguridad & Defensa",
        dd: "Falco (runtime), CrowdSec, nftables, CSF firewall, Cloudflare WAF, Tailscale mesh, auditoría de APIs, RBAC multi-tenant, 2FA (TOTP/OTP), cifrado de PII, blind index, hardening de API y Linux",
      },
      { dt: "Backend", dd: "Node.js, TypeScript, NestJS, Fastify, Express, REST, WebSocket (Socket.IO), Prisma, Redis, BullMQ, PHP" },
      { dt: "Front y mobile", dd: "React, Next.js, Flutter (Android e iOS), PWA" },
      { dt: "Base de datos", dd: "PostgreSQL (modelado, tuning, replicación, CTE, materialized views), Supabase, SQL" },
      {
        dt: "Infra & DevOps",
        dd: "Linux (Ubuntu/AlmaLinux), VPS, Apache y Nginx como proxy inverso, load balancer, PM2, Docker, GitHub Actions (runners self-hosted), Let's Encrypt, AWS, Google Cloud",
      },
      {
        dt: "Integraciones",
        dd: "Medios de pago (Asaas, Revolut), Omie, firma digital (PlugSign), facturación fiscal (PlugNotas), consulta de CPF y multas (Beemon), WhatsApp (Baileys, Evolution API, API oficial), Firebase",
      },
      { dt: "Automatización & IA", dd: "Agentes self-hosted, orquestación multi-agente, Claude Code, Cursor, Codex, integración con LLMs, n8n" },
    ],
  },

  aprendendo: {
    rotulo: "06 — Aprendiendo",
    titulo: "Lo que estoy aprendiendo.",
    itens: [
      { rotulo: "01 · Idiomas", nome: "Inglés y español para conversación y uso técnico", texto: "Profesor particular (superProf.com.br)" },
      { rotulo: "02 · Ofensiva & Defensa", nome: "Seguridad avanzada", texto: "Hack The Box — Referencia internacional" },
      { rotulo: "03 · Cloud", nome: "Certificaciones AWS", texto: "Cantrill — Referencia internacional" },
      { rotulo: "04 · Infra & Containers", nome: "Capacitaciones variadas", texto: "LINUXtips — Referencia brasileña" },
    ],
    graduacao: "Grado universitario",
    cursos: [
      { dt: "Ciencia de Datos", dd: "Uninter — Finalización 2029" },
      { dt: "Ciencias Económicas", dd: "Uninter — Finalización 2030" },
    ],
  },

  contato: {
    rotulo: "07 — Contacto",
    chamadaA: "Trabajo por contrato (B2B) en desarrollo, liderazgo técnico y auditoría de seguridad.",
    chamadaB: "Escríbeme y conversamos.",
    copiar: "Copiar correo",
    copiado: "Correo copiado: ",
  },

  modal: {
    demonstracao: "Demostración",
    arquitetura: "Arquitectura",
    fecharVideo: "Cerrar video",
    fecharMapa: "Cerrar simulador",
  },

  demos: {
    log: { title: "00log — Marketplace de entregas", sub: "Node.js · TypeScript · PostgreSQL · Redis · Flutter" },
    move: { title: "00move — Aplicación de viajes", sub: "Node.js · TypeScript · PostgreSQL · Flutter" },
    shield: { title: "Shield — Pentest automatizado", sub: "Node.js · Docker · Auditoría Automatizada" },
    docs: { title: "docs-kit — Documentación de código versionado", sub: "Funciona con cualquier IA" },
    agendamento: { title: "Agendamiento con IA", sub: "Atención y agenda automatizadas" },
  },

  mapas: {
    defesa: "Íris Defesa — Arquitectura SOC",
    microservicos: "Visiun API — Mapa de Microservicios",
    dev: "Pipeline Autónomo de Desarrollo · 00Labs",
    mkt: "Pipeline Autónomo de Marketing · 00Labs",
  },

  naoEncontrada: {
    rotulo: "Error 404",
    titulo: "Página no encontrada.",
    voltar: "Volver al inicio",
  },
};
