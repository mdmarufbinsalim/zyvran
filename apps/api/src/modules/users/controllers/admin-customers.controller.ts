import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { customerListQuerySchema, updateCustomerSchema, type CustomerListQuery, type UpdateCustomerRequest } from '@zyvran/contracts';
import { StaffOnly } from '../../../common/auth/auth.decorators.js';
import { UsersService } from '../services/users.service.js';

@StaffOnly()
@Controller('admin/customers')
export class AdminCustomersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  list(@Query({ schema: customerListQuerySchema }) query: CustomerListQuery) {
    return this.users.listCustomers(query);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.users.getCustomer(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body({ schema: updateCustomerSchema }) body: UpdateCustomerRequest) {
    return this.users.updateCustomer(id, body);
  }
}
