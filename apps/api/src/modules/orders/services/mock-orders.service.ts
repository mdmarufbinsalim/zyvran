import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import {
  bdPhoneSchema,
  type AccountOrderListQuery,
  type Actor,
  type AddOrderNoteRequest,
  type AdminCancelOrderRequest,
  type AdminOrderDetail,
  type AdminOrderListQuery,
  type CreateShipmentRequest,
  type MarkPaidRequest,
  type NotificationEvent,
  type OrderAction,
  type OrderDetail,
  type OrderEvent,
  type OrderStatus,
  type OrderSummary,
  type Paginated,
  type RequestTrackingCodeRequest,
  type RequestTrackingCodeResponse,
  type TrackedOrderResponse,
  type UpdateOrderStatusRequest,
  type UpdateRefundStatusRequest,
  type VerifyTrackingCodeRequest,
} from '@zyvran/contracts';
import { newId, newToken } from '../../../common/utils/ids.js';
import { formatMoney } from '../../../common/utils/money.js';
import { paginate } from '../../../common/utils/pagination.js';
import { includesText, maskEmail, maskPhone } from '../../../common/utils/text.js';
import { addMinutes, bdDateKey, nowIso } from '../../../common/utils/time.js';
import { productImage, variantTitle } from '../../../mock/helpers/catalog.js';
import { orderPageUrl, paymentMethodInfo, toAdminOrderDetail, toOrderDetail, toOrderSummary } from '../../../mock/helpers/orders.js';
import { MockDataStore } from '../../../mock/mock-data.store.js';
import type { OrderRecord } from '../../../mock/mock-data.types.js';
import { InventoryService } from '../../inventory/services/inventory.service.js';
import { NotificationsService } from '../../notifications/services/notifications.service.js';
import { allowedActions, canRetryPayment, canTransition, isCancellable } from '../domain/order-rules.js';
import { OrdersService, type CreateOrderParams, type CreatedOrder, type OrderAccess } from './orders.service.js';

const SYSTEM: Actor = { type: 'system' };
const CODE_TTL_MINUTES = 10;
const MAX_CODE_ATTEMPTS = 5;

@Injectable()
export class MockOrdersService extends OrdersService {
  constructor(
    private readonly store: MockDataStore,
    private readonly inventory: InventoryService,
    private readonly notifications: NotificationsService,
  ) {
    super();
  }

  /* ---------- Create ---------- */

  async createOrder(p: CreateOrderParams): Promise<CreatedOrder> {
    const s = this.store.settings;
    const delivery = s.deliveryOptions.find((d) => d.id === p.deliveryOptionId && d.enabled);
    if (!delivery) throw new BadRequestException('Choose an available delivery option');
    if (p.lines.length === 0) throw new BadRequestException('Your cart is empty');

    // Prices are taken from the catalog now, never from the client.
    const items = p.lines.map((line) => {
      const variant = this.store.variants.find((v) => v.id === line.variantId);
      const product = variant && this.store.products.find((x) => x.id === variant.productId);
      if (!variant || product?.status !== 'active') throw new ConflictException('An item in your cart is no longer available');
      return {
        id: newId('itm'),
        productId: product.id,
        productSlug: product.slug,
        variantId: variant.id,
        title: product.title,
        variantTitle: variantTitle(variant),
        options: { ...variant.options },
        sku: variant.sku,
        image: productImage(product),
        unitPrice: variant.price,
        quantity: line.quantity,
      };
    });

    const id = newId('ord');
    await this.inventory.reserve(p.lines, { orderId: id, actor: SYSTEM });

    const now = nowIso();
    const online = p.paymentMethod.type === 'online';
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const order: OrderRecord = {
      id,
      orderNumber: this.store.nextOrderNumber(),
      userId: p.userId,
      customerName: p.customerName,
      contact: p.contact,
      notifyChannels: p.notifyChannels,
      status: online ? 'pending_payment' : 'confirmed',
      paymentStatus: 'unpaid',
      paymentMethod: p.paymentMethod.code,
      currency: s.currency,
      items,
      subtotal,
      deliveryFee: delivery.fee,
      tax: 0,
      total: subtotal + delivery.fee,
      shippingAddress: p.shippingAddress,
      delivery: { id: delivery.id, name: delivery.name, fee: delivery.fee },
      customerNote: p.customerNote,
      events: [],
      placedAt: now,
      updatedAt: now,
      paymentExpiresAt: online ? addMinutes(now, s.unpaidOrderTimeoutMinutes) : undefined,
      trackingToken: newToken(),
      stockReserved: true,
      idempotencyKey: p.idempotencyKey,
    };
    this.addEvent(order, {
      type: 'status_change',
      toStatus: order.status,
      message: online ? 'Order placed, waiting for payment' : 'Order placed',
      actor: p.actor,
    });
    this.store.orders.push(order);
    await this.notify(order, 'order_placed');
    return { order: toOrderDetail(this.store, order), trackingToken: order.trackingToken };
  }

  async findByIdempotencyKey(key: string): Promise<CreatedOrder | null> {
    const order = this.store.orders.find((o) => o.idempotencyKey === key);
    return order ? { order: toOrderDetail(this.store, order), trackingToken: order.trackingToken } : null;
  }

  /* ---------- Customer ---------- */

  async listForAccount(userId: string, q: AccountOrderListQuery): Promise<Paginated<OrderSummary>> {
    await this.expireStale();
    const items = this.store.orders
      .filter((o) => o.userId === userId && (!q.status || o.status === q.status))
      .sort((a, b) => b.placedAt.localeCompare(a.placedAt))
      .map((o) => toOrderSummary(this.store, o));
    return paginate(items, q);
  }

  async getForAccount(userId: string, orderNumber: string): Promise<OrderDetail> {
    await this.expireStale();
    return toOrderDetail(this.store, this.accessible(orderNumber, { userId }));
  }

  async cancelByCustomer(orderNumber: string, access: OrderAccess, reason?: string): Promise<OrderDetail> {
    await this.expireStale();
    const order = this.accessible(orderNumber, access);
    if (!isCancellable(order.status)) throw new ConflictException('This order can no longer be cancelled');
    await this.cancelOrder(order, reason?.trim() || 'Cancelled by customer', { type: 'customer', id: order.userId, name: order.customerName }, true);
    return toOrderDetail(this.store, order);
  }

  /* ---------- Guest tracking ---------- */

  async getByToken(orderNumber: string, token: string): Promise<OrderDetail> {
    await this.expireStale();
    return toOrderDetail(this.store, this.accessible(orderNumber, { token }));
  }

  async requestTrackingCode(input: RequestTrackingCodeRequest): Promise<RequestTrackingCodeResponse> {
    const order = this.byNumber(input.orderNumber);
    const channel = input.contact.includes('@') ? 'email' : 'sms';
    const matches =
      order &&
      (channel === 'email'
        ? order.contact.email === input.contact.toLowerCase()
        : order.contact.phone === bdPhoneSchema.safeParse(input.contact).data);
    // Same answer for "no such order" and "wrong contact", so order numbers cannot be probed.
    if (!order || !matches) throw new NotFoundException('No order matches that order number and contact');

    const code = String(Math.floor(100000 + Math.random() * 900000));
    this.store.trackingCodes = this.store.trackingCodes.filter((c) => c.orderNumber !== order.orderNumber);
    this.store.trackingCodes.push({ orderNumber: order.orderNumber, code, expiresAt: addMinutes(nowIso(), CODE_TTL_MINUTES), attempts: 0 });
    await this.notifications.notify({
      event: 'verification_code',
      channels: [channel],
      contact: channel === 'email' ? { email: order.contact.email } : { phone: order.contact.phone },
      variables: { code },
      order: { id: order.id, orderNumber: order.orderNumber },
    });
    const recipient = channel === 'email' ? order.contact.email! : order.contact.phone!;
    return {
      channel,
      sentTo: channel === 'email' ? maskEmail(recipient) : maskPhone(recipient),
      expiresInSeconds: CODE_TTL_MINUTES * 60,
      mockCode: code,
    };
  }

  async verifyTrackingCode(input: VerifyTrackingCodeRequest): Promise<TrackedOrderResponse> {
    const order = this.byNumber(input.orderNumber);
    const entry = order && this.store.trackingCodes.find((c) => c.orderNumber === order.orderNumber);
    if (!order || !entry || new Date(entry.expiresAt).getTime() < Date.now()) {
      throw new BadRequestException('This code has expired. Request a new one');
    }
    entry.attempts += 1;
    if (entry.attempts > MAX_CODE_ATTEMPTS) throw new ForbiddenException('Too many attempts. Request a new code');
    if (entry.code !== input.code) throw new BadRequestException('That code is not correct');
    this.store.trackingCodes = this.store.trackingCodes.filter((c) => c !== entry);
    await this.expireStale();
    return { order: toOrderDetail(this.store, order), token: order.trackingToken };
  }

  /* ---------- Payments ---------- */

  async getPayable(orderNumber: string, access: OrderAccess): Promise<OrderDetail> {
    await this.expireStale();
    const order = this.accessible(orderNumber, access);
    const method = paymentMethodInfo(this.store, order.paymentMethod);
    if (order.status !== 'pending_payment') throw new ConflictException('This order is not waiting for payment');
    if (!canRetryPayment(order, method.type)) throw new ConflictException('This order can no longer be paid. Please order again');
    return toOrderDetail(this.store, order);
  }

  async setPaymentMethod(orderId: string, code: string): Promise<void> {
    const order = this.byId(orderId);
    if (order.paymentMethod !== code) {
      this.addEvent(order, { type: 'payment', message: `Payment method changed to ${paymentMethodInfo(this.store, code).displayName}`, actor: { type: 'customer', name: order.customerName } });
      order.paymentMethod = code;
    }
  }

  async applyPaymentResult(orderId: string, result: 'succeeded' | 'failed' | 'cancelled', providerName: string) {
    await this.expireStale();
    const order = this.byId(orderId);
    const provider: Actor = { type: 'provider', name: providerName };
    if (result === 'succeeded') {
      if (order.paymentStatus === 'paid' || order.paymentStatus === 'refund_pending') {
        // Duplicate callback: already handled.
      } else if (order.status === 'pending_payment') {
        order.paymentStatus = 'paid';
        order.status = 'confirmed';
        order.paymentExpiresAt = undefined;
        this.addEvent(order, { type: 'payment', fromStatus: 'pending_payment', toStatus: 'confirmed', message: `Payment received via ${providerName}`, actor: provider });
        await this.notify(order, 'payment_confirmed');
      } else {
        // Paid after the order was cancelled or expired: flag for refund (SPEC.md section 7).
        order.paymentStatus = 'refund_pending';
        this.addEvent(order, { type: 'payment', message: `Payment received via ${providerName} after the order was cancelled. Refund needed.`, actor: provider });
      }
    } else if (order.status === 'pending_payment' && order.paymentStatus !== 'paid') {
      order.paymentStatus = 'failed';
      this.addEvent(order, { type: 'payment', message: result === 'cancelled' ? 'Payment cancelled by customer' : `Payment failed at ${providerName}`, actor: provider });
      await this.notify(order, 'payment_failed');
    }
    return { order: toOrderDetail(this.store, order), pageUrl: orderPageUrl(order) };
  }

  /* ---------- Admin ---------- */

  async adminList(q: AdminOrderListQuery): Promise<Paginated<OrderSummary>> {
    await this.expireStale();
    const items = this.store.orders
      .filter((o) => !q.status || o.status === q.status)
      .filter((o) => !q.paymentStatus || o.paymentStatus === q.paymentStatus)
      .filter((o) => !q.paymentMethod || o.paymentMethod === q.paymentMethod)
      .filter((o) => !q.q || includesText([o.orderNumber, o.customerName, o.contact.email, o.contact.phone], q.q))
      .filter((o) => !q.from || bdDateKey(new Date(o.placedAt)) >= q.from)
      .filter((o) => !q.to || bdDateKey(new Date(o.placedAt)) <= q.to)
      .sort((a, b) => b.placedAt.localeCompare(a.placedAt))
      .map((o) => toOrderSummary(this.store, o));
    return paginate(items, q);
  }

  async adminGet(id: string): Promise<AdminOrderDetail> {
    await this.expireStale();
    return this.toAdmin(this.byId(id));
  }

  async updateStatus(id: string, input: UpdateOrderStatusRequest, actor: Actor): Promise<AdminOrderDetail> {
    const order = this.byId(id);
    this.assertTransition(order, input.status);
    const from = order.status;
    order.status = input.status;
    if (input.status === 'delivered' && order.shipment) order.shipment.deliveredAt = nowIso();
    const messages: Record<UpdateOrderStatusRequest['status'], string> = {
      processing: 'Packing started',
      delivered: 'Delivered',
      returned: 'Returned. Restock items through an inventory adjustment',
    };
    this.addEvent(order, { type: 'status_change', fromStatus: from, toStatus: input.status, message: input.note ? `${messages[input.status]}. ${input.note}` : messages[input.status], actor });
    if (input.status === 'delivered') await this.notify(order, 'order_delivered');
    return this.toAdmin(order);
  }

  async cancel(id: string, input: AdminCancelOrderRequest, actor: Actor): Promise<AdminOrderDetail> {
    const order = this.byId(id);
    this.assertTransition(order, 'cancelled');
    await this.cancelOrder(order, input.reason, actor, input.restock);
    return this.toAdmin(order);
  }

  async ship(id: string, input: CreateShipmentRequest, actor: Actor): Promise<AdminOrderDetail> {
    const order = this.byId(id);
    this.assertTransition(order, 'shipped');
    const from = order.status;
    order.status = 'shipped';
    order.shipment = { ...input, shippedAt: nowIso() };
    this.addEvent(order, {
      type: 'shipment',
      fromStatus: from,
      toStatus: 'shipped',
      message: `Shipped with ${input.courier}${input.trackingNumber ? ` (${input.trackingNumber})` : ''}`,
      actor,
    });
    await this.notify(order, 'order_shipped', { courier: input.courier, trackingNumber: input.trackingNumber ?? '—' });
    return this.toAdmin(order);
  }

  async markPaid(id: string, input: MarkPaidRequest, actor: Actor): Promise<AdminOrderDetail> {
    const order = this.byId(id);
    this.assertAction(order, 'mark_paid');
    order.paymentStatus = 'paid';
    this.addEvent(order, { type: 'payment', message: input.note ? `Cash collected. ${input.note}` : 'Cash collected', actor });
    return this.toAdmin(order);
  }

  async updateRefund(id: string, input: UpdateRefundStatusRequest, actor: Actor): Promise<AdminOrderDetail> {
    const order = this.byId(id);
    this.assertAction(order, input.status === 'refunded' ? 'mark_refunded' : 'mark_refund_pending');
    order.paymentStatus = input.status;
    const message = input.status === 'refunded' ? 'Refund sent' : 'Marked for refund';
    this.addEvent(order, { type: 'payment', message: input.note ? `${message}. ${input.note}` : message, actor });
    return this.toAdmin(order);
  }

  async addNote(id: string, input: AddOrderNoteRequest, actor: Actor): Promise<AdminOrderDetail> {
    const order = this.byId(id);
    this.addEvent(order, { type: 'note', message: input.message, actor, internal: input.internal });
    return this.toAdmin(order);
  }

  /* ---------- Helpers ---------- */

  /**
   * Cancels unpaid online orders past their deadline and returns their stock.
   * The mock does this lazily on reads; the real version runs it as a scheduled job.
   */
  private async expireStale() {
    const now = Date.now();
    for (const order of this.store.orders) {
      if (order.status === 'pending_payment' && order.paymentExpiresAt && new Date(order.paymentExpiresAt).getTime() < now) {
        await this.cancelOrder(order, 'Payment was not completed in time', SYSTEM, true, 'payment_expired');
      }
    }
  }

  private async cancelOrder(
    order: OrderRecord,
    reason: string,
    actor: Actor,
    restock: boolean,
    stockReason: 'order_cancelled' | 'payment_expired' = 'order_cancelled',
  ) {
    const from = order.status;
    order.status = 'cancelled';
    order.cancelledAt = nowIso();
    order.cancelReason = reason;
    order.paymentExpiresAt = undefined;
    this.addEvent(order, { type: 'status_change', fromStatus: from, toStatus: 'cancelled', message: `Cancelled: ${reason}`, actor });
    if (order.stockReserved) {
      order.stockReserved = false;
      if (restock) {
        await this.inventory.release(order.items, stockReason, { orderId: order.id, actor });
        this.addEvent(order, { type: 'stock', message: 'Items returned to stock', actor: SYSTEM, internal: true });
      }
    }
    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refund_pending';
      this.addEvent(order, { type: 'payment', message: 'Paid order cancelled. Refund needed', actor: SYSTEM });
    }
    await this.notify(order, 'order_cancelled', { reason });
  }

  private assertTransition(order: OrderRecord, to: OrderStatus) {
    if (!canTransition(order.status, to)) {
      throw new ConflictException(`An order that is ${order.status.replace('_', ' ')} cannot become ${to.replace('_', ' ')}`);
    }
  }

  private assertAction(order: OrderRecord, action: OrderAction) {
    const method = paymentMethodInfo(this.store, order.paymentMethod);
    if (!allowedActions(order, method.type).includes(action)) throw new ConflictException('That action is not available for this order');
  }

  private addEvent(order: OrderRecord, e: Omit<OrderEvent, 'id' | 'createdAt' | 'internal'> & { internal?: boolean }) {
    const createdAt = nowIso();
    order.events.push({ id: newId('evt'), internal: false, ...e, createdAt });
    order.updatedAt = createdAt;
  }

  private async notify(order: OrderRecord, event: NotificationEvent, extra: Record<string, string> = {}) {
    const webUrl = (process.env.WEB_URL ?? '').replace(/\/$/, '');
    await this.notifications.notify({
      event,
      channels: order.notifyChannels,
      contact: order.contact,
      order: { id: order.id, orderNumber: order.orderNumber },
      variables: {
        customerName: order.customerName,
        orderNumber: order.orderNumber,
        total: formatMoney(order.total, order.currency, this.store.settings.locale),
        orderUrl: `${webUrl}${orderPageUrl(order)}`,
        ...extra,
      },
    });
  }

  private byNumber(orderNumber: string): OrderRecord | undefined {
    const n = orderNumber.trim().toUpperCase();
    return this.store.orders.find((o) => o.orderNumber === n);
  }

  private byId(id: string): OrderRecord {
    const order = this.store.orders.find((o) => o.id === id || o.orderNumber === id);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  private accessible(orderNumber: string, access: OrderAccess): OrderRecord {
    const order = this.byNumber(orderNumber);
    const allowed = order && ((access.userId && order.userId === access.userId) || (access.token && order.trackingToken === access.token));
    if (!order || !allowed) throw new NotFoundException('Order not found');
    return order;
  }

  private async toAdmin(order: OrderRecord): Promise<AdminOrderDetail> {
    return toAdminOrderDetail(this.store, order, await this.notifications.logForOrder(order.id));
  }
}
