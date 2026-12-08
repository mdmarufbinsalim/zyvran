import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { updatePaymentProviderSchema, type UpdatePaymentProviderRequest } from '@zyvran/contracts';
import { AdminOnly, StaffOnly } from '../../../common/auth/auth.decorators.js';
import { PaymentsService } from '../services/payments.service.js';

@StaffOnly()
@Controller('admin/payment-providers')
export class AdminPaymentProvidersController {
  constructor(private readonly payments: PaymentsService) {}

  @Get()
  list() {
    return this.payments.listProviders();
  }

  /** Turn on/off, switch test/live, set credentials (write-only). */
  @AdminOnly()
  @Patch(':code')
  update(@Param('code') code: string, @Body({ schema: updatePaymentProviderSchema }) body: UpdatePaymentProviderRequest) {
    return this.payments.updateProvider(code, body);
  }
}
