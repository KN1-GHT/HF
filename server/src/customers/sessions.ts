import type { RequestHandler, Response } from 'express';
import type { Database, Queryable } from '../db.ts';
import { HttpError } from '../errors.ts';
import { createToken, hashToken } from '../session-tokens.ts';
import type { GoogleAccount } from './google.ts';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const ACCESS_MS = 15 * MINUTE;
/** Both start again each time the tokens are swapped, so they count from the last visit. */
const REMEMBERED_MS = 30 * DAY;
const SESSION_MS = DAY;

const signedOut = () => new HttpError(401, 'Please sign in to continue.');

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

/** What a device holds while signed in. The website depends on these names. */
export interface SessionTokens {
  /** Goes with each request, and lasts for minutes. */
  token: string;
  /** Swapped for a new pair when the access token runs out. */
  refreshToken: string;
}

/** Extends the session from now, and gives its device a new pair of tokens. */
async function issueTokens(
  tx: Queryable,
  { id, remember }: { id: number; remember: boolean },
  previousHash: string | null,
): Promise<SessionTokens> {
  const tokens = { token: createToken(), refreshToken: createToken() };
  const sessionEnds = new Date(Date.now() + (remember ? REMEMBERED_MS : SESSION_MS));
  await tx.query('update customer_sessions set expires_at = $2 where id = $1', [id, sessionEnds]);
  await tx.query(
    `insert into customer_tokens (token_hash, kind, session_id, previous_hash, expires_at)
     values ($1, 'access', $3, null, $4), ($2, 'refresh', $3, $5, $6)`,
    [
      hashToken(tokens.token),
      hashToken(tokens.refreshToken),
      id,
      new Date(Date.now() + ACCESS_MS),
      previousHash,
      sessionEnds,
    ],
  );
  return tokens;
}

export const startCustomerSession = (db: Database, customerId: number, remember: boolean) =>
  db.transaction(async (tx) => {
    await tx.query('delete from customer_sessions where expires_at < now()');
    const { rows } = await tx.query<{ id: number }>(
      `insert into customer_sessions (customer_id, remember, expires_at)
       values ($1, $2, now()) returning id`,
      [customerId, remember],
    );
    return issueTokens(tx, { id: rows[0]!.id, remember }, null);
  });

/**
 * Swaps a refresh token for a new pair. The old one is only revoked once its
 * replacement is used, because a visitor can leave before the answer arrives.
 * A revoked token coming back means someone copied it, so the session ends.
 */
export async function refreshCustomerSession(
  db: Database,
  refreshToken: string,
): Promise<SessionTokens> {
  const hash = hashToken(refreshToken);
  const tokens = await db.transaction(async (tx) => {
    // Locking the session makes two refreshes of it take turns.
    const sessions = await tx.query<{ id: number; remember: boolean }>(
      `select id, remember from customer_sessions
       where expires_at > now()
         and id = (select session_id from customer_tokens where token_hash = $1 and kind = 'refresh')
       for update`,
      [hash],
    );
    const session = sessions.rows[0];
    if (!session) return undefined;

    const found = await tx.query<{ revoked: boolean; previousHash: string | null }>(
      `select revoked, previous_hash as "previousHash" from customer_tokens
       where token_hash = $1 and kind = 'refresh'`,
      [hash],
    );
    const { revoked, previousHash } = found.rows[0]!;
    if (revoked) {
      await tx.query('delete from customer_sessions where id = $1', [session.id]);
      return undefined;
    }
    await tx.query('delete from customer_tokens where session_id = $1 and expires_at < now()', [
      session.id,
    ]);
    await tx.query(
      `update customer_tokens set revoked = true where token_hash = $1 and kind = 'refresh'`,
      [previousHash],
    );
    return issueTokens(tx, session, hash);
  });
  if (!tokens) throw signedOut();
  return tokens;
}

/** Ends the session that any of these tokens belongs to. */
export const endCustomerSession = (db: Database, tokens: string[]) =>
  db.query(
    `delete from customer_sessions
     where id in (select session_id from customer_tokens where token_hash = any($1::text[]))`,
    [tokens.map(hashToken)],
  );

export const endAllCustomerSessions = (db: Database, customerId: number) =>
  db.query('delete from customer_sessions where customer_id = $1', [customerId]);

export const readBearerToken = (header: string | undefined) =>
  /^Bearer ([\w-]+)$/.exec(header ?? '')?.[1];

/** Finds who is signed in, for `customerOf`, or answers 401. */
export function requireCustomer(db: Database): RequestHandler {
  return async (req, res, next) => {
    const token = readBearerToken(req.get('Authorization'));
    const { rows } = token
      ? await db.query<Customer>(
          `select customers.id, customers.email, customers.name
           from customer_tokens
           join customer_sessions on customer_sessions.id = customer_tokens.session_id
           join customers on customers.id = customer_sessions.customer_id
           where token_hash = $1 and kind = 'access'
             and customer_tokens.expires_at > now() and customer_sessions.expires_at > now()`,
          [hashToken(token)],
        )
      : { rows: [] };
    if (!rows[0]) throw signedOut();
    res.locals.customer = rows[0];
    next();
  };
}

/** Use after `requireCustomer`. */
export const customerOf = (res: Response) => res.locals.customer as Customer;
