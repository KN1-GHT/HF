import type { RequestHandler, Response } from 'express';
import type { Database } from '../db.ts';
import { HttpError } from '../errors.ts';
import { createToken, hashToken } from '../session-tokens.ts';
import type { GoogleAccount } from './google.ts';

const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

export interface Customer {
  id: number;
  email: string;
  name: string;
}

/** Creates the customer on their first visit, and picks up a changed name or address. */
export async function saveCustomer(
  db: Database,
  { googleId, email, name }: GoogleAccount,
): Promise<Customer> {
  const { rows } = await db.query<Customer>(
    `insert into customers (google_id, email, name) values ($1, $2, $3)
     on conflict (google_id) do update set email = excluded.email, name = excluded.name
     returning id, email, name`,
    [googleId, email, name],
  );
  return rows[0]!;
}

export async function startCustomerSession(db: Database, customerId: number): Promise<string> {
  const token = createToken();
  await db.query('delete from customer_sessions where expires_at < now()');
  await db.query(
    'insert into customer_sessions (token_hash, customer_id, expires_at) values ($1, $2, $3)',
    [hashToken(token), customerId, new Date(Date.now() + SESSION_MS)],
  );
  return token;
}

export const endCustomerSession = (db: Database, token: string) =>
  db.query('delete from customer_sessions where token_hash = $1', [hashToken(token)]);

export const readBearerToken = (header: string | undefined) =>
  /^Bearer ([\w-]+)$/.exec(header ?? '')?.[1];

/** Finds who is signed in, for `customerOf`, or answers 401. */
export function requireCustomer(db: Database): RequestHandler {
  return async (req, res, next) => {
    const token = readBearerToken(req.get('Authorization'));
    const { rows } = token
      ? await db.query<Customer>(
          `select customers.id, customers.email, customers.name
           from customer_sessions
           join customers on customers.id = customer_sessions.customer_id
           where token_hash = $1 and expires_at > now()`,
          [hashToken(token)],
        )
      : { rows: [] };
    if (!rows[0]) throw new HttpError(401, 'Please sign in to continue.');
    res.locals.customer = rows[0];
    next();
  };
}

/** Use after `requireCustomer`. */
export const customerOf = (res: Response) => res.locals.customer as Customer;
