import { Router } from 'express';
import type { EmailCustomer } from '../customer-emails.ts';
import { customerOf, requireCustomer } from '../customers/sessions.ts';
import type { Database } from '../db.ts';
import { HttpError } from '../errors.ts';
import type { AlertStaff } from '../order-alerts.ts';
import type { RateLimits } from '../rate-limits.ts';
import { placeOrderSchema, priceOrder } from './order.ts';
import { findOrderForTracking, saveOrder } from './repository.ts';
import { isSamePhone, normalizeReference, trackOrderSchema } from './tracking.ts';

interface OrderRoutesOptions {
  db: Database;
  limits: Pick<RateLimits, 'orders' | 'tracking'>;
  alertStaff: AlertStaff;
  emailCustomer: EmailCustomer;
}

export function orderRoutes({ db, limits, alertStaff, emailCustomer }: OrderRoutesOptions) {
  const router = Router();

  router.post('/', limits.orders, requireCustomer(db), async (req, res) => {
    const customer = customerOf(res);
    const order = placeOrderSchema.parse(req.body);
    const { created, ...placed } = await saveOrder(
      db,
      customer,
      order,
      priceOrder(order),
    );
    if (created) {
      alertStaff(placed);
      emailCustomer({ ...placed, event: 'placed', email: customer.email });
    }
    res.status(created ? 201 : 200).json(placed);
  });

  // A POST, so the phone number stays out of addresses and logs.
  router.post('/track', limits.tracking, async (req, res) => {
    const { reference, phone } = trackOrderSchema.parse(req.body);
    const found = await findOrderForTracking(db, normalizeReference(reference));
    // One answer for both cases, so nobody can learn which order numbers exist.
    if (!found || !isSamePhone(found.phone, phone)) {
      throw new HttpError(404, 'No order matches that order number and phone. Please check both.');
    }
    res.set('Cache-Control', 'no-store').json(found.order);
  });

  return router;
}
