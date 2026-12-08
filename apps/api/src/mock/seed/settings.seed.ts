import type { MockDataStore } from '../mock-data.store.js';

export function seedSettings(store: MockDataStore) {
  store.settings = {
    storeName: 'Zyvran',
    tagline: 'Clothing, shoes and accessories for women and men, delivered across Bangladesh.',
    currency: 'BDT',
    locale: 'en-BD',
    supportEmail: 'support@zyvran.test',
    supportPhone: '+8809610000000',
    orderNumberPrefix: 'ZY',
    unpaidOrderTimeoutMinutes: 30,
    guestCheckout: { enabled: true, contactMethods: ['email', 'sms'] },
    signInMethods: ['google'],
    deliveryOptions: [
      { id: 'dlv_inside_dhaka', name: 'Inside Dhaka', description: 'Home delivery within Dhaka city', fee: 6000, estimatedDays: '1–2 days', enabled: true },
      { id: 'dlv_outside_dhaka', name: 'Outside Dhaka', description: 'Courier delivery to any district', fee: 12000, estimatedDays: '3–5 days', enabled: true },
      { id: 'dlv_express_dhaka', name: 'Express (Dhaka)', description: 'Same-day delivery for orders before 2 pm', fee: 15000, estimatedDays: 'Same day', enabled: true },
    ],
  };
}
