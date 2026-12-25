import { createRemoteJWKSet, errors, jwtVerify, type JWTVerifyGetKey } from 'jose';
import { z } from 'zod';
import { HttpError } from '../errors.ts';

const GOOGLE_KEYS = new URL('https://www.googleapis.com/oauth2/v3/certs');

export interface GoogleAccount {
  googleId: string;
  email: string;
  name: string;
}

/** Turns the credential from Google's sign-in button into the account it belongs to. */
export type VerifyGoogle = (credential: string) => Promise<GoogleAccount>;

const claimsSchema = z.object({
  sub: z.string().min(1),
  email: z.email(),
  email_verified: z.literal(true),
  name: z.string().optional(),
});

/** Failing to read Google's keys is our problem, not a bad credential. */
const KEY_ERRORS = ['ERR_JOSE_GENERIC', 'ERR_JWKS_TIMEOUT', 'ERR_JWKS_INVALID'];

const refused = () => new HttpError(401, 'Google could not confirm your account. Please try again.');

/**
 * Checks Google's signature, that the credential was made for this shop and has
 * not expired, and that Google has verified the email address.
 */
export function createGoogleVerifier(
  clientId: string,
  keys: JWTVerifyGetKey = createRemoteJWKSet(GOOGLE_KEYS),
): VerifyGoogle {
  return async (credential) => {
    const { payload } = await jwtVerify(credential, keys, {
      algorithms: ['RS256'],
      audience: clientId,
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      requiredClaims: ['exp'],
    }).catch((error: unknown) => {
      if (error instanceof errors.JOSEError && !KEY_ERRORS.includes(error.code)) throw refused();
      throw error;
    });
    const claims = claimsSchema.safeParse(payload);
    if (!claims.success) throw refused();
    const { sub, email, name } = claims.data;
    return { googleId: sub, email: email.toLowerCase(), name: name || email.split('@')[0]! };
  };
}
