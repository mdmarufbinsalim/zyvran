import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import {
  NOTIFICATION_CHANNELS,
  notificationLogQuerySchema,
  notificationTemplateQuerySchema,
  updateNotificationProviderSchema,
  updateNotificationTemplateSchema,
  type NotificationChannel,
  type NotificationLogQuery,
  type NotificationTemplateQuery,
  type UpdateNotificationProviderRequest,
  type UpdateNotificationTemplateRequest,
} from '@zyvran/contracts';
import { z } from 'zod';
import { AdminOnly, StaffOnly } from '../../../common/auth/auth.decorators.js';
import { NotificationsService } from '../services/notifications.service.js';

@StaffOnly()
@Controller('admin/notifications')
export class AdminNotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get('providers')
  providers() {
    return this.notifications.listProviders();
  }

  @AdminOnly()
  @Patch('providers/:channel')
  updateProvider(
    @Param('channel', { schema: z.enum(NOTIFICATION_CHANNELS) }) channel: NotificationChannel,
    @Body({ schema: updateNotificationProviderSchema }) body: UpdateNotificationProviderRequest,
  ) {
    return this.notifications.updateProvider(channel, body);
  }

  @Get('templates')
  templates(@Query({ schema: notificationTemplateQuerySchema }) query: NotificationTemplateQuery) {
    return this.notifications.listTemplates(query);
  }

  @AdminOnly()
  @Patch('templates/:id')
  updateTemplate(@Param('id') id: string, @Body({ schema: updateNotificationTemplateSchema }) body: UpdateNotificationTemplateRequest) {
    return this.notifications.updateTemplate(id, body);
  }

  @Get('log')
  log(@Query({ schema: notificationLogQuerySchema }) query: NotificationLogQuery) {
    return this.notifications.listLog(query);
  }
}
