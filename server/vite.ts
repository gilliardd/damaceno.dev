import { type Express } from "express";
import { createServer as createViteServer, createLogger } from "vite";
import { type Server } from "http";
import viteConfig from "../vite.config";
import fs from "fs";
import path from "path";
import { isFileRequest, routeKind, withInlineSettings, withRouteMeta } from "./html";
import { withSsr } from "./ssr";
import { langFromPath } from "@shared/i18n";

const viteLogger = createLogger();

export async function setupVite(server: Server, app: Express) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server, path: "/vite-hmr" },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      },
    },
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);

  app.use("/{*path}", async (req, res, next) => {
    const url = req.originalUrl;
    const urlPath = url.split("?")[0];
    if (isFileRequest(urlPath)) {
      return res.status(404).type("text/plain").send("Não encontrado");
    }

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html",
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${Date.now()}"`,
      );
      const page = await vite.transformIndexHtml(url, template);
      const kind = routeKind(urlPath);
      const meta = withRouteMeta(page, kind, res.locals.publicSettings, langFromPath(urlPath));
      const { render } = await vite.ssrLoadModule("/src/entry-server.tsx");
      const rendered = await withSsr(meta.html, urlPath, kind, res.locals.publicSettings, render);
      res.status(meta.status).set({ "Content-Type": "text/html" }).end(withInlineSettings(rendered, res.locals.publicSettings));
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}
