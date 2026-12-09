import type { Request, RequestHandler } from "express";
import helmet from "helmet";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

const FIFTEEN_MIN = 15 * 60 * 1000;

const tooManyAttempts = {
  message: "Muitas tentativas. Tente novamente em alguns minutos.",
};

// CSP só em produção: o Vite em desenvolvimento precisa de script inline.
const contentSecurityPolicy =
  process.env.NODE_ENV === "production"
    ? {
        directives: {
          defaultSrc: ["'self'"],
          // Pixel da Meta, GTM e GA4 (cadastrados no painel) carregam destes domínios
          scriptSrc: [
            "'self'",
            "https://connect.facebook.net",
            "https://www.googletagmanager.com",
          ],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "data:", "https://fonts.gstatic.com"],
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: [
            "'self'",
            "https://www.facebook.com",
            "https://connect.facebook.net",
            "https://*.google-analytics.com",
            "https://*.analytics.google.com",
            "https://www.googletagmanager.com",
          ],
          // Os simuladores (/mapas) abrem em iframe do próprio site; as demos, do YouTube
          frameSrc: ["'self'", "https://www.youtube-nocookie.com"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'self'"],
          upgradeInsecureRequests: null,
        },
      }
    : false;

export const securityHeaders: RequestHandler = helmet({
  contentSecurityPolicy,
  // O padrão do helmet (no-referrer) faz o player do YouTube recusar o vídeo embutido
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
});

/**
 * CSP dos simuladores em /mapas: são páginas estáticas e independentes, com script e estilo
 * embutidos no próprio arquivo e bibliotecas de CDN. Só podem ser embutidas pelo próprio site.
 */
export const MAPAS_CSP = "frame-ancestors 'self'";

function usernameKey(req: Request): string {
  const username = req.body?.username;
  if (typeof username === "string" && username !== "") {
    return username.toLowerCase();
  }
  return ipKeyGenerator(req.ip ?? "");
}

export const loginLimiters: RequestHandler[] = [
  rateLimit({
    windowMs: FIFTEEN_MIN,
    limit: 20,
    skipSuccessfulRequests: true,
    message: tooManyAttempts,
  }),
  rateLimit({
    windowMs: FIFTEEN_MIN,
    limit: 10,
    skipSuccessfulRequests: true,
    message: tooManyAttempts,
    keyGenerator: usernameKey,
  }),
];
