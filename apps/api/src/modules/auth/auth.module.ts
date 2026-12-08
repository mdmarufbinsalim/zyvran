import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from '../../common/auth/auth.guard.js';
import { CartModule } from '../cart/cart.module.js';
import { AuthController } from './controllers/auth.controller.js';
import { AuthService } from './services/auth.service.js';
import { MockAuthService } from './services/mock-auth.service.js';

@Global()
@Module({
  imports: [CartModule],
  controllers: [AuthController],
  providers: [
    { provide: AuthService, useClass: MockAuthService },
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
  exports: [AuthService],
})
export class AuthModule {}
