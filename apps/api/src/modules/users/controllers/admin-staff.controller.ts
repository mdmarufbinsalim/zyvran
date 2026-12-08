import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { inviteStaffSchema, updateStaffSchema, type InviteStaffRequest, type SessionUser, type UpdateStaffRequest } from '@zyvran/contracts';
import { AdminOnly, CurrentUser } from '../../../common/auth/auth.decorators.js';
import { UsersService } from '../services/users.service.js';

@AdminOnly()
@Controller('admin/staff')
export class AdminStaffController {
  constructor(private readonly users: UsersService) {}

  @Get()
  list() {
    return this.users.listStaff();
  }

  @Post()
  invite(@Body({ schema: inviteStaffSchema }) body: InviteStaffRequest) {
    return this.users.inviteStaff(body);
  }

  @Patch(':id')
  update(@CurrentUser() user: SessionUser, @Param('id') id: string, @Body({ schema: updateStaffSchema }) body: UpdateStaffRequest) {
    return this.users.updateStaff(user.id, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    return this.users.removeStaff(user.id, id);
  }
}
