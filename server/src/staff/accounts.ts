import argon2 from 'argon2';
import { z } from 'zod';
import type { Database, Queryable } from '../db.ts';

const PERMISSIONS = {
  admin: [
    'orders:read',
    'orders:update',
    'stock:read',
    'stock:update',
    'sales:read',
    'subscribers:read',
    'staff:manage',
  ],
  fulfilment: ['orders:read', 'orders:update', 'stock:read', 'stock:update'],
} as const;

export type Role = keyof typeof PERMISSIONS;
export type Permission = (typeof PERMISSIONS)[Role][number];

export interface Staff {
  id: number;
  email: string;
  role: Role;
}

export const can = (role: Role, permission: Permission) =>
  (PERMISSIONS[role] as readonly Permission[]).includes(permission);

export const permissionsOf = (role: Role): readonly Permission[] => PERMISSIONS[role];

const staffEmail = z.string().trim().toLowerCase().pipe(z.email().max(254));

export const loginSchema = z.object({
  email: staffEmail,
  password: z.string().min(1).max(200),
});

const newPassword = z.string().min(12, 'Use at least 12 characters.').max(200);
const role = z.enum(['admin', 'fulfilment']);

export const newStaffSchema = z.object({ email: staffEmail, password: newPassword, role });
export const roleSchema = z.object({ role });
export const resetPasswordSchema = z.object({ password: newPassword });
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword,
});

const hashPassword = (password: string) => argon2.hash(password, { type: argon2.argon2id });

/** False when the email already has an account. */
export async function createStaff(
  db: Database,
  input: z.infer<typeof newStaffSchema>,
): Promise<boolean> {
  const { rows } = await db.query(
    `insert into staff (email, password_hash, role) values ($1, $2, $3)
     on conflict (email) do nothing
     returning id`,
    [input.email, await hashPassword(input.password), input.role],
  );
  return rows.length > 0;
}

export async function listStaff(db: Database): Promise<(Staff & { createdAt: Date })[]> {
  const { rows } = await db.query<Staff & { createdAt: Date }>(
    'select id, email, role, created_at as "createdAt" from staff order by email',
  );
  return rows;
}

/** False when there is no such account. Applies to their open sessions at once. */
export async function setRole(db: Database, id: number, newRole: Role): Promise<boolean> {
  const { rows } = await db.query('update staff set role = $2 where id = $1 returning id', [
    id,
    newRole,
  ]);
  return rows.length > 0;
}

/** False when there is no such account. */
export async function setPassword(db: Queryable, id: number, password: string): Promise<boolean> {
  const { rows } = await db.query(
    'update staff set password_hash = $2 where id = $1 returning id',
    [id, await hashPassword(password)],
  );
  return rows.length > 0;
}

/** False when there is no such account. Their sessions go with it. */
export async function removeStaff(db: Database, id: number): Promise<boolean> {
  const { rows } = await db.query('delete from staff where id = $1 returning id', [id]);
  return rows.length > 0;
}

let unknownAccountHash: Promise<string> | undefined;

/** The account these details belong to, or null if they are wrong. */
export async function authenticate(
  db: Database,
  { email, password }: z.infer<typeof loginSchema>,
): Promise<Staff | null> {
  const { rows } = await db.query<Staff & { passwordHash: string }>(
    'select id, email, role, password_hash as "passwordHash" from staff where email = $1',
    [email],
  );
  const account = rows[0];
  // Check a hash either way, so timing does not reveal which emails have accounts.
  const hash = account?.passwordHash ?? (await (unknownAccountHash ??= hashPassword('no account')));
  const matches = await argon2.verify(hash, password);
  if (!account || !matches) return null;
  return { id: account.id, email: account.email, role: account.role };
}
