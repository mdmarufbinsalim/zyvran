import { Module } from '@nestjs/common';
import { CartModule } from '../cart/cart.module.js';
import { OrdersModule } from '../orders/orders.module.js';
import { PaymentsModule } from '../payments/payments.module.js';
import { SettingsModule } from '../settings/settings.module.js';
import { UsersModule } from '../users/users.module.js';
import { CheckoutController } from './controllers/checkout.controller.js';
import { CheckoutService } from './services/checkout.service.js';
import { MockCheckoutService } from './services/mock-checkout.service.js';

@Module({
  imports: [SettingsModule, CartModule, OrdersModule, PaymentsModule, UsersModule],
  controllers: [CheckoutController],
  providers: [{ provide: CheckoutService, useClass: MockCheckoutService }],
})
export class CheckoutModule {}
