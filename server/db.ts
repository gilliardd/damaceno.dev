import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL não definido. Preencha o arquivo .env (veja o .env.example).");
}

const pool = mysql.createPool(process.env.DATABASE_URL);

export const db = drizzle(pool, { schema, mode: "default" });

// Iguais a shared/schema.ts. Só CREATE TABLE IF NOT EXISTS: nada é apagado nem alterado.
const TABLE_NAMES = ["damaceno_users", "damaceno_settings", "damaceno_sessions"];
const TABLES = [
  "CREATE TABLE IF NOT EXISTS `damaceno_users` (`id` varchar(36) NOT NULL, `username` varchar(255) NOT NULL, `password` text NOT NULL, PRIMARY KEY (`id`), UNIQUE KEY `damaceno_users_username_unique` (`username`))",
  "CREATE TABLE IF NOT EXISTS `damaceno_settings` (`key` varchar(255) NOT NULL, `value` text NOT NULL, PRIMARY KEY (`key`))",
  "CREATE TABLE IF NOT EXISTS `damaceno_sessions` (`sid` varchar(128) NOT NULL, `data` text NOT NULL, `expires` datetime NOT NULL, PRIMARY KEY (`sid`))",
];

let ready: Promise<void> | undefined;

/** Garante as tabelas do site. Se o banco estiver fora do ar, a próxima chamada tenta de novo. */
export function tablesReady(): Promise<void> {
  ready ??= (async () => {
    try {
      for (const ddl of TABLES) await pool.query(ddl);
    } catch (err: any) {
      // Usuário só com leitura e escrita nas tabelas damaceno_* (banco dividido com outros sites):
      // sem permissão de CREATE, basta que as tabelas já existam
      if (err?.code !== "ER_TABLEACCESS_DENIED_ERROR" && err?.code !== "ER_DBACCESS_DENIED_ERROR") throw err;
      for (const table of TABLE_NAMES) await pool.query(`SELECT 1 FROM \`${table}\` LIMIT 0`);
    }
  })().catch((err) => {
    ready = undefined;
    throw err;
  });
  return ready;
}

export function closeDb(): Promise<void> {
  return pool.end();
}
