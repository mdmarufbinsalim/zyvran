import { Module } from '@nestjs/common';
import { AdminNotificationsController } from './controllers/admin-notifications.controller.js';
import { MockNotificationsService } from './services/mock-notifications.service.js';
import { NotificationsService } from './services/notifications.service.js';

@Module({
  controllers: [AdminNotificationsController],
  providers: [{ provide: NotificationsService, useClass: MockNotificationsService }],
  exports: [NotificationsService],
})
export class NotificationsModule {}
