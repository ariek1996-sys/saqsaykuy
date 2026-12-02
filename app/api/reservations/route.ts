import { validate } from '../../../src/reservations.mjs';

export const dynamic = 'force-dynamic';
const columns = 'id,name,phone,date,time,duration,guests,table_id AS "table",notes,status,version';
const json = (value: unknown, status = 200) =>
  Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } });

interface DbPreparedStatement {
  bind(...vals: unknown[]): DbPreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null> | T | null;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }> | { results: T[] };
  run(): unknown;
}

interface DbLike {
  prepare(sql: string): DbPreparedStatement;
  exec?(sql: string): unknown;
}

interface SqliteStatementLike {
  get(...params: unknown[]): Record<string, unknown> | undefined;
  all(...params: unknown[]): Record<string, unknown>[];
  run(...params: unknown[]): unknown;
}

interface GlobalWithCfEnv {
  __CF_ENV__?: { DB?: DbLike };
  env?: { DB?: DbLike };
}

let dbInstance: DbLike | null = null;

async function getDatabase(): Promise<DbLike> {
  if (dbInstance) return dbInstance;

  // 1. Si existe Cloudflare D1 en el runtime global
  try {
    const g = globalThis as unknown as GlobalWithCfEnv;
    const cf = g.__CF_ENV__ || g.env;
    if (cf?.DB) {
      dbInstance = cf.DB;
      return dbInstance;
    }
  } catch {}

  // 2. En Node.js (Render / local / producción): usar node:sqlite nativo
  const { DatabaseSync } = await import('node:sqlite');
  const path = await import('node:path');
  const dbFile = path.resolve(process.cwd(), 'reservations.db');
  const raw = new DatabaseSync(dbFile);

  raw.exec(`
    CREATE TABLE IF NOT EXISTS reservations (
      id text PRIMARY KEY NOT NULL,
      name text NOT NULL,
      phone text NOT NULL,
      date text NOT NULL,
      time text NOT NULL,
      duration integer NOT NULL,
      guests integer NOT NULL,
      table_id integer NOT NULL,
      notes text DEFAULT '' NOT NULL,
      status text DEFAULT 'confirmed' NOT NULL,
      version integer DEFAULT 1 NOT NULL,
      CONSTRAINT valid_status CHECK(status in ('confirmed','cancelled')),
      CONSTRAINT valid_duration CHECK(duration in (60,90,120)),
      CONSTRAINT valid_guests CHECK(guests between 1 and 8),
      CONSTRAINT valid_table CHECK(table_id between 1 and 6)
    );
    CREATE INDEX IF NOT EXISTS reservation_day_table ON reservations (date, table_id, status);

    CREATE TRIGGER IF NOT EXISTS reservations_no_overlap_insert BEFORE INSERT ON reservations
    WHEN NEW.status='confirmed' AND EXISTS (
      SELECT 1 FROM reservations AS r WHERE r.id<>NEW.id AND r.status='confirmed'
      AND r.date=NEW.date AND r.table_id=NEW.table_id
      AND (CAST(substr(NEW.time,1,2) AS INTEGER)*60+CAST(substr(NEW.time,4,2) AS INTEGER)) < (CAST(substr(r.time,1,2) AS INTEGER)*60+CAST(substr(r.time,4,2) AS INTEGER))+r.duration 
      AND (CAST(substr(r.time,1,2) AS INTEGER)*60+CAST(substr(r.time,4,2) AS INTEGER)) < (CAST(substr(NEW.time,1,2) AS INTEGER)*60+CAST(substr(NEW.time,4,2) AS INTEGER))+NEW.duration
    )
    BEGIN SELECT RAISE(ABORT,'reservation_conflict'); END;

    CREATE TRIGGER IF NOT EXISTS reservations_no_overlap_update BEFORE UPDATE ON reservations
    WHEN NEW.status='confirmed' AND EXISTS (
      SELECT 1 FROM reservations AS r WHERE r.id<>NEW.id AND r.status='confirmed'
      AND r.date=NEW.date AND r.table_id=NEW.table_id
      AND (CAST(substr(NEW.time,1,2) AS INTEGER)*60+CAST(substr(NEW.time,4,2) AS INTEGER)) < (CAST(substr(r.time,1,2) AS INTEGER)*60+CAST(substr(r.time,4,2) AS INTEGER))+r.duration 
      AND (CAST(substr(r.time,1,2) AS INTEGER)*60+CAST(substr(r.time,4,2) AS INTEGER)) < (CAST(substr(NEW.time,1,2) AS INTEGER)*60+CAST(substr(NEW.time,4,2) AS INTEGER))+NEW.duration
    )
    BEGIN SELECT RAISE(ABORT,'reservation_conflict'); END;

    CREATE TABLE IF NOT EXISTS table_blocks (
      table_id integer PRIMARY KEY NOT NULL,
      reason text DEFAULT 'Bloqueada por administración' NOT NULL,
      blocked_at text DEFAULT (datetime('now')) NOT NULL,
      CONSTRAINT valid_blocked_table CHECK(table_id between 1 and 6)
    );

    CREATE TRIGGER IF NOT EXISTS reservations_no_blocked_table_insert BEFORE INSERT ON reservations
    WHEN NEW.status='confirmed' AND EXISTS (
      SELECT 1 FROM table_blocks AS b WHERE b.table_id=NEW.table_id
    )
    BEGIN SELECT RAISE(ABORT,'table_blocked'); END;

    CREATE TRIGGER IF NOT EXISTS reservations_no_blocked_table_update BEFORE UPDATE ON reservations
    WHEN NEW.status='confirmed' AND EXISTS (
      SELECT 1 FROM table_blocks AS b WHERE b.table_id=NEW.table_id
    )
    BEGIN SELECT RAISE(ABORT,'table_blocked'); END;
  `);

  class D1Stmt implements DbPreparedStatement {
    private stmt: SqliteStatementLike;
    private vals: unknown[];
    constructor(stmt: SqliteStatementLike, vals: unknown[] = []) {
      this.stmt = stmt;
      this.vals = vals;
    }
    bind(...vals: unknown[]): DbPreparedStatement {
      return new D1Stmt(this.stmt, vals);
    }
    first<T = Record<string, unknown>>(): T | null {
      const row = this.stmt.get(...this.vals);
      return row ? ({ ...row } as T) : null;
    }
    all<T = Record<string, unknown>>(): { results: T[] } {
      const rows = this.stmt.all(...this.vals);
      return { results: rows ? rows.map((r) => ({ ...r }) as T) : [] };
    }
    run(): unknown {
      return this.stmt.run(...this.vals);
    }
  }

  dbInstance = {
    prepare(sql: string) {
      return new D1Stmt(raw.prepare(sql) as unknown as SqliteStatementLike);
    },
    exec(sql: string) {
      return raw.exec(sql);
    }
  };

  return dbInstance;
}

async function input(req: Request): Promise<Record<string, unknown>> {
  const origin = req.headers.get('origin');
  if (origin) {
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || new URL(req.url).host;
    if (!origin.includes(host) && origin !== new URL(req.url).origin) {
      throw Error('ORIGIN');
    }
  }
  const text = await req.text();
  if (text.length > 10000) throw Error('INPUT');
  const value: unknown = JSON.parse(text);
  if (!value || Array.isArray(value) || typeof value !== 'object') throw Error('INPUT');
  return value as Record<string, unknown>;
}

function failure(e: unknown) {
  const detail = e instanceof Error ? e.message + ' ' + String(e.cause ?? '') : '';
  if (detail.includes('table_blocked')) {
    return json({ error: 'Esta mesa se encuentra bloqueada temporalmente por la administración. Elige otra mesa.' }, 409);
  }
  if (detail.includes('reservation_conflict')) {
    return json({ error: 'Esta mesa ya está reservada en ese horario. Elige otra mesa u hora.' }, 409);
  }
  if (detail.includes('ORIGIN')) return json({ error: 'Solicitud no permitida.' }, 403);
  if (detail.includes('INPUT') || e instanceof SyntaxError) return json({ error: 'Datos de reserva inválidos.' }, 400);
  console.error('Reservation API failed', detail, e);
  return json({ error: 'No se pudo acceder a la agenda. Vuelve a intentar.' }, 503);
}

async function listBlockedTables(db: DbLike) {
  try {
    const res = await db
      .prepare('SELECT table_id AS "table", reason, blocked_at AS "blockedAt" FROM table_blocks ORDER BY table_id')
      .all();
    return res.results || [];
  } catch {
    return [];
  }
}

export async function GET() {
  try {
    const db = await getDatabase();
    const result = await db.prepare(`SELECT ${columns} FROM reservations ORDER BY date,time`).all();
    const blockedTables = await listBlockedTables(db);
    return json({ rows: result.results, blockedTables });
  } catch (e) {
    return failure(e);
  }
}

async function save(req: Request, editing: boolean) {
  try {
    const p = await input(req);
    const r = {
      name: String(p.name ?? ''),
      phone: String(p.phone ?? ''),
      date: String(p.date ?? ''),
      time: String(p.time ?? ''),
      duration: Number(p.duration),
      guests: Number(p.guests),
      table: Number(p.table),
      notes: String(p.notes ?? ''),
      status: 'confirmed'
    };
    const error = validate([], r);
    if (error) return json({ error }, 400);

    const db = await getDatabase();
    const blockedRow = await db
      .prepare('SELECT table_id, reason FROM table_blocks WHERE table_id=?')
      .bind(r.table)
      .first<{ table_id: number; reason: string }>();
    if (blockedRow) {
      return json(
        { error: `La Mesa ${r.table} está bloqueada temporalmente (${blockedRow.reason}). Elige otra mesa.` },
        409
      );
    }
    const values = [r.name.trim(), r.phone, r.date, r.time, r.duration, r.guests, r.table, r.notes];

    if (editing) {
      if (typeof p.id !== 'string' || !Number.isInteger(p.version)) {
        return json({ error: 'Identificador o versión inválidos.' }, 400);
      }
      const row = await db
        .prepare(
          `UPDATE reservations SET name=?,phone=?,date=?,time=?,duration=?,guests=?,table_id=?,notes=?,version=version+1 WHERE id=? AND version=? AND status='confirmed' RETURNING ${columns}`
        )
        .bind(...values, p.id, p.version)
        .first();
      if (!row) {
        return json({ error: 'La reserva cambió en otra sesión. Cierra el formulario y vuelve a abrirla.' }, 409);
      }
      return json({ row });
    }

    const id = crypto.randomUUID();
    const row = await db
      .prepare(
        `INSERT INTO reservations (name,phone,date,time,duration,guests,table_id,notes,id) VALUES (?,?,?,?,?,?,?,?,?) RETURNING ${columns}`
      )
      .bind(...values, id)
      .first();
    return json({ row }, 201);
  } catch (e) {
    return failure(e);
  }
}

export const POST = (req: Request) => save(req, false);
export const PUT = (req: Request) => save(req, true);

export async function PATCH(req: Request) {
  try {
    const p = await input(req);
    const tableId = Number(p.table);
    const blocked = Boolean(p.blocked);
    const reason = String(p.reason ?? 'Bloqueada por administración').trim().slice(0, 120) || 'Bloqueada por administración';

    if (!Number.isInteger(tableId) || tableId < 1 || tableId > 6 || typeof p.blocked !== 'boolean') {
      return json({ error: 'Parámetros de bloqueo de mesa inválidos.' }, 400);
    }

    const db = await getDatabase();
    if (blocked) {
      const nowIso = new Date().toISOString();
      await db
        .prepare(
          'INSERT INTO table_blocks (table_id, reason, blocked_at) VALUES (?, ?, ?) ON CONFLICT(table_id) DO UPDATE SET reason=excluded.reason, blocked_at=excluded.blocked_at'
        )
        .bind(tableId, reason, nowIso)
        .run();
    } else {
      await db.prepare('DELETE FROM table_blocks WHERE table_id=?').bind(tableId).run();
    }

    const blockedTables = await listBlockedTables(db);
    return json({ blockedTables });
  } catch (e) {
    return failure(e);
  }
}

export async function DELETE(req: Request) {
  try {
    const p = await input(req);
    if (typeof p.id !== 'string' || !Number.isInteger(p.version)) {
      return json({ error: 'Identificador o versión inválidos.' }, 400);
    }
    const db = await getDatabase();
    const row = await db
      .prepare(`UPDATE reservations SET status='cancelled',version=version+1 WHERE id=? AND version=? AND status='confirmed' RETURNING ${columns}`)
      .bind(p.id, p.version)
      .first();
    if (!row) {
      return json({ error: 'La reserva cambió en otra sesión. Actualiza la agenda y vuelve a intentar.' }, 409);
    }
    return json({ row });
  } catch (e) {
    return failure(e);
  }
}
