import { z } from 'zod';

const emptyAsUndefined = (value: unknown) => (value === '' ? undefined : value);

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(0).default(3000),
    SITE_ORIGIN: z.url().default('http://localhost:5173'),
    DATABASE_URL: z.preprocess(emptyAsUndefined, z.url().optional()),
    REDIS_URL: z.preprocess(emptyAsUndefined, z.url().optional()),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.DATABASE_URL, {
    message: 'DATABASE_URL is required in production',
  });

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
    trustProxyHops: values.TRUST_PROXY_HOPS,
  };
}
