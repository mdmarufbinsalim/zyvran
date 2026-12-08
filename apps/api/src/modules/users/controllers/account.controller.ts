import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { addressInputSchema, updateProfileSchema, type AddressInput, type SessionUser, type UpdateProfileRequest } from '@zyvran/contracts';
import { Authenticated, CurrentUser } from '../../../common/auth/auth.decorators.js';
import { UsersService } from '../services/users.service.js';

/** The signed-in customer's own profile and addresses. */
@Authenticated()
@Controller('me')
export class AccountController {
  constructor(private readonly users: UsersService) {}

  @Get()
  profile(@CurrentUser() user: SessionUser) {
    return this.users.getProfile(user.id);
  }

  @Patch()
  updateProfile(@CurrentUser() user: SessionUser, @Body({ schema: updateProfileSchema }) body: UpdateProfileRequest) {
    return this.users.updateProfile(user.id, body);
  }

  @Get('addresses')
  addresses(@CurrentUser() user: SessionUser) {
    return this.users.listAddresses(user.id);
  }

  @Post('addresses')
  createAddress(@CurrentUser() user: SessionUser, @Body({ schema: addressInputSchema }) body: AddressInput) {
    return this.users.createAddress(user.id, body);
  }

  @Put('addresses/:id')
  updateAddress(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body({ schema: addressInputSchema }) body: AddressInput) {
    return this.users.updateAddress(user.id, id, body);
  }

  @Delete('addresses/:id')
  @HttpCode(204)
  deleteAddress(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    return this.users.deleteAddress(user.id, id);
  }
}
