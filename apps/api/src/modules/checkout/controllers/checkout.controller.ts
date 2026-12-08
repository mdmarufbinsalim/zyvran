import { Body, Controller, Get, Headers, HttpCode, Post, Req } from '@nestjs/common';
import { checkoutQuoteSchema, checkoutSchema, type CheckoutQuoteRequest, type CheckoutRequest, type SessionUser } from '@zyvran/contracts';
import { CurrentUser } from '../../../common/auth/auth.decorators.js';
import { CART_COOKIE } from '../../../common/auth/cookies.js';
import type { AppRequest } from '../../../common/auth/request.js';
import { CheckoutService } from '../services/checkout.service.js';

@Controller('checkout')
export class CheckoutController {
  constructor(private readonly checkout: CheckoutService) {}

  /** GET /checkout/options — delivery and payment choices and the guest contact rules. */
  @Get('options')
  options(@CurrentUser() user: SessionUser | undefined) {
    return this.checkout.options(user);
  }

  /** POST /checkout/quote — totals for the current cart and a delivery option. */
  @Post('quote')
  @HttpCode(200)
  quote(@Req() req: AppRequest, @Body({ schema: checkoutQuoteSchema }) body: CheckoutQuoteRequest) {
    return this.checkout.quote(owner(req), body.deliveryOptionId);
  }

  /** POST /checkout — places the order. Send an Idempotency-Key header to make retries safe. */
  @Post()
  place(
    @Req() req: AppRequest,
    @CurrentUser() user: SessionUser | undefined,
    @Body({ schema: checkoutSchema }) body: CheckoutRequest,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.checkout.placeOrder(owner(req), user, body, idempotencyKey);
  }
}

function owner(req: AppRequest) {
  return req.user ? { userId: req.user.id } : { cartId: req.cookies?.[CART_COOKIE] };
}
