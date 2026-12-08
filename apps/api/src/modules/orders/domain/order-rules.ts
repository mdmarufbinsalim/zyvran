// Order lifecycle rules (SPEC.md section 7). Pure functions: kept as-is when
// the mock services are replaced by database-backed ones.
import type { OrderAction, OrderStatus, PaymentMethodType, PaymentStatus } from '@zyvran/contracts';

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'returned'],
  delivered: ['returned'],
  cancelled: [],
  returned: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_TRANSITIONS[from].includes(to);
}

/** Customers (and guests) may cancel any time before shipping. */
export function isCancellable(status: OrderStatus): boolean {
  return canTransition(status, 'cancelled');
}

export function canRetryPayment(
  order: { status: OrderStatus; paymentStatus: PaymentStatus; paymentExpiresAt?: string },
  methodType: PaymentMethodType,
  now = Date.now(),
): boolean {
  return (
    order.status === 'pending_payment' &&
    methodType === 'online' &&
    order.paymentStatus !== 'paid' &&
    (!order.paymentExpiresAt || new Date(order.paymentExpiresAt).getTime() > now)
  );
}

/** Staff actions available now, so the admin UI shows the right buttons. */
export function allowedActions(
  order: { status: OrderStatus; paymentStatus: PaymentStatus },
  methodType: PaymentMethodType,
): OrderAction[] {
  const actions: OrderAction[] = [];
  const { status, paymentStatus } = order;
  if (canTransition(status, 'processing')) actions.push('start_processing');
  if (canTransition(status, 'shipped')) actions.push('ship');
  if (canTransition(status, 'delivered')) actions.push('mark_delivered');
  if (canTransition(status, 'returned')) actions.push('mark_returned');
  if (canTransition(status, 'cancelled')) actions.push('cancel');
  if (methodType === 'offline' && paymentStatus === 'unpaid' && status !== 'cancelled' && status !== 'pending_payment') {
    actions.push('mark_paid');
  }
  const closed = status === 'cancelled' || status === 'returned';
  if (closed && paymentStatus === 'paid') actions.push('mark_refund_pending');
  if (closed && (paymentStatus === 'paid' || paymentStatus === 'refund_pending')) actions.push('mark_refunded');
  return actions;
}
