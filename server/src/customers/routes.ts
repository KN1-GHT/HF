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
  endAllCustomerSessions,
  endCustomerSession,
  readBearerToken,
  refreshCustomerSession,
  requireCustomer,
  saveCustomer,
  startCustomerSession,
} from './sessions.ts';

const signInSchema = z.object({
  credential: z.string().min(1).max(5000),
  remember: z.boolean().default(false),
});
const refreshSchema = z.object({ refreshToken: z.string().min(1).max(200) });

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
 * the tokens itself and sends the access token in the Authorization header.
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
    const { credential, remember } = signInSchema.parse(req.body);
    const customer = await saveCustomer(db, await requireGoogle().verify(credential));
    res.json(await startCustomerSession(db, customer.id, remember));
  });

  router.post('/refresh', async (req, res) => {
    const { refreshToken } = refreshSchema.parse(req.body);
    res.json(await refreshCustomerSession(db, refreshToken));
  });

  router.post('/sign-out', async (req, res) => {
    // The access token may have run out, so the refresh token counts too.
    const { refreshToken } = refreshSchema.partial().parse(req.body ?? {});
    const token = readBearerToken(req.get('Authorization'));
    await endCustomerSession(db, [token, refreshToken].filter((value) => value !== undefined));
    res.status(204).end();
  });

  router.post('/sign-out-everywhere', requireCustomer(db), async (_req, res) => {
    await endAllCustomerSessions(db, customerOf(res).id);
    res.status(204).end();
  });

  router.get('/', requireCustomer(db), async (_req, res) => {
    const { id, email, name } = customerOf(res);
    const [rewards, orders] = await Promise.all([findRewards(db, id), listCustomerOrders(db, id)]);
    res.json({ email, name, rewards, orders });
  });

  return router;
}
