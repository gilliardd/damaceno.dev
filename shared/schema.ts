import { datetime, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

// Tabelas com prefixo `damaceno_`: o banco pode ser dividido com outros sites sem colisão de nomes.
// Quem cria as tabelas é o próprio servidor (server/db.ts), só com CREATE TABLE IF NOT EXISTS.

export const users = mysqlTable("damaceno_users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  username: varchar("username", { length: 255 }).notNull().unique(),
  password: text("password").notNull(),
});

export type User = typeof users.$inferSelect;

// Configurações editadas no painel: contatos, redes sociais, foto e rastreadores (chave → valor)
export const settings = mysqlTable("damaceno_settings", {
  key: varchar("key", { length: 255 }).primaryKey(),
  value: text("value").notNull(),
});

// Sessões do painel (express-session): sobrevivem a restart e são compartilhadas entre instâncias
export const sessions = mysqlTable("damaceno_sessions", {
  sid: varchar("sid", { length: 128 }).primaryKey(),
  data: text("data").notNull(),
  expires: datetime("expires").notNull(),
});
