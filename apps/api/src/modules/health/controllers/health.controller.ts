import { Controller, Get, Optional } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { DependencyStatus, HealthResponse } from '@zyvran/contracts';

@Controller('health')
export class HealthController {
  constructor(@Optional() private readonly dataSource?: DataSource) {}

  /** GET /api/v1/health */
  @Get()
  async check(): Promise<HealthResponse> {
    const database = await this.checkDatabase();
    return {
      status: database === 'down' ? 'degraded' : 'ok',
      service: 'zyvran-api',
      version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'dev',
      environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? 'development',
      dataSource: 'mock',
      time: new Date().toISOString(),
      dependencies: { database },
    };
  }

  private async checkDatabase(): Promise<DependencyStatus> {
    if (!this.dataSource) return 'not_configured';
    try {
      await this.dataSource.query('SELECT 1');
      return 'up';
    } catch {
      return 'down';
    }
  }
}
