import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import {
  cancelOwnOrderSchema,
  requestTrackingCodeSchema,
  verifyTrackingCodeSchema,
  type CancelOwnOrderRequest,
  type RequestTrackingCodeRequest,
  type VerifyTrackingCodeRequest,
} from '@zyvran/contracts';
import { z } from 'zod';
import { OrdersService } from '../services/orders.service.js';

const tokenQuery = z.object({ token: z.string().min(1) });

/** Guest order tracking: by secret link, or order number plus a one-time code. */
@Controller('orders/track')
export class OrderTrackingController {
  constructor(private readonly orders: OrdersService) {}

  @Post('request-code')
  @HttpCode(200)
  requestCode(@Body({ schema: requestTrackingCodeSchema }) body: RequestTrackingCodeRequest) {
    return this.orders.requestTrackingCode(body);
  }

  @Post('verify')
  @HttpCode(200)
  verify(@Body({ schema: verifyTrackingCodeSchema }) body: VerifyTrackingCodeRequest) {
    return this.orders.verifyTrackingCode(body);
  }

  /** GET /orders/track/:orderNumber?token=… */
  @Get(':orderNumber')
  get(@Param('orderNumber') orderNumber: string, @Query({ schema: tokenQuery }) query: z.infer<typeof tokenQuery>) {
    return this.orders.getByToken(orderNumber, query.token);
  }

  @Post(':orderNumber/cancel')
  @HttpCode(200)
  cancel(@Param('orderNumber') orderNumber: string, @Body({ schema: cancelOwnOrderSchema }) body: CancelOwnOrderRequest) {
    return this.orders.cancelByCustomer(orderNumber, { token: body.token }, body.reason);
  }
}
