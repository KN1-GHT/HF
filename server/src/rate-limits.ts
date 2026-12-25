import { rateLimit, type Options } from 'express-rate-limit';
import type { Redis } from 'ioredis';
import { RedisStore, type RedisReply } from 'rate-limit-redis';

const MINUTE = 60_000;

export type RateLimits = ReturnType<typeof createRateLimits>;

/**
 * Limits are per IP address. Many Nepali mobile customers share one address, so
 * the public limits leave room for several people at once.
 */
export function createRateLimits(redis: Redis | undefined) {
  const limit = (name: string, options: Pick<Options, 'windowMs' | 'limit'> & Partial<Options>) =>
    rateLimit({
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { error: { message: 'Too many attempts. Please wait a while and try again.' } },
      store: redis && new RedisStore({
        prefix: `hf:limit:${name}:`,
        sendCommand: (command: string, ...args: string[]) =>
          redis.call(command, ...args) as Promise<RedisReply>,
      }),
      // Losing Redis should not stop customers ordering.
      passOnStoreError: true,
      ...options,
    });

  return {
    orders: limit('orders', { windowMs: 60 * MINUTE, limit: 30 }),
    tracking: limit('tracking', { windowMs: 15 * MINUTE, limit: 30 }),
    account: limit('account', { windowMs: MINUTE, limit: 120 }),
    signIn: limit('sign-in', { windowMs: 15 * MINUTE, limit: 60 }),
    stock: limit('stock', { windowMs: MINUTE, limit: 120 }),
    newsletter: limit('newsletter', { windowMs: 60 * MINUTE, limit: 20 }),
    login: limit('login', { windowMs: 15 * MINUTE, limit: 10, skipSuccessfulRequests: true }),
    staff: limit('staff', { windowMs: MINUTE, limit: 120 }),
  };
}
