import type { Logger } from 'pino';
import type { Config } from './config.ts';
import { connectEmbedded, connectPostgres, migrate } from './db.ts';

/** Connects to the configured database and brings its tables up to date. */
export async function openDatabase(config: Config, logger: Logger) {
  const db = config.databaseUrl
    ? connectPostgres(config.databaseUrl, (err) => logger.error({ err }, 'database connection lost'))
    : await connectEmbedded('.data');
  const applied = await migrate(db);
  if (applied.length > 0) logger.info({ applied }, 'database migrated');
  return db;
}
