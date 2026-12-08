import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import {
  completeMockPaymentSchema,
  retryPaymentSchema,
  type CompleteMockPaymentRequest,
  type RetryPaymentRequest,
  type SessionUser,
} from '@zyvran/contracts';
import { CurrentUser } from '../../../common/auth/auth.decorators.js';
import { PaymentsService } from '../services/payments.service.js';

@Controller()
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  /** GET /payment-methods — methods available at checkout. */
  @Get('payment-methods')
  methods() {
    return this.payments.listMethods();
  }

  /** POST /orders/:orderNumber/payments — try paying again for an unpaid online order. */
  @Post('orders/:orderNumber/payments')
  @HttpCode(200)
  async retry(
    @CurrentUser() user: SessionUser | undefined,
    @Param('orderNumber') orderNumber: string,
    @Body({ schema: retryPaymentSchema }) body: RetryPaymentRequest,
  ) {
    return { payment: await this.payments.retryPayment(orderNumber, body, user?.id) };
  }

  /** GET /payments/mock-gateway/:paymentId — MOCK: details for the fake gateway page. */
  @Get('payments/mock-gateway/:paymentId')
  mockSession(@Param('paymentId') paymentId: string) {
    return this.payments.getMockSession(paymentId);
  }

  /** POST /payments/mock-gateway/:paymentId/complete — MOCK: stands in for the provider's webhook. */
  @Post('payments/mock-gateway/:paymentId/complete')
  @HttpCode(200)
  completeMock(@Param('paymentId') paymentId: string, @Body({ schema: completeMockPaymentSchema }) body: CompleteMockPaymentRequest) {
    return this.payments.completeMockPayment(paymentId, body);
  }
}
