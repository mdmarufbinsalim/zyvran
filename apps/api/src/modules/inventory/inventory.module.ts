import { Module } from '@nestjs/common';
import { AdminInventoryController } from './controllers/admin-inventory.controller.js';
import { InventoryService } from './services/inventory.service.js';
import { MockInventoryService } from './services/mock-inventory.service.js';

@Module({
  controllers: [AdminInventoryController],
  providers: [{ provide: InventoryService, useClass: MockInventoryService }],
  exports: [InventoryService],
})
export class InventoryModule {}
