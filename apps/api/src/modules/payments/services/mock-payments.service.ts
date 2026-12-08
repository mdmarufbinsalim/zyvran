import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type {
  AdminPaymentProvider,
  CompleteMockPaymentRequest,
  CompleteMockPaymentResponse,
  MockGatewaySession,
  OrderDetail,
  PaymentAction,
  PaymentMethodOption,
  RetryPaymentRequest,
  UpdatePaymentProviderRequest,
} from '@zyvran/contracts';
import { newId } from '../../../common/utils/ids.js';
import { money } from '../../../common/utils/money.js';
import { nowIso } from '../../../common/utils/time.js';
import { MockDataStore } from '../../../mock/mock-data.store.js';
import type { PaymentProviderRecord } from '../../../mock/mock-data.types.js';
import { OrdersService } from '../../orders/services/orders.service.js';
import { PAYMENT_PROVIDERS, type PaymentProvider } from '../providers/payment-provider.js';
import { PaymentsService } from './payments.service.js';

@Injectable()
export class MockPaymentsService extends PaymentsService {
  constructor(
    private readonly store: MockDataStore,
    private readonly orders: OrdersService,
    @Inject(PAYMENT_PROVIDERS) private readonly providers: PaymentProvider[],
  ) {
    super();
  }

  async listMethods(): Promise<PaymentMethodOption[]> {
    return this.usable().map((p) => ({ code: p.code, displayName: p.displayName, description: p.description, type: p.type }));
  }

  async resolveMethod(code: string) {
    const p = this.usable().find((x) => x.code === code);
    if (!p) throw new BadRequestException('That payment method is not available. Choose another');
    return { code: p.code, type: p.type };
  }

  async startPayment(order: OrderDetail): Promise<PaymentAction> {
    const config = this.config(order.paymentMethod.code);
    const provider = this.adapter(config.code);
    if (provider.type === 'offline') return provider.createPayment({ paymentId: '', order, mode: config.mode });
    const payment = {
      id: newId('pay'),
      orderId: order.id,
      provider: config.code,
      status: 'initiated' as const,
      amount: order.total.amount,
      currency: order.total.currency,
      mode: config.mode,
      createdAt: nowIso(),
    };
    this.store.payments.push(payment);
    return provider.createPayment({ paymentId: payment.id, order, mode: config.mode });
  }

  async retryPayment(orderNumber: string, input: RetryPaymentRequest, userId?: string): Promise<PaymentAction> {
    const order = await this.orders.getPayable(orderNumber, { userId, token: input.token });
    if (input.paymentMethod && input.paymentMethod !== order.paymentMethod.code) {
      const method = await this.resolveMethod(input.paymentMethod);
      if (method.type !== 'online') throw new BadRequestException('Choose an online payment method to pay now');
      await this.orders.setPaymentMethod(order.id, method.code);
      order.paymentMethod = { code: method.code, displayName: this.config(method.code).displayName };
    }
    return this.startPayment(order);
  }

  async getMockSession(paymentId: string): Promise<MockGatewaySession> {
    const payment = this.payment(paymentId);
    const order = this.store.orders.find((o) => o.id === payment.orderId)!;
    return {
      paymentId: payment.id,
      provider: payment.provider,
      providerName: this.config(payment.provider).displayName,
      orderNumber: order.orderNumber,
      amount: money(payment.amount, payment.currency),
      status: payment.status,
      mode: payment.mode,
    };
  }

  async completeMockPayment(paymentId: string, input: CompleteMockPaymentRequest): Promise<CompleteMockPaymentResponse> {
    const payment = this.payment(paymentId);
    if (payment.status !== 'initiated') throw new ConflictException('This payment was already completed');
    const result = input.outcome === 'success' ? 'succeeded' : input.outcome === 'failure' ? 'failed' : 'cancelled';
    payment.status = result;
    payment.completedAt = nowIso();
    const { order, pageUrl } = await this.orders.applyPaymentResult(payment.orderId, result, this.config(payment.provider).displayName);
    return { orderNumber: order.orderNumber, paymentStatus: order.paymentStatus, orderStatus: order.status, redirectUrl: pageUrl };
  }

  async listProviders(): Promise<AdminPaymentProvider[]> {
    return [...this.store.paymentProviders].sort((a, b) => a.sortOrder - b.sortOrder).map((p) => this.toAdmin(p));
  }

  async updateProvider(code: string, input: UpdatePaymentProviderRequest): Promise<AdminPaymentProvider> {
    const p = this.config(code);
    if (input.displayName) p.displayName = input.displayName;
    if (input.description !== undefined) p.description = input.description;
    if (input.mode) p.mode = input.mode;
    for (const [key, value] of Object.entries(input.credentials ?? {})) {
      if (!p.credentialFields.some((f) => f.key === key)) throw new BadRequestException(`Unknown credential: ${key}`);
      if (value === '') delete p.credentials[key];
      else p.credentials[key] = value;
    }
    if (input.enabled === true) {
      const reason = this.cannotEnableReason(p);
      if (reason) throw new BadRequestException(reason);
    }
    if (input.enabled !== undefined) p.enabled = input.enabled;
    // Going live without credentials switches the provider off rather than failing at checkout.
    if (p.enabled && this.cannotEnableReason(p)) p.enabled = false;
    return this.toAdmin(p);
  }

  /* ---------- Helpers ---------- */

  private usable(): PaymentProviderRecord[] {
    return [...this.store.paymentProviders]
      .filter((p) => p.enabled && !this.cannotEnableReason(p))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  private cannotEnableReason(p: PaymentProviderRecord): string | undefined {
    const currency = this.store.settings.currency;
    if (!p.supportedCurrencies.includes('*') && !p.supportedCurrencies.includes(currency)) {
      return `${p.displayName} does not support ${currency}`;
    }
    const missing = p.credentialFields.filter((f) => f.required && !p.credentials[f.key]);
    // The mock gateway works without credentials in test mode; live mode needs them.
    if (p.mode === 'live' && missing.length) return `Add ${missing.map((f) => f.label).join(', ')} before going live`;
    return undefined;
  }

  private toAdmin(p: PaymentProviderRecord): AdminPaymentProvider {
    const reason = this.cannotEnableReason(p);
    return {
      code: p.code,
      displayName: p.displayName,
      description: p.description,
      type: p.type,
      enabled: p.enabled,
      mode: p.mode,
      supportedCurrencies: p.supportedCurrencies,
      credentialFields: p.credentialFields,
      credentialsSet: Object.fromEntries(p.credentialFields.map((f) => [f.key, Boolean(p.credentials[f.key])])),
      canEnable: !reason,
      cannotEnableReason: reason,
    };
  }

  private config(code: string): PaymentProviderRecord {
    const p = this.store.paymentProviders.find((x) => x.code === code);
    if (!p) throw new NotFoundException('Payment provider not found');
    return p;
  }

  private adapter(code: string): PaymentProvider {
    const provider = this.providers.find((p) => p.code === code);
    if (!provider) throw new NotFoundException(`No adapter registered for ${code}`);
    return provider;
  }

  private payment(id: string) {
    const payment = this.store.payments.find((p) => p.id === id);
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }
}
