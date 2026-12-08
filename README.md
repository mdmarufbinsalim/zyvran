# Zyvran

E-commerce platform: Next.js storefront and admin, NestJS API, PostgreSQL. See [SPEC.md](SPEC.md) for the full specification.

## Layout

```
apps/
  web/                 Next.js 16: storefront + admin (/admin)
  api/                 NestJS 12 (ESM) + TypeORM
packages/
  contracts/           Shared types (compiled to dist; built automatically by the app builds)
  api-client/          RTK Query API slice and store factory
  template-contract/   Interface every storefront template implements
  template-default/    Default storefront template (shadcn/ui, owns its theme)
```

## Requirements

- Node.js 22 or newer (`.nvmrc` pins 24)
- pnpm 11 (`corepack enable` picks the version from `package.json`)
- Docker, for local PostgreSQL and MinIO

TypeScript is pinned to 6.x. The Nest CLI does not support TypeScript 7 yet.

## Local development

```bash
pnpm install
pnpm infra:up                          # PostgreSQL :5432, MinIO :9000 (console :9001)
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm dev                               # web on :3000, API on :4000
```

- Storefront: http://localhost:3000. The status card shows whether the web app can reach the API and database.
- Admin: http://localhost:3000/admin (no auth yet)
- API health: http://localhost:4000/api/v1/health

If the default ports are taken, set `POSTGRES_PORT`, `MINIO_PORT` or `MINIO_CONSOLE_PORT` before `pnpm infra:up`, and update `DATABASE_URL` to match.

The browser calls `/api/*` on the web origin, and Next.js forwards those calls to `API_URL`. This keeps auth cookies first-party and needs no CORS.

### Database migrations

The schema is managed only through migrations (`synchronize` is off). Run these from `apps/api`; each builds first and uses the compiled output:

```bash
pnpm migration:generate src/database/migrations/<Name>
pnpm migration:run
pnpm migration:revert
```

## Deploying to Vercel (staging)

Create **two Vercel projects** from this repository, both connected to GitHub.

### 1. API project

| Setting | Value |
|---|---|
| Root Directory | `apps/api` |
| Framework Preset | NestJS |
| Build / Install commands | defaults |

Environment variables:

| Name | Value |
|---|---|
| `DATABASE_URL` | Optional at first. Without it, health reports `database: not_configured`. Use a pooled connection string from a managed Postgres (e.g. Neon via the Vercel Marketplace) and include `sslmode=require`. |

Once deployed, check `https://<api-project>.vercel.app/api/v1/health`.

### 2. Web project

| Setting | Value |
|---|---|
| Root Directory | `apps/web` |
| Framework Preset | Next.js |
| Build / Install commands | defaults |

Environment variables:

| Name | Value |
|---|---|
| `API_URL` | `https://<api-project>.vercel.app` (no trailing slash). Read at **build time**, so redeploy after changing it. |
| `NEXT_PUBLIC_STORE_NAME` | Store name shown in the UI |

The home page's status card should show **API online**.

### Notes

- If Vercel uses an older pnpm than the one in `packageManager`, add `ENABLE_EXPERIMENTAL_COREPACK=1` to both projects.
- Run migrations against the staging database from your machine (`DATABASE_URL=... pnpm migration:run` in `apps/api`), not when the app starts.
- Both projects build from the repo root's workspace. Each app's `build` script builds `@zyvran/contracts` first.
