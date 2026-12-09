import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import "@/admin.css";

type Values = Record<string, string>;
type TabKey = "contatos" | "redes" | "foto" | "videos" | "rastreadores";

interface Field {
  key: string;
  label: string;
  placeholder: string;
  hint?: string;
  type?: string;
  mono?: boolean;
}

interface Panel {
  key: TabKey;
  label: string;
  title: string;
  description: string;
  fields: Field[];
}

const PANELS: Panel[] = [
  {
    key: "contatos",
    label: "Contatos",
    title: "Contatos",
    description: "Aparecem na seção Contato do site. Campo em branco some do site.",
    fields: [
      {
        key: "contact_email",
        label: "E-mail",
        placeholder: "voce@exemplo.com",
        type: "email",
        hint: "Usado no botão “Copiar e-mail”.",
      },
      {
        key: "contact_whatsapp",
        label: "WhatsApp",
        placeholder: "(49) 99921-4230",
        type: "tel",
        hint: "Número com DDD. O site monta o link do WhatsApp sozinho.",
      },
    ],
  },
  {
    key: "redes",
    label: "Redes sociais",
    title: "Redes sociais",
    description: "Links que aparecem ao lado dos contatos. Campo em branco some do site.",
    fields: [
      { key: "social_github", label: "GitHub", placeholder: "https://github.com/usuario", type: "url" },
      { key: "social_linkedin", label: "LinkedIn", placeholder: "https://www.linkedin.com/in/usuario/", type: "url" },
      { key: "social_instagram", label: "Instagram", placeholder: "https://www.instagram.com/usuario/", type: "url" },
      { key: "social_youtube", label: "YouTube", placeholder: "https://www.youtube.com/@canal", type: "url" },
    ],
  },
  {
    key: "foto",
    label: "Foto",
    title: "Foto",
    description: "Aparece no topo do site, ao lado do seu nome. Sem foto, o topo fica só com o texto.",
    fields: [],
  },
  {
    key: "videos",
    label: "Vídeos",
    title: "Vídeos dos projetos",
    description:
      "Vídeo de demonstração de cada card da seção Projetos. Cole o link do YouTube. Com vídeo, o card mostra o botão “Assistir demo”; em branco, mostra “Demo em breve”.",
    fields: [
      { key: "video_00log", label: "00log", placeholder: "https://youtu.be/…", type: "url" },
      { key: "video_00move", label: "00move", placeholder: "https://youtu.be/…", type: "url" },
      { key: "video_shield", label: "Shield", placeholder: "https://youtu.be/…", type: "url" },
      { key: "video_docskit", label: "docs-kit", placeholder: "https://youtu.be/…", type: "url" },
      { key: "video_agendamento", label: "Agendamento com IA", placeholder: "https://youtu.be/…", type: "url" },
    ],
  },
  {
    key: "rastreadores",
    label: "Rastreadores",
    title: "Rastreadores",
    description: "Cole só o ID de cada ferramenta. Eles rodam apenas no site público, nunca neste painel. Campo em branco desliga o rastreador.",
    fields: [
      {
        key: "pixel_id",
        label: "Pixel da Meta (Facebook/Instagram)",
        placeholder: "123456789012345",
        hint: "Só os números do ID do Pixel.",
        mono: true,
      },
      {
        key: "gtm_id",
        label: "Google Tag Manager",
        placeholder: "GTM-XXXXXXX",
        hint: "ID do contêiner.",
        mono: true,
      },
      {
        key: "ga_id",
        label: "Google Analytics 4",
        placeholder: "G-XXXXXXXXXX",
        hint: "ID de métricas. Se o Analytics já estiver dentro do Tag Manager, deixe este em branco para não contar em dobro.",
        mono: true,
      },
      {
        key: "google_site_verification",
        label: "Google Search Console",
        placeholder: "código de verificação",
        hint: "Só o valor de content da meta tag google-site-verification.",
        mono: true,
      },
    ],
  },
];

const campo =
  "h-12 w-full rounded-xl border border-borda2 bg-fundo px-4 text-[15px] text-texto outline-none transition-colors focus:border-destaque";

/** Reduz a foto no navegador antes de enviar: o site carrega rápido no celular e o upload fica leve. */
async function prepararFoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const escala = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  const ctx = canvas.getContext("2d")!;
  const toBlob = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const webp = await toBlob("image/webp", 0.86);
  if (webp?.type === "image/webp") return new File([webp], "foto.webp", { type: webp.type });

  // Navegador sem WebP no canvas: JPEG, com o fundo do site por baixo de eventuais transparências
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#1A1C20";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const jpeg = await toBlob("image/jpeg", 0.88);
  if (!jpeg) throw new Error("Não foi possível preparar a imagem.");
  return new File([jpeg], "foto.jpg", { type: "image/jpeg" });
}

export function Admin() {
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [loadError, setLoadError] = useState("");
  const [user, setUser] = useState("");
  const [saved, setSaved] = useState<Values>({});
  const [draft, setDraft] = useState<Values>({});
  const [tab, setTab] = useState<TabKey>("contatos");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "erro"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const panel = PANELS.find((p) => p.key === tab)!;

  // Sessão expirada em qualquer chamada: volta para o login
  const api = async (url: string, init?: RequestInit) => {
    const res = await fetch(url, init);
    if (res.status === 401) {
      setLocation("/login");
      throw new Error("Sessão expirada. Entre novamente.");
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Não foi possível concluir a operação.");
    return data;
  };

  useEffect(() => {
    (async () => {
      try {
        const me = await api("/api/auth/me");
        const values = await api("/api/settings");
        setUser(me.username);
        setSaved(values);
        setDraft(values);
        setStatus("ready");
      } catch (err) {
        setLoadError((err as Error).message);
        setStatus("error");
      }
    })();
  }, []);

  const changeTab = (key: TabKey) => {
    setTab(key);
    setNotice(null);
  };

  const dirty = panel.fields.some((f) => (draft[f.key] ?? "") !== (saved[f.key] ?? ""));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const values: Values = {};
      for (const f of panel.fields) values[f.key] = draft[f.key] ?? "";
      const fresh = await api("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ values }),
      });
      setSaved(fresh);
      setDraft((d) => ({ ...d, ...Object.fromEntries(panel.fields.map((f) => [f.key, fresh[f.key] ?? ""])) }));
      setNotice({ kind: "ok", text: "Salvo. O site já está atualizado." });
    } catch (err) {
      setNotice({ kind: "erro", text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const uploadFoto = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setNotice(null);
    try {
      const body = new FormData();
      body.append("file", await prepararFoto(file).catch(() => file));
      const { path } = await api("/api/upload/foto", { method: "POST", body });
      setSaved((s) => ({ ...s, foto: path }));
      setNotice({ kind: "ok", text: "Foto atualizada. O site já está mostrando a nova." });
    } catch (err) {
      setNotice({ kind: "erro", text: (err as Error).message });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removeFoto = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await api("/api/upload/foto", { method: "DELETE" });
      setSaved(({ foto: _foto, ...rest }) => rest);
      setNotice({ kind: "ok", text: "Foto removida do site." });
    } catch (err) {
      setNotice({ kind: "erro", text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setLocation("/login");
  };

  if (status === "loading") {
    return <main className="painel flex min-h-[100dvh] items-center justify-center text-sm text-texto3">Carregando…</main>;
  }

  if (status === "error") {
    return (
      <main className="painel flex min-h-[100dvh] flex-col items-center justify-center gap-5 px-5 text-center">
        <p className="max-w-[420px] text-[15px] leading-relaxed text-texto2">{loadError}</p>
        <button type="button" className="botao botao-sm" onClick={() => window.location.reload()}>Tentar de novo</button>
      </main>
    );
  }

  return (
    <div className="painel min-h-[100dvh]">
      <header className="sticky top-0 z-20 border-b border-borda bg-fundo/90 backdrop-blur">
        <div className="mx-auto flex min-h-[68px] max-w-[1080px] items-center justify-between gap-3 px-5 sm:px-8">
          <div className="flex min-w-0 items-baseline gap-3">
            <a className="marca" href="/" aria-label="damaceno.dev, abrir o site">damaceno<span>.</span>dev</a>
            <span className="rotulo hidden sm:inline">Painel</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a className="botao botao-sm" href="/" target="_blank" rel="noopener">Ver site ↗</a>
            <button type="button" className="botao botao-sm" onClick={logout}>Sair</button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1080px] px-5 pb-16 pt-6 sm:px-8 md:grid md:grid-cols-[200px_minmax(0,1fr)] md:gap-12 md:pt-12">
        {/* No celular as abas rolam na horizontal; no desktop viram menu lateral */}
        <nav
          aria-label="Seções do painel"
          className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 md:sticky md:top-[100px] md:mx-0 md:mb-0 md:flex-col md:gap-1 md:self-start md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {PANELS.map((p) => (
            <button
              key={p.key}
              type="button"
              aria-current={p.key === tab ? "page" : undefined}
              onClick={() => changeTab(p.key)}
              className={`h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-xl border px-4 text-left text-sm font-bold transition-colors ${
                p.key === tab
                  ? "border-destaque bg-superficie2 text-texto"
                  : "border-borda bg-transparent text-texto2 hover:border-borda2 hover:text-texto md:border-transparent"
              }`}
            >
              {p.label}
            </button>
          ))}
        </nav>

        <main className="min-w-0">
          <h1 className="text-[clamp(26px,4vw,36px)] font-bold leading-tight tracking-[-0.02em]">{panel.title}</h1>
          <p className="mt-3 max-w-[620px] text-[15px] leading-relaxed text-texto2">{panel.description}</p>

          {panel.key === "foto" ? (
            <div className="cartao mt-7 flex flex-col gap-6 sm:flex-row sm:items-center sm:p-8">
              <div className="aspect-[4/5] w-[150px] shrink-0 overflow-hidden rounded-2xl border border-borda2 bg-fundo sm:w-[180px]">
                {saved.foto ? (
                  <img src={saved.foto} alt="Foto atual do site" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center px-4 text-center text-xs leading-relaxed text-texto3">Nenhuma foto enviada</div>
                )}
              </div>
              <div className="flex min-w-0 flex-col gap-4">
                <p className="text-sm leading-relaxed text-texto3">
                  JPG, PNG ou WebP. Prefira uma foto na vertical, com você no centro: o site mostra em formato retrato. A imagem é reduzida automaticamente antes do envio.
                </p>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => uploadFoto(e.target.files?.[0])}
                />
                <div className="flex flex-wrap gap-3">
                  <button type="button" className="botao botao-destaque disabled:opacity-50" disabled={busy} onClick={() => fileRef.current?.click()}>
                    {busy ? "Enviando..." : saved.foto ? "Trocar foto" : "Enviar foto"}
                  </button>
                  {saved.foto && (
                    <button type="button" className="botao disabled:opacity-50" disabled={busy} onClick={removeFoto}>Remover foto</button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={save} className="cartao mt-7 flex flex-col gap-6 sm:p-8" noValidate>
              {panel.fields.map((f) => (
                <label key={f.key} className="flex flex-col gap-2">
                  <span className="rotulo">{f.label}</span>
                  <input
                    type={f.type || "text"}
                    value={draft[f.key] ?? ""}
                    onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    autoComplete="off"
                    spellCheck={false}
                    className={f.mono ? `${campo} font-mono` : campo}
                  />
                  {f.hint && <span className="text-[13px] leading-relaxed text-texto3">{f.hint}</span>}
                </label>
              ))}
              <div className="flex flex-wrap items-center gap-4 border-t border-borda pt-6">
                <button type="submit" className="botao botao-destaque disabled:opacity-50" disabled={busy || !dirty}>
                  {busy ? "Salvando..." : "Salvar"}
                </button>
                {dirty && !busy && <span className="text-[13px] text-texto3">Alterações não salvas</span>}
              </div>
            </form>
          )}

          <div aria-live="polite" className="mt-4 min-h-[24px] text-sm leading-relaxed">
            {notice && <span className={notice.kind === "ok" ? "text-destaque-texto" : "text-red-300"}>{notice.text}</span>}
          </div>

          <p className="mt-8 text-xs text-texto3">Conectado como {user}</p>
        </main>
      </div>
    </div>
  );
}
