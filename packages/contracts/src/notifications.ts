import { z } from 'zod';
import { pageQuerySchema } from './common.js';
import type { CredentialField } from './payments.js';

export const NOTIFICATION_CHANNELS = ['email', 'sms'] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

export const NOTIFICATION_EVENTS = [
  'order_placed',
  'payment_confirmed',
  'payment_failed',
  'order_shipped',
  'order_delivered',
  'order_cancelled',
  'verification_code',
] as const;
export type NotificationEvent = (typeof NOTIFICATION_EVENTS)[number];

export type NotificationLocale = 'en' | 'bn';

export interface NotificationProvider {
  channel: NotificationChannel;
  /** Generic for now; the real gateway is chosen later. */
  providerName: string;
  enabled: boolean;
  credentialFields: CredentialField[];
  credentialsSet: Record<string, boolean>;
}

export const updateNotificationProviderSchema = z
  .object({
    enabled: z.boolean(),
    providerName: z.string().trim().min(1).max(60),
    credentials: z.record(z.string(), z.string()),
  })
  .partial();
export type UpdateNotificationProviderRequest = z.infer<typeof updateNotificationProviderSchema>;

export interface NotificationTemplate {
  id: string;
  event: NotificationEvent;
  channel: NotificationChannel;
  locale: NotificationLocale;
  /** Email only. */
  subject?: string;
  body: string;
  /** Placeholders usable in subject and body, e.g. {{orderNumber}}. */
  variables: string[];
  updatedAt: string;
}

export const notificationTemplateQuerySchema = z.object({
  event: z.enum(NOTIFICATION_EVENTS).optional(),
  channel: z.enum(NOTIFICATION_CHANNELS).optional(),
  locale: z.enum(['en', 'bn']).optional(),
});
export type NotificationTemplateQuery = z.infer<typeof notificationTemplateQuerySchema>;

export const updateNotificationTemplateSchema = z.object({
  subject: z.string().trim().max(200).optional(),
  body: z.string().trim().min(1).max(5000),
});
export type UpdateNotificationTemplateRequest = z.infer<typeof updateNotificationTemplateSchema>;

export interface NotificationLogEntry {
  id: string;
  channel: NotificationChannel;
  event: NotificationEvent;
  /** Masked email or phone. */
  recipient: string;
  status: 'queued' | 'sent' | 'failed';
  orderNumber?: string;
  /** Rendered message, for checking templates on staging. */
  preview: string;
  error?: string;
  createdAt: string;
}

export const notificationLogQuerySchema = pageQuerySchema.extend({
  channel: z.enum(NOTIFICATION_CHANNELS).optional(),
  status: z.enum(['queued', 'sent', 'failed']).optional(),
  orderNumber: z.string().trim().optional(),
});
export type NotificationLogQuery = z.infer<typeof notificationLogQuerySchema>;
