import { createHash, randomBytes } from 'node:crypto';
import type { CookieOptions, RequestHandler } from 'express';
import type { Database, Queryable } from '../db.ts';
import { HttpError } from '../errors.ts';
import { can, type Permission, type Staff } from './accounts.ts';

const SESSION_MS = 12 * 60 * 60 * 1000;

/** The database holds only a hash, so a leaked backup contains no usable sessions. */
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export async function startSession(db: Database, staffId: number): Promise<string> {
  const token = randomBytes(32).toString('base64url');
  await db.query('delete from sessions where expires_at < now()');
  await db.query('insert into sessions (token_hash, staff_id, expires_at) values ($1, $2, $3)', [
    hashToken(token),
    staffId,
    new Date(Date.now() + SESSION_MS),
  ]);
  return token;
}

export const endSession = (db: Database, token: string) =>
  db.query('delete from sessions where token_hash = $1', [hashToken(token)]);

/** Signs an account out everywhere, except in the session holding `keepToken`. */
export const endSessionsOf = (db: Queryable, staffId: number, keepToken = '') =>
  db.query('delete from sessions where staff_id = $1 and token_hash <> $2', [
    staffId,
    hashToken(keepToken),
  ]);

async function findSessionStaff(db: Database, token: string): Promise<Staff | undefined> {
  const { rows } = await db.query<Staff>(
    `select staff.id, staff.email, staff.role
     from sessions join staff on staff.id = sessions.staff_id
     where sessions.token_hash = $1 and sessions.expires_at > now()`,
    [hashToken(token)],
  );
  return rows[0];
}

/** SameSite=Strict also protects the staff routes from cross-site request forgery. */
export function sessionCookie(isProduction: boolean) {
  const options: CookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    path: '/',
  };
  // Browsers only accept a __Host- cookie over HTTPS and from this exact host.
  return {
    name: isProduction ? '__Host-session' : 'session',
    options,
    maxAge: SESSION_MS,
  };
}

export function readToken(cookies: unknown, name: string): string | undefined {
  const value = (cookies as Record<string, unknown> | undefined)?.[name];
  return typeof value === 'string' ? value : undefined;
}

/** Puts the signed-in account in `res.locals.staff`, or answers 401. */
export function requireStaff(db: Database, cookieName: string): RequestHandler {
  return async (req, res, next) => {
    const token = readToken(req.cookies, cookieName);
    const staff = token && (await findSessionStaff(db, token));
    if (!staff) throw new HttpError(401, 'Please sign in.');
    res.locals.staff = staff;
    next();
  };
}

/** Use after `requireStaff`. */
export function requirePermission(permission: Permission): RequestHandler {
  return (_req, res, next) => {
    const { role } = res.locals.staff as Staff;
    if (!can(role, permission)) throw new HttpError(403, 'Your account cannot do this.');
    next();
  };
}
