import express, { type Express, type Request, type Response } from "express";
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { createHash } from "crypto";
import { isFileRequest, routeKind, withInlineSettings, withRouteMeta } from "./html";
import { loadProductionRender, withSsr } from "./ssr";
import { MAPAS_CSP } from "./security";
import { langFromPath } from "@shared/i18n";

const ONE_YEAR = 365 * 24 * 60 * 60;
const THIRTY_DAYS = 30 * 24 * 60 * 60;

// O CSS do build entra no próprio HTML, como no site original: nenhuma requisição bloqueia a renderização
function inlineCss(html: string, distPath: string): string {
  return html.replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/, (_tag, href: string) => {
    const css = fs.readFileSync(path.join(distPath, href), "utf-8");
    return `<style>${css}</style>`;
  });
}

export function serveStatic(app: Express) {
  const distPath = path.resolve(__dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }
  const indexHtml = inlineCss(fs.readFileSync(path.resolve(distPath, "index.html"), "utf-8"), distPath);
  // HTML já comprimido por rota, codificação e versão das configurações: com no-transform o proxy
  // e a Cloudflare não comprimem, então o Node envia gzip/brotli pronto
  const htmlCache = new Map<string, { body: Buffer; status: number }>();

  const mapasDir = path.join(distPath, "mapas") + path.sep;
  const fileHeaders = (res: express.Response, filePath: string) => {
    if (filePath.startsWith(path.join(distPath, "assets") + path.sep)) {
      // JS/CSS com hash no nome: cada build gera outro nome, pode ficar 1 ano em cache
      res.setHeader("Cache-Control", `public, max-age=${ONE_YEAR}, immutable`);
    } else if (/\.(webp|png|jpe?g|svg|gif|ico|woff2?)$/i.test(filePath)) {
      res.setHeader("Cache-Control", `public, max-age=${THIRTY_DAYS}`);
    } else if (filePath.startsWith(mapasDir)) {
      res.setHeader("Content-Security-Policy", MAPAS_CSP);
    }
  };

  app.use(express.static(distPath, { index: false, setHeaders: fileHeaders }));

  const sendIndex = async (req: Request, res: Response, urlPath: string) => {
    const kind = routeKind(urlPath);
    const lang = langFromPath(urlPath);
    const publicSettings = res.locals.publicSettings as Record<string, string> | undefined;
    const accept = String(req.headers["accept-encoding"] || "");
    const encoding = /\bbr\b/.test(accept) ? "br" : /\bgzip\b/.test(accept) ? "gzip" : "identity";
    // mudou algo no painel, muda a versão em cache
    const settingsHash = publicSettings ? createHash("md5").update(JSON.stringify(publicSettings)).digest("hex") : "";
    // o tipo da rota e o idioma (não o caminho) entram na chave: URLs inexistentes dividem a mesma versão 404
    const key = `${kind}|${lang}|${encoding}|${settingsHash}`;
    let entry = htmlCache.get(key);
    if (!entry) {
      if (htmlCache.size > 50) htmlCache.clear(); // configurações mudaram muitas vezes: solta as versões antigas
      const meta = withRouteMeta(indexHtml, kind, publicSettings, lang);
      const rendered = await withSsr(meta.html, urlPath, kind, publicSettings, await loadProductionRender());
      const html = Buffer.from(withInlineSettings(rendered, publicSettings));
      const body =
        encoding === "br"
          ? zlib.brotliCompressSync(html, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } })
          : encoding === "gzip"
            ? zlib.gzipSync(html, { level: 9 })
            : html;
      entry = { body, status: meta.status };
      htmlCache.set(key, entry);
    }
    // no-transform: a Cloudflare não altera a resposta, e por isso não injeta o beacon do
    // Web Analytics (static.cloudflareinsights.com), que a CSP bloquearia com erro no console
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Vary", "Accept-Encoding");
    if (encoding !== "identity") res.setHeader("Content-Encoding", encoding);
    res.status(entry.status).type("html").send(entry.body);
  };

  // fall through to index.html if the file doesn't exist
  app.use("/{*path}", (req, res, next) => {
    // dentro de app.use("/{*path}") o req.path é sempre "/": o caminho real está em originalUrl
    const urlPath = req.originalUrl.split("?")[0];
    if (isFileRequest(urlPath)) {
      return res.status(404).type("text/plain").send("Não encontrado");
    }
    sendIndex(req, res, urlPath).catch(next);
  });
}
