import type { OrderDetail, PaymentAction, PaymentMethodType, PaymentMode } from '@zyvran/contracts';

/**
 * One payment method (SPEC.md section 8). Adding a provider means adding a
 * class here and registering it; order code does not change.
 */
export interface PaymentProvider {
  readonly code: string;
  readonly type: PaymentMethodType;
  /** Starts a payment. Online providers return where to send the shopper. */
  createPayment(ctx: { paymentId: string; order: OrderDetail; mode: PaymentMode }): Promise<PaymentAction>;
}

/** DI token for the list of registered providers. */
export const PAYMENT_PROVIDERS = Symbol('PAYMENT_PROVIDERS');
