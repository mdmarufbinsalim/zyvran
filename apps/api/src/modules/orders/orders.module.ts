import { Module } from '@nestjs/common';
import { InventoryModule } from '../inventory/inventory.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { AccountOrdersController } from './controllers/account-orders.controller.js';
import { AdminOrdersController } from './controllers/admin-orders.controller.js';
import { OrderTrackingController } from './controllers/order-tracking.controller.js';
import { MockOrdersService } from './services/mock-orders.service.js';
import { OrdersService } from './services/orders.service.js';

@Module({
  imports: [InventoryModule, NotificationsModule],
  controllers: [AccountOrdersController, OrderTrackingController, AdminOrdersController],
  providers: [{ provide: OrdersService, useClass: MockOrdersService }],
  exports: [OrdersService],
})
export class OrdersModule {}
