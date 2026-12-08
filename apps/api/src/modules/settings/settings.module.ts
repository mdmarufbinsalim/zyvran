import { Module } from '@nestjs/common';
import { AdminSettingsController } from './controllers/admin-settings.controller.js';
import { SettingsController } from './controllers/settings.controller.js';
import { MockSettingsService } from './services/mock-settings.service.js';
import { SettingsService } from './services/settings.service.js';

@Module({
  controllers: [SettingsController, AdminSettingsController],
  providers: [{ provide: SettingsService, useClass: MockSettingsService }],
  exports: [SettingsService],
})
export class SettingsModule {}
