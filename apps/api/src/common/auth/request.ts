import type { Request } from 'express';
import type { Actor, SessionUser } from '@zyvran/contracts';

/** Express request after AuthGuard has resolved the session. */
export type AppRequest = Request & { user?: SessionUser };

export function actorFromUser(user: SessionUser | undefined): Actor {
  if (!user) return { type: 'customer', name: 'Guest' };
  return {
    type: user.role === 'customer' ? 'customer' : 'staff',
    id: user.id,
    name: user.name,
  };
}
