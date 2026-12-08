import { ForbiddenException, Injectable } from '@nestjs/common';
import type { MockLoginRequest, SessionUser } from '@zyvran/contracts';
import { createSessionToken, readSessionToken } from '../../../common/auth/session-token.js';
import { newId } from '../../../common/utils/ids.js';
import { nowIso } from '../../../common/utils/time.js';
import { toSessionUser } from '../../../mock/helpers/users.js';
import { MockDataStore } from '../../../mock/mock-data.store.js';
import { DEMO_USER_IDS } from '../../../mock/seed/users.seed.js';
import { AuthService } from './auth.service.js';

@Injectable()
export class MockAuthService extends AuthService {
  constructor(private readonly store: MockDataStore) {
    super();
  }

  async resolveSession(token: string | undefined): Promise<SessionUser | null> {
    const userId = readSessionToken(token);
    const user = userId ? this.store.users.find((u) => u.id === userId) : undefined;
    return user && user.status === 'active' ? toSessionUser(user) : null;
  }

  async signIn(input: MockLoginRequest): Promise<{ user: SessionUser; token: string }> {
    let user = input.email
      ? this.store.users.find((u) => u.email === input.email)
      : this.store.users.find((u) => u.id === DEMO_USER_IDS[input.role]);

    if (!user) {
      // Unknown email: like a first Google sign-in, this creates a customer account.
      if (input.role !== 'customer') throw new ForbiddenException('This email is not a staff account');
      user = {
        id: newId('usr'),
        name: input.name ?? input.email!.split('@')[0],
        email: input.email!,
        phoneVerified: false,
        role: 'customer',
        status: 'active',
        createdAt: nowIso(),
      };
      this.store.users.push(user);
    }
    if (user.status === 'blocked') throw new ForbiddenException('This account is blocked');
    if (input.role !== 'customer' && user.role === 'customer') {
      throw new ForbiddenException('This email is not a staff account');
    }
    user.lastActiveAt = nowIso();
    return { user: toSessionUser(user), token: createSessionToken(user.id) };
  }
}
