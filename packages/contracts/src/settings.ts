import { z } from 'zod';
import { minorAmountSchema, type CurrencyCode, type Money } from './common.js';

export const CONTACT_METHODS = ['email', 'sms'] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

export const SIGN_IN_METHODS = ['google', 'password'] as const;
export type SignInMethod = (typeof SIGN_IN_METHODS)[number];

export interface DeliveryOption {
  id: string;
  name: string;
  description?: string;
  fee: Money;
  estimatedDays?: string;
  enabled: boolean;
}

/** Settings anyone may read: store details, checkout and sign-in rules. */
export interface PublicStoreSettings {
  storeName: string;
  tagline?: string;
  currency: CurrencyCode;
  locale: string;
  supportEmail?: string;
  supportPhone?: string;
  guestCheckout: {
    enabled: boolean;
    contactMethods: ContactMethod[];
  };
  signInMethods: SignInMethod[];
  deliveryOptions: DeliveryOption[];
}

export interface StoreSettings extends PublicStoreSettings {
  orderNumberPrefix: string;
  unpaidOrderTimeoutMinutes: number;
  /** Sign-in methods the backend currently supports (password comes later). */
  availableSignInMethods: SignInMethod[];
}

export const deliveryOptionInputSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(200).optional(),
  fee: minorAmountSchema,
  estimatedDays: z.string().trim().max(40).optional(),
  enabled: z.boolean().default(true),
});

export const updateStoreSettingsSchema = z
  .object({
    storeName: z.string().trim().min(1).max(80),
    tagline: z.string().trim().max(160),
    supportEmail: z.email(),
    supportPhone: z.string().trim().max(20),
    orderNumberPrefix: z.string().trim().min(1).max(6).regex(/^[A-Z]+$/, 'Uppercase letters only'),
    unpaidOrderTimeoutMinutes: z.number().int().min(5).max(24 * 60),
    guestCheckout: z.object({
      enabled: z.boolean(),
      contactMethods: z.array(z.enum(CONTACT_METHODS)).min(1, 'Allow at least one contact method'),
    }),
    signInMethods: z.array(z.enum(SIGN_IN_METHODS)).min(1, 'Keep at least one sign-in method'),
    deliveryOptions: z.array(deliveryOptionInputSchema).min(1, 'Keep at least one delivery option'),
  })
  .partial();
export type UpdateStoreSettingsRequest = z.infer<typeof updateStoreSettingsSchema>;
