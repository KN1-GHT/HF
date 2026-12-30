import cookieParser from 'cookie-parser';
import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { findStockItem } from '../catalogue.ts';
import type { EmailCustomer } from '../customer-emails.ts';
import type { Database } from '../db.ts';
import { HttpError } from '../errors.ts';
import { listSubscribers } from '../newsletter.ts';
import { ORDER_STATUSES } from '../orders/order.ts';
import {
  countOrders,
  listOrders,
  summarizeSales,
  updateOrderStatus,
} from '../orders/repository.ts';
import { listStock, setStock } from '../stock.ts';
import {
  authenticate,
  changePasswordSchema,
  createStaff,
  listStaff,
  loginSchema,
  newStaffSchema,
  permissionsOf,
  removeStaff,
  resetPasswordSchema,
  roleSchema,
  setPassword,
  setRole,
  type Staff,
} from './accounts.ts';
import {
  endSession,
  endSessionsOf,
  readToken,
  requirePermission,
  requireStaff,
  sessionCookie,
  startSession,
} from './sessions.ts';

const PAGE_SIZE = 25;
const id = z.coerce.number().int().positive().max(2_147_483_647);
const status = z.enum(ORDER_STATUSES);

const listQuery = z.object({
  status: status.optional(),
  search: z.string().trim().max(100).optional(),
  before: id.optional(),
});
const idParams = z.object({ id });
const orderUpdate = z.object({ status });

const stockUpdate = z
  .object({
    itemId: z.string(),
    sizeId: z.string(),
    /** Null stops counting it. */
    quantity: z.number().int().min(0).max(100_000).nullable(),
  })
  .refine(({ itemId, sizeId }) => findStockItem(itemId, sizeId), 'There is no such item.');

const describe = ({ id, email, role }: Staff) => ({
  id,
  email,
  role,
  permissions: permissionsOf(role),
});

interface StaffRoutesOptions {
  db: Database;
  isProduction: boolean;
  loginLimit: RequestHandler;
  emailCustomer: EmailCustomer;
}

export function staffRoutes({ db, isProduction, loginLimit, emailCustomer }: StaffRoutesOptions) {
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

  router.put('/me/password', loginLimit, async (req, res) => {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    const { id: ownId, email } = res.locals.staff as Staff;
    if (!(await authenticate(db, { email, password: currentPassword }))) {
      throw new HttpError(400, 'Your current password is not right.');
    }
    await db.transaction(async (tx) => {
      await setPassword(tx, ownId, newPassword);
      await endSessionsOf(tx, ownId, readToken(req.cookies, cookie.name));
    });
    res.status(204).end();
  });

  router.get('/orders', requirePermission('orders:read'), async (req, res) => {
    const query = listQuery.parse(req.query);
    // One extra row tells us whether there is another page.
    const rows = await listOrders(db, { ...query, limit: PAGE_SIZE + 1 });
    const orders = rows.slice(0, PAGE_SIZE);
    res.json({ orders, nextBefore: rows.length > PAGE_SIZE ? orders.at(-1)!.id : null });
  });

  router.get('/orders/counts', requirePermission('orders:read'), async (_req, res) => {
    res.json(await countOrders(db));
  });

  router.get('/sales', requirePermission('sales:read'), async (_req, res) => {
    res.json(await summarizeSales(db));
  });

  router.patch('/orders/:id', requirePermission('orders:update'), async (req, res) => {
    const params = idParams.parse(req.params);
    const update = orderUpdate.parse(req.body);
    const order = await updateOrderStatus(db, params.id, update.status);
    if (!order) throw new HttpError(404, 'There is no such order.');
    const { changed, ...about } = order;
    if (changed && update.status === 'dispatched') {
      emailCustomer({ ...about, event: 'dispatched' });
    }
    res.status(204).end();
  });

  router.get('/stock', requirePermission('stock:read'), async (_req, res) => {
    res.json({ stock: await listStock(db) });
  });

  router.put('/stock', requirePermission('stock:update'), async (req, res) => {
    await setStock(db, stockUpdate.parse(req.body));
    res.status(204).end();
  });

  router.get('/subscribers', requirePermission('subscribers:read'), async (_req, res) => {
    res.json({ subscribers: await listSubscribers(db) });
  });

  router.use('/accounts', requirePermission('staff:manage'));

  router.get('/accounts', async (_req, res) => {
    res.json({ accounts: await listStaff(db) });
  });

  router.post('/accounts', async (req, res) => {
    if (!(await createStaff(db, newStaffSchema.parse(req.body)))) {
      throw new HttpError(409, 'That email already has an account.');
    }
    res.status(201).end();
  });

  /** Admins cannot demote or remove themselves, so there is always one left. */
  const readOtherId = (params: unknown, staff: Staff) => {
    const { id: accountId } = idParams.parse(params);
    if (accountId === staff.id) throw new HttpError(409, 'Another admin has to change your account.');
    return accountId;
  };
  const requireFound = (found: boolean) => {
    if (!found) throw new HttpError(404, 'There is no such account.');
  };

  router.put('/accounts/:id/role', async (req, res) => {
    const accountId = readOtherId(req.params, res.locals.staff as Staff);
    requireFound(await setRole(db, accountId, roleSchema.parse(req.body).role));
    res.status(204).end();
  });

  router.put('/accounts/:id/password', async (req, res) => {
    const accountId = readOtherId(req.params, res.locals.staff as Staff);
    const { password } = resetPasswordSchema.parse(req.body);
    await db.transaction(async (tx) => {
      requireFound(await setPassword(tx, accountId, password));
      await endSessionsOf(tx, accountId);
    });
    res.status(204).end();
  });

  router.delete('/accounts/:id', async (req, res) => {
    requireFound(await removeStaff(db, readOtherId(req.params, res.locals.staff as Staff)));
    res.status(204).end();
  });

  return router;
}
