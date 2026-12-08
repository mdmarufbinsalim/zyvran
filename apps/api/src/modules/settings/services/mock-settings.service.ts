import { BadRequestException, Injectable } from '@nestjs/common';
import type { DeliveryOption, PublicStoreSettings, SignInMethod, StoreSettings, UpdateStoreSettingsRequest } from '@zyvran/contracts';
import { newId } from '../../../common/utils/ids.js';
import { money } from '../../../common/utils/money.js';
import { MockDataStore } from '../../../mock/mock-data.store.js';
import { SettingsService } from './settings.service.js';

/** Sign-in methods the backend supports today. Email and password comes later (SPEC.md section 5). */
const AVAILABLE_SIGN_IN_METHODS: SignInMethod[] = ['google'];

@Injectable()
export class MockSettingsService extends SettingsService {
  constructor(private readonly store: MockDataStore) {
    super();
  }

  async getPublic(): Promise<PublicStoreSettings> {
    const s = this.store.settings;
    return {
      storeName: s.storeName,
      tagline: s.tagline,
      currency: s.currency,
      locale: s.locale,
      supportEmail: s.supportEmail,
      supportPhone: s.supportPhone,
      guestCheckout: { ...s.guestCheckout },
      signInMethods: [...s.signInMethods],
      deliveryOptions: this.deliveryOptions().filter((d) => d.enabled),
    };
  }

  async getAdmin(): Promise<StoreSettings> {
    const s = this.store.settings;
    return {
      ...(await this.getPublic()),
      deliveryOptions: this.deliveryOptions(),
      orderNumberPrefix: s.orderNumberPrefix,
      unpaidOrderTimeoutMinutes: s.unpaidOrderTimeoutMinutes,
      availableSignInMethods: AVAILABLE_SIGN_IN_METHODS,
    };
  }

  async update(input: UpdateStoreSettingsRequest): Promise<StoreSettings> {
    const s = this.store.settings;
    if (input.signInMethods) {
      const unsupported = input.signInMethods.filter((m) => !AVAILABLE_SIGN_IN_METHODS.includes(m));
      if (unsupported.length) {
        throw new BadRequestException(`Not available yet: ${unsupported.join(', ')}`);
      }
      s.signInMethods = [...new Set(input.signInMethods)];
    }
    if (input.deliveryOptions) {
      if (!input.deliveryOptions.some((d) => d.enabled)) {
        throw new BadRequestException('Keep at least one delivery option enabled');
      }
      s.deliveryOptions = input.deliveryOptions.map((d) => ({ ...d, id: d.id ?? newId('dlv') }));
    }
    if (input.guestCheckout) {
      s.guestCheckout = { enabled: input.guestCheckout.enabled, contactMethods: [...new Set(input.guestCheckout.contactMethods)] };
    }
    const { signInMethods: _s, deliveryOptions: _d, guestCheckout: _g, ...simple } = input;
    Object.assign(s, simple);
    return this.getAdmin();
  }

  private deliveryOptions(): DeliveryOption[] {
    const { currency } = this.store.settings;
    return this.store.settings.deliveryOptions.map((d) => ({ ...d, fee: money(d.fee, currency) }));
  }
}
