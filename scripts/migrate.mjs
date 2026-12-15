// Applique les fichiers db/migrations/*.sql dans l'ordre, une seule fois chacun.
// Usage : npm run db:migrate   (lit DATABASE_URL dans .env.local ou l'environnement)
import { neon, neonConfig } from "@neondatabase/serverless";
if (process.env.NEON_HTTP_ENDPOINT) neonConfig.fetchEndpoint = process.env.NEON_HTTP_ENDPOINT;
import { readdir, readFile } from "node:fs/promises";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL manquant (voir .env.example)");
  process.exit(1);
}
const sql = neon(url);
await sql.query("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
const done = new Set((await sql.query("SELECT name FROM schema_migrations")).map((r) => r.name));
const dir = new URL("../db/migrations/", import.meta.url);
const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();

for (const file of files) {
  if (done.has(file)) continue;
  const text = (await readFile(new URL(file, dir), "utf8")).replace(/^\s*--.*$/gm, "");
  const statements = text.split(/;\s*(?:\n|$)/).map((s) => s.trim()).filter(Boolean);
  // Une transaction par fichier : tout ou rien
  await sql.transaction([...statements.map((s) => sql.query(s)), sql.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file])]);
  console.log("✓", file);
}
console.log("Base à jour.");
