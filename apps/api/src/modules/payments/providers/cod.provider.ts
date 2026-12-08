import type { PaymentAction } from '@zyvran/contracts';
import type { PaymentProvider } from './payment-provider.js';

/** Cash on delivery: nothing to do online. Staff mark it paid when cash is collected. */
export class CodPaymentProvider implements PaymentProvider {
  readonly code = 'cod';
  readonly type = 'offline' as const;

  async createPayment(): Promise<PaymentAction> {
    return { type: 'none' };
  }
}
