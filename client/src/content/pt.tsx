import type { ReactNode } from "react";

/** Todo o texto do site em português. É o molde: en.tsx e es.tsx têm exatamente as mesmas chaves. */
export const pt = {
  nav: {
    rotulo: "Principal",
    inicio: "damaceno.dev, início",
    idiomas: "Idioma",
    redes: "Redes sociais",
    seguranca: "Segurança",
    projetos: "Projetos",
    arquitetura: "Arquitetura",
    experiencia: "Experiência",
    stack: "Stack",
    aprendendo: "Aprendendo",
    contato: "Contato",
  },

  hero: {
    lead: "Faço o produto, a API, o app e o servidor onde tudo roda. E audito o código antes de ele chegar em produção, o meu e o dos outros.",
    verSeguranca: "Ver segurança",
    verProjetos: "Ver projetos",
    verArquitetura: "Ver arquitetura",
    cargo: "Desenvolvedor full-stack sênior e líder técnico",
  },

  seguranca: {
    rotulo: "01 — Segurança",
    titulo: "Defesa ativa do código ao kernel.",
    texto:
      "Não trato segurança como checklist depois do deploy. Projeto a arquitetura para resistir e reagir: perímetro fechado, rede interna isolada, código auditado antes de subir e defesa ativa monitorando processos e comportamento em produção.",
    cardRotulo: "Arquitetura de defesa em 4 camadas",
    dica: "Selecione uma camada",
    grupo: "Camadas de defesa",
    camadas: [
      {
        nome: "Perímetro & Rede",
        desc: "Reduzir superfície de ataque antes do primeiro pacote chegar na aplicação. Tráfego público filtrado na borda, acesso administrativo só por malha privada e separação física de papéis por servidor.",
        tags: ["Cloudflare + WAF", "Tailscale mesh", "CSF / nftables", "VPS isolados (DB / API / Front)"],
        fluxo: "internet -> Cloudflare -> reverse proxy -> rede privada Tailscale -> serviços isolados",
      },
      {
        nome: "Código & Aplicação",
        desc: "Autorização resolvida no servidor em todas as rotas. Escopo multi-tenant extraído da sessão, dados sensíveis cifrados com blind index para busca e varredura automatizada antes do merge.",
        tags: ["RBAC multi-tenant", "2FA (TOTP / OTP)", "Criptografia PII + blind index", "Auditoria CI/CD"],
        fluxo: "requisição -> JWT + escopo na sessão -> validação de rota -> query filtrada no tenant",
      },
      {
        nome: "Runtime & Detecção",
        desc: "Visibilidade contínua do que roda em produção. Syscalls e processos observados em tempo real pelo Falco, alertas de borda no CrowdSec e leitura incremental de trilhas JSONL sem ruído.",
        tags: ["Falco (kernel/runtime)", "CrowdSec", "Leitura delta JSONL", "Correlação por host"],
        fluxo: "syscall anômala -> Falco -> runtime.jsonl + audit.jsonl -> correlação incremental",
      },
      {
        nome: "Contenção Ativa",
        desc: "Reagir em segundos sem derrubar a operação às cegas. Bloqueio imediato da origem em nftables/Cloudflare, suspensão controlada de processo suspeito (SIGSTOP) para perícia e alertas correlacionados.",
        tags: ["Bloqueio nftables / Cloudflare", "SIGSTOP pericial", "Resposta determinística", "Triagem com guardrails"],
        fluxo: "evento confirmado -> banimento de borda + SIGSTOP no processo -> coleta forense -> alerta ao operador",
      },
    ],
    rodape: "Operação real em 14+ nós",
    abrirSoc: "Abrir simulador Íris Defesa (SOC) ↗",
    construo: {
      rotulo: "O que eu construo",
      itens: [
        "Defesa ativa em tempo real com correlação entre Falco, CrowdSec, nftables e Cloudflare",
        "Isolamento de rede e infraestrutura (Tailscale mesh, VPS separados para banco, API e front)",
        "Auditoria de segurança de APIs com validação real de hipóteses, sem falsos positivos",
        "Permissionamento multi-tenant, 2FA (TOTP/OTP), criptografia de PII e blind index",
        "Pipelines de CI/CD com varredura de segurança antes do merge na branch principal",
      ],
    },
    principios: {
      rotulo: "Princípios que eu sigo",
      itens: [
        "Defesa em profundidade: se o perímetro falhar, a aplicação e o runtime seguram",
        "Identidade e escopo sempre resolvidos no servidor — nunca confiados ao cliente",
        "Rota sem permissão explícita nega por padrão; nada fica aberto por esquecimento",
        "Contenção cirúrgica e verificável em produção; teste ofensivo só em cópia isolada",
      ],
    },
  },

  projetos: {
    rotulo: "02 — Projetos",
    titulo: "Do modelo de negócio ao deploy.",
    texto: "Produtos próprios e ferramentas que construí do zero — arquitetura, código, infraestrutura e operação.",
    assistir: "▶ Assistir demo",
    emBreve: "Demo em breve",
    log: {
      tag: "Produto próprio",
      tipo: "Marketplace de entregas para cidades médias",
      texto:
        "API central, apps do entregador e da empresa, painel administrativo e dashboard de gestão. Inclui motor de tarifa dinâmica em janela móvel com histérese e cooldown que busca mais entregadores antes de subir o preço.",
      stack: "Node.js, TypeScript, PostgreSQL, Redis, Flutter",
    },
    move: {
      tag: "Produto próprio",
      tipo: "Aplicativo de corridas",
      texto: "Vertical de mobilidade da 00Labs, construída sobre a base da 00log, com banco de dados, despacho e infraestrutura próprios.",
      stack: "Node.js, TypeScript, PostgreSQL, Flutter",
    },
    shield: {
      tag: "Produto próprio · 00Labs",
      tipo: "Pentest automatizado para quem programa com IA",
      texto:
        "Conecta ao repositório e audita o código em níveis de profundidade. No nível mais alto, sobe uma cópia isolada do sistema com banco de teste e valida cada hipótese em ambiente real, em vez de só apontar suspeitas.",
      niveis: [
        { rotulo: "Nível 1", nome: "Primeira varredura", texto: "Falhas típicas de código gerado por IA." },
        { rotulo: "Nível 2", nome: "Varredura completa", texto: "Todas as rotas e papéis do sistema." },
        { rotulo: "Nível 3", nome: "Varredura profunda", texto: "Falhas sutis de regra de negócio." },
        { rotulo: "Nível 4", nome: "Validação real", texto: "Cópia isolada do sistema, cada hipótese testada." },
      ],
      stack: "Node.js, Docker, Auditoria Automatizada",
    },
    docs: {
      tag: "Ferramenta",
      tipo: "Plugin de documentação de código versionado",
      texto:
        "Gera e mantém a documentação técnica junto do repositório para qualquer assistente de IA ler antes de mexer no código. Fiz porque não encontrei nada igual.",
      stack: "Funciona com qualquer IA",
    },
    agenda: {
      tag: "Automação",
      nome: "Agendamento com IA",
      tipo: "Atendimento e agenda automatizados",
      texto: "Assistente que conversa com o cliente, confere a disponibilidade em tempo real e fecha o horário sem intervenção humana.",
    },
  },

  arquitetura: {
    rotulo: "03 — Arquitetura",
    titulo: "Sistemas vivos, não só slides.",
    texto:
      "Mapas interativos das arquiteturas que projeto e opero em produção. Cada simulador abre sob demanda com fluxos passo a passo e inspetor técnico.",
    abrir: "Abrir simulador",
    bloco1: "Engenharia, Infraestrutura & Segurança",
    bloco1Nota: "3 simuladores independentes",
    defesa: {
      rotulo: "SOC · Runtime",
      tag: "6 camadas",
      nome: "Íris Defesa",
      texto: (
        <>
          Contenção 100% determinística (<span className="mono">SIGSTOP</span> / travas), leitura incremental JSONL, filtros anti-ruído, correlação por host e triagem LLM com guardrails em 14+ nós Tailscale.
        </>
      ) as ReactNode,
    },
    micro: {
      rotulo: "Microsserviços",
      tag: "8 DBs isolados",
      nome: "Visiun API",
      texto:
        "Extração por Strangler Fig com Reverse Proxy, Payment Hub (Asaas/Revolut), Multas (Beemon), Outbox sem timeout P2028, Redis/BullMQ e sessão viva sub-milissegundo.",
    },
    dev: {
      rotulo: "Multi-Agentes",
      tag: "8 etapas",
      nome: "Esteira Autônoma de Dev",
      texto:
        "Fluxo completo da demanda ao deploy: Atlas → Apolo (@cto) → Bots Orca (Ghost, Pixel, Orbit) → Revisor → QA → Shield → Íris (DevOps) com simulação de retorno de ajustes.",
    },
    bloco2: "Frente separada · Operação de Marketing",
    bloco2Nota: "Esteira isolada da engenharia",
    mkt: {
      rotulo: "Criativos & Mídia",
      tag: "7 etapas · 74 skills",
      nome: "Esteira Autônoma de Marketing",
      texto:
        "Operação independente conduzida por Atena (@cmo): briefing e casting → Copy → portão de aprovação e custo → produção Estático / Vídeo UGC → QA da CMO → Central de Mídia → laboratório de performance em loop.",
    },
  },

  claro: {
    rotulo: "Como eu trabalho",
    a: "Construo de ponta a ponta. ",
    b: "E depois tento quebrar o que construí.",
  },

  experiencia: {
    rotulo: "04 — Experiência",
    imprimir: "Imprimir CV",
    titulo: "Onde eu fiz isso.",
    atalho: "Explorar mapa de microsserviços Visiun ↗",
    itens: [
      {
        quando: "2024 até hoje",
        nome: "00Labs",
        cargo: "Fundador e responsável técnico",
        texto:
          "Produtos próprios: 00log, 00move, Shield e docs-kit. Infraestrutura em VPS separados, defesa ativa com Falco/CrowdSec/nftables, CI/CD com GitHub Actions e runners self-hosted, homologação e produção com deploy por branch.",
        tags: ["00log", "00move", "Shield", "docs-kit", "Íris Defesa"] as string[],
        atalho: false,
      },
      {
        quando: "11/2024 a 12/2026",
        nome: "Informind — prestadora para a LocAgora",
        cargo: "Desenvolvedor full-stack sênior e líder técnico",
        texto:
          "Liderança técnica do ERP e CRM Visiun usado pela maior locadora de motos do Brasil (~1.200+ franquias, 15 mil+ motos, 17 mil+ contratos). Concluí o ERP, migrei o banco de Supabase para PostgreSQL dedicado, desenhei o permissionamento multi-tenant, executei auditoria de segurança da API, reduzi consumo de memória em produção e conduzi a expansão para Portugal e Espanha. Diretamente para a LocAgora, desenvolvi o aplicativo Flutter publicado na Google Play e App Store, além de criar e implantar o CRM e o sistema financeiro integrados ao ERP Omie.",
        tags: ["Plataforma Visiun", "App LocAgora (iOS/Android)", "CRM & Financeiro (Omie)", "Migração PostgreSQL", "Expansão Portugal & Espanha"],
        atalho: true,
      },
      {
        quando: "01/2023 a 10/2024",
        nome: "Social Distribuidora",
        cargo: "Desenvolvedor full-stack",
        texto:
          "Aplicativo B2B de vendas de autopeças com funcionamento offline-first e sincronização de catálogo, sistema WMS usado em escala no gerenciamento dos galpões e reescrita da API legada em PHP no padrão REST do monorepo.",
        tags: ["App Força de Vendas B2B", "Sistema WMS", "Reescrita API REST"],
        atalho: false,
      },
      {
        quando: "2020 a 2023",
        nome: "Yoolo",
        cargo: "Fundador e responsável técnico",
        texto:
          "Aplicativo de entregas para cidades do interior. Validei a tese e o mercado, mas a plataforma não chegou a dar lucro e encerrei a operação. Saí com cinco programas de aceleração e muito aprendizado na bagagem.",
        tags: [],
        atalho: false,
      },
      {
        quando: "2015 a 2019",
        nome: "Transição para o desenvolvimento",
        cargo: "Mudança de carreira",
        texto:
          "Troquei a área técnica pelo desenvolvimento de software. Enxerguei que era ali que o mercado abria mais oportunidade e fui atrás.",
        tags: [],
        atalho: false,
      },
      {
        quando: "Dos 18 anos até 2015",
        nome: "Técnico em informática e professor",
        cargo: "",
        texto:
          "Trabalhei em várias empresas como técnico em informática. Comecei na manutenção de computadores e impressoras, passei para servidores e redes e depois para Linux e firewall. Também dei aula em escolas de cursos: informática básica, Excel básico e avançado, design gráfico e montagem e manutenção de computadores.",
        tags: [],
        atalho: false,
      },
    ],
  },

  stack: {
    rotulo: "05 — Stack",
    titulo: "Com o que eu trabalho.",
    itens: [
      {
        dt: "Segurança & Defesa",
        dd: "Falco (runtime), CrowdSec, nftables, CSF firewall, Cloudflare WAF, Tailscale mesh, auditoria de APIs, RBAC multi-tenant, 2FA (TOTP/OTP), criptografia de PII, blind index, hardening de API e Linux",
      },
      { dt: "Backend", dd: "Node.js, TypeScript, NestJS, Fastify, Express, REST, WebSocket (Socket.IO), Prisma, Redis, BullMQ, PHP" },
      { dt: "Front e mobile", dd: "React, Next.js, Flutter (Android e iOS), PWA" },
      { dt: "Banco de dados", dd: "PostgreSQL (modelagem, tuning, replicação, CTE, materialized views), Supabase, SQL" },
      {
        dt: "Infra & DevOps",
        dd: "Linux (Ubuntu/AlmaLinux), VPS, Apache e Nginx como proxy reverso, load balancer, PM2, Docker, GitHub Actions (runners self-hosted), Let's Encrypt, AWS, Google Cloud",
      },
      {
        dt: "Integrações",
        dd: "Meios de pagamento (Asaas, Revolut), Omie, assinatura digital (PlugSign), emissão fiscal (PlugNotas), consulta de CPF e multas (Beemon), WhatsApp (Baileys, Evolution API, API oficial), Firebase",
      },
      { dt: "Automação & IA", dd: "Agentes self-hosted, orquestração multi-agente, Claude Code, Cursor, Codex, integração com LLMs, n8n" },
    ],
  },

  aprendendo: {
    rotulo: "06 — Aprendendo",
    titulo: "O que estou aprendendo.",
    itens: [
      { rotulo: "01 · Idiomas", nome: "Inglês e Espanhol para conversação e técnico", texto: "Professor particular (superProf.com.br)" },
      { rotulo: "02 · Ofensiva & Defesa", nome: "Segurança avançada", texto: "Hack The Box — Referência internacional" },
      { rotulo: "03 · Cloud", nome: "Certificações AWS", texto: "Cantrill — Referência internacional" },
      { rotulo: "04 · Infra & Containers", nome: "Treinamentos variados", texto: "LINUXtips — Referência brasileira" },
    ],
    graduacao: "Graduação",
    cursos: [
      { dt: "Ciência de Dados", dd: "Uninter — Conclusão 2029" },
      { dt: "Ciências Econômicas", dd: "Uninter — Conclusão 2030" },
    ],
  },

  contato: {
    rotulo: "07 — Contato",
    chamadaA: "Atendo contratos PJ de desenvolvimento, liderança técnica e auditoria de segurança.",
    chamadaB: "Me escreve e a gente conversa.",
    copiar: "Copiar e-mail",
    copiado: "E-mail copiado: ",
  },

  modal: {
    demonstracao: "Demonstração",
    arquitetura: "Arquitetura",
    fecharVideo: "Fechar vídeo",
    fecharMapa: "Fechar simulador",
  },

  demos: {
    log: { title: "00log — Marketplace de entregas", sub: "Node.js · TypeScript · PostgreSQL · Redis · Flutter" },
    move: { title: "00move — Aplicativo de corridas", sub: "Node.js · TypeScript · PostgreSQL · Flutter" },
    shield: { title: "Shield — Pentest automatizado", sub: "Node.js · Docker · Auditoria Automatizada" },
    docs: { title: "docs-kit — Documentação de código versionado", sub: "Funciona com qualquer IA" },
    agendamento: { title: "Agendamento com IA", sub: "Atendimento e agenda automatizados" },
  },

  mapas: {
    defesa: "Íris Defesa — Arquitetura SOC",
    microservicos: "Visiun API — Mapa de Microsserviços",
    dev: "Esteira Autônoma de Dev · 00Labs",
    mkt: "Esteira Autônoma de Marketing · 00Labs",
  },

  naoEncontrada: {
    rotulo: "Erro 404",
    titulo: "Página não encontrada.",
    voltar: "Voltar para o início",
  },
};

export type Conteudo = typeof pt;
