import { Router } from 'express';
import { z } from 'zod';
import type { Database } from './db.ts';

const emailSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
});

export interface Subscriber {
  email: string;
  createdAt: Date;
}

export function newsletterRoutes(db: Database) {
  const router = Router();

  router.post('/', async (req, res) => {
    const { email } = emailSchema.parse(req.body);
    await db.query('insert into subscribers (email) values ($1) on conflict do nothing', [email]);
    // The same answer for a repeat, so nobody can test who is subscribed.
    res.status(204).end();
  });

  router.post('/unsubscribe', async (req, res) => {
    const { email } = emailSchema.parse(req.body);
    await db.query('delete from subscribers where email = $1', [email]);
    res.status(204).end();
  });

  return router;
}

export async function listSubscribers(db: Database): Promise<Subscriber[]> {
  const { rows } = await db.query<Subscriber>(
    'select email, created_at as "createdAt" from subscribers order by created_at desc, email',
  );
  return rows;
}
