// Types shared by the API and the frontend. The API is the source of truth.

export type DependencyStatus = 'up' | 'down' | 'not_configured';

export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  environment: string;
  time: string;
  dependencies: {
    database: DependencyStatus;
  };
}
