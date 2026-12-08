import { Module } from '@nestjs/common';
import { InventoryModule } from '../inventory/inventory.module.js';
import { OrdersModule } from '../orders/orders.module.js';
import { AdminDashboardController } from './controllers/admin-dashboard.controller.js';
import { DashboardService } from './services/dashboard.service.js';
import { MockDashboardService } from './services/mock-dashboard.service.js';

@Module({
  imports: [OrdersModule, InventoryModule],
  controllers: [AdminDashboardController],
  providers: [{ provide: DashboardService, useClass: MockDashboardService }],
})
export class DashboardModule {}
