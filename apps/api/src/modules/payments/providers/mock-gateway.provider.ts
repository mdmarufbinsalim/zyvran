import type { PaymentAction } from '@zyvran/contracts';
import type { PaymentProvider } from './payment-provider.js';

/**
 * MOCK for hosted-page gateways (Stripe Checkout, SSLCommerz). Sends the shopper
 * to the storefront's mock gateway page, which reports success or failure back
 * to the API. The real adapters replace this class per provider.
 */
export class MockGatewayPaymentProvider implements PaymentProvider {
  readonly type = 'online' as const;

  constructor(readonly code: string) {}

  async createPayment({ paymentId }: { paymentId: string }): Promise<PaymentAction> {
    return { type: 'redirect', url: `/checkout/pay/${paymentId}` };
  }
}
