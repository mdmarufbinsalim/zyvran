import { z } from 'zod';
import { bdPhoneSchema, emailSchema, pageQuerySchema, type Money } from './common.js';
import type { OrderSummary } from './orders.js';

export const USER_ROLES = ['customer', 'staff', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];
export type UserStatus = 'active' | 'blocked';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  phoneVerified: boolean;
  avatarUrl?: string;
  role: UserRole;
}

export interface SessionResponse {
  user: SessionUser | null;
}

export interface Address {
  id: string;
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  area: string;
  city: string;
  postalCode?: string;
  country: 'BD';
  isDefault: boolean;
}

export const addressInputSchema = z.object({
  label: z.string().trim().max(40).optional(),
  fullName: z.string().trim().min(1).max(100),
  phone: bdPhoneSchema,
  line1: z.string().trim().min(1).max(200),
  line2: z.string().trim().max(200).optional(),
  area: z.string().trim().min(1).max(100),
  city: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().max(10).optional(),
  country: z.literal('BD').default('BD'),
  isDefault: z.boolean().optional(),
});
export type AddressInput = z.infer<typeof addressInputSchema>;

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    phone: bdPhoneSchema,
  })
  .partial();
export type UpdateProfileRequest = z.infer<typeof updateProfileSchema>;

/* ---------- Admin: customers ---------- */

export interface CustomerSummary {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: UserStatus;
  orderCount: number;
  totalSpent: Money;
  createdAt: string;
  lastOrderAt?: string;
}

export interface CustomerDetail extends CustomerSummary {
  addresses: Address[];
  recentOrders: OrderSummary[];
}

export const customerListQuerySchema = pageQuerySchema.extend({
  q: z.string().trim().optional(),
  status: z.enum(['active', 'blocked']).optional(),
});
export type CustomerListQuery = z.infer<typeof customerListQuerySchema>;

export const updateCustomerSchema = z.object({
  status: z.enum(['active', 'blocked']),
});
export type UpdateCustomerRequest = z.infer<typeof updateCustomerSchema>;

/* ---------- Admin: staff ---------- */

export type StaffRole = Exclude<UserRole, 'customer'>;

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  createdAt: string;
  lastActiveAt?: string;
}

export const inviteStaffSchema = z.object({
  email: emailSchema,
  name: z.string().trim().min(1).max(100).optional(),
  role: z.enum(['staff', 'admin']),
});
export type InviteStaffRequest = z.infer<typeof inviteStaffSchema>;

export const updateStaffSchema = z.object({
  role: z.enum(['staff', 'admin']),
});
export type UpdateStaffRequest = z.infer<typeof updateStaffSchema>;
