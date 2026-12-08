import type {
  Actor,
  AccountOrderListQuery,
  AddOrderNoteRequest,
  AdminCancelOrderRequest,
  AdminOrderDetail,
  AdminOrderListQuery,
  ContactMethod,
  CreateShipmentRequest,
  MarkPaidRequest,
  OrderDetail,
  OrderSummary,
  Paginated,
  PaymentMethodType,
  RequestTrackingCodeRequest,
  RequestTrackingCodeResponse,
  ShippingAddress,
  TrackedOrderResponse,
  UpdateOrderStatusRequest,
  UpdateRefundStatusRequest,
  VerifyTrackingCodeRequest,
} from '@zyvran/contracts';
import type { StockLine } from '../../inventory/services/inventory.service.js';

export interface CreateOrderParams {
  userId?: string;
  customerName: string;
  contact: { email?: string; phone?: string };
  notifyChannels: ContactMethod[];
  lines: StockLine[];
  shippingAddress: ShippingAddress;
  deliveryOptionId: string;
  paymentMethod: { code: string; type: PaymentMethodType };
  customerNote?: string;
  idempotencyKey?: string;
  actor: Actor;
}

export interface CreatedOrder {
  order: OrderDetail;
  /** Guest access token for the order page link. */
  trackingToken: string;
}

/** Proof that the caller may see an order: they own it, or hold its tracking token. */
export interface OrderAccess {
  userId?: string;
  token?: string;
}

/** Orders, their lifecycle and guest tracking (SPEC.md sections 6.3, 6.4, 6.6, 7). */
export abstract class OrdersService {
  abstract createOrder(params: CreateOrderParams): Promise<CreatedOrder>;
  /** For retried checkout requests with the same Idempotency-Key. */
  abstract findByIdempotencyKey(key: string): Promise<CreatedOrder | null>;

  /* Customer */
  abstract listForAccount(userId: string, query: AccountOrderListQuery): Promise<Paginated<OrderSummary>>;
  abstract getForAccount(userId: string, orderNumber: string): Promise<OrderDetail>;
  abstract cancelByCustomer(orderNumber: string, access: OrderAccess, reason?: string): Promise<OrderDetail>;

  /* Guest tracking */
  abstract getByToken(orderNumber: string, token: string): Promise<OrderDetail>;
  abstract requestTrackingCode(input: RequestTrackingCodeRequest): Promise<RequestTrackingCodeResponse>;
  abstract verifyTrackingCode(input: VerifyTrackingCodeRequest): Promise<TrackedOrderResponse>;

  /* Payments */
  /** An order awaiting online payment that the caller may pay for. */
  abstract getPayable(orderNumber: string, access: OrderAccess): Promise<OrderDetail>;
  abstract setPaymentMethod(orderId: string, code: string): Promise<void>;
  abstract applyPaymentResult(
    orderId: string,
    result: 'succeeded' | 'failed' | 'cancelled',
    providerName: string,
  ): Promise<{ order: OrderDetail; pageUrl: string }>;

  /* Admin */
  abstract adminList(query: AdminOrderListQuery): Promise<Paginated<OrderSummary>>;
  abstract adminGet(id: string): Promise<AdminOrderDetail>;
  abstract updateStatus(id: string, input: UpdateOrderStatusRequest, actor: Actor): Promise<AdminOrderDetail>;
  abstract cancel(id: string, input: AdminCancelOrderRequest, actor: Actor): Promise<AdminOrderDetail>;
  abstract ship(id: string, input: CreateShipmentRequest, actor: Actor): Promise<AdminOrderDetail>;
  abstract markPaid(id: string, input: MarkPaidRequest, actor: Actor): Promise<AdminOrderDetail>;
  abstract updateRefund(id: string, input: UpdateRefundStatusRequest, actor: Actor): Promise<AdminOrderDetail>;
  abstract addNote(id: string, input: AddOrderNoteRequest, actor: Actor): Promise<AdminOrderDetail>;
}
