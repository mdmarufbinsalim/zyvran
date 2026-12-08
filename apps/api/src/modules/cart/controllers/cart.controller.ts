import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Req, Res } from '@nestjs/common';
import type { Response } from 'express';
import { addCartItemSchema, updateCartItemSchema, type AddCartItemRequest, type Cart, type UpdateCartItemRequest } from '@zyvran/contracts';
import { CART_COOKIE, cookieOptions } from '../../../common/auth/cookies.js';
import type { AppRequest } from '../../../common/auth/request.js';
import { CartService, type CartOwner, type CartResult } from '../services/cart.service.js';

const CART_DAYS = 30;

/** The current shopper's cart: the account cart if signed in, otherwise the guest cart cookie. */
@Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  async get(@Req() req: AppRequest): Promise<Cart> {
    return (await this.cart.get(owner(req))).cart;
  }

  @Post('items')
  async add(
    @Req() req: AppRequest,
    @Res({ passthrough: true }) res: Response,
    @Body({ schema: addCartItemSchema }) body: AddCartItemRequest,
  ): Promise<Cart> {
    return respond(res, await this.cart.addItem(owner(req), body));
  }

  @Patch('items/:itemId')
  async update(
    @Req() req: AppRequest,
    @Res({ passthrough: true }) res: Response,
    @Param('itemId') itemId: string,
    @Body({ schema: updateCartItemSchema }) body: UpdateCartItemRequest,
  ): Promise<Cart> {
    return respond(res, await this.cart.updateItem(owner(req), itemId, body.quantity));
  }

  @Delete('items/:itemId')
  async remove(@Req() req: AppRequest, @Res({ passthrough: true }) res: Response, @Param('itemId') itemId: string): Promise<Cart> {
    return respond(res, await this.cart.removeItem(owner(req), itemId));
  }

  @Delete()
  @HttpCode(204)
  clear(@Req() req: AppRequest) {
    return this.cart.clear(owner(req));
  }
}

function owner(req: AppRequest): CartOwner {
  return req.user ? { userId: req.user.id } : { cartId: req.cookies?.[CART_COOKIE] };
}

function respond(res: Response, result: CartResult): Cart {
  if (result.newGuestCartId) res.cookie(CART_COOKIE, result.newGuestCartId, cookieOptions(CART_DAYS));
  return result.cart;
}
