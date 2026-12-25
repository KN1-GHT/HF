import { createInterface } from 'node:readline/promises';
import { pino } from 'pino';
import { z } from 'zod';
import { loadConfig } from '../config.ts';
import { openDatabase } from '../open-database.ts';
import { createStaff, newStaffSchema } from '../staff/accounts.ts';

const terminal = createInterface({ input: process.stdin, output: process.stdout });
const answers = {
  email: await terminal.question('Email: '),
  role: await terminal.question('Role (admin or fulfilment): '),
  password: await terminal.question('Password (at least 12 characters, shown as you type): '),
};
terminal.close();

const parsed = newStaffSchema.safeParse(answers);
if (!parsed.success) {
  console.error(z.prettifyError(parsed.error));
  process.exit(1);
}

const db = await openDatabase(loadConfig(), pino({ level: 'warn' }));
try {
  const { email, role } = parsed.data;
  if (await createStaff(db, parsed.data)) {
    console.log(`Created ${role} account for ${email}.`);
  } else {
    console.error(`${email} already has an account.`);
    process.exitCode = 1;
  }
} finally {
  await db.close();
}
