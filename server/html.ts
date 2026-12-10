import path from "path";
import { HEAD, LANGS, SITE_URL, langPath, type Lang } from "@shared/i18n";

/** Configurações no HTML inicial: o site lê daqui (client/src/lib/initial-data.tsx) em vez de esperar a API. */
export function withInlineSettings(html: string, settings: Record<string, string> | undefined): string {
  if (!settings) return html;
  // JSON dentro de HTML: "<" e os separadores de linha U+2028/U+2029 saem escapados, para nenhum
  // valor conseguir fechar a tag <script>
  const json = JSON.stringify(settings)
    .replace(/</g, "\\u003c")
    .replace(new RegExp(String.fromCharCode(0x2028), "g"), "\\u2028")
    .replace(new RegExp(String.fromCharCode(0x2029), "g"), "\\u2029");
  // Substituição por função: numa string, "$'", "$`" e "$&" de um valor seriam trechos do próprio HTML
  return html.replace("</head>", () => `<script type="application/json" id="public-settings">${json}</script>\n</head>`);
}

/** Caminho com extensão (/foo.json, /favicon.ico) que não é arquivo: 404, não o index.html do SPA. */
export function isFileRequest(urlPath: string): boolean {
  return path.extname(urlPath) !== "";
}

export type RouteKind = "site" | "painel" | "404";

/** `site` é a página pública (/, /en e /es); `painel` são /login e /admin; o resto não existe. */
export function routeKind(urlPath: string): RouteKind {
  const clean = urlPath.replace(/\/+$/, "") || "/";
  if (LANGS.some((lang) => langPath(lang) === clean)) return "site";
  return clean === "/login" || clean === "/admin" ? "painel" : "404";
}

const escapeAttr = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const pageUrl = (lang: Lang) => SITE_URL + (lang === "pt" ? "" : langPath(lang));

/** Troca o conteúdo de uma <meta> do client/index.html (escrito em português) pelo do idioma. */
function setMeta(html: string, attr: "name" | "property", key: string, content: string): string {
  return html.replace(new RegExp(`(<meta ${attr}="${key}" content=")[^"]*"`), (_tag, start: string) => `${start}${escapeAttr(content)}"`);
}

/** <head> em inglês ou espanhol: idioma do documento, descrições e endereço da página. */
function withLang(html: string, lang: Lang): string {
  if (lang === "pt") return html;
  const head = HEAD[lang];
  let out = html.replace('<html lang="pt-BR">', `<html lang="${head.htmlLang}">`);
  out = setMeta(out, "name", "description", head.description);
  out = setMeta(out, "property", "og:description", head.ogDescription);
  return setMeta(out, "property", "og:url", pageUrl(lang));
}

/**
 * Ajusta o <head> por rota e idioma: a página pública aponta para as suas versões em outros idiomas
 * e ganha a verificação do Search Console (cadastrada no painel); /login, /admin e rotas
 * inexistentes ficam fora do Google, e as inexistentes saem com 404.
 */
export function withRouteMeta(
  html: string,
  kind: RouteKind,
  settings: Record<string, string> = {},
  lang: Lang = "pt",
): { html: string; status: number } {
  const localized = withLang(html, lang);
  if (kind === "site") {
    const alternates = [
      ...LANGS.map((l) => `<link rel="alternate" hreflang="${HEAD[l].htmlLang}" href="${pageUrl(l)}">`),
      `<link rel="alternate" hreflang="x-default" href="${pageUrl("pt")}">`,
    ];
    const code = settings.google_site_verification;
    if (code) alternates.push(`<meta name="google-site-verification" content="${escapeAttr(code)}">`);
    return { html: localized.replace("</head>", () => `${alternates.join("\n")}\n</head>`), status: 200 };
  }
  let out = localized.replace("</head>", `<meta name="robots" content="noindex">\n</head>`).replace(/\s*<meta property="og:url"[^>]*>/, "");
  if (kind === "404") out = out.replace(/<title>[^<]*<\/title>/, `<title>${HEAD[lang].notFoundTitle}</title>`);
  return { html: out, status: kind === "404" ? 404 : 200 };
}
