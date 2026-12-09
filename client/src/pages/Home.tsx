import { useEffect, useRef, useState } from "react";
import { useSettings } from "@/lib/initial-data";

/* 1. CAMADAS DE SEGURANÇA */
const LAYERS = [
  {
    desc: 'Reduzir superfície de ataque antes do primeiro pacote chegar na aplicação. Tráfego público filtrado na borda, acesso administrativo só por malha privada e separação física de papéis por servidor.',
    tags: ['Cloudflare + WAF', 'Tailscale mesh', 'CSF / nftables', 'VPS isolados (DB / API / Front)'],
    fluxo: 'internet -> Cloudflare -> reverse proxy -> rede privada Tailscale -> serviços isolados'
  },
  {
    desc: 'Autorização resolvida no servidor em todas as rotas. Escopo multi-tenant extraído da sessão, dados sensíveis cifrados com blind index para busca e varredura automatizada antes do merge.',
    tags: ['RBAC multi-tenant', '2FA (TOTP / OTP)', 'Criptografia PII + blind index', 'Auditoria CI/CD'],
    fluxo: 'requisição -> JWT + escopo na sessão -> validação de rota -> query filtrada no tenant'
  },
  {
    desc: 'Visibilidade contínua do que roda em produção. Syscalls e processos observados em tempo real pelo Falco, alertas de borda no CrowdSec e leitura incremental de trilhas JSONL sem ruído.',
    tags: ['Falco (kernel/runtime)', 'CrowdSec', 'Leitura delta JSONL', 'Correlação por host'],
    fluxo: 'syscall anômala -> Falco -> runtime.jsonl + audit.jsonl -> correlação incremental'
  },
  {
    desc: 'Reagir em segundos sem derrubar a operação às cegas. Bloqueio imediato da origem em nftables/Cloudflare, suspensão controlada de processo suspeito (SIGSTOP) para perícia e alertas correlacionados.',
    tags: ['Bloqueio nftables / Cloudflare', 'SIGSTOP pericial', 'Resposta determinística', 'Triagem com guardrails'],
    fluxo: 'evento confirmado -> banimento de borda + SIGSTOP no processo -> coleta forense -> alerta ao operador'
  }
];

/* 2. MODAL DE VÍDEO (PROJETOS) */
const DEMOS = {
  '00log': {
    title: '00log — Marketplace de entregas',
    sub: 'Node.js · TypeScript · PostgreSQL · Redis · Flutter',
    youtubeId: 'T_Q0_88a7HI'
  },
  'agendamento': {
    title: 'Agendamento com IA',
    sub: 'Atendimento e agenda automatizados',
    youtubeId: 'D1k-T8e9dyk'
  }
};

/* 3. MODAL DE MAPAS SEPARADOS (IFRAME) */
const MAPS = {
  defesa: {
    title: 'Íris Defesa — Arquitetura SOC',
    sub: 'mapas/defesa.html',
    url: 'mapas/defesa.html'
  },
  microservicos: {
    title: 'Visiun API — Mapa de Microsserviços',
    sub: 'mapas/mapa_microservicos.html',
    url: 'mapas/mapa_microservicos.html'
  },
  dev: {
    title: 'Esteira Autônoma de Dev · 00Labs',
    sub: 'mapas/esteira_dev.html',
    url: 'mapas/esteira_dev.html'
  },
  mkt: {
    title: 'Esteira Autônoma de Marketing · 00Labs',
    sub: 'mapas/esteira_mkt.html',
    url: 'mapas/esteira_mkt.html'
  }
};

type DemoKey = keyof typeof DEMOS;
type MapKey = keyof typeof MAPS;

const NAV = [
  ["seguranca", "Segurança"],
  ["projetos", "Projetos"],
  ["arquitetura", "Arquitetura"],
  ["experiencia", "Experiência"],
  ["stack", "Stack"],
  ["aprendendo", "Aprendendo"],
  ["contato", "Contato"],
] as const;

/** Só aceita link https (os valores vêm do painel). */
function httpsUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    return new URL(value).protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

/** 5549999214230 → (49) 99921-4230. Número de outro país aparece como +<dígitos>. */
function formatWhatsapp(digits: string): string {
  const br = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(digits);
  return br ? `(${br[1]}) ${br[2]}-${br[3]}` : `+${digits}`;
}

export function Home() {
  const settings = useSettings();
  const [layer, setLayer] = useState(0);
  const [demo, setDemo] = useState<DemoKey | null>(null);
  const [mapa, setMapa] = useState<MapKey | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [ativo, setAtivo] = useState<string | null>(null);
  const [copiado, setCopiado] = useState("");
  const navRef = useRef<HTMLElement>(null);

  // Contatos, redes sociais e foto: editáveis no painel (/admin). Campo vazio some do site.
  const email = settings.contact_email || "";
  const whatsapp = /^\d{10,15}$/.test(settings.contact_whatsapp || "") ? settings.contact_whatsapp : "";
  const github = httpsUrl(settings.social_github);
  const linkedin = httpsUrl(settings.social_linkedin);
  const instagram = httpsUrl(settings.social_instagram);
  const youtube = httpsUrl(settings.social_youtube);
  const foto = /^\/uploads\/foto-\d+\.\w+$/.test(settings.foto || "") ? settings.foto : "";

  const item = LAYERS[layer];
  const video = demo ? DEMOS[demo] : null;
  const simulador = mapa ? MAPS[mapa] : null;

  // Modal aberto: trava a rolagem da página e fecha com Esc
  useEffect(() => {
    if (!demo && !mapa) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDemo(null);
        setMapa(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [demo, mapa]);

  /* 5. TOPBAR SCROLL & SCROLL-SPY */
  useEffect(() => {
    const sections = NAV.map(([id]) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      const pos = window.scrollY + 140;
      let current: string | null = null;
      sections.forEach((sec) => {
        if (sec.offsetTop <= pos) current = sec.id;
      });
      setAtivo(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // No celular o menu rola na horizontal: mantém à vista o item da seção atual
  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>("a.ativo");
    if (!nav || !link || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({ left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2, behavior: "smooth" });
  }, [ativo]);

  /* 6. REVEAL SUAVE */
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          el.style.opacity = "1";
          el.style.transform = "none";
          io.unobserve(el);
        });
      },
      { threshold: 0.06 },
    );
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      el.style.transition = "opacity 420ms cubic-bezier(.2,0,0,1), transform 420ms cubic-bezier(.2,0,0,1)";
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  /* 4. COPIAR E-MAIL */
  const copiarEmail = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(() => {
        setCopiado("E-mail copiado: " + email);
        setTimeout(() => setCopiado(""), 3000);
      });
    } else {
      setCopiado(email);
    }
  };

  return (
    <>
      <div className={scrolled ? "topbar scrolled" : "topbar"} id="topbar">
        <div className="topbar-in">
          <a className="marca" href="#inicio" aria-label="damaceno.dev, início">damaceno<span>.</span>dev</a>
          <nav aria-label="Principal" ref={navRef}>
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className={ativo === id ? "ativo" : undefined}>{label}</a>
            ))}
          </nav>
        </div>
      </div>

      <section className="hero" id="inicio">
        <div className={foto ? "hero-miolo com-foto" : "hero-miolo"}>
          <div className="hero-texto">
            <span className="barra" aria-hidden="true"></span>
            <h1>Gilliard Damaceno</h1>
            <p className="lead">Faço o produto, a API, o app e o servidor onde tudo roda. E audito o código antes de ele chegar em produção, o meu e o dos outros.</p>
            <div className="acoes">
              <a className="botao botao-destaque" href="#seguranca">Ver segurança</a>
              <a className="botao" href="#projetos">Ver projetos</a>
              <a className="botao" href="#arquitetura">Ver arquitetura</a>
            </div>
          </div>
          {foto && (
            <figure className="hero-foto">
              <img src={foto} alt="Gilliard Damaceno" width={800} height={1000} decoding="async" />
            </figure>
          )}
        </div>
        <div className="hero-pe rotulo">
          <span>Desenvolvedor full-stack sênior e líder técnico</span>
          <span>damaceno.dev</span>
        </div>
      </section>

      {/* 01 — SEGURANÇA */}
      <section className="secao" id="seguranca">
        <div className="rotulo" data-reveal>01 — Segurança</div>
        <div className="corpo">
          <h2 data-reveal>Defesa ativa do código ao kernel.</h2>
          <p className="texto" data-reveal>Não trato segurança como checklist depois do deploy. Projeto a arquitetura para resistir e reagir: perímetro fechado, rede interna isolada, código auditado antes de subir e defesa ativa monitorando processos e comportamento em produção.</p>

          <div className="seguranca-grid" data-reveal>
            <div className="cartao defesa-card">
              <div className="defesa-topo">
                <span className="rotulo">Arquitetura de defesa em 4 camadas</span>
                <span className="dica">Selecione uma camada</span>
              </div>

              <div className="camadas-tabs" role="group" aria-label="Camadas de defesa">
                <button type="button" className="camada-btn" aria-pressed={layer === 0} onClick={() => setLayer(0)}>
                  <span className="num">01</span>
                  <span className="nome">Perímetro &amp; Rede</span>
                </button>
                <button type="button" className="camada-btn" aria-pressed={layer === 1} onClick={() => setLayer(1)}>
                  <span className="num">02</span>
                  <span className="nome">Código &amp; Aplicação</span>
                </button>
                <button type="button" className="camada-btn" aria-pressed={layer === 2} onClick={() => setLayer(2)}>
                  <span className="num">03</span>
                  <span className="nome">Runtime &amp; Detecção</span>
                </button>
                <button type="button" className="camada-btn" aria-pressed={layer === 3} onClick={() => setLayer(3)}>
                  <span className="num">04</span>
                  <span className="nome">Contenção Ativa</span>
                </button>
              </div>

              <div className="camada-painel" aria-live="polite">
                <p className="camada-desc" id="layer-desc">{item.desc}</p>
                <div className="camada-tags" id="layer-tags">
                  {item.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <div className="camada-fluxo" id="layer-fluxo">{item.fluxo}</div>
              </div>

              <div className="defesa-rodape">
                <span className="rotulo">Operação real em 14+ nós</span>
                <button type="button" className="botao botao-sm botao-destaque" onClick={() => setMapa("defesa")}>Abrir simulador Íris Defesa (SOC) ↗</button>
              </div>
            </div>

            <div className="seguranca-lateral">
              <div className="cartao">
                <div className="rotulo">O que eu construo</div>
                <ul className="pontos">
                  <li>Defesa ativa em tempo real com correlação entre Falco, CrowdSec, nftables e Cloudflare</li>
                  <li>Isolamento de rede e infraestrutura (Tailscale mesh, VPS separados para banco, API e front)</li>
                  <li>Auditoria de segurança de APIs com validação real de hipóteses, sem falsos positivos</li>
                  <li>Permissionamento multi-tenant, 2FA (TOTP/OTP), criptografia de PII e blind index</li>
                  <li>Pipelines de CI/CD com varredura de segurança antes do merge na branch principal</li>
                </ul>
              </div>
              <div className="cartao">
                <div className="rotulo">Princípios que eu sigo</div>
                <ul className="pontos">
                  <li>Defesa em profundidade: se o perímetro falhar, a aplicação e o runtime seguram</li>
                  <li>Identidade e escopo sempre resolvidos no servidor — nunca confiados ao cliente</li>
                  <li>Rota sem permissão explícita nega por padrão; nada fica aberto por esquecimento</li>
                  <li>Contenção cirúrgica e verificável em produção; teste ofensivo só em cópia isolada</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — PROJETOS */}
      <section className="secao" id="projetos">
        <div className="cabeca">
          <div className="rotulo" data-reveal>02 — Projetos</div>
          <div>
            <h2 data-reveal>Do modelo de negócio ao deploy.</h2>
            <p className="texto" data-reveal>Produtos próprios e ferramentas que construí do zero — arquitetura, código, infraestrutura e operação.</p>
          </div>
        </div>

        <div className="grade" data-reveal>
          <article className="cartao proj">
            <div className="cab rotulo"><span>01</span><span>Produto próprio</span></div>
            <div>
              <h3 style={{ color: "var(--log)" }}>00log</h3>
              <div className="tipo">Marketplace de entregas para cidades médias</div>
              <p>API central, apps do entregador e da empresa, painel administrativo e dashboard de gestão. Inclui motor de tarifa dinâmica em janela móvel com histérese e cooldown que busca mais entregadores antes de subir o preço.</p>
            </div>
            <div className="pe">
              <span>Node.js, TypeScript, PostgreSQL, Redis, Flutter</span>
              <button type="button" className="btn-demo" onClick={() => setDemo("00log")}>▶ Assistir demo</button>
            </div>
          </article>

          <article className="cartao proj">
            <div className="cab rotulo"><span>02</span><span>Produto próprio</span></div>
            <div>
              <h3 style={{ color: "var(--accent)" }}>00move</h3>
              <div className="tipo">Aplicativo de corridas</div>
              <p>Vertical de mobilidade da 00Labs, construída sobre a base da 00log, com banco de dados, despacho e infraestrutura próprios.</p>
            </div>
            <div className="pe">
              <span>Node.js, TypeScript, PostgreSQL, Flutter</span>
              <span className="em-breve">Demo em breve</span>
            </div>
          </article>

          <article className="cartao proj proj-shield">
            <div className="cab rotulo"><span>03</span><span>Produto próprio · 00Labs</span></div>
            <div>
              <h3>Shield</h3>
              <div className="tipo">Pentest automatizado para quem programa com IA</div>
              <p>Conecta ao repositório e audita o código em níveis de profundidade. No nível mais alto, sobe uma cópia isolada do sistema com banco de teste e valida cada hipótese em ambiente real, em vez de só apontar suspeitas.</p>
              <ol className="niveis">
                <li><span className="rotulo">Nível 1</span><b>Primeira varredura</b>Falhas típicas de código gerado por IA.</li>
                <li><span className="rotulo">Nível 2</span><b>Varredura completa</b>Todas as rotas e papéis do sistema.</li>
                <li><span className="rotulo">Nível 3</span><b>Varredura profunda</b>Falhas sutis de regra de negócio.</li>
                <li className="topo-nivel"><span className="rotulo">Nível 4</span><b>Validação real</b>Cópia isolada do sistema, cada hipótese testada.</li>
              </ol>
            </div>
            <div className="pe">
              <span>Node.js, Docker, Auditoria Automatizada</span>
              <span className="em-breve">Demo em breve</span>
            </div>
          </article>

          <article className="cartao proj">
            <div className="cab rotulo"><span>04</span><span>Ferramenta</span></div>
            <div>
              <h3>docs-kit</h3>
              <div className="tipo">Plugin de documentação de código versionado</div>
              <p>Gera e mantém a documentação técnica junto do repositório para qualquer assistente de IA ler antes de mexer no código. Fiz porque não encontrei nada igual.</p>
            </div>
            <div className="pe">
              <span>Funciona com qualquer IA</span>
              <span className="em-breve">Demo em breve</span>
            </div>
          </article>

          <article className="cartao proj">
            <div className="cab rotulo"><span>05</span><span>Automação</span></div>
            <div>
              <h3>Agendamento com IA</h3>
              <div className="tipo">Atendimento e agenda automatizados</div>
              <p>Assistente que conversa com o cliente, confere a disponibilidade em tempo real e fecha o horário sem intervenção humana.</p>
            </div>
            <div className="pe">
              <button type="button" className="btn-demo so-dir" onClick={() => setDemo("agendamento")}>▶ Assistir demo</button>
            </div>
          </article>
        </div>
      </section>

      {/* 03 — ARQUITETURA (MAPAS SEPARADOS) */}
      <section className="secao" id="arquitetura">
        <div className="cabeca">
          <div className="rotulo" data-reveal>03 — Arquitetura</div>
          <div>
            <h2 data-reveal>Sistemas vivos, não só slides.</h2>
            <p className="texto" data-reveal>Mapas interativos das arquiteturas que projeto e opero em produção. Cada simulador abre sob demanda com fluxos passo a passo e inspetor técnico.</p>
          </div>
        </div>

        <div className="arq-bloco" data-reveal>
          <div className="arq-subtitulo">
            <span className="rotulo">Engenharia, Infraestrutura &amp; Segurança</span>
            <span className="mono" style={{ fontSize: "11px", color: "var(--text3)" }}>3 simuladores independentes</span>
          </div>
          <div className="arq-grade">
            <article className="cartao arq-card">
              <div>
                <div className="topo" style={{ marginBottom: "16px" }}>
                  <span className="rotulo">SOC · Runtime</span>
                  <span className="arq-tag">6 camadas</span>
                </div>
                <h3>Íris Defesa</h3>
                <p>Contenção 100% determinística (<span className="mono">SIGSTOP</span> / travas), leitura incremental JSONL, filtros anti-ruído, correlação por host e triagem LLM com guardrails em 14+ nós Tailscale.</p>
              </div>
              <div className="arq-acoes">
                <button type="button" className="botao botao-sm botao-destaque" onClick={() => setMapa("defesa")}>Abrir simulador</button>
                <a className="arq-link" href="mapas/defesa.html" target="_blank" rel="noopener">Nova aba ↗</a>
              </div>
            </article>

            <article className="cartao arq-card">
              <div>
                <div className="topo" style={{ marginBottom: "16px" }}>
                  <span className="rotulo">Microsserviços</span>
                  <span className="arq-tag">8 DBs isolados</span>
                </div>
                <h3>Visiun API</h3>
                <p>Extração por Strangler Fig com Reverse Proxy, Payment Hub (Asaas/Revolut), Multas (Beemon), Outbox sem timeout P2028, Redis/BullMQ e sessão viva sub-milissegundo.</p>
              </div>
              <div className="arq-acoes">
                <button type="button" className="botao botao-sm botao-destaque" onClick={() => setMapa("microservicos")}>Abrir simulador</button>
                <a className="arq-link" href="mapas/mapa_microservicos.html" target="_blank" rel="noopener">Nova aba ↗</a>
              </div>
            </article>

            <article className="cartao arq-card">
              <div>
                <div className="topo" style={{ marginBottom: "16px" }}>
                  <span className="rotulo">Multi-Agentes</span>
                  <span className="arq-tag">8 etapas</span>
                </div>
                <h3>Esteira Autônoma de Dev</h3>
                <p>Fluxo completo da demanda ao deploy: Atlas → Apolo (@cto) → Bots Orca (Ghost, Pixel, Orbit) → Revisor → QA → Shield → Íris (DevOps) com simulação de retorno de ajustes.</p>
              </div>
              <div className="arq-acoes">
                <button type="button" className="botao botao-sm botao-destaque" onClick={() => setMapa("dev")}>Abrir simulador</button>
                <a className="arq-link" href="mapas/esteira_dev.html" target="_blank" rel="noopener">Nova aba ↗</a>
              </div>
            </article>
          </div>
        </div>

        <hr className="arq-divisor" data-reveal />

        <div className="arq-bloco" data-reveal>
          <div className="arq-subtitulo">
            <span className="rotulo">Frente separada · Operação de Marketing</span>
            <span className="mono" style={{ fontSize: "11px", color: "var(--text3)" }}>Esteira isolada da engenharia</span>
          </div>
          <article className="cartao arq-card arq-mkt-card">
            <div>
              <div className="topo" style={{ marginBottom: "16px" }}>
                <span className="rotulo">Criativos &amp; Mídia</span>
                <span className="arq-tag">7 etapas · 74 skills</span>
              </div>
              <h3>Esteira Autônoma de Marketing</h3>
              <p>Operação independente conduzida por Atena (@cmo): briefing e casting → Copy → portão de aprovação e custo → produção Estático / Vídeo UGC → QA da CMO → Central de Mídia → laboratório de performance em loop.</p>
            </div>
            <div className="arq-acoes">
              <button type="button" className="botao botao-sm botao-destaque" onClick={() => setMapa("mkt")}>Abrir simulador</button>
              <a className="arq-link" href="mapas/esteira_mkt.html" target="_blank" rel="noopener">Nova aba ↗</a>
            </div>
          </article>
        </div>
      </section>

      {/* FAIXA CONTRASTE */}
      <section className="claro">
        <div className="rotulo" data-reveal>Como eu trabalho</div>
        <h2 data-reveal>Construo de ponta a ponta. <span>E depois tento quebrar o que construí.</span></h2>
      </section>

      {/* 04 — EXPERIÊNCIA */}
      <section className="secao" id="experiencia">
        <div className="col-esq" data-reveal>
          <div className="rotulo">04 — Experiência</div>
          <button type="button" className="botao botao-sm" id="btn-print" onClick={() => window.print()}>Imprimir CV</button>
        </div>
        <div className="corpo">
          <h2 data-reveal>Onde eu fiz isso.</h2>
          <ol className="tempo" data-reveal>
            <li>
              <span className="quando rotulo">2024 até hoje</span>
              <div>
                <h3>00Labs</h3>
                <div className="cargo">Fundador e responsável técnico</div>
                <p>Produtos próprios: 00log, 00move, Shield e docs-kit. Infraestrutura em VPS separados, defesa ativa com Falco/CrowdSec/nftables, CI/CD com GitHub Actions e runners self-hosted, homologação e produção com deploy por branch. Antes disso operei por 24 meses uma plataforma de entregas própria com 20 a 30 entregadores ativos captados organicamente.</p>
                <div className="exp-tags">
                  <span>00log</span>
                  <span>00move</span>
                  <span>Shield</span>
                  <span>docs-kit</span>
                  <span>Íris Defesa</span>
                </div>
              </div>
            </li>

            <li>
              <span className="quando rotulo">11/2024 a 12/2026</span>
              <div>
                <h3>Informind — prestadora para a LocAgora</h3>
                <div className="cargo">Desenvolvedor full-stack sênior e líder técnico</div>
                <p>Liderança técnica do ERP e CRM Visiun usado pela maior locadora de motos do Brasil (~1.200+ franquias, 15 mil+ motos, 17 mil+ contratos). Concluí o ERP, migrei o banco de Supabase para PostgreSQL dedicado, desenhei o permissionamento multi-tenant, executei auditoria de segurança da API, reduzi consumo de memória em produção e conduzi a expansão para Portugal e Espanha. Diretamente para a LocAgora, desenvolvi o aplicativo Flutter publicado na Google Play e App Store, além de criar e implantar o CRM e o sistema financeiro integrados ao ERP Omie.</p>
                <div className="exp-tags">
                  <span>Plataforma Visiun</span>
                  <span>App LocAgora (iOS/Android)</span>
                  <span>CRM &amp; Financeiro (Omie)</span>
                  <span>Migração PostgreSQL</span>
                  <span>Expansão Portugal &amp; Espanha</span>
                </div>
                <div className="exp-atalho">
                  <button type="button" className="botao botao-sm" onClick={() => setMapa("microservicos")}>Explorar mapa de microsserviços Visiun ↗</button>
                </div>
              </div>
            </li>

            <li>
              <span className="quando rotulo">01/2023 a 10/2024</span>
              <div>
                <h3>Social Distribuidora</h3>
                <div className="cargo">Desenvolvedor full-stack</div>
                <p>Aplicativo B2B de vendas de autopeças com funcionamento offline-first e sincronização de catálogo, sistema WMS usado em escala no gerenciamento dos galpões e reescrita da API legada em PHP no padrão REST do monorepo.</p>
                <div className="exp-tags">
                  <span>App Força de Vendas B2B</span>
                  <span>Sistema WMS</span>
                  <span>Reescrita API REST</span>
                </div>
              </div>
            </li>
          </ol>
        </div>
      </section>

      {/* 05 — STACK */}
      <section className="secao" id="stack">
        <div className="rotulo" data-reveal>05 — Stack</div>
        <div className="corpo">
          <h2 data-reveal>Com o que eu trabalho.</h2>
          <dl className="stack" data-reveal>
            <div className="destaque-seg">
              <dt className="rotulo">Segurança &amp; Defesa</dt>
              <dd>Falco (runtime), CrowdSec, nftables, CSF firewall, Cloudflare WAF, Tailscale mesh, auditoria de APIs, RBAC multi-tenant, 2FA (TOTP/OTP), criptografia de PII, blind index, hardening de API e Linux</dd>
            </div>
            <div>
              <dt className="rotulo">Backend</dt>
              <dd>Node.js, TypeScript, NestJS, Fastify, Express, REST, WebSocket (Socket.IO), Prisma, Redis, BullMQ, PHP</dd>
            </div>
            <div>
              <dt className="rotulo">Front e mobile</dt>
              <dd>React, Next.js, Flutter (Android e iOS), PWA</dd>
            </div>
            <div>
              <dt className="rotulo">Banco de dados</dt>
              <dd>PostgreSQL (modelagem, tuning, replicação, CTE, materialized views), Supabase, SQL</dd>
            </div>
            <div>
              <dt className="rotulo">Infra &amp; DevOps</dt>
              <dd>Linux (Ubuntu/AlmaLinux), VPS, Apache e Nginx como proxy reverso, load balancer, PM2, Docker, GitHub Actions (runners self-hosted), Let's Encrypt, AWS, Google Cloud</dd>
            </div>
            <div>
              <dt className="rotulo">Integrações</dt>
              <dd>Meios de pagamento (Asaas, Revolut), Omie, assinatura digital (PlugSign), emissão fiscal (PlugNotas), consulta de CPF e multas (Beemon), WhatsApp (Baileys, Evolution API, API oficial), Firebase</dd>
            </div>
            <div>
              <dt className="rotulo">Automação &amp; IA</dt>
              <dd>Agentes self-hosted, orquestração multi-agente, Claude Code, Cursor, Codex, integração com LLMs, n8n</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 06 — O QUE ESTOU APRENDENDO */}
      <section className="secao" id="aprendendo">
        <div className="rotulo" data-reveal>06 — Aprendendo</div>
        <div className="corpo">
          <h2 data-reveal>O que estou aprendendo.</h2>
          <div className="aprendizado-grade" data-reveal>
            <article className="cartao aprendizado-card">
              <span className="rotulo">01 · Idiomas</span>
              <h3>Inglês e Espanhol para conversação e técnico</h3>
              <p>Professor particular (superProf.com.br)</p>
            </article>
            <article className="cartao aprendizado-card">
              <span className="rotulo">02 · Ofensiva &amp; Defesa</span>
              <h3>Segurança avançada</h3>
              <p>Hack The Box — Referência internacional</p>
            </article>
            <article className="cartao aprendizado-card">
              <span className="rotulo">03 · Cloud</span>
              <h3>Certificações AWS</h3>
              <p>Cantrill — Referência internacional</p>
            </article>
            <article className="cartao aprendizado-card">
              <span className="rotulo">04 · Infra &amp; Containers</span>
              <h3>Treinamentos variados</h3>
              <p>LINUXtips — Referência brasileira</p>
            </article>
          </div>

          <div className="graduacao" data-reveal>
            <div className="rotulo">Graduação</div>
            <dl className="stack">
              <div>
                <dt className="rotulo">Ciência de Dados</dt>
                <dd>Uninter — Conclusão 2029</dd>
              </div>
              <div>
                <dt className="rotulo">Ciências Econômicas</dt>
                <dd>Uninter — Conclusão 2030</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 07 — CONTATO */}
      <section className="secao" id="contato">
        <div className="linha">
          <div className="rotulo" data-reveal>07 — Contato</div>
          <div>
            <p className="chamada" data-reveal>Atendo contratos PJ de desenvolvimento, liderança técnica e auditoria de segurança.<br /><span>Me escreve e a gente conversa.</span></p>
            <div className="contatos" data-reveal>
              {email && <a className="botao botao-destaque" href={`mailto:${email}`}>Enviar e-mail</a>}
              {email && <button type="button" className="botao" id="btn-copy-email" onClick={copiarEmail}>Copiar e-mail</button>}
              {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener">{`WhatsApp ${formatWhatsapp(whatsapp)}`}</a>}
              {github && <a href={github} target="_blank" rel="noopener">{github.replace(/^https:\/\/(www\.)?/, "").replace(/\/+$/, "")}</a>}
              {linkedin && <a href={linkedin} target="_blank" rel="noopener">LinkedIn</a>}
              {instagram && <a href={instagram} target="_blank" rel="noopener">Instagram</a>}
              {youtube && <a href={youtube} target="_blank" rel="noopener">YouTube</a>}
            </div>
            <div className="copy-feedback" id="copy-feedback" aria-live="polite">{copiado}</div>
          </div>
        </div>
        <footer className="rodape">
          <span className="marca">damaceno<span>.</span>dev</span>
          <span>© 2026 Gilliard Damaceno</span>
        </footer>
      </section>

      {/* MODAL DE VÍDEO (ASSISTIR DEMO) */}
      <div
        className={video ? "modal aberto" : "modal"}
        id="video-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) setDemo(null);
        }}
      >
        <div className="modal-box">
          <div className="modal-cab">
            <div className="modal-tit">
              <strong id="video-modal-title">{video ? video.title : "Demonstração"}</strong>
              <span id="video-modal-sub">{video?.sub}</span>
            </div>
            <div className="modal-acoes">
              <a className="botao botao-sm" id="video-modal-yt" href={video ? "https://youtu.be/" + video.youtubeId : "#"} target="_blank" rel="noopener">YouTube ↗</a>
              <button type="button" className="modal-fechar" id="video-modal-close" aria-label="Fechar vídeo" onClick={() => setDemo(null)}>×</button>
            </div>
          </div>
          <div className="video-stage" id="video-stage">
            {video && (
              <iframe
                src={"https://www.youtube-nocookie.com/embed/" + video.youtubeId + "?autoplay=1&rel=0"}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            )}
          </div>
        </div>
      </div>

      {/* MODAL DE MAPAS DE ARQUITETURA (IFRAME ISOLADO) */}
      <div
        className={simulador ? "modal aberto" : "modal"}
        id="map-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="map-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) setMapa(null);
        }}
      >
        <div className="modal-box modal-mapa">
          <div className="modal-cab">
            <div className="modal-tit">
              <strong id="map-modal-title">{simulador ? simulador.title : "Arquitetura"}</strong>
              <span id="map-modal-sub">{simulador?.sub}</span>
            </div>
            <div className="modal-acoes">
              <a className="botao botao-sm" id="map-modal-ext" href={simulador ? simulador.url : "#"} target="_blank" rel="noopener">Abrir em nova aba ↗</a>
              <button type="button" className="modal-fechar" id="map-modal-close" aria-label="Fechar simulador" onClick={() => setMapa(null)}>×</button>
            </div>
          </div>
          <div className="mapa-stage" id="map-stage">
            {simulador && <iframe src={simulador.url} title={simulador.title} loading="eager"></iframe>}
          </div>
        </div>
      </div>
    </>
  );
}
