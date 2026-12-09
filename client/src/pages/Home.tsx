import { useEffect, useRef, useState } from "react";
import { HEAD, LANGS, langPath, type Lang } from "@shared/i18n";
import { conteudo } from "@/content";
import { useSettings } from "@/lib/initial-data";

/* 2. MODAL DE VÍDEO (PROJETOS) — o vídeo de cada projeto é cadastrado no painel (/admin → Vídeos); títulos em client/src/content */
const DEMOS = {
  log: "video_00log",
  move: "video_00move",
  shield: "video_shield",
  docs: "video_docskit",
  agendamento: "video_agendamento",
};

/* 3. MODAL DE MAPAS SEPARADOS (IFRAME) — as versões traduzidas ficam em mapas/en e mapas/es */
const MAPS = {
  defesa: "defesa.html",
  microservicos: "mapa_microservicos.html",
  dev: "esteira_dev.html",
  mkt: "esteira_mkt.html",
};

type DemoKey = keyof typeof DEMOS;
type MapKey = keyof typeof MAPS;

const NAV = ["seguranca", "projetos", "arquitetura", "experiencia", "stack", "aprendendo", "contato"] as const;

function Bandeira({ lang }: { lang: Lang }) {
  if (lang === "pt") {
    return (
      <svg viewBox="0 0 22 15" aria-hidden="true">
        <path fill="#009b3a" d="M0 0h22v15H0z" />
        <path fill="#fedf00" d="M11 1.8 20 7.5 11 13.2 2 7.5z" />
        <circle fill="#002776" cx="11" cy="7.5" r="3.3" />
      </svg>
    );
  }
  if (lang === "en") {
    return (
      <svg viewBox="0 0 22 15" aria-hidden="true">
        <path fill="#fff" d="M0 0h22v15H0z" />
        <path fill="#b22234" d="M0 0h22v1.15H0zM0 2.31h22v1.15H0zM0 4.62h22v1.15H0zM0 6.92h22v1.16H0zM0 9.23h22v1.15H0zM0 11.54h22v1.15H0zM0 13.85h22V15H0z" />
        <path fill="#3c3b6e" d="M0 0h9.6v8.08H0z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 22 15" aria-hidden="true">
      <path fill="#aa151b" d="M0 0h22v15H0z" />
      <path fill="#f1bf00" d="M0 3.75h22v7.5H0z" />
    </svg>
  );
}

/* Ícones das redes sociais do cabeçalho (viewBox 24) */
const ICONES = {
  GitHub: (
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  ),
  LinkedIn: (
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  ),
  Instagram: (
    <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.4" cy="6.6" r="1.3" />
    </>
  ),
  YouTube: (
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  ),
};

/** Só aceita link https (os valores vêm do painel). */
function httpsUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    return new URL(value).protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

/**
 * 5549999214230 → (49) 99921-4230; em inglês e espanhol, com o código do país: +55 (49) 99921-4230.
 * Número de outro país aparece como +<dígitos>.
 */
function formatWhatsapp(digits: string, lang: Lang): string {
  const br = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(digits);
  if (!br) return `+${digits}`;
  return `${lang === "pt" ? "" : "+55 "}(${br[1]}) ${br[2]}-${br[3]}`;
}

export function Home({ lang }: { lang: Lang }) {
  const t = conteudo[lang];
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
  const redes = (
    [
      ["GitHub", github],
      ["LinkedIn", linkedin],
      ["Instagram", instagram],
      ["YouTube", youtube],
    ] as const
  ).filter((rede): rede is readonly [keyof typeof ICONES, string] => rede[1] !== null);
  const foto = /^\/uploads\/foto-\d+\.\w+$/.test(settings.foto || "") ? settings.foto : "";

  const item = t.seguranca.camadas[layer];
  // O painel salva os vídeos como https://youtu.be/<id>. Projeto sem vídeo mostra "Demo em breve".
  const youtubeId = (key: DemoKey) => /^https:\/\/youtu\.be\/([A-Za-z0-9_-]{11})$/.exec(settings[DEMOS[key]] || "")?.[1];
  const botaoDemo = (key: DemoKey, extra = "") =>
    youtubeId(key) ? (
      <button type="button" className={`btn-demo${extra}`} onClick={() => setDemo(key)}>{t.projetos.assistir}</button>
    ) : (
      <span className={`em-breve${extra}`}>{t.projetos.emBreve}</span>
    );
  const video = demo ? { ...t.demos[demo], youtubeId: youtubeId(demo) ?? "" } : null;
  const mapaUrl = (key: MapKey) => `/mapas/${lang === "pt" ? "" : lang + "/"}${MAPS[key]}`;
  const simulador = mapa ? { title: t.mapas[mapa], sub: mapaUrl(mapa).slice(1), url: mapaUrl(mapa) } : null;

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
    const sections = NAV.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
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
        setCopiado(t.contato.copiado + email);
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
          <a className="marca" href="#inicio" aria-label={t.nav.inicio}>damaceno<span>.</span>dev</a>
          <nav aria-label={t.nav.rotulo} ref={navRef}>
            {NAV.map((id) => (
              <a key={id} href={`#${id}`} className={ativo === id ? "ativo" : undefined}>{t.nav[id]}</a>
            ))}
          </nav>
          <div className="topo-extras">
            {redes.length > 0 && (
              <div className="redes" role="group" aria-label={t.nav.redes}>
                {redes.map(([nome, url]) => (
                  <a key={nome} href={url} target="_blank" rel="noopener" aria-label={nome} title={nome}>
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{ICONES[nome]}</svg>
                  </a>
                ))}
              </div>
            )}
          <div className="idiomas" role="group" aria-label={t.nav.idiomas}>
            {LANGS.map((l) => (
              <a
                key={l}
                href={langPath(l) + (ativo ? `#${ativo}` : "")}
                hrefLang={HEAD[l].htmlLang}
                lang={HEAD[l].htmlLang}
                aria-label={HEAD[l].nome}
                title={HEAD[l].nome}
                aria-current={l === lang ? "true" : undefined}
              >
                <Bandeira lang={l} />
              </a>
            ))}
          </div>
          </div>
        </div>
      </div>

      <section className="hero" id="inicio">
        <div className={foto ? "hero-miolo com-foto" : "hero-miolo"}>
          <div className="hero-texto">
            <span className="barra" aria-hidden="true"></span>
            <h1>Gilliard Damaceno</h1>
            <p className="lead">{t.hero.lead}</p>
            <div className="acoes">
              <a className="botao botao-destaque" href="#seguranca">{t.hero.verSeguranca}</a>
              <a className="botao" href="#projetos">{t.hero.verProjetos}</a>
              <a className="botao" href="#arquitetura">{t.hero.verArquitetura}</a>
            </div>
          </div>
          {foto && (
            <figure className="hero-foto">
              <img src={foto} alt="Gilliard Damaceno" width={800} height={1000} decoding="async" />
            </figure>
          )}
        </div>
        <div className="hero-pe rotulo">
          <span>{t.hero.cargo}</span>
          <span>damaceno.dev</span>
        </div>
      </section>

      {/* 01 — SEGURANÇA */}
      <section className="secao" id="seguranca">
        <div className="rotulo" data-reveal>{t.seguranca.rotulo}</div>
        <div className="corpo">
          <h2 data-reveal>{t.seguranca.titulo}</h2>
          <p className="texto" data-reveal>{t.seguranca.texto}</p>

          <div className="seguranca-grid" data-reveal>
            <div className="cartao defesa-card">
              <div className="defesa-topo">
                <span className="rotulo">{t.seguranca.cardRotulo}</span>
                <span className="dica">{t.seguranca.dica}</span>
              </div>

              <div className="camadas-tabs" role="group" aria-label={t.seguranca.grupo}>
                {t.seguranca.camadas.map((camada, i) => (
                  <button key={i} type="button" className="camada-btn" aria-pressed={layer === i} onClick={() => setLayer(i)}>
                    <span className="num">{`0${i + 1}`}</span>
                    <span className="nome">{camada.nome}</span>
                  </button>
                ))}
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
                <span className="rotulo">{t.seguranca.rodape}</span>
                <button type="button" className="botao botao-sm botao-destaque" onClick={() => setMapa("defesa")}>{t.seguranca.abrirSoc}</button>
              </div>
            </div>

            <div className="seguranca-lateral">
              {[t.seguranca.construo, t.seguranca.principios].map((bloco) => (
                <div className="cartao" key={bloco.rotulo}>
                  <div className="rotulo">{bloco.rotulo}</div>
                  <ul className="pontos">
                    {bloco.itens.map((ponto) => (
                      <li key={ponto}>{ponto}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 02 — PROJETOS */}
      <section className="secao" id="projetos">
        <div className="cabeca">
          <div className="rotulo" data-reveal>{t.projetos.rotulo}</div>
          <div>
            <h2 data-reveal>{t.projetos.titulo}</h2>
            <p className="texto" data-reveal>{t.projetos.texto}</p>
          </div>
        </div>

        <div className="grade" data-reveal>
          <article className="cartao proj">
            <div className="cab rotulo"><span>01</span><span>{t.projetos.log.tag}</span></div>
            <div>
              <h3 style={{ color: "var(--log)" }}>00log</h3>
              <div className="tipo">{t.projetos.log.tipo}</div>
              <p>{t.projetos.log.texto}</p>
            </div>
            <div className="pe">
              <span>{t.projetos.log.stack}</span>
              {botaoDemo("log")}
            </div>
          </article>

          <article className="cartao proj">
            <div className="cab rotulo"><span>02</span><span>{t.projetos.move.tag}</span></div>
            <div>
              <h3 style={{ color: "var(--accent)" }}>00move</h3>
              <div className="tipo">{t.projetos.move.tipo}</div>
              <p>{t.projetos.move.texto}</p>
            </div>
            <div className="pe">
              <span>{t.projetos.move.stack}</span>
              {botaoDemo("move")}
            </div>
          </article>

          <article className="cartao proj proj-shield">
            <div className="cab rotulo"><span>03</span><span>{t.projetos.shield.tag}</span></div>
            <div>
              <h3>Shield</h3>
              <div className="tipo">{t.projetos.shield.tipo}</div>
              <p>{t.projetos.shield.texto}</p>
              <ol className="niveis">
                {t.projetos.shield.niveis.map((nivel, i, todos) => (
                  <li key={nivel.rotulo} className={i === todos.length - 1 ? "topo-nivel" : undefined}><span className="rotulo">{nivel.rotulo}</span><b>{nivel.nome}</b>{nivel.texto}</li>
                ))}
              </ol>
            </div>
            <div className="pe">
              <span>{t.projetos.shield.stack}</span>
              {botaoDemo("shield")}
            </div>
          </article>

          <article className="cartao proj">
            <div className="cab rotulo"><span>04</span><span>{t.projetos.docs.tag}</span></div>
            <div>
              <h3>docs-kit</h3>
              <div className="tipo">{t.projetos.docs.tipo}</div>
              <p>{t.projetos.docs.texto}</p>
            </div>
            <div className="pe">
              <span>{t.projetos.docs.stack}</span>
              {botaoDemo("docs")}
            </div>
          </article>

          <article className="cartao proj">
            <div className="cab rotulo"><span>05</span><span>{t.projetos.agenda.tag}</span></div>
            <div>
              <h3>{t.projetos.agenda.nome}</h3>
              <div className="tipo">{t.projetos.agenda.tipo}</div>
              <p>{t.projetos.agenda.texto}</p>
            </div>
            <div className="pe">
              {botaoDemo("agendamento", " so-dir")}
            </div>
          </article>
        </div>
      </section>

      {/* 03 — ARQUITETURA (MAPAS SEPARADOS) */}
      <section className="secao" id="arquitetura">
        <div className="cabeca">
          <div className="rotulo" data-reveal>{t.arquitetura.rotulo}</div>
          <div>
            <h2 data-reveal>{t.arquitetura.titulo}</h2>
            <p className="texto" data-reveal>{t.arquitetura.texto}</p>
          </div>
        </div>

        <div className="arq-bloco" data-reveal>
          <div className="arq-subtitulo">
            <span className="rotulo">{t.arquitetura.bloco1}</span>
            <span className="mono" style={{ fontSize: "11px", color: "var(--text3)" }}>{t.arquitetura.bloco1Nota}</span>
          </div>
          <div className="arq-grade">
            <article className="cartao arq-card">
              <div>
                <div className="topo" style={{ marginBottom: "16px" }}>
                  <span className="rotulo">{t.arquitetura.defesa.rotulo}</span>
                  <span className="arq-tag">{t.arquitetura.defesa.tag}</span>
                </div>
                <h3>{t.arquitetura.defesa.nome}</h3>
                <p>{t.arquitetura.defesa.texto}</p>
              </div>
              <div className="arq-acoes">
                <button type="button" className="botao botao-sm botao-destaque" onClick={() => setMapa("defesa")}>{t.arquitetura.abrir}</button>
              </div>
            </article>

            <article className="cartao arq-card">
              <div>
                <div className="topo" style={{ marginBottom: "16px" }}>
                  <span className="rotulo">{t.arquitetura.micro.rotulo}</span>
                  <span className="arq-tag">{t.arquitetura.micro.tag}</span>
                </div>
                <h3>{t.arquitetura.micro.nome}</h3>
                <p>{t.arquitetura.micro.texto}</p>
              </div>
              <div className="arq-acoes">
                <button type="button" className="botao botao-sm botao-destaque" onClick={() => setMapa("microservicos")}>{t.arquitetura.abrir}</button>
              </div>
            </article>

            <article className="cartao arq-card">
              <div>
                <div className="topo" style={{ marginBottom: "16px" }}>
                  <span className="rotulo">{t.arquitetura.dev.rotulo}</span>
                  <span className="arq-tag">{t.arquitetura.dev.tag}</span>
                </div>
                <h3>{t.arquitetura.dev.nome}</h3>
                <p>{t.arquitetura.dev.texto}</p>
              </div>
              <div className="arq-acoes">
                <button type="button" className="botao botao-sm botao-destaque" onClick={() => setMapa("dev")}>{t.arquitetura.abrir}</button>
              </div>
            </article>
          </div>
        </div>

        <hr className="arq-divisor" data-reveal />

        <div className="arq-bloco" data-reveal>
          <div className="arq-subtitulo">
            <span className="rotulo">{t.arquitetura.bloco2}</span>
            <span className="mono" style={{ fontSize: "11px", color: "var(--text3)" }}>{t.arquitetura.bloco2Nota}</span>
          </div>
          <article className="cartao arq-card arq-mkt-card">
            <div>
              <div className="topo" style={{ marginBottom: "16px" }}>
                <span className="rotulo">{t.arquitetura.mkt.rotulo}</span>
                <span className="arq-tag">{t.arquitetura.mkt.tag}</span>
              </div>
              <h3>{t.arquitetura.mkt.nome}</h3>
              <p>{t.arquitetura.mkt.texto}</p>
            </div>
            <div className="arq-acoes">
              <button type="button" className="botao botao-sm botao-destaque" onClick={() => setMapa("mkt")}>{t.arquitetura.abrir}</button>
            </div>
          </article>
        </div>
      </section>

      {/* FAIXA CONTRASTE */}
      <section className="claro">
        <div className="rotulo" data-reveal>{t.claro.rotulo}</div>
        <h2 data-reveal>{t.claro.a}<span>{t.claro.b}</span></h2>
      </section>

      {/* 04 — EXPERIÊNCIA */}
      <section className="secao" id="experiencia">
        <div className="col-esq" data-reveal>
          <div className="rotulo">{t.experiencia.rotulo}</div>
          <button type="button" className="botao botao-sm" id="btn-print" onClick={() => window.print()}>{t.experiencia.imprimir}</button>
        </div>
        <div className="corpo">
          <h2 data-reveal>{t.experiencia.titulo}</h2>
          <ol className="tempo" data-reveal>
            {t.experiencia.itens.map((exp) => (
              <li key={exp.nome}>
                <span className="quando rotulo">{exp.quando}</span>
                <div>
                  <h3>{exp.nome}</h3>
                  {exp.cargo && <div className="cargo">{exp.cargo}</div>}
                  <p>{exp.texto}</p>
                  {exp.tags.length > 0 && (
                    <div className="exp-tags">
                      {exp.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  )}
                  {exp.atalho && (
                    <div className="exp-atalho">
                      <button type="button" className="botao botao-sm" onClick={() => setMapa("microservicos")}>{t.experiencia.atalho}</button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 05 — STACK */}
      <section className="secao" id="stack">
        <div className="rotulo" data-reveal>{t.stack.rotulo}</div>
        <div className="corpo">
          <h2 data-reveal>{t.stack.titulo}</h2>
          <dl className="stack" data-reveal>
            {t.stack.itens.map((linha, i) => (
              <div key={linha.dt} className={i === 0 ? "destaque-seg" : undefined}>
                <dt className="rotulo">{linha.dt}</dt>
                <dd>{linha.dd}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 06 — O QUE ESTOU APRENDENDO */}
      <section className="secao" id="aprendendo">
        <div className="rotulo" data-reveal>{t.aprendendo.rotulo}</div>
        <div className="corpo">
          <h2 data-reveal>{t.aprendendo.titulo}</h2>
          <div className="aprendizado-grade" data-reveal>
            {t.aprendendo.itens.map((curso) => (
              <article className="cartao aprendizado-card" key={curso.rotulo}>
                <span className="rotulo">{curso.rotulo}</span>
                <h3>{curso.nome}</h3>
                <p>{curso.texto}</p>
              </article>
            ))}
          </div>

          <div className="graduacao" data-reveal>
            <div className="rotulo">{t.aprendendo.graduacao}</div>
            <dl className="stack">
              {t.aprendendo.cursos.map((curso) => (
                <div key={curso.dt}>
                  <dt className="rotulo">{curso.dt}</dt>
                  <dd>{curso.dd}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 07 — CONTATO */}
      <section className="secao" id="contato">
        <div className="linha">
          <div className="rotulo" data-reveal>{t.contato.rotulo}</div>
          <div>
            <p className="chamada" data-reveal>{t.contato.chamadaA}<br /><span>{t.contato.chamadaB}</span></p>
            <div className="contatos" data-reveal>
              {email && <button type="button" className="botao" id="btn-copy-email" onClick={copiarEmail}>{t.contato.copiar}</button>}
              {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener">{`WhatsApp ${formatWhatsapp(whatsapp, lang)}`}</a>}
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
              <strong id="video-modal-title">{video ? video.title : t.modal.demonstracao}</strong>
              <span id="video-modal-sub">{video?.sub}</span>
            </div>
            <div className="modal-acoes">
              <a className="botao botao-sm" id="video-modal-yt" href={video ? "https://youtu.be/" + video.youtubeId : "#"} target="_blank" rel="noopener">YouTube ↗</a>
              <button type="button" className="modal-fechar" id="video-modal-close" aria-label={t.modal.fecharVideo} onClick={() => setDemo(null)}>×</button>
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
              <strong id="map-modal-title">{simulador ? simulador.title : t.modal.arquitetura}</strong>
              <span id="map-modal-sub">{simulador?.sub}</span>
            </div>
            <div className="modal-acoes">
              <button type="button" className="modal-fechar" id="map-modal-close" aria-label={t.modal.fecharMapa} onClick={() => setMapa(null)}>×</button>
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
