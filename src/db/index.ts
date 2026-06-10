import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import * as path from 'path';
import * as fs from 'fs';

let db: SqlJsDatabase | null = null;
let dbPath: string = '';

export async function getDb(): Promise<SqlJsDatabase> {
  if (db) return db;

  const SQL = await initSqlJs();

  if (process.env.NODE_ENV === 'test') {
    db = new SQL.Database();
  } else {
    dbPath = path.join(process.cwd(), 'data', 'xiaolongxia.db');
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    if (fs.existsSync(dbPath)) {
      const fileBuffer = fs.readFileSync(dbPath);
      db = new SQL.Database(fileBuffer);
    } else {
      db = new SQL.Database();
    }
  }
  return db;
}

export async function closeDb(): Promise<void> {
  if (db) {
    if (dbPath && db) {
      const data = db.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(dbPath, buffer);
    }
    db.close();
    db = null;
  }
}

export async function runMigrations(): Promise<void> {
  const database = await getDb();
  const schemaPath = path.join(__dirname, 'schema.sql');

  let sql: string;
  try {
    sql = fs.readFileSync(schemaPath, 'utf-8');
  } catch (err) {
    throw new Error(`Failed to read schema file at ${schemaPath}: ${err instanceof Error ? err.message : String(err)}`);
  }

  try {
    database.run(sql);
  } catch (err) {
    throw new Error(`Failed to run migrations: ${err instanceof Error ? err.message : String(err)}`);
  }

  // Auto-save after migrations
  if (dbPath && db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}
