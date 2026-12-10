import express, { type Express, type NextFunction, type Request, type Response } from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "path";
import fs from "fs";
import { eq } from "drizzle-orm";
import { db, tablesReady } from "./db";
import { setupSession } from "./session";
import { loginLimiters, sameOriginOnly } from "./security";
import { prepareSetting, SETTING_DEFAULTS } from "./settings-rules";
import { settings, users } from "@shared/schema";

// Custo 10, igual ao hash real: usuário inexistente não responde mais rápido que senha errada
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(crypto.randomBytes(32).toString("hex"), 10);

/** Configurações do site: o que foi salvo no painel por cima dos valores originais. */
async function loadSettings(): Promise<Record<string, string>> {
  await tablesReady();
  const result: Record<string, string> = { ...SETTING_DEFAULTS };
  for (const row of await db.select().from(settings)) {
    result[row.key] = row.value;
  }
  return result;
}

// As páginas usam uma cópia em memória por alguns segundos: uma consulta a menos por visita e,
// com o banco fora do ar, o site não fica esperando a conexão falhar a cada acesso
const PAGE_CACHE_MS = 30 * 1000;
let pageSettings: { value: Record<string, string>; until: number } | undefined;

async function loadPageSettings(): Promise<Record<string, string>> {
  if (pageSettings && pageSettings.until > Date.now()) return pageSettings.value;
  const value = await loadSettings().catch(() => ({ ...SETTING_DEFAULTS }));
  pageSettings = { value, until: Date.now() + PAGE_CACHE_MS };
  return value;
}

async function saveSetting(key: string, value: string): Promise<void> {
  await db.insert(settings).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
  pageSettings = undefined;
}

export function registerRoutes(app: Express): void {
  // ===== Arquivos enviados pelo painel (foto) =====
  const uploadsDir = path.resolve("uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });
  app.use(
    "/uploads",
    express.static(uploadsDir, {
      maxAge: "30d", // cada upload ganha um nome novo, então o cache longo é seguro
      setHeaders(res) {
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self' data:; sandbox");
      },
    }),
  );

  // Toda a API depende do banco: sem ele, responde 503 em vez de estourar em cada rota
  app.use("/api", (_req, res, next) => {
    tablesReady().then(
      () => next(),
      (err) => {
        console.error("Banco de dados indisponível (confira DATABASE_URL no .env):", err?.message || err);
        res.status(503).json({ message: "Banco de dados indisponível. Confira a configuração do servidor." });
      },
    );
  });

  app.use("/api", sameOriginOnly);

  setupSession(app);

  // ===== Login do painel =====
  app.post("/api/auth/login", ...loginLimiters, async (req, res) => {
    const { username, password } = req.body ?? {}; // sem JSON (ex.: form), o Express 5 deixa body undefined

    if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
      return res.status(400).json({ message: "E-mail e senha são obrigatórios" });
    }

    const [user] = await db.select().from(users).where(eq(users.username, username.trim().toLowerCase()));
    const isValid = await bcrypt.compare(password, user ? user.password : DUMMY_PASSWORD_HASH);
    if (!user || !isValid) {
      return res.status(401).json({ message: "Credenciais inválidas" });
    }

    // Cookie com Secure numa conexão que o Node acha que é HTTP: o express-session não o envia e o
    // login "funcionaria" sem logar. Quase sempre é proxy HTTPS na frente sem TRUST_PROXY.
    if (process.env.NODE_ENV === "production" && !req.secure) {
      console.error("[login] Conexão não reconhecida como HTTPS: confira TRUST_PROXY no .env");
      return res.status(500).json({ message: "O servidor não reconheceu a conexão como HTTPS. Confira TRUST_PROXY." });
    }

    req.session.regenerate((err) => {
      if (err) {
        console.error("[login] Falha ao regenerar a sessão", err);
        return res.status(500).json({ message: "Erro interno do servidor" });
      }
      (req.session as any).userId = user.id;
      return res.json({ id: user.id, username: user.username });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    const userId = (req.session as any)?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Não autenticado" });
    }
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) {
      return res.status(401).json({ message: "Não autenticado" });
    }
    return res.json({ id: user.id, username: user.username });
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("[logout] Falha ao apagar a sessão", err);
        return res.status(500).json({ message: "Não foi possível sair. Tente novamente." });
      }
      res.clearCookie("connect.sid");
      res.json({ message: "Logout realizado" });
    });
  });

  const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    if (!(req.session as any)?.userId) {
      return res.status(401).json({ message: "Não autenticado" });
    }
    next();
  };

  // ===== Configurações =====
  // Públicas: é o que o site mostra (contatos, redes, foto, vídeos dos projetos e IDs dos rastreadores)
  // Mesma cópia em memória das páginas: visita anônima não gera uma consulta ao banco a cada chamada
  app.get("/api/public/settings", async (_req, res) => res.json(await loadPageSettings()));

  app.get("/api/settings", requireAuth, async (_req, res) => res.json(await loadSettings()));

  // Salva um grupo de campos de uma vez: { values: { chave: valor, ... } }. Ou salva tudo, ou nada.
  app.post("/api/settings", requireAuth, async (req, res) => {
    const values = req.body?.values;
    if (!values || typeof values !== "object" || Array.isArray(values)) {
      return res.status(400).json({ message: "Envie os campos em { values: { chave: valor } }." });
    }
    const prepared: { key: string; value: string }[] = [];
    for (const [key, value] of Object.entries(values)) {
      const result = prepareSetting(key, value);
      if (!result.ok) {
        return res.status(400).json({ message: result.message, key });
      }
      prepared.push(result);
    }
    for (const item of prepared) {
      await saveSetting(item.key, item.value);
    }
    return res.json(await loadSettings());
  });

  // ===== Foto (hero do site) =====
  // Fica em settings na chave `foto`, apontando para /uploads/foto-<timestamp>.<ext>. Sem foto, o hero fica só com o texto.
  const fotoUpload = multer({
    storage: multer.diskStorage({
      destination: uploadsDir,
      filename: (_req, file, cb) => {
        // Nome único por upload: a URL muda e o navegador não reaproveita a foto antiga do cache
        cb(null, `foto-${Date.now()}${path.extname(file.originalname).toLowerCase()}`);
      },
    }),
    fileFilter: (_req, file, cb) => {
      const allowed = [".png", ".jpg", ".jpeg", ".webp"];
      cb(null, allowed.includes(path.extname(file.originalname).toLowerCase()) && file.mimetype.startsWith("image/"));
    },
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB (o painel já reduz a imagem antes de enviar)
  });

  // Só apaga arquivos gerados por esta rota (`foto-<timestamp>.<ext>`)
  const removeFotoFile = (value: string | undefined) => {
    const name = path.basename(value || "");
    if (/^foto-\d+\.\w+$/.test(name)) fs.rmSync(path.join(uploadsDir, name), { force: true });
  };

  // Erro do multer (ex.: acima do limite) vira 400 com mensagem clara, em vez de 500
  const receiveFoto = (req: Request, res: Response, next: NextFunction) =>
    fotoUpload.single("file")(req, res, (err: any) => {
      if (!err) return next();
      const message = err.code === "LIMIT_FILE_SIZE" ? "Arquivo muito grande. O máximo é 2MB." : "Não foi possível enviar o arquivo.";
      return res.status(400).json({ message });
    });

  app.post("/api/upload/foto", requireAuth, receiveFoto, async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "Arquivo inválido. Use PNG, JPG ou WebP de até 2MB." });
    }
    const value = `/uploads/${req.file.filename}`;
    const [existing] = await db.select().from(settings).where(eq(settings.key, "foto"));
    await saveSetting("foto", value);
    removeFotoFile(existing?.value);
    return res.json({ path: value });
  });

  // Remove a foto: o hero volta a ficar só com o texto
  app.delete("/api/upload/foto", requireAuth, async (_req, res) => {
    const [existing] = await db.select().from(settings).where(eq(settings.key, "foto"));
    if (existing) {
      await db.delete(settings).where(eq(settings.key, "foto"));
      pageSettings = undefined;
      removeFotoFile(existing.value);
    }
    return res.json({ removed: true });
  });

  app.use("/api", (_req, res) => res.status(404).json({ message: "Rota não encontrada" }));

  // ===== Páginas =====
  // Entrega as configurações junto com o HTML (server/html.ts e server/ssr.ts): os contatos e a foto
  // já saem na página renderizada. Banco fora do ar não derruba o site: vale o conteúdo original.
  app.use(async (req, res, next) => {
    if (req.method !== "GET" || path.extname(req.path) || /^\/(uploads)(\/|$)|^\/@/.test(req.path)) {
      return next();
    }
    res.locals.publicSettings = await loadPageSettings();
    return next();
  });
}
