import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Signed session token: "<userId>.<signature>". Stateless, so sessions survive
 * serverless instance changes. Real auth (access + refresh tokens) replaces this.
 */
const secret = () => process.env.SESSION_SECRET ?? 'zyvran-dev-session-secret';

function sign(value: string): string {
  return createHmac('sha256', secret()).update(value).digest('base64url');
}

export function createSessionToken(userId: string): string {
  return `${userId}.${sign(userId)}`;
}

export function readSessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return null;
  const userId = token.slice(0, dot);
  const given = Buffer.from(token.slice(dot + 1));
  const expected = Buffer.from(sign(userId));
  return given.length === expected.length && timingSafeEqual(given, expected) ? userId : null;
}
