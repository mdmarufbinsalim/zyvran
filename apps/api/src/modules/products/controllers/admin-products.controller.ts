import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common';
import {
  adminProductListQuerySchema,
  productInputSchema,
  type AdminProductListQuery,
  type ProductInput,
  type SessionUser,
} from '@zyvran/contracts';
import { CurrentUser, StaffOnly } from '../../../common/auth/auth.decorators.js';
import { actorFromUser } from '../../../common/auth/request.js';
import { ProductsService } from '../services/products.service.js';

@StaffOnly()
@Controller('admin/products')
export class AdminProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(@Query({ schema: adminProductListQuerySchema }) query: AdminProductListQuery) {
    return this.products.adminList(query);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.products.adminGet(id);
  }

  @Post()
  create(@CurrentUser() user: SessionUser, @Body({ schema: productInputSchema }) body: ProductInput) {
    return this.products.create(body, actorFromUser(user));
  }

  /** PUT replaces the product, including its variant list. */
  @Put(':id')
  update(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body({ schema: productInputSchema }) body: ProductInput) {
    return this.products.update(id, body, actorFromUser(user));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.products.remove(id);
  }
}
