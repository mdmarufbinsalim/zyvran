import { Module } from '@nestjs/common';
import { AdminCategoriesController } from './controllers/admin-categories.controller.js';
import { CategoriesController } from './controllers/categories.controller.js';
import { CategoriesService } from './services/categories.service.js';
import { MockCategoriesService } from './services/mock-categories.service.js';

@Module({
  controllers: [CategoriesController, AdminCategoriesController],
  providers: [{ provide: CategoriesService, useClass: MockCategoriesService }],
  exports: [CategoriesService],
})
export class CategoriesModule {}
