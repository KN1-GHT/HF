import { z } from 'zod';

const emptyAsUndefined = (value: unknown) => (value === '' ? undefined : value);

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(0).default(3000),
    SITE_ORIGIN: z.url().default('http://localhost:5173'),
    DATABASE_URL: z.preprocess(emptyAsUndefined, z.url().optional()),
    REDIS_URL: z.preprocess(emptyAsUndefined, z.url().optional()),
    GOOGLE_CLIENT_ID: z.preprocess(emptyAsUndefined, z.string().trim().optional()),
    RESEND_API_KEY: z.preprocess(emptyAsUndefined, z.string().optional()),
    ORDER_ALERT_EMAIL: z.preprocess(emptyAsUndefined, z.email().optional()),
    ORDER_FROM_EMAIL: z.preprocess(emptyAsUndefined, z.email().optional()),
    /** Set by Render. */
    RENDER_EXTERNAL_URL: z.preprocess(emptyAsUndefined, z.url().optional()),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.DATABASE_URL, {
    message: 'DATABASE_URL is required in production',
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.GOOGLE_CLIENT_ID, {
    message: 'GOOGLE_CLIENT_ID is required in production: customers sign in to order',
  });

/** Alerts are off unless both settings are there. */
function readAlerts({ RESEND_API_KEY, ORDER_ALERT_EMAIL }: z.infer<typeof schema>) {
  return RESEND_API_KEY && ORDER_ALERT_EMAIL
    ? { apiKey: RESEND_API_KEY, email: ORDER_ALERT_EMAIL }
    : undefined;
}

/** Emails to customers need a sender on a domain that Resend has verified. */
function readCustomerEmails({ RESEND_API_KEY, ORDER_FROM_EMAIL }: z.infer<typeof schema>) {
  return RESEND_API_KEY && ORDER_FROM_EMAIL
    ? { apiKey: RESEND_API_KEY, from: ORDER_FROM_EMAIL }
    : undefined;
}

export type Config = ReturnType<typeof loadConfig>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  const result = schema.safeParse(env);
  if (!result.success) {
    throw new Error(`Invalid configuration:\n${z.prettifyError(result.error)}`);
  }
  const values = result.data;
  return {
    isProduction: values.NODE_ENV === 'production',
    port: values.PORT,
    // Browsers send the origin alone, so drop any path or trailing slash.
    siteOrigin: new URL(values.SITE_ORIGIN).origin,
    databaseUrl: values.DATABASE_URL,
    redisUrl: values.REDIS_URL,
    googleClientId: values.GOOGLE_CLIENT_ID,
    alerts: readAlerts(values),
    customerEmails: readCustomerEmails(values),
    publicUrl: values.RENDER_EXTERNAL_URL,
    trustProxyHops: values.TRUST_PROXY_HOPS,
  };
}
