import { Controller, Get } from '@nestjs/common';
import type { PublicStoreSettings } from '@zyvran/contracts';
import { SettingsService } from '../services/settings.service.js';

@Controller('store/settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  /** GET /store/settings — store details, checkout and sign-in rules. */
  @Get()
  get(): Promise<PublicStoreSettings> {
    return this.settings.getPublic();
  }
}
