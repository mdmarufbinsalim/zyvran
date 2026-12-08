import { z } from 'zod';
import { bdPhoneSchema, emailSchema, pageQuerySchema, type Actor, type ImageRef, type Money } from './common.js';
import type { Address } from './users.js';
import type { ContactMethod } from './settings.js';
import type { NotificationLogEntry } from './notifications.js';

export const ORDER_STATUSES = [
  'pending_payment',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ['unpaid', 'paid', 'failed', 'refund_pending', 'refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface OrderItem {
  id: string;
  productId: string;
  productSlug: string;
  variantId: string;
  title: string;
  variantTitle: string;
  options: Record<string, string>;
  sku: string;
  image?: ImageRef;
  unitPrice: Money;
  quantity: number;
  lineTotal: Money;
}

export interface OrderTotals {
  subtotal: Money;
  deliveryFee: Money;
  /** Always 0 in v1 (prices are final). */
  tax: Money;
  total: Money;
}

export type OrderEventType = 'status_change' | 'payment' | 'shipment' | 'note' | 'stock';

export interface OrderEvent {
  id: string;
  type: OrderEventType;
  fromStatus?: OrderStatus;
  toStatus?: OrderStatus;
  message: string;
  actor: Actor;
  /** Staff-only notes are hidden from customers. */
  internal: boolean;
  createdAt: string;
}

export interface Shipment {
  courier: string;
  trackingNumber?: string;
  trackingUrl?: string;
  note?: string;
  shippedAt: string;
  deliveredAt?: string;
}

export type ShippingAddress = Omit<Address, 'id' | 'isDefault' | 'label'>;

export interface OrderSummary {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: { code: string; displayName: string };
  total: Money;
  itemCount: number;
  customerName: string;
  isGuest: boolean;
  placedAt: string;
}

export interface OrderDetail extends OrderSummary {
  items: OrderItem[];
  totals: OrderTotals;
  contact: { email?: string; phone?: string };
  notifyChannels: ContactMethod[];
  shippingAddress: ShippingAddress;
  delivery: { id: string; name: string; fee: Money };
  customerNote?: string;
  shipment?: Shipment;
  timeline: OrderEvent[];
  /** Set while an online payment is awaited. */
  paymentExpiresAt?: string;
  cancelReason?: string;
  canCancel: boolean;
  canRetryPayment: boolean;
}

/* ---------- Customer & guest ---------- */

export const accountOrderListQuerySchema = pageQuerySchema.extend({
  status: z.enum(ORDER_STATUSES).optional(),
});
export type AccountOrderListQuery = z.infer<typeof accountOrderListQuerySchema>;

export const cancelOwnOrderSchema = z.object({
  reason: z.string().trim().max(300).optional(),
  /** Guest tracking token, when not signed in. */
  token: z.string().min(1).optional(),
});
export type CancelOwnOrderRequest = z.infer<typeof cancelOwnOrderSchema>;

export const requestTrackingCodeSchema = z.object({
  orderNumber: z.string().trim().min(1),
  /** The email or phone used at checkout. */
  contact: z.string().trim().min(1),
});
export type RequestTrackingCodeRequest = z.infer<typeof requestTrackingCodeSchema>;

export interface RequestTrackingCodeResponse {
  channel: ContactMethod;
  /** Masked, e.g. "+88017•••••678". */
  sentTo: string;
  expiresInSeconds: number;
  /** Mock API only: the code, so staging can be used without real SMS/email. */
  mockCode?: string;
}

export const verifyTrackingCodeSchema = z.object({
  orderNumber: z.string().trim().min(1),
  code: z.string().trim().length(6),
});
export type VerifyTrackingCodeRequest = z.infer<typeof verifyTrackingCodeSchema>;

export interface TrackedOrderResponse {
  order: OrderDetail;
  /** Use for later requests: GET /orders/track/:orderNumber?token=… */
  token: string;
}

/* ---------- Admin ---------- */

export const ORDER_ACTIONS = [
  'start_processing',
  'ship',
  'mark_delivered',
  'mark_returned',
  'cancel',
  'mark_paid',
  'mark_refund_pending',
  'mark_refunded',
] as const;
export type OrderAction = (typeof ORDER_ACTIONS)[number];

export interface AdminOrderDetail extends OrderDetail {
  customer: { id?: string; name: string; email?: string; phone?: string; isGuest: boolean };
  /** Actions staff can take now, for showing the right buttons. */
  allowedActions: OrderAction[];
  notifications: NotificationLogEntry[];
}

export const adminOrderListQuerySchema = pageQuerySchema.extend({
  status: z.enum(ORDER_STATUSES).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  paymentMethod: z.string().optional(),
  /** Order number, customer name, email or phone. */
  q: z.string().trim().optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
});
export type AdminOrderListQuery = z.infer<typeof adminOrderListQuerySchema>;

export const updateOrderStatusSchema = z.object({
  status: z.enum(['processing', 'delivered', 'returned']),
  note: z.string().trim().max(500).optional(),
});
export type UpdateOrderStatusRequest = z.infer<typeof updateOrderStatusSchema>;

export const adminCancelOrderSchema = z.object({
  reason: z.string().trim().min(1).max(300),
  /** Put the items back in stock. Default true. */
  restock: z.boolean().default(true),
});
export type AdminCancelOrderRequest = z.infer<typeof adminCancelOrderSchema>;

export const createShipmentSchema = z.object({
  courier: z.string().trim().min(1).max(80),
  trackingNumber: z.string().trim().max(80).optional(),
  trackingUrl: z.url().optional(),
  note: z.string().trim().max(500).optional(),
});
export type CreateShipmentRequest = z.infer<typeof createShipmentSchema>;

export const markPaidSchema = z.object({
  note: z.string().trim().max(500).optional(),
});
export type MarkPaidRequest = z.infer<typeof markPaidSchema>;

export const updateRefundStatusSchema = z.object({
  status: z.enum(['refund_pending', 'refunded']),
  note: z.string().trim().max(500).optional(),
});
export type UpdateRefundStatusRequest = z.infer<typeof updateRefundStatusSchema>;

export const addOrderNoteSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  /** Internal notes are visible to staff only. Default true. */
  internal: z.boolean().default(true),
});
export type AddOrderNoteRequest = z.infer<typeof addOrderNoteSchema>;

/** Used by checkout; exported so the frontend can validate contact fields. */
export const orderContactSchema = z
  .object({
    email: emailSchema.optional(),
    phone: bdPhoneSchema.optional(),
  })
  .refine((c) => c.email || c.phone, 'Give an email or a phone number');
