export type DependencyStatus = 'up' | 'down' | 'not_configured';

export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  environment: string;
  /** "mock" while services return in-memory data. */
  dataSource: 'mock' | 'database';
  time: string;
  dependencies: {
    database: DependencyStatus;
  };
}
