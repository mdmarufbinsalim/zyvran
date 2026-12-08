import type { NextConfig } from 'next';

// Where the NestJS API runs. On Vercel, set API_URL to the API project's URL.
const apiUrl = (process.env.API_URL ?? 'http://localhost:4000').replace(/\/$/, '');

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source; Next compiles them.
  transpilePackages: [
    '@zyvran/api-client',
    '@zyvran/template-contract',
    '@zyvran/template-default',
  ],
  // Browser calls /api/* on this origin; Next forwards them to the API.
  // Keeps auth cookies first-party and avoids CORS (SPEC.md section 13).
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
