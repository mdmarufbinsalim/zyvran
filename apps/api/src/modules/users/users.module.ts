import { Module } from '@nestjs/common';
import { AccountController } from './controllers/account.controller.js';
import { AdminCustomersController } from './controllers/admin-customers.controller.js';
import { AdminStaffController } from './controllers/admin-staff.controller.js';
import { MockUsersService } from './services/mock-users.service.js';
import { UsersService } from './services/users.service.js';

@Module({
  controllers: [AccountController, AdminCustomersController, AdminStaffController],
  providers: [{ provide: UsersService, useClass: MockUsersService }],
  exports: [UsersService],
})
export class UsersModule {}
