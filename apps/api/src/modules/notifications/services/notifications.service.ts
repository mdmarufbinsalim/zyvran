import type {
  NotificationChannel,
  NotificationEvent,
  NotificationLogEntry,
  NotificationLogQuery,
  NotificationProvider,
  NotificationTemplate,
  NotificationTemplateQuery,
  Paginated,
  UpdateNotificationProviderRequest,
  UpdateNotificationTemplateRequest,
} from '@zyvran/contracts';

export interface NotifyRequest {
  event: NotificationEvent;
  channels: NotificationChannel[];
  contact: { email?: string; phone?: string };
  variables: Record<string, string>;
  order?: { id: string; orderNumber: string };
}

/**
 * Email and SMS. The mock renders templates and writes the send log without
 * contacting any provider (SPEC.md section 6.8).
 */
export abstract class NotificationsService {
  abstract notify(request: NotifyRequest): Promise<void>;
  abstract logForOrder(orderId: string): Promise<NotificationLogEntry[]>;

  abstract listProviders(): Promise<NotificationProvider[]>;
  abstract updateProvider(channel: NotificationChannel, input: UpdateNotificationProviderRequest): Promise<NotificationProvider>;
  abstract listTemplates(query: NotificationTemplateQuery): Promise<NotificationTemplate[]>;
  abstract updateTemplate(id: string, input: UpdateNotificationTemplateRequest): Promise<NotificationTemplate>;
  abstract listLog(query: NotificationLogQuery): Promise<Paginated<NotificationLogEntry>>;
}
