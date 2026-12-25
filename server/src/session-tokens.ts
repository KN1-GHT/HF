import { createHash, randomBytes } from 'node:crypto';

export const createToken = () => randomBytes(32).toString('base64url');

/** The database holds only a hash, so a leaked backup contains no usable sessions. */
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
