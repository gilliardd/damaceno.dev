import path from "path";
import { pathToFileURL } from "url";
import type { RouteKind } from "./html";

export type Render = (url: string, settings: Record<string, string>) => Promise<string>;

// Em produção o render vem do build (dist/server/entry-server.js, ver script/build.ts); em dev, server/vite.ts usa o Vite
let productionRender: Promise<Render | null> | undefined;
export function loadProductionRender(): Promise<Render | null> {
  productionRender ??= import(pathToFileURL(path.resolve(__dirname, "server", "entry-server.js")).href)
    .then((m) => m.render as Render)
    .catch((err) => {
      console.error("Renderização no servidor indisponível, o site segue só no navegador:", err);
      return null;
    });
  return productionRender;
}

/**
 * Coloca a página já renderizada dentro do #root: o conteúdo chega pronto no HTML, como no site
 * original. O painel (/login e /admin) fica de fora. Se a renderização falhar, devolve o HTML como
 * estava: o site continua funcionando, renderizado no navegador.
 */
export async function withSsr(
  html: string,
  urlPath: string,
  kind: RouteKind,
  settings: Record<string, string> | undefined,
  render: Render | null,
): Promise<string> {
  if (!render || kind === "painel") return html;
  try {
    const app = await render(urlPath, settings ?? {});
    // Por função: "$'", "$`" e "$&" dentro do conteúdo (vindos do painel) não viram trechos do HTML
    return html.replace('<div id="root"></div>', () => `<div id="root">${app}</div>`);
  } catch (err) {
    console.error(`Falha ao renderizar ${urlPath} no servidor:`, err);
    return html;
  }
}
