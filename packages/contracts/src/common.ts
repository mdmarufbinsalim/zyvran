import { z } from 'zod';

/** ISO 4217 code. v1 is BDT only; kept as string so more can be added. */
export type CurrencyCode = string;

/** Money is always integer minor units (poisha for BDT) plus a currency code. */
export interface Money {
  amount: number;
  currency: CurrencyCode;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Shape of every error response. `message` is a list for validation errors. */
export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}

export interface ImageRef {
  key: string;
  url: string;
  alt?: string;
}

/** Who performed an action, for timelines and ledgers. */
export interface Actor {
  type: 'system' | 'customer' | 'staff' | 'provider';
  id?: string;
  name?: string;
}

export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type PageQuery = z.infer<typeof pageQuerySchema>;

/** Bangladeshi mobile number, normalised to +8801XXXXXXXXX. */
export const bdPhoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ''))
  .refine((v) => /^(?:\+?88)?01[3-9]\d{8}$/.test(v), 'Enter a valid Bangladeshi mobile number')
  .transform((v) => '+88' + v.slice(v.indexOf('01')));

export const emailSchema = z.email('Enter a valid email address').trim().toLowerCase();

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens');

/** Integer minor units, e.g. 249900 = ৳2,499.00 */
export const minorAmountSchema = z.number().int().min(0);
