// Cria o usuário do painel /admin ou troca a senha de um que já existe.
// Uso: npm run admin:create   (pergunta e-mail e senha)
import "dotenv/config";
import { randomUUID } from "crypto";
import { createInterface } from "readline";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { users } from "@shared/schema";

async function main() {
  const { db, tablesReady, closeDb } = await import("../server/db");
  // Lê linha a linha: funciona digitando no terminal e também com a entrada vinda de outro comando
  const rl = createInterface({ input: process.stdin });
  const lines = rl[Symbol.asyncIterator]();
  process.stdout.write("E-mail do painel: ");
  const username = String((await lines.next()).value ?? "").trim().toLowerCase();
  process.stdout.write("Senha (mínimo 8 caracteres): ");
  const password = String((await lines.next()).value ?? "");
  rl.close();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username)) throw new Error("E-mail inválido.");
  if (password.length < 8) throw new Error("A senha precisa ter pelo menos 8 caracteres.");

  await tablesReady();
  const hash = await bcrypt.hash(password, 10);
  const [existing] = await db.select().from(users).where(eq(users.username, username));
  if (existing) {
    await db.update(users).set({ password: hash }).where(eq(users.id, existing.id));
    console.log(`Senha de ${username} atualizada.`);
  } else {
    await db.insert(users).values({ id: randomUUID(), username, password: hash });
    console.log(`Usuário ${username} criado. Entre em /login.`);
  }
  await closeDb();
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
