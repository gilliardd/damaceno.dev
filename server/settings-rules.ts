/**
 * Configurações editáveis no painel (/admin). A foto (`foto`) fica fora desta lista:
 * ela só entra pela rota de upload.
 */
export const SETTING_KEYS = [
  "contact_email",
  "contact_whatsapp",
  "social_github",
  "social_linkedin",
  "social_instagram",
  "social_youtube",
  "pixel_id",
  "gtm_id",
  "ga_id",
  "google_site_verification",
  "video_00log",
  "video_00move",
  "video_shield",
  "video_docskit",
  "video_agendamento",
] as const;

const KEY_SET = new Set<string>(SETTING_KEYS);

/** O que o site mostra enquanto nada foi salvo no painel: os contatos do site original. */
export const SETTING_DEFAULTS: Record<string, string> = {
  contact_email: "damaceno02@hotmail.com",
  contact_whatsapp: "5549999214230",
  social_github: "https://github.com/gilliardd",
  social_linkedin: "https://www.linkedin.com/in/gilliard-damaceno-5449b41b8/",
  video_00log: "https://youtu.be/T_Q0_88a7HI",
  video_agendamento: "https://youtu.be/D1k-T8e9dyk",
};

const HTTPS_KEYS = new Set(["social_github", "social_linkedin", "social_instagram", "social_youtube"]);

// Sem aspas, <, >, crase e $: o valor vai para HTML e atributos do site
const EMAIL_RE = /^[^\s@"'<>`$]+@[^\s@"'<>`$]+\.[^\s@"'<>`$]+$/;

function isHttpsUrl(value: string) {
  if (/[\s"'<>`$\\]/.test(value)) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

/** ID do vídeo a partir de um link do YouTube (watch, youtu.be, embed, shorts, live) ou do próprio ID. */
function youtubeId(value: string): string | null {
  if (YOUTUBE_ID.test(value)) return value;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.split("/")[1];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const [, first, second] = url.pathname.split("/");
    id = first === "watch" ? url.searchParams.get("v") : ["embed", "shorts", "live"].includes(first) ? second : null;
  }
  return id && YOUTUBE_ID.test(id) ? id : null;
}

type Prepared = { ok: true; key: string; value: string } | { ok: false; message: string };

/** Valida e normaliza um valor antes de salvar. Valor vazio é aceito: o item some do site. */
export function prepareSetting(key: unknown, rawValue: unknown): Prepared {
  if (typeof key !== "string" || !KEY_SET.has(key)) {
    return { ok: false, message: `A chave "${String(key)}" não é permitida.` };
  }
  if (rawValue !== undefined && rawValue !== null && typeof rawValue !== "string") {
    return { ok: false, message: `O campo ${key} deve ser texto.` };
  }
  const value = (rawValue ?? "").trim();
  if (value === "") return { ok: true, key, value };

  if (key === "contact_email") {
    if (value.length > 254 || !EMAIL_RE.test(value)) {
      return { ok: false, message: "Informe um e-mail válido." };
    }
    return { ok: true, key, value };
  }

  if (key === "contact_whatsapp") {
    if (!/^[0-9 +().-]+$/.test(value)) {
      return { ok: false, message: "O WhatsApp deve conter apenas números (com DDD)." };
    }
    let digits = value.replace(/\D/g, "");
    // Número brasileiro digitado sem o código do país: (49) 99921-4230
    if (digits.length === 10 || digits.length === 11) digits = `55${digits}`;
    if (digits.length < 12 || digits.length > 15) {
      return { ok: false, message: "Informe o WhatsApp com DDD, por exemplo (49) 99921-4230." };
    }
    return { ok: true, key, value: digits };
  }

  if (HTTPS_KEYS.has(key)) {
    if (value.length > 500 || !isHttpsUrl(value)) {
      return { ok: false, message: "Os links das redes sociais devem ser endereços completos, começando com https://" };
    }
    return { ok: true, key, value };
  }

  // Vídeos dos projetos: qualquer formato de link do YouTube é salvo como https://youtu.be/<id>
  if (key.startsWith("video_")) {
    const id = youtubeId(value);
    if (!id) {
      return { ok: false, message: "Cole o link do vídeo no YouTube, por exemplo https://youtu.be/T_Q0_88a7HI" };
    }
    return { ok: true, key, value: `https://youtu.be/${id}` };
  }

  if (key === "pixel_id") {
    if (!/^\d{5,20}$/.test(value)) {
      return { ok: false, message: "O ID do Pixel da Meta deve conter apenas números (de 5 a 20 dígitos)." };
    }
    return { ok: true, key, value };
  }

  if (key === "gtm_id") {
    const id = value.toUpperCase();
    if (!/^GTM-[A-Z0-9]{4,12}$/.test(id)) {
      return { ok: false, message: "O ID do Google Tag Manager deve estar no formato GTM-XXXXXXX." };
    }
    return { ok: true, key, value: id };
  }

  if (key === "ga_id") {
    const id = value.toUpperCase();
    if (!/^G-[A-Z0-9]{4,20}$/.test(id)) {
      return { ok: false, message: "O ID do Google Analytics deve estar no formato G-XXXXXXXXXX." };
    }
    return { ok: true, key, value: id };
  }

  // google_site_verification
  if (!/^[A-Za-z0-9_-]{10,100}$/.test(value)) {
    return {
      ok: false,
      message: "O código do Search Console é só o valor de content da meta tag (letras, números, _ e -).",
    };
  }
  return { ok: true, key, value };
}
