/** Idiomas do site. Português fica em "/", os outros em "/en" e "/es". */
export const LANGS = ["pt", "en", "es"] as const;
export type Lang = (typeof LANGS)[number];

/** /en e /en/qualquer-coisa são inglês, /es idem para espanhol; o resto é português. */
export function langFromPath(urlPath: string): Lang {
  const match = /^\/(en|es)(\/|$)/.exec(urlPath);
  return match ? (match[1] as Lang) : "pt";
}

export const SITE_URL = "https://damaceno.dev";

/** Endereço da página pública em cada idioma. */
export const langPath = (lang: Lang) => (lang === "pt" ? "/" : `/${lang}`);

/** Textos do <head> por idioma (server/html.ts) e o nome de cada idioma no seletor do cabeçalho. */
export const HEAD: Record<Lang, { htmlLang: string; nome: string; description: string; ogDescription: string; notFoundTitle: string }> = {
  pt: {
    htmlLang: "pt-BR",
    nome: "Português",
    description:
      "Gilliard Damaceno, desenvolvedor full-stack sênior e líder técnico. Produto, API, app, infraestrutura e defesa ativa em produção.",
    ogDescription: "Produto, API, app, infraestrutura e defesa ativa do código ao kernel.",
    notFoundTitle: "Página não encontrada — damaceno.dev",
  },
  en: {
    htmlLang: "en",
    nome: "English",
    description:
      "Gilliard Damaceno, senior full-stack developer and tech lead. Product, API, app, infrastructure and active defense in production.",
    ogDescription: "Product, API, app, infrastructure and active defense from code to kernel.",
    notFoundTitle: "Page not found — damaceno.dev",
  },
  es: {
    htmlLang: "es",
    nome: "Español",
    description:
      "Gilliard Damaceno, desarrollador full-stack sénior y líder técnico. Producto, API, app, infraestructura y defensa activa en producción.",
    ogDescription: "Producto, API, app, infraestructura y defensa activa del código al kernel.",
    notFoundTitle: "Página no encontrada — damaceno.dev",
  },
};
