import type { AdminDashboard } from '@zyvran/contracts';

/** Admin dashboard figures. */
export abstract class DashboardService {
  abstract get(): Promise<AdminDashboard>;
}
