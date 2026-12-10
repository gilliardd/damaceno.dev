import { randomBytes } from "crypto";
import session from "express-session";
import type { Express } from "express";
import { and, eq, gt, lte } from "drizzle-orm";
import { db, tablesReady } from "./db";
import { sessions } from "@shared/schema";

const DAY_MS = 24 * 60 * 60 * 1000;
const CLEANUP_MS = 15 * 60 * 1000;

const isProduction = process.env.NODE_ENV === "production";

function resolveSessionSecret(): string {
  const fromEnv = process.env.SESSION_SECRET;
  if (fromEnv && fromEnv.length >= 32) return fromEnv;
  // Em produção não sobe sem segredo: com chave aleatória por processo, cada restart desloga todo
  // mundo e, com mais de um processo, cada um assina com uma chave diferente
  if (isProduction) {
    throw new Error("SESSION_SECRET ausente ou curto (mínimo 32 caracteres). Gere com: openssl rand -hex 32");
  }
  if (fromEnv) return fromEnv;
  console.error(
    "SESSION_SECRET ausente. Foi gerado um segredo aleatório só para este processo. Defina SESSION_SECRET (obrigatório em produção).",
  );
  return randomBytes(32).toString("hex");
}

const sessionSecret = resolveSessionSecret();

function sessionExpires(sess: session.SessionData): Date {
  const exp = sess.cookie?.expires;
  if (exp instanceof Date && !Number.isNaN(exp.getTime())) return exp;
  return new Date(Date.now() + DAY_MS);
}

// A sessão só é montada em /api, depois do middleware que garante as tabelas (server/routes.ts)
class MysqlSessionStore extends session.Store {
  get(sid: string, callback: (err: any, sess?: session.SessionData | null) => void): void {
    this.readSession(sid).then(
      (data) => callback(null, data),
      (err) => callback(err),
    );
  }

  set(sid: string, sess: session.SessionData, callback?: (err?: any) => void): void {
    this.save(sid, sess).then(
      () => callback?.(),
      (err) => callback?.(err),
    );
  }

  destroy(sid: string, callback?: (err?: any) => void): void {
    db.delete(sessions).where(eq(sessions.sid, sid)).then(
      () => callback?.(),
      (err) => callback?.(err),
    );
  }

  touch(sid: string, sess: session.SessionData, callback?: (err?: any) => void): void {
    this.set(sid, sess, callback);
  }

  private async readSession(sid: string): Promise<session.SessionData | null> {
    const [row] = await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.sid, sid), gt(sessions.expires, new Date())))
      .limit(1);
    if (!row) return null;
    return JSON.parse(row.data) as session.SessionData;
  }

  private async save(sid: string, sess: session.SessionData): Promise<void> {
    const expires = sessionExpires(sess);
    const data = JSON.stringify(sess);
    await db
      .insert(sessions)
      .values({ sid, data, expires })
      .onDuplicateKeyUpdate({ set: { data, expires } });
  }
}

async function purgeExpiredSessions(): Promise<void> {
  await tablesReady();
  await db.delete(sessions).where(lte(sessions.expires, new Date()));
}

export function setupSession(app: Express): void {
  const timer = setInterval(() => {
    purgeExpiredSessions().catch((err) => {
      console.error("Falha ao limpar sessões expiradas:", err?.message || err);
    });
  }, CLEANUP_MS);
  timer.unref();

  app.use(
    "/api",
    session({
      store: new MysqlSessionStore(),
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        // strict: o cookie nunca vai em requisição iniciada por outro site, nem por subdomínio
        sameSite: "strict",
        // Em produção só por HTTPS (atrás de proxy, exige TRUST_PROXY: ver a rota de login)
        secure: isProduction,
        maxAge: DAY_MS,
      },
    }),
  );
}
