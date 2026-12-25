import { join } from 'node:path';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import type { Redis } from 'ioredis';
import type { Logger } from 'pino';
import { pinoHttp } from 'pino-http';
import type { Config } from './config.ts';
import type { Database } from './db.ts';
import { handleError, notFound } from './errors.ts';
import { newsletterRoutes } from './newsletter.ts';
import type { AlertStaff } from './order-alerts.ts';
import { orderRoutes } from './orders/routes.ts';
import { createRateLimits } from './rate-limits.ts';
import { rewardRoutes } from './rewards.ts';
import { staffRoutes } from './staff/routes.ts';
import { stockRoutes } from './stock.ts';

const PUBLIC_DIR = join(import.meta.dirname, '../public');

interface AppDependencies {
  config: Config;
  db: Database;
  redis?: Redis;
  logger: Logger;
  /** Told about each new order, after it is saved. */
  alertStaff: AlertStaff;
}

export function createApp({ config, db, redis, logger, alertStaff }: AppDependencies) {
  const app = express();
  const limits = createRateLimits(redis);

  app.set('trust proxy', config.trustProxyHops);
  app.use(
    pinoHttp({
      logger,
      // Headers hold session cookies, so log only what is needed to trace a request.
      serializers: {
        req: ({ id, method, url, raw }) => ({ id, method, url, ip: raw.ip }),
        res: ({ statusCode }) => ({ statusCode }),
      },
    }),
  );
  app.use(helmet());
  app.use(express.json({ limit: '32kb' }));

  // The website is on another origin. The staff page is served from this one,
  // so the staff routes are deliberately left without CORS.
  app.use(
    ['/api/health', '/api/orders', '/api/rewards', '/api/stock', '/api/newsletter'],
    cors({ origin: config.siteOrigin }),
  );

  app.get('/api/health', async (_req, res) => {
    await db.query('select 1');
    res.json({ status: 'ok' });
  });
  app.use('/api/orders', orderRoutes({ db, limits, alertStaff }));
  app.use('/api/rewards', limits.tracking, rewardRoutes(db));
  app.use('/api/stock', limits.stock, stockRoutes(db));
  app.use('/api/newsletter', limits.newsletter, newsletterRoutes(db));
  app.use(
    '/api/staff',
    limits.staff,
    staffRoutes({ db, isProduction: config.isProduction, loginLimit: limits.login }),
  );

  app.use('/staff', express.static(PUBLIC_DIR));
  app.get('/', (_req, res) => res.redirect('/staff/'));

  app.use(notFound);
  app.use(handleError);
  return app;
}
