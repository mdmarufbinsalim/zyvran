import { Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module.js';
import { AdminPaymentProvidersController } from './controllers/admin-payment-providers.controller.js';
import { PaymentsController } from './controllers/payments.controller.js';
import { CodPaymentProvider } from './providers/cod.provider.js';
import { MockGatewayPaymentProvider } from './providers/mock-gateway.provider.js';
import { PAYMENT_PROVIDERS } from './providers/payment-provider.js';
import { MockPaymentsService } from './services/mock-payments.service.js';
import { PaymentsService } from './services/payments.service.js';

@Module({
  imports: [OrdersModule],
  controllers: [PaymentsController, AdminPaymentProvidersController],
  providers: [
    {
      provide: PAYMENT_PROVIDERS,
      // Real Stripe and SSLCommerz adapters replace the mock gateways here.
      useFactory: () => [new CodPaymentProvider(), new MockGatewayPaymentProvider('sslcommerz'), new MockGatewayPaymentProvider('stripe')],
    },
    { provide: PaymentsService, useClass: MockPaymentsService },
  ],
  exports: [PaymentsService],
})
export class PaymentsModule {}
