import cookieParser from 'cookie-parser';
import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import type { Database } from '../db.ts';
import { HttpError } from '../errors.ts';
import { listSubscribers } from '../newsletter.ts';
import { ORDER_STATUSES } from '../orders/order.ts';
import { listOrders, updateOrderStatus } from '../orders/repository.ts';
import { authenticate, loginSchema, permissionsOf, type Staff } from './accounts.ts';
import {
  endSession,
  readToken,
  requirePermission,
  requireStaff,
  sessionCookie,
  startSession,
} from './sessions.ts';

const PAGE_SIZE = 25;
const id = z.coerce.number().int().positive().max(2_147_483_647);
const status = z.enum(ORDER_STATUSES);

const listQuery = z.object({ status: status.optional(), before: id.optional() });
const orderParams = z.object({ id });
const orderUpdate = z.object({ status });

const describe = ({ email, role }: Staff) => ({ email, role, permissions: permissionsOf(role) });

interface StaffRoutesOptions {
  db: Database;
  isProduction: boolean;
  loginLimit: RequestHandler;
}

export function staffRoutes({ db, isProduction, loginLimit }: StaffRoutesOptions) {
  const router = Router();
  const cookie = sessionCookie(isProduction);

  router.use(cookieParser());
  router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  router.post('/login', loginLimit, async (req, res) => {
    const staff = await authenticate(db, loginSchema.parse(req.body));
    if (!staff) throw new HttpError(401, 'That email or password is not right.');
    const token = await startSession(db, staff.id);
    res.cookie(cookie.name, token, { ...cookie.options, maxAge: cookie.maxAge });
    res.json(describe(staff));
  });

  router.post('/logout', async (req, res) => {
    const token = readToken(req.cookies, cookie.name);
    if (token) await endSession(db, token);
    res.clearCookie(cookie.name, cookie.options);
    res.status(204).end();
  });

  router.use(requireStaff(db, cookie.name));

  router.get('/me', (_req, res) => {
    res.json(describe(res.locals.staff as Staff));
  });

  router.get('/orders', requirePermission('orders:read'), async (req, res) => {
    const query = listQuery.parse(req.query);
    // One extra row tells us whether there is another page.
    const rows = await listOrders(db, { ...query, limit: PAGE_SIZE + 1 });
    const orders = rows.slice(0, PAGE_SIZE);
    res.json({ orders, nextBefore: rows.length > PAGE_SIZE ? orders.at(-1)!.id : null });
  });

  router.patch('/orders/:id', requirePermission('orders:update'), async (req, res) => {
    const params = orderParams.parse(req.params);
    const update = orderUpdate.parse(req.body);
    if (!(await updateOrderStatus(db, params.id, update.status))) {
      throw new HttpError(404, 'There is no such order.');
    }
    res.status(204).end();
  });

  router.get('/subscribers', requirePermission('subscribers:read'), async (_req, res) => {
    res.json({ subscribers: await listSubscribers(db) });
  });

  return router;
}
