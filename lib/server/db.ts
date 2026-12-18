import { SCHEMA } from "./schema.ts";

export interface Tx { query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<{ rows: T[] }> }
export interface Db extends Tx { tx<T>(fn: (t: Tx) => Promise<T>): Promise<T> }

/** 배포본은 DATABASE_URL의 Postgres를, 개발 중에는 컴퓨터 안의 PGlite를 쓴다. 둘 다 없으면 null */
async function open(): Promise<Db | null> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 8_000 });
    pool.on("error", (e) => console.error("db idle", e.message));
    const db: Db = {
      query: (sql, params) => pool.query(sql, params) as never,
      async tx(fn) {
        const c = await pool.connect();
        try {
          await c.query("begin");
          const out = await fn({ query: (sql, params) => c.query(sql, params) as never });
          await c.query("commit");
          return out;
        } catch (e) {
          await c.query("rollback").catch(() => {});
          throw e;
        } finally {
          c.release();
        }
      },
    };
    // 여러 서버가 동시에 켜져도 표를 한 번만 만든다
    await db.tx(async (t) => {
      await t.query("select pg_advisory_xact_lock(240924)");
      for (const s of SCHEMA) await t.query(s);
    });
    return db;
  }
  if (process.env.NODE_ENV !== "production") return openLocal();
  return null;
}

export async function openLocal(): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const lite = new PGlite();
  for (const s of SCHEMA) await lite.query(s);
  return {
    query: (sql, params) => lite.query(sql, params) as never,
    tx: (fn) => lite.transaction((t) => fn({ query: (sql, params) => t.query(sql, params) as never })) as never,
  };
}

const g = globalThis as { golmokDb?: Promise<Db | null> };
export function getDb() {
  g.golmokDb ??= open().catch((e) => {
    g.golmokDb = undefined; // 다음 요청에서 다시 연결해 본다
    throw e;
  });
  return g.golmokDb;
}
