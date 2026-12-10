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
 * embutidos no próprio arquivo (nenhum script externo). Substitui a CSP do helmet nesses arquivos.
 * `sandbox allow-scripts` dá a eles uma origem própria: nada que rode ali alcança a API do painel
 * com o cookie de login. Só podem ser embutidos pelo próprio site.
 */
export const MAPAS_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com data:",
  "img-src data:",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'self'",
  "sandbox allow-scripts",
].join("; ");

/** E-mail como a rota de login o normaliza (trim + minúsculas): espaços não abrem uma contagem nova. */
function normalizedUsername(req: Request): string | null {
  const username = req.body?.username;
  if (typeof username !== "string") return null;
  const clean = username.trim().toLowerCase();
  return clean === "" ? null : clean;
}

const ipKey = (req: Request) => ipKeyGenerator(req.ip ?? "");

/**
 * Três limites de falhas no login:
 * - por IP: 20 em 15 min;
 * - por e-mail + IP: 10 em 15 min (quem erra trava só a si mesmo);
 * - por e-mail, de qualquer IP: 100 por hora (força bruta distribuída). Para travar o dono
 *   por esse limite, um atacante precisa de pelo menos 5 IPs diferentes errando sem parar.
 */
export const loginLimiters: RequestHandler[] = [
  rateLimit({
    windowMs: FIFTEEN_MIN,
    limit: 20,
    skipSuccessfulRequests: true,
    message: tooManyAttempts,
    keyGenerator: ipKey,
  }),
  rateLimit({
    windowMs: FIFTEEN_MIN,
    limit: 10,
    skipSuccessfulRequests: true,
    message: tooManyAttempts,
    keyGenerator: (req) => `${normalizedUsername(req) ?? ""}|${ipKey(req)}`,
  }),
  rateLimit({
    windowMs: 4 * FIFTEEN_MIN,
    limit: 100,
    skipSuccessfulRequests: true,
    message: tooManyAttempts,
    keyGenerator: (req) => normalizedUsername(req) ?? ipKey(req),
  }),
];

/**
 * Proteção contra CSRF na API: métodos que alteram algo só são aceitos vindos do próprio site.
 * Navegadores atuais mandam Sec-Fetch-Site; os antigos, Origin. Sem nenhum dos dois não é um
 * navegador (curl, scripts), e então não há cookie de vítima para abusar.
 */
export const sameOriginOnly: RequestHandler = (req, res, next) => {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") return next();
  const site = req.get("sec-fetch-site");
  if (site) {
    return site === "same-origin" ? next() : res.status(403).json({ message: "Origem não permitida." });
  }
  const origin = req.get("origin");
  if (origin) {
    let host = "";
    try {
      host = new URL(origin).host;
    } catch {}
    if (host !== req.get("host")) return res.status(403).json({ message: "Origem não permitida." });
  }
  return next();
};
