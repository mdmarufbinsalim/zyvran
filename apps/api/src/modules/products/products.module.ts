import { Module } from '@nestjs/common';
import { InventoryModule } from '../inventory/inventory.module.js';
import { AdminProductsController } from './controllers/admin-products.controller.js';
import { ProductsController } from './controllers/products.controller.js';
import { MockProductsService } from './services/mock-products.service.js';
import { ProductsService } from './services/products.service.js';

@Module({
  imports: [InventoryModule],
  controllers: [ProductsController, AdminProductsController],
  providers: [{ provide: ProductsService, useClass: MockProductsService }],
  exports: [ProductsService],
})
export class ProductsModule {}
