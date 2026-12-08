import type { MockLoginRequest, SessionUser } from '@zyvran/contracts';

/**
 * Sign-in and sessions. The mock version signs in seeded demo users so the UI
 * can be built before Google OAuth exists.
 */
export abstract class AuthService {
  /** The user for a session cookie value, or null if missing, invalid or blocked. */
  abstract resolveSession(token: string | undefined): Promise<SessionUser | null>;
  /** Signs a user in and returns the session cookie value. */
  abstract signIn(input: MockLoginRequest): Promise<{ user: SessionUser; token: string }>;
}
