import { z } from 'zod';
import type { CurrencyCode, Money } from './common.js';

export type PaymentMethodType = 'online' | 'offline';
export type PaymentMode = 'test' | 'live';

/** A payment method a shopper can choose at checkout. */
export interface PaymentMethodOption {
  code: string;
  displayName: string;
  description?: string;
  type: PaymentMethodType;
}

/** What the frontend does after an order is created or a payment retried. */
export type PaymentAction = { type: 'redirect'; url: string } | { type: 'none' };

export interface CredentialField {
  key: string;
  label: string;
  secret: boolean;
  required: boolean;
}

export interface AdminPaymentProvider {
  code: string;
  displayName: string;
  description?: string;
  type: PaymentMethodType;
  enabled: boolean;
  mode: PaymentMode;
  supportedCurrencies: CurrencyCode[];
  credentialFields: CredentialField[];
  /** Which credentials are stored. Values are never returned. */
  credentialsSet: Record<string, boolean>;
  canEnable: boolean;
  cannotEnableReason?: string;
}

export const updatePaymentProviderSchema = z
  .object({
    enabled: z.boolean(),
    mode: z.enum(['test', 'live']),
    displayName: z.string().trim().min(1).max(60),
    description: z.string().trim().max(200),
    /** Write-only. Empty string clears a value. */
    credentials: z.record(z.string(), z.string()),
  })
  .partial();
export type UpdatePaymentProviderRequest = z.infer<typeof updatePaymentProviderSchema>;

/* ---------- Mock gateway (stands in for Stripe/SSLCommerz hosted pages) ---------- */

export interface MockGatewaySession {
  paymentId: string;
  provider: string;
  providerName: string;
  orderNumber: string;
  amount: Money;
  status: 'initiated' | 'succeeded' | 'failed' | 'cancelled';
  mode: PaymentMode;
}

export const completeMockPaymentSchema = z.object({
  outcome: z.enum(['success', 'failure', 'cancel']),
});
export type CompleteMockPaymentRequest = z.infer<typeof completeMockPaymentSchema>;

export interface CompleteMockPaymentResponse {
  orderNumber: string;
  paymentStatus: string;
  orderStatus: string;
  /** Where to send the shopper next (order page). */
  redirectUrl: string;
}

export const retryPaymentSchema = z.object({
  paymentMethod: z.string().min(1).optional(),
  /** Guest tracking token, when not signed in. */
  token: z.string().min(1).optional(),
});
export type RetryPaymentRequest = z.infer<typeof retryPaymentSchema>;
