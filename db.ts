import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const DB_PATH = process.env.DB_PATH ?? join(import.meta.dir, "data", "site.db");

export function openDb() {
  const dir = dirname(DB_PATH);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const sqlite = new Database(DB_PATH, { create: true });
  sqlite.exec("PRAGMA journal_mode = WAL;");
  // Apply the artifact's own Drizzle migrations, in order, exactly once each.
  sqlite.exec(
    "CREATE TABLE IF NOT EXISTS __port_migrations (name TEXT PRIMARY KEY, applied_at INTEGER NOT NULL);",
  );
  const migDir = join(import.meta.dir, "migrations");
  const applied = new Set(
    sqlite.query("SELECT name FROM __port_migrations").all().map((r: { name: string }) => r.name),
  );
  for (const file of readdirSync(migDir).filter((f) => f.endsWith(".sql")).sort()) {
    if (applied.has(file)) continue;
    const sql = readFileSync(join(migDir, file), "utf8");
    for (const stmt of sql.split("--> statement-breakpoint")) {
      const s = stmt.trim();
      if (s) sqlite.exec(s);
    }
    sqlite.query("INSERT INTO __port_migrations (name, applied_at) VALUES (?, ?)").run(file, Date.now());
    console.log(`[db] applied migration ${file}`);
  }
  return { sqlite, db: drizzle(sqlite) };
}
