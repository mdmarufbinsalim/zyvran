import type { NotificationEvent } from '@zyvran/contracts';
import type { MockDataStore } from '../mock-data.store.js';
import type { NotificationTemplateRecord } from '../mock-data.types.js';

export function seedPaymentProviders(store: MockDataStore) {
  store.paymentProviders = [
    {
      code: 'cod',
      displayName: 'Cash on Delivery',
      description: 'Pay in cash when your order arrives.',
      type: 'offline',
      enabled: true,
      mode: 'live',
      supportedCurrencies: ['*'],
      credentialFields: [],
      credentials: {},
      sortOrder: 0,
    },
    {
      code: 'sslcommerz',
      displayName: 'SSLCommerz',
      description: 'bKash, Nagad, Rocket, cards and internet banking.',
      type: 'online',
      enabled: true,
      mode: 'test',
      supportedCurrencies: ['BDT', 'USD', 'EUR', 'GBP', 'SGD', 'INR', 'MYR'],
      credentialFields: [
        { key: 'storeId', label: 'Store ID', secret: false, required: true },
        { key: 'storePassword', label: 'Store password', secret: true, required: true },
      ],
      credentials: { storeId: 'zyvran-test' },
      sortOrder: 1,
    },
    {
      code: 'stripe',
      displayName: 'Card (Stripe)',
      description: 'Visa, Mastercard and American Express.',
      type: 'online',
      enabled: false,
      mode: 'test',
      supportedCurrencies: ['BDT', 'USD', 'EUR', 'GBP'],
      credentialFields: [
        { key: 'publishableKey', label: 'Publishable key', secret: false, required: true },
        { key: 'secretKey', label: 'Secret key', secret: true, required: true },
        { key: 'webhookSecret', label: 'Webhook signing secret', secret: true, required: true },
      ],
      credentials: {},
      sortOrder: 2,
    },
  ];
}

const TEMPLATE_TEXT: Record<NotificationEvent, { en: [string, string, string]; bn: [string, string, string] }> = {
  // [email subject, email body, sms body]
  order_placed: {
    en: [
      'Order {{orderNumber}} received',
      'Hi {{customerName}},\n\nThanks for your order {{orderNumber}}. Total: {{total}}.\n\nTrack it here: {{orderUrl}}\n\n{{storeName}}',
      '{{storeName}}: Order {{orderNumber}} received. Total {{total}}. Track: {{orderUrl}}',
    ],
    bn: [
      'অর্ডার {{orderNumber}} গ্রহণ করা হয়েছে',
      'প্রিয় {{customerName}},\n\nআপনার অর্ডার {{orderNumber}} এর জন্য ধন্যবাদ। মোট: {{total}}।\n\nঅর্ডার দেখুন: {{orderUrl}}\n\n{{storeName}}',
      '{{storeName}}: অর্ডার {{orderNumber}} গ্রহণ করা হয়েছে। মোট {{total}}। দেখুন: {{orderUrl}}',
    ],
  },
  payment_confirmed: {
    en: [
      'Payment received for {{orderNumber}}',
      'Hi {{customerName}},\n\nWe received your payment of {{total}} for order {{orderNumber}}.\n\n{{storeName}}',
      '{{storeName}}: Payment of {{total}} received for {{orderNumber}}.',
    ],
    bn: [
      '{{orderNumber}} এর পেমেন্ট পাওয়া গেছে',
      'প্রিয় {{customerName}},\n\nঅর্ডার {{orderNumber}} এর জন্য {{total}} পেমেন্ট পাওয়া গেছে।\n\n{{storeName}}',
      '{{storeName}}: {{orderNumber}} এর {{total}} পেমেন্ট পাওয়া গেছে।',
    ],
  },
  payment_failed: {
    en: [
      'Payment not completed for {{orderNumber}}',
      'Hi {{customerName}},\n\nYour payment for order {{orderNumber}} did not go through. You can try again here: {{orderUrl}}\n\n{{storeName}}',
      '{{storeName}}: Payment for {{orderNumber}} failed. Try again: {{orderUrl}}',
    ],
    bn: [
      '{{orderNumber}} এর পেমেন্ট সম্পন্ন হয়নি',
      'প্রিয় {{customerName}},\n\nঅর্ডার {{orderNumber}} এর পেমেন্ট সম্পন্ন হয়নি। আবার চেষ্টা করুন: {{orderUrl}}\n\n{{storeName}}',
      '{{storeName}}: {{orderNumber}} এর পেমেন্ট ব্যর্থ হয়েছে। আবার চেষ্টা করুন: {{orderUrl}}',
    ],
  },
  order_shipped: {
    en: [
      'Order {{orderNumber}} is on its way',
      'Hi {{customerName}},\n\nOrder {{orderNumber}} has shipped with {{courier}}. Tracking number: {{trackingNumber}}.\n\n{{storeName}}',
      '{{storeName}}: {{orderNumber}} shipped via {{courier}}. Tracking: {{trackingNumber}}',
    ],
    bn: [
      'অর্ডার {{orderNumber}} পাঠানো হয়েছে',
      'প্রিয় {{customerName}},\n\nঅর্ডার {{orderNumber}} {{courier}} এর মাধ্যমে পাঠানো হয়েছে। ট্র্যাকিং নম্বর: {{trackingNumber}}।\n\n{{storeName}}',
      '{{storeName}}: {{orderNumber}} {{courier}} এর মাধ্যমে পাঠানো হয়েছে। ট্র্যাকিং: {{trackingNumber}}',
    ],
  },
  order_delivered: {
    en: [
      'Order {{orderNumber}} delivered',
      'Hi {{customerName}},\n\nOrder {{orderNumber}} has been delivered. Thank you for shopping with us.\n\n{{storeName}}',
      '{{storeName}}: {{orderNumber}} delivered. Thank you!',
    ],
    bn: [
      'অর্ডার {{orderNumber}} পৌঁছে গেছে',
      'প্রিয় {{customerName}},\n\nঅর্ডার {{orderNumber}} পৌঁছে দেওয়া হয়েছে। আমাদের সাথে কেনাকাটার জন্য ধন্যবাদ।\n\n{{storeName}}',
      '{{storeName}}: {{orderNumber}} পৌঁছে গেছে। ধন্যবাদ!',
    ],
  },
  order_cancelled: {
    en: [
      'Order {{orderNumber}} cancelled',
      'Hi {{customerName}},\n\nOrder {{orderNumber}} has been cancelled. Reason: {{reason}}.\n\n{{storeName}}',
      '{{storeName}}: {{orderNumber}} cancelled. {{reason}}',
    ],
    bn: [
      'অর্ডার {{orderNumber}} বাতিল হয়েছে',
      'প্রিয় {{customerName}},\n\nঅর্ডার {{orderNumber}} বাতিল করা হয়েছে। কারণ: {{reason}}।\n\n{{storeName}}',
      '{{storeName}}: {{orderNumber}} বাতিল হয়েছে। {{reason}}',
    ],
  },
  verification_code: {
    en: [
      'Your {{storeName}} code',
      'Your verification code is {{code}}. It expires in 10 minutes.',
      '{{storeName}} code: {{code}}. Expires in 10 minutes.',
    ],
    bn: [
      'আপনার {{storeName}} কোড',
      'আপনার যাচাই কোড {{code}}। কোডটি ১০ মিনিট পর্যন্ত বৈধ।',
      '{{storeName}} কোড: {{code}}। ১০ মিনিট পর্যন্ত বৈধ।',
    ],
  },
};

export function seedNotifications(store: MockDataStore) {
  store.notificationProviders = [
    {
      channel: 'email',
      providerName: 'Generic SMTP',
      enabled: true,
      credentialFields: [
        { key: 'host', label: 'SMTP host', secret: false, required: true },
        { key: 'port', label: 'Port', secret: false, required: true },
        { key: 'username', label: 'Username', secret: false, required: true },
        { key: 'password', label: 'Password', secret: true, required: true },
        { key: 'fromAddress', label: 'From address', secret: false, required: true },
      ],
      credentials: {},
    },
    {
      channel: 'sms',
      providerName: 'Generic SMS gateway',
      enabled: true,
      credentialFields: [
        { key: 'apiUrl', label: 'API URL', secret: false, required: true },
        { key: 'apiKey', label: 'API key', secret: true, required: true },
        { key: 'senderId', label: 'Sender ID', secret: false, required: true },
      ],
      credentials: {},
    },
  ];

  const templates: NotificationTemplateRecord[] = [];
  const updatedAt = new Date(Date.now() - 30 * 86_400_000).toISOString();
  for (const [event, text] of Object.entries(TEMPLATE_TEXT) as [NotificationEvent, (typeof TEMPLATE_TEXT)[NotificationEvent]][]) {
    for (const locale of ['en', 'bn'] as const) {
      const [subject, emailBody, smsBody] = text[locale];
      const variables = [...new Set([...`${subject}${emailBody}${smsBody}`.matchAll(/{{(\w+)}}/g)].map((m) => m[1]))];
      templates.push({ id: `tpl_${event}_email_${locale}`, event, channel: 'email', locale, subject, body: emailBody, variables, updatedAt });
      templates.push({ id: `tpl_${event}_sms_${locale}`, event, channel: 'sms', locale, body: smsBody, variables, updatedAt });
    }
  }
  store.notificationTemplates = templates;
}
