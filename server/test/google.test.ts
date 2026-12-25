import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWTPayload } from 'jose';
import { createGoogleVerifier } from '../src/customers/google.ts';
import { HttpError } from '../src/errors.ts';

const google = await generateKeyPair('RS256');
const stranger = await generateKeyPair('RS256');
const keys = createLocalJWKSet({
  keys: [{ ...(await exportJWK(google.publicKey)), kid: 'google', alg: 'RS256' }],
});
const verify = createGoogleVerifier('our-client', keys);

const claims = {
  iss: 'https://accounts.google.com',
  aud: 'our-client',
  sub: '1234',
  email: 'Asha@Gmail.com',
  email_verified: true,
  name: 'Asha Rai',
};

const sign = (payload: JWTPayload, { key = google.privateKey, expires = '1h' } = {}) =>
  new SignJWT(payload)
    .setProtectedHeader({ alg: 'RS256', kid: 'google' })
    .setIssuedAt()
    .setExpirationTime(expires)
    .sign(key);

test('reads the account from a credential signed by Google', async () => {
  assert.deepEqual(await verify(await sign(claims)), {
    googleId: '1234',
    email: 'asha@gmail.com',
    name: 'Asha Rai',
  });
  const { name: _, ...nameless } = claims;
  assert.equal((await verify(await sign(nameless))).name, 'Asha');
});

test('refuses every other credential', async () => {
  const unsigned = [{ alg: 'none' }, { ...claims, exp: 9999999999 }]
    .map((part) => Buffer.from(JSON.stringify(part)).toString('base64url'))
    .join('.');
  const credentials = {
    'signed by someone else': await sign(claims, { key: stranger.privateKey }),
    'made for another website': await sign({ ...claims, aud: 'their-client' }),
    'from another issuer': await sign({ ...claims, iss: 'https://evil.example' }),
    expired: await sign(claims, { expires: '-1 minute' }),
    'unverified address': await sign({ ...claims, email_verified: false }),
    unsigned: `${unsigned}.`,
    nonsense: 'nonsense',
  };
  for (const [name, credential] of Object.entries(credentials)) {
    await assert.rejects(
      verify(credential),
      (error) => error instanceof HttpError && error.status === 401,
      name,
    );
  }
});

test('does not blame the customer when Google cannot be reached', async () => {
  const offline = createGoogleVerifier('our-client', () => Promise.reject(new TypeError('fetch failed')));
  await assert.rejects(offline(await sign(claims)), TypeError);
});
