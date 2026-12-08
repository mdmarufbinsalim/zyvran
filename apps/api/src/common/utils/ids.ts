import { randomBytes, randomUUID } from 'node:crypto';

/** Short prefixed id, e.g. "ord_3f9a1c2b7d4e". */
export function newId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 12)}`;
}

/** Unguessable token for links (e.g. guest order tracking). */
export function newToken(): string {
  return randomBytes(24).toString('base64url');
}
