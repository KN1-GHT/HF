import { Redis } from 'ioredis';
import { pino } from 'pino';
import { createApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createCustomerEmails } from './customer-emails.ts';
import { createGoogleVerifier } from './customers/google.ts';
import { createOrderAlerts } from './order-alerts.ts';
import { openDatabase } from './open-database.ts';

const logger = pino();
const config = loadConfig();
const db = await openDatabase(config, logger);

const redis = config.redisUrl
  ? new Redis(config.redisUrl, { lazyConnect: true, maxRetriesPerRequest: 1, commandTimeout: 2000 })
  : undefined;
redis?.on('error', (err) => logger.error({ err }, 'redis error'));
// Start without Redis if it is down: the error is logged above, and it keeps trying.
await redis?.connect().catch(() => {});

const server = createApp({
  config,
  db,
  redis,
  logger,
  alertStaff: createOrderAlerts(config, logger),
  emailCustomer: createCustomerEmails(config, logger),
  google: config.googleClientId
    ? { clientId: config.googleClientId, verify: createGoogleVerifier(config.googleClientId) }
    : undefined,
}).listen(config.port, (error) => {
  if (error) throw error;
  logger.info({ port: config.port, orderAlerts: Boolean(config.alerts), customerEmails: Boolean(config.customerEmails) }, 'listening');
});

function shutDown() {
  logger.info('shutting down');
  server.close(async () => {
    redis?.disconnect();
    await db.close();
  });
}
process.once('SIGTERM', shutDown);
process.once('SIGINT', shutDown);
