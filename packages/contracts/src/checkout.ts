import { z } from 'zod';
import { addressInputSchema } from './users.js';
import { orderContactSchema, type OrderDetail, type OrderTotals } from './orders.js';
import type { ContactMethod, DeliveryOption } from './settings.js';
import type { PaymentAction, PaymentMethodOption } from './payments.js';

export interface CheckoutOptions {
  /** False when no payment method is enabled or guest checkout is off for a guest. */
  available: boolean;
  unavailableReason?: string;
  isGuest: boolean;
  guestCheckoutEnabled: boolean;
  /** Contact methods a guest may give. */
  contactMethods: ContactMethod[];
  deliveryOptions: DeliveryOption[];
  paymentMethods: PaymentMethodOption[];
}

export const checkoutQuoteSchema = z.object({
  deliveryOptionId: z.string().min(1),
});
export type CheckoutQuoteRequest = z.infer<typeof checkoutQuoteSchema>;

export interface CheckoutQuote extends OrderTotals {
  itemCount: number;
  warnings: string[];
}

export const checkoutSchema = z.object({
  /** Required for guests. Signed-in customers default to their account email. */
  contact: orderContactSchema.optional(),
  shippingAddress: addressInputSchema.omit({ isDefault: true, label: true }),
  deliveryOptionId: z.string().min(1),
  paymentMethod: z.string().min(1),
  customerNote: z.string().trim().max(500).optional(),
  /** Signed-in customers only: save the address to the account. */
  saveAddress: z.boolean().default(false),
});
export type CheckoutRequest = z.infer<typeof checkoutSchema>;

export interface CheckoutResponse {
  order: OrderDetail;
  payment: PaymentAction;
  /** Guests only: token for the order page link. */
  trackingToken?: string;
}
