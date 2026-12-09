import path from "path";

/** Configurações no HTML inicial: o site lê daqui (client/src/lib/initial-data.tsx) em vez de esperar a API. */
export function withInlineSettings(html: string, settings: Record<string, string> | undefined): string {
  if (!settings) return html;
  // JSON dentro de HTML: "<" e os separadores de linha U+2028/U+2029 saem escapados, para nenhum
  // valor conseguir fechar a tag <script>
  const json = JSON.stringify(settings)
    .replace(/</g, "\\u003c")
    .replace(new RegExp(String.fromCharCode(0x2028), "g"), "\\u2028")
    .replace(new RegExp(String.fromCharCode(0x2029), "g"), "\\u2029");
  return html.replace("</head>", `<script type="application/json" id="public-settings">${json}</script>\n</head>`);
}

/** Caminho com extensão (/foo.json, /favicon.ico) que não é arquivo: 404, não o index.html do SPA. */
export function isFileRequest(urlPath: string): boolean {
  return path.extname(urlPath) !== "";
}

export type RouteKind = "site" | "painel" | "404";

/** `site` é a página pública; `painel` são /login e /admin; o resto não existe. */
export function routeKind(urlPath: string): RouteKind {
  const clean = urlPath.replace(/\/+$/, "") || "/";
  if (clean === "/") return "site";
  return clean === "/login" || clean === "/admin" ? "painel" : "404";
}

const escapeAttr = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Ajusta o <head> por rota: a página pública ganha a verificação do Search Console (cadastrada no
 * painel); /login, /admin e rotas inexistentes ficam fora do Google, e as inexistentes saem com 404.
 */
export function withRouteMeta(html: string, kind: RouteKind, settings: Record<string, string> = {}): { html: string; status: number } {
  if (kind === "site") {
    const code = settings.google_site_verification;
    if (!code) return { html, status: 200 };
    return {
      html: html.replace("</head>", `<meta name="google-site-verification" content="${escapeAttr(code)}">\n</head>`),
      status: 200,
    };
  }
  let out = html.replace("</head>", `<meta name="robots" content="noindex">\n</head>`).replace(/\s*<meta property="og:url"[^>]*>/, "");
  if (kind === "404") out = out.replace(/<title>[^<]*<\/title>/, "<title>Página não encontrada — damaceno.dev</title>");
  return { html: out, status: kind === "404" ? 404 : 200 };
}
