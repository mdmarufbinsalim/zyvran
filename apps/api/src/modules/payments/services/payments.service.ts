import type {
  AdminPaymentProvider,
  CompleteMockPaymentRequest,
  CompleteMockPaymentResponse,
  MockGatewaySession,
  OrderDetail,
  PaymentAction,
  PaymentMethodOption,
  PaymentMethodType,
  RetryPaymentRequest,
  UpdatePaymentProviderRequest,
} from '@zyvran/contracts';

/** Payment methods, payment attempts and provider settings (SPEC.md section 8). */
export abstract class PaymentsService {
  /** Methods shoppers can choose now: enabled and supporting the store currency. */
  abstract listMethods(): Promise<PaymentMethodOption[]>;
  /** Throws if the method cannot be used for a new order. */
  abstract resolveMethod(code: string): Promise<{ code: string; type: PaymentMethodType }>;
  abstract startPayment(order: OrderDetail): Promise<PaymentAction>;
  abstract retryPayment(orderNumber: string, input: RetryPaymentRequest, userId?: string): Promise<PaymentAction>;

  /* Mock gateway */
  abstract getMockSession(paymentId: string): Promise<MockGatewaySession>;
  abstract completeMockPayment(paymentId: string, input: CompleteMockPaymentRequest): Promise<CompleteMockPaymentResponse>;

  /* Admin */
  abstract listProviders(): Promise<AdminPaymentProvider[]>;
  abstract updateProvider(code: string, input: UpdatePaymentProviderRequest): Promise<AdminPaymentProvider>;
}
