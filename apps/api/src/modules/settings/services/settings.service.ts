import type { PublicStoreSettings, StoreSettings, UpdateStoreSettingsRequest } from '@zyvran/contracts';

/** Store-wide settings. Mock now (MockSettingsService); database-backed later. */
export abstract class SettingsService {
  abstract getPublic(): Promise<PublicStoreSettings>;
  abstract getAdmin(): Promise<StoreSettings>;
  abstract update(input: UpdateStoreSettingsRequest): Promise<StoreSettings>;
}
