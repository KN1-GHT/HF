import { mkdir, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import pg from 'pg';

const MIGRATIONS_DIR = join(import.meta.dirname, '../migrations');
const MIGRATION_LOCK = 4_021_993;

export interface Queryable {
  query<Row>(text: string, params?: unknown[]): Promise<{ rows: Row[] }>;
  /** Runs a script of several statements. Never pass it user input. */
  exec(script: string): Promise<unknown>;
}

export interface Database extends Queryable {
  transaction<T>(work: (tx: Queryable) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

export function connectPostgres(
  connectionString: string,
  onIdleError: (error: Error) => void,
): Database {
  const pool = new pg.Pool({ connectionString, max: 10, connectionTimeoutMillis: 10_000 });
  // Without a listener, a dropped idle connection would end the process.
  pool.on('error', onIdleError);

  const wrap = (client: pg.Pool | pg.PoolClient): Queryable => ({
    query: async <Row>(text: string, params?: unknown[]) => {
      const { rows } = await client.query(text, params);
      return { rows: rows as Row[] };
    },
    exec: (script) => client.query(script),
  });

  return {
    ...wrap(pool),
    async transaction(work) {
      const client = await pool.connect();
      let failure: Error | undefined;
      try {
        await client.query('begin');
        const result = await work(wrap(client));
        await client.query('commit');
        return result;
      } catch (error) {
        await client.query('rollback').catch((rollbackError: Error) => {
          failure = rollbackError;
        });
        throw error;
      } finally {
        // A connection that could not roll back is discarded, not reused.
        client.release(failure);
      }
    },
    close: () => pool.end(),
  };
}

/** Postgres inside the Node process, for development and tests. */
export async function connectEmbedded(dataDir?: string): Promise<Database> {
  const { PGlite } = await import('@electric-sql/pglite');
  if (dataDir) await mkdir(dataDir, { recursive: true });
  const db = await PGlite.create(dataDir);
  return {
    query: (text, params) => db.query(text, params),
    exec: (script) => db.exec(script),
    transaction: (work) => db.transaction((tx) => work(tx)),
    close: () => db.close(),
  };
}

/** Applies the migrations this database has not had yet, in file name order. */
export async function migrate(db: Database): Promise<string[]> {
  const files = (await readdir(MIGRATIONS_DIR)).filter((file) => file.endsWith('.sql')).sort();

  return db.transaction(async (tx) => {
    // Two instances starting together must not both migrate.
    await tx.query('select pg_advisory_xact_lock($1)', [MIGRATION_LOCK]);
    await tx.exec(
      'create table if not exists migrations (name text primary key, applied_at timestamptz not null default now())',
    );
    const { rows } = await tx.query<{ name: string }>('select name from migrations');
    const applied = new Set(rows.map((row) => row.name));
    const pending = files.filter((file) => !applied.has(file));
    for (const file of pending) {
      await tx.exec(await readFile(join(MIGRATIONS_DIR, file), 'utf8'));
      await tx.query('insert into migrations (name) values ($1)', [file]);
    }
    return pending;
  });
}
