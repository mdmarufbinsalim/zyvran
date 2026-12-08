import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  NotificationChannel,
  NotificationLogEntry,
  NotificationLogQuery,
  NotificationProvider,
  NotificationTemplate,
  NotificationTemplateQuery,
  Paginated,
  UpdateNotificationProviderRequest,
  UpdateNotificationTemplateRequest,
} from '@zyvran/contracts';
import { newId } from '../../../common/utils/ids.js';
import { paginate } from '../../../common/utils/pagination.js';
import { maskEmail, maskPhone } from '../../../common/utils/text.js';
import { nowIso } from '../../../common/utils/time.js';
import { MockDataStore } from '../../../mock/mock-data.store.js';
import type { NotificationLogRecord, NotificationProviderRecord } from '../../../mock/mock-data.types.js';
import { NotificationsService, type NotifyRequest } from './notifications.service.js';

const render = (text: string, vars: Record<string, string>) => text.replace(/{{(\w+)}}/g, (_, k: string) => vars[k] ?? '');

@Injectable()
export class MockNotificationsService extends NotificationsService {
  constructor(private readonly store: MockDataStore) {
    super();
  }

  async notify({ event, channels, contact, variables, order }: NotifyRequest): Promise<void> {
    const vars = { storeName: this.store.settings.storeName, ...variables };
    for (const channel of channels) {
      const recipient = channel === 'email' ? contact.email : contact.phone;
      if (!recipient) continue;
      const template = this.store.notificationTemplates.find((t) => t.event === event && t.channel === channel && t.locale === 'en');
      const provider = this.store.notificationProviders.find((p) => p.channel === channel);
      const preview = template ? render([template.subject, template.body].filter(Boolean).join('\n\n'), vars) : '';
      this.store.notificationLog.unshift({
        id: newId('ntf'),
        channel,
        event,
        recipient: channel === 'email' ? maskEmail(recipient) : maskPhone(recipient),
        status: provider?.enabled ? 'sent' : 'failed',
        error: provider?.enabled ? undefined : `${channel === 'email' ? 'Email' : 'SMS'} provider is disabled`,
        orderNumber: order?.orderNumber,
        orderId: order?.id,
        preview,
        createdAt: nowIso(),
      });
    }
  }

  async logForOrder(orderId: string): Promise<NotificationLogEntry[]> {
    return this.store.notificationLog.filter((n) => n.orderId === orderId).map(this.toEntry);
  }

  async listProviders(): Promise<NotificationProvider[]> {
    return this.store.notificationProviders.map(this.toProvider);
  }

  async updateProvider(channel: NotificationChannel, input: UpdateNotificationProviderRequest): Promise<NotificationProvider> {
    const p = this.store.notificationProviders.find((x) => x.channel === channel);
    if (!p) throw new NotFoundException('Provider not found');
    if (input.enabled !== undefined) p.enabled = input.enabled;
    if (input.providerName) p.providerName = input.providerName;
    for (const [key, value] of Object.entries(input.credentials ?? {})) {
      if (!p.credentialFields.some((f) => f.key === key)) continue;
      if (value === '') delete p.credentials[key];
      else p.credentials[key] = value;
    }
    return this.toProvider(p);
  }

  async listTemplates(q: NotificationTemplateQuery): Promise<NotificationTemplate[]> {
    return this.store.notificationTemplates.filter(
      (t) => (!q.event || t.event === q.event) && (!q.channel || t.channel === q.channel) && (!q.locale || t.locale === q.locale),
    );
  }

  async updateTemplate(id: string, input: UpdateNotificationTemplateRequest): Promise<NotificationTemplate> {
    const t = this.store.notificationTemplates.find((x) => x.id === id);
    if (!t) throw new NotFoundException('Template not found');
    t.body = input.body;
    if (t.channel === 'email' && input.subject !== undefined) t.subject = input.subject;
    t.updatedAt = nowIso();
    return t;
  }

  async listLog(q: NotificationLogQuery): Promise<Paginated<NotificationLogEntry>> {
    const items = this.store.notificationLog.filter(
      (n) =>
        (!q.channel || n.channel === q.channel) &&
        (!q.status || n.status === q.status) &&
        (!q.orderNumber || n.orderNumber === q.orderNumber),
    );
    return paginate(items.map(this.toEntry), q);
  }

  private toEntry = ({ orderId: _o, ...entry }: NotificationLogRecord): NotificationLogEntry => entry;

  private toProvider = (p: NotificationProviderRecord): NotificationProvider => ({
    channel: p.channel,
    providerName: p.providerName,
    enabled: p.enabled,
    credentialFields: p.credentialFields,
    credentialsSet: Object.fromEntries(p.credentialFields.map((f) => [f.key, Boolean(p.credentials[f.key])])),
  });
}
