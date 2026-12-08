import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import {
  addOrderNoteSchema,
  adminCancelOrderSchema,
  adminOrderListQuerySchema,
  createShipmentSchema,
  markPaidSchema,
  updateOrderStatusSchema,
  updateRefundStatusSchema,
  type AddOrderNoteRequest,
  type AdminCancelOrderRequest,
  type AdminOrderListQuery,
  type CreateShipmentRequest,
  type MarkPaidRequest,
  type SessionUser,
  type UpdateOrderStatusRequest,
  type UpdateRefundStatusRequest,
} from '@zyvran/contracts';
import { CurrentUser, StaffOnly } from '../../../common/auth/auth.decorators.js';
import { actorFromUser } from '../../../common/auth/request.js';
import { OrdersService } from '../services/orders.service.js';

/** Order management. `:id` accepts the order id or order number. */
@StaffOnly()
@Controller('admin/orders')
export class AdminOrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  list(@Query({ schema: adminOrderListQuerySchema }) query: AdminOrderListQuery) {
    return this.orders.adminList(query);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.orders.adminGet(id);
  }

  /** Move to processing, delivered or returned. */
  @Post(':id/status')
  @HttpCode(200)
  status(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body({ schema: updateOrderStatusSchema }) body: UpdateOrderStatusRequest) {
    return this.orders.updateStatus(id, body, actorFromUser(user));
  }

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body({ schema: adminCancelOrderSchema }) body: AdminCancelOrderRequest) {
    return this.orders.cancel(id, body, actorFromUser(user));
  }

  @Post(':id/shipment')
  @HttpCode(200)
  ship(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body({ schema: createShipmentSchema }) body: CreateShipmentRequest) {
    return this.orders.ship(id, body, actorFromUser(user));
  }

  /** Cash on delivery collected. */
  @Post(':id/mark-paid')
  @HttpCode(200)
  markPaid(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body({ schema: markPaidSchema }) body: MarkPaidRequest) {
    return this.orders.markPaid(id, body, actorFromUser(user));
  }

  @Post(':id/refund')
  @HttpCode(200)
  refund(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body({ schema: updateRefundStatusSchema }) body: UpdateRefundStatusRequest) {
    return this.orders.updateRefund(id, body, actorFromUser(user));
  }

  @Post(':id/notes')
  @HttpCode(200)
  note(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body({ schema: addOrderNoteSchema }) body: AddOrderNoteRequest) {
    return this.orders.addNote(id, body, actorFromUser(user));
  }
}
