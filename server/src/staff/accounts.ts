import argon2 from 'argon2';
import { z } from 'zod';
import type { Database } from '../db.ts';

const PERMISSIONS = {
  admin: ['orders:read', 'orders:update', 'subscribers:read'],
  fulfilment: ['orders:read', 'orders:update'],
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

export const newStaffSchema = z.object({
  email: staffEmail,
  password: z.string().min(12, 'Use at least 12 characters.').max(200),
  role: z.enum(['admin', 'fulfilment']),
});

const hashPassword = (password: string) => argon2.hash(password, { type: argon2.argon2id });

export async function createStaff(db: Database, input: z.infer<typeof newStaffSchema>) {
  await db.query('insert into staff (email, password_hash, role) values ($1, $2, $3)', [
    input.email,
    await hashPassword(input.password),
    input.role,
  ]);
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
