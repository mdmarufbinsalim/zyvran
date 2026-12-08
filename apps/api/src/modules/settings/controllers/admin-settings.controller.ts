import { Body, Controller, Get, Patch } from '@nestjs/common';
import { updateStoreSettingsSchema, type StoreSettings, type UpdateStoreSettingsRequest } from '@zyvran/contracts';
import { AdminOnly, StaffOnly } from '../../../common/auth/auth.decorators.js';
import { SettingsService } from '../services/settings.service.js';

@StaffOnly()
@Controller('admin/settings')
export class AdminSettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  get(): Promise<StoreSettings> {
    return this.settings.getAdmin();
  }

  @AdminOnly()
  @Patch()
  update(@Body({ schema: updateStoreSettingsSchema }) body: UpdateStoreSettingsRequest): Promise<StoreSettings> {
    return this.settings.update(body);
  }
}
