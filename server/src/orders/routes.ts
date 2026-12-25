import { Router } from 'express';
import type { Database } from '../db.ts';
import { placeOrderSchema, priceOrder } from './order.ts';
import { saveOrder } from './repository.ts';

export function orderRoutes(db: Database) {
  const router = Router();

  router.post('/', async (req, res) => {
    const order = placeOrderSchema.parse(req.body);
    const { lines, totalNpr } = priceOrder(order);
    const { created, ...placed } = await saveOrder(db, order, lines, totalNpr);
    res.status(created ? 201 : 200).json(placed);
  });

  return router;
}
