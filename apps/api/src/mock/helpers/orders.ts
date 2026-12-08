import type { AdminOrderDetail, NotificationLogEntry, OrderDetail, OrderSummary } from '@zyvran/contracts';
import { money } from '../../common/utils/money.js';
import { allowedActions, canRetryPayment, isCancellable } from '../../modules/orders/domain/order-rules.js';
import type { MockDataStore } from '../mock-data.store.js';
import type { OrderRecord } from '../mock-data.types.js';

export function paymentMethodInfo(store: MockDataStore, code: string) {
  const p = store.paymentProviders.find((x) => x.code === code);
  return { code, displayName: p?.displayName ?? code, type: p?.type ?? ('online' as const) };
}

export function toOrderSummary(store: MockDataStore, o: OrderRecord): OrderSummary {
  const method = paymentMethodInfo(store, o.paymentMethod);
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    paymentStatus: o.paymentStatus,
    paymentMethod: { code: method.code, displayName: method.displayName },
    total: money(o.total, o.currency),
    itemCount: o.items.reduce((n, i) => n + i.quantity, 0),
    customerName: o.customerName,
    isGuest: !o.userId,
    placedAt: o.placedAt,
  };
}

/** Customer-facing detail: internal staff notes are left out unless `forStaff`. */
export function toOrderDetail(store: MockDataStore, o: OrderRecord, forStaff = false): OrderDetail {
  const c = o.currency;
  const method = paymentMethodInfo(store, o.paymentMethod);
  return {
    ...toOrderSummary(store, o),
    items: o.items.map((i) => ({
      ...i,
      unitPrice: money(i.unitPrice, c),
      lineTotal: money(i.unitPrice * i.quantity, c),
    })),
    totals: {
      subtotal: money(o.subtotal, c),
      deliveryFee: money(o.deliveryFee, c),
      tax: money(o.tax, c),
      total: money(o.total, c),
    },
    contact: { ...o.contact },
    notifyChannels: [...o.notifyChannels],
    shippingAddress: { ...o.shippingAddress },
    delivery: { id: o.delivery.id, name: o.delivery.name, fee: money(o.delivery.fee, c) },
    customerNote: o.customerNote,
    shipment: o.shipment ? { ...o.shipment } : undefined,
    timeline: o.events.filter((e) => forStaff || !e.internal).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    paymentExpiresAt: o.status === 'pending_payment' ? o.paymentExpiresAt : undefined,
    cancelReason: o.cancelReason,
    canCancel: isCancellable(o.status),
    canRetryPayment: canRetryPayment(o, method.type),
  };
}

export function toAdminOrderDetail(store: MockDataStore, o: OrderRecord, notifications: NotificationLogEntry[]): AdminOrderDetail {
  const method = paymentMethodInfo(store, o.paymentMethod);
  return {
    ...toOrderDetail(store, o, true),
    customer: { id: o.userId, name: o.customerName, email: o.contact.email, phone: o.contact.phone, isGuest: !o.userId },
    allowedActions: allowedActions(o, method.type),
    notifications,
  };
}

/** Where a shopper views this order: account page if signed in, tracking link if guest. */
export function orderPageUrl(o: OrderRecord): string {
  return o.userId
    ? `/account/orders/${o.orderNumber}`
    : `/orders/${o.orderNumber}?token=${encodeURIComponent(o.trackingToken)}`;
}
