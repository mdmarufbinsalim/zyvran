import { z } from 'zod';
import { emailSchema } from './common.js';
import { USER_ROLES } from './users.js';

/**
 * Mock sign-in (stands in for Google OAuth until the real flow exists).
 * With no email, signs in as the seeded demo user for that role.
 */
export const mockLoginSchema = z.object({
  role: z.enum(USER_ROLES).default('customer'),
  email: emailSchema.optional(),
  name: z.string().trim().min(1).max(100).optional(),
});
export type MockLoginRequest = z.infer<typeof mockLoginSchema>;
