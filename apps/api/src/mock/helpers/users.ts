import type { SessionUser } from '@zyvran/contracts';
import type { UserRecord } from '../mock-data.types.js';

export function toSessionUser(u: UserRecord): SessionUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    phoneVerified: u.phoneVerified,
    avatarUrl: u.avatarUrl,
    role: u.role,
  };
}
