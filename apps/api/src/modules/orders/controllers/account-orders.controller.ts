import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { accountOrderListQuerySchema, cancelOwnOrderSchema, type AccountOrderListQuery, type CancelOwnOrderRequest, type SessionUser } from '@zyvran/contracts';
import { Authenticated, CurrentUser } from '../../../common/auth/auth.decorators.js';
import { OrdersService } from '../services/orders.service.js';

/** The signed-in customer's order history. */
@Authenticated()
@Controller('me/orders')
export class AccountOrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  list(@CurrentUser() user: SessionUser, @Query({ schema: accountOrderListQuerySchema }) query: AccountOrderListQuery) {
    return this.orders.listForAccount(user.id, query);
  }

  @Get(':orderNumber')
  get(@CurrentUser() user: SessionUser, @Param('orderNumber') orderNumber: string) {
    return this.orders.getForAccount(user.id, orderNumber);
  }

  @Post(':orderNumber/cancel')
  @HttpCode(200)
  cancel(@CurrentUser() user: SessionUser, @Param('orderNumber') orderNumber: string, @Body({ schema: cancelOwnOrderSchema }) body: CancelOwnOrderRequest) {
    return this.orders.cancelByCustomer(orderNumber, { userId: user.id }, body.reason);
  }
}
