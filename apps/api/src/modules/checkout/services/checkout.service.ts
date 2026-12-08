import type { CheckoutOptions, CheckoutQuote, CheckoutRequest, CheckoutResponse, SessionUser } from '@zyvran/contracts';
import type { CartOwner } from '../../cart/services/cart.service.js';

/** Turns a cart into an order and starts payment (SPEC.md section 6.3). */
export abstract class CheckoutService {
  abstract options(user?: SessionUser): Promise<CheckoutOptions>;
  abstract quote(owner: CartOwner, deliveryOptionId: string): Promise<CheckoutQuote>;
  abstract placeOrder(owner: CartOwner, user: SessionUser | undefined, input: CheckoutRequest, idempotencyKey?: string): Promise<CheckoutResponse>;
}
