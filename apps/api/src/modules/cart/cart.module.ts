import { Module } from '@nestjs/common';
import { CartController } from './controllers/cart.controller.js';
import { CartService } from './services/cart.service.js';
import { MockCartService } from './services/mock-cart.service.js';

@Module({
  controllers: [CartController],
  providers: [{ provide: CartService, useClass: MockCartService }],
  exports: [CartService],
})
export class CartModule {}
