import { Router } from 'express';
import { z } from 'zod';
import type { Database } from '../db.ts';
import { HttpError } from '../errors.ts';
import { listCustomerOrders } from '../orders/repository.ts';
import type { RateLimits } from '../rate-limits.ts';
import { findRewards } from '../rewards.ts';
import type { VerifyGoogle } from './google.ts';
import {
  customerOf,
  endCustomerSession,
  readBearerToken,
  requireCustomer,
  saveCustomer,
  startCustomerSession,
} from './sessions.ts';

const signInSchema = z.object({ credential: z.string().min(1).max(5000) });

export interface GoogleSignIn {
  clientId: string;
  verify: VerifyGoogle;
}

interface AccountRoutesOptions {
  db: Database;
  limits: Pick<RateLimits, 'account' | 'signIn'>;
  /** Missing in development until a client id is set. */
  google?: GoogleSignIn;
}

/**
 * The website is on another site, where browsers block our cookies, so it holds
 * the session token itself and sends it in the Authorization header.
 */
export function accountRoutes({ db, limits, google }: AccountRoutesOptions) {
  const router = Router();

  router.use(limits.account, (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  const requireGoogle = () => {
    if (!google) throw new HttpError(503, 'Signing in is not set up yet.');
    return google;
  };

  router.get('/google', (_req, res) => {
    res.json({ clientId: requireGoogle().clientId });
  });

  router.post('/sign-in', limits.signIn, async (req, res) => {
    const { credential } = signInSchema.parse(req.body);
    const customer = await saveCustomer(db, await requireGoogle().verify(credential));
    res.json({ token: await startCustomerSession(db, customer.id) });
  });

  router.post('/sign-out', async (req, res) => {
    const token = readBearerToken(req.get('Authorization'));
    if (token) await endCustomerSession(db, token);
    res.status(204).end();
  });

  router.get('/', requireCustomer(db), async (_req, res) => {
    const { id, email, name } = customerOf(res);
    const [rewards, orders] = await Promise.all([findRewards(db, id), listCustomerOrders(db, id)]);
    res.json({ email, name, rewards, orders });
  });

  return router;
}
