import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export interface JwtClaims {
  sub: string;
  tenant_id: string;
  email: string;
  role: 'tenant' | 'admin' | 'member' | 'viewer';
  iat: number;
  exp: number;
}

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret?.trim()) {
    throw new Error('JWT_SECRET must be set to a non-empty value before starting the API');
  }
  return secret;
};

export const assertJwtSecretConfigured = (): void => {
  getJwtSecret();
};

export const hashPassword = (password: string): string => {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
};

export const verifyPassword = (password: string, stored: string): boolean => {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hashHex] = parts;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
};

const toBase64Url = (input: string | Buffer): string =>
  Buffer.from(input).toString('base64').replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

const fromBase64Url = (input: string): string => {
  const padded = input.replaceAll('-', '+').replaceAll('_', '/') + '='.repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
};

export const signJwt = (
  payload: Omit<JwtClaims, 'iat' | 'exp'>,
  ttlSeconds = Number(process.env.JWT_TTL_SECONDS || 86400),
): string => {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtClaims = { ...payload, iat: now, exp: now + ttlSeconds };
  const headerPart = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadPart = toBase64Url(JSON.stringify(fullPayload));
  const data = `${headerPart}.${payloadPart}`;
  const sig = toBase64Url(createHmac('sha256', getJwtSecret()).update(data).digest());
  return `${data}.${sig}`;
};

export const verifyJwt = (token: string): JwtClaims | null => {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerPart, payloadPart, sigPart] = parts;
  const data = `${headerPart}.${payloadPart}`;
  const expectedSig = toBase64Url(createHmac('sha256', getJwtSecret()).update(data).digest());
  const sigBuf = Buffer.from(sigPart);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const claims = JSON.parse(fromBase64Url(payloadPart)) as JwtClaims;
    if (!claims.sub || !claims.tenant_id || !claims.role) return null;
    if (typeof claims.exp !== 'number' || claims.exp < Math.floor(Date.now() / 1000)) return null;
    return claims;
  } catch {
    return null;
  }
};
