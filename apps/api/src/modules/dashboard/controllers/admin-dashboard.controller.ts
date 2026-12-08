import { Controller, Get } from '@nestjs/common';
import type { AdminDashboard } from '@zyvran/contracts';
import { StaffOnly } from '../../../common/auth/auth.decorators.js';
import { DashboardService } from '../services/dashboard.service.js';

@StaffOnly()
@Controller('admin/dashboard')
export class AdminDashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  get(): Promise<AdminDashboard> {
    return this.dashboard.get();
  }
}
