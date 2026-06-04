import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import path from "path";

let db: ReturnType<typeof drizzle> | null = null;

export function getDb() {
  if (!db) {
    const dbPath = path.join(process.cwd(), "quickbill.db");
    const sqlite = new Database(dbPath);
    sqlite.pragma("journal_mode = WAL");

    db = drizzle(sqlite, { schema });

    // Initialize tables
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS clients (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT,
        company TEXT,
        hourly_rate REAL DEFAULT 0,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        client_id TEXT NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'active',
        budget REAL,
        created_at INTEGER NOT NULL,
        FOREIGN KEY(client_id) REFERENCES clients(id)
      );

      CREATE TABLE IF NOT EXISTS time_entries (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        description TEXT NOT NULL,
        hours REAL NOT NULL,
        date INTEGER NOT NULL,
        is_invoiced INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL,
        FOREIGN KEY(project_id) REFERENCES projects(id)
      );

      CREATE TABLE IF NOT EXISTS invoices (
        id TEXT PRIMARY KEY,
        client_id TEXT NOT NULL,
        project_id TEXT,
        number TEXT NOT NULL,
        status TEXT DEFAULT 'draft',
        subtotal REAL NOT NULL,
        total REAL NOT NULL,
        due_date INTEGER NOT NULL,
        sent_at INTEGER,
        paid_at INTEGER,
        notes TEXT,
        created_at INTEGER NOT NULL,
        FOREIGN KEY(client_id) REFERENCES clients(id),
        FOREIGN KEY(project_id) REFERENCES projects(id)
      );

      CREATE TABLE IF NOT EXISTS invoice_items (
        id TEXT PRIMARY KEY,
        invoice_id TEXT NOT NULL,
        description TEXT NOT NULL,
        quantity REAL NOT NULL,
        unit_price REAL NOT NULL,
        amount REAL NOT NULL,
        FOREIGN KEY(invoice_id) REFERENCES invoices(id)
      );

      CREATE INDEX IF NOT EXISTS idx_projects_client_id ON projects(client_id);
      CREATE INDEX IF NOT EXISTS idx_time_entries_project_id ON time_entries(project_id);
      CREATE INDEX IF NOT EXISTS idx_invoices_client_id ON invoices(client_id);
      CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON invoice_items(invoice_id);
    `);
  }

  return db;
}
