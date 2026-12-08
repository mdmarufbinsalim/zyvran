# Zyvran — E-commerce Platform Specification

Status: Draft v0.6. Items marked **(assumed)** are proposed defaults, not yet confirmed.

## 1. Goals

- An e-commerce store with a customer storefront and an admin panel.
- Launch market: Bangladesh, priced in BDT.
- Payment providers that can be added, swapped, enabled and disabled without touching order logic.
- A UI that can be replaced by another template without any backend change.

**Out of scope for v1:** coupons and discounts, product reviews, wishlist, tax/VAT calculation. Also assumed out: multi-vendor marketplace, multi-language, automated courier integration, native mobile apps.

**Not in v1, but the design must allow it:** multiple currencies (see 6.7), tax lines (see 6.4).

## 2. Tech stack

| Area | Choice |
|---|---|
| Monorepo | pnpm workspaces |
| Frontend | Next.js (App Router, assumed) |
| Data and state | Redux Toolkit + RTK Query |
| UI | shadcn/ui + Tailwind CSS |
| Backend | NestJS (REST, OpenAPI) |
| Database | PostgreSQL with TypeORM and migrations |
| File storage | S3-compatible object storage only (MinIO locally) |
| Hosting | Vercel now, VPS later (see 13) |

## 3. Repository layout

```
apps/
  web/                 # Next.js: storefront + admin panel (/admin), data wiring, template selection
  api/                 # NestJS
packages/
  contracts/           # shared DTO types, enums, validation schemas
  api-client/          # RTK Query slices and store
  template-contract/   # props interfaces every template implements
  template-default/    # shadcn-based storefront template
  admin-ui/            # admin panel components (not part of the template system)
  config/              # shared tsconfig, eslint, tailwind presets
```

## 4. UI template system

- `template-contract` defines the layouts and page views a template must export (`Layout`, `HomeView`, `CategoryView`, `ProductView`, `CartView`, `CheckoutView`, `AccountView`, `OrderView`, auth views).
- Routes in `apps/web` fetch data and handle actions, then pass plain props and callbacks to the template's view.
- Templates never call the API, import the store, or hold business rules.
- Dependency direction: `template-*` depends only on `template-contract` and `contracts`.
- The active template is chosen at build time with an environment variable (assumed). Switching it at runtime from the admin panel is a later option.
- The admin panel lives in the same app, under the `/admin` route group, with its own layout. It uses `admin-ui` directly and is not affected by template swaps.
- `/admin` is protected twice: Next.js middleware redirects anyone without a staff or admin role, and the API checks roles on every admin request.

## 5. Roles and authentication

| Role | Access |
|---|---|
| Guest | Browse, cart, checkout, track own order |
| Customer | Guest access plus profile, addresses, order history |
| Staff | Orders, fulfillment, products, inventory |
| Admin | Everything, including payment settings and staff accounts |

- **v1:** sign-up and sign-in with Google OAuth only. Staff and admins sign in the same way.
- **Later:** email and password sign-in, with email verification and password reset.
- Once a second method exists, the admin chooses which are enabled: Google, email and password, or both. At least one must stay on.
- Build for this now: sign-in methods sit behind a provider interface, and each user's logins are stored in `auth_identities` (provider + provider user ID). Adding a method then needs no schema change.
- If a new login uses a verified email that matches an existing user, it links to that account instead of creating a duplicate (assumed).
- The first admin is created from an email listed in server config (assumed).
- Short-lived access token and rotating refresh token in httpOnly cookies (assumed).
- Roles are enforced in the API. Hiding UI is not enough.

## 6. Features

### 6.1 Catalog
- Categories nest to any depth. Each has a name, unique slug, parent, sort order and active flag.
- Stored with TypeORM tree support (closure table, assumed). Moving a category under its own descendant is rejected.
- A category page includes products from all descendants.
- Products have title, slug, description, images, status (draft, active, archived) and one or more categories.
- Variants are optional per product:
  - **Simple product:** no options. It is stored with one hidden default variant that holds SKU, price, compare-at price and stock. The storefront shows no variant picker.
  - **Product with variants:** the admin defines options (such as size and color) and their values. Each combination is a variant with its own SKU, price, compare-at price and stock.
  - Cart, orders and inventory always point to a variant, so both kinds share one code path.
  - Adding options to a simple product replaces its default variant. Existing orders keep their snapshot.
- Search, filtering, sorting and pagination.

### 6.2 Cart
- Works for guests (cart token cookie) and customers (stored in the database).
- A guest cart merges into the customer cart at sign-in.
- Prices and stock are recalculated on the server. Client totals are never trusted.

### 6.3 Checkout and guest orders
- The admin chooses which contact methods guests may use: **email only**, **phone (SMS) only**, or **both**.
- With **both** allowed, the guest gives at least one and may give both (assumed). The setting controls what is allowed, not what is required.
- Collects shipping address, delivery fee and payment method.
- Guests track an order with a secret link, or with the order number plus a one-time code. The code goes to the email or phone they used.
- Guest orders attach to a new account only after that email or phone is verified.
- Changing the setting does not affect existing orders. Those guests can still track orders and get notices on their original channel.

### 6.4 Orders
- Order items snapshot product name, SKU and unit price.
- Customers see their order history and status timeline.
- Customers may cancel their own order any time before it ships. Cancelling releases the stock (see 6.5).
- **Totals:** order total = item subtotal + delivery fee. There is no tax line in v1: the price shown is the final price.
- Orders still store a `tax_amount` column, always 0 in v1 (assumed). Tax can then be added later without a schema change or rewriting old orders.

### 6.5 Inventory
- Stock is tracked per variant as `on_hand`.
- Stock decreases when an order is placed, inside the same transaction, with row locking so it cannot oversell.
- Stock increases when an order is cancelled, or when an online payment fails or expires. This happens once per order.
- Returned goods are restocked manually by staff, through a stock adjustment.
- Admins adjust stock manually with a required reason.
- Every change is written to an append-only `stock_movements` ledger.
- Low-stock threshold per variant.

### 6.6 Fulfillment (manual in v1)
- Staff confirm, pack, ship and mark orders delivered.
- Shipment records courier name, tracking number and notes.
- Each status change is logged with actor and time.

### 6.7 Currency
- v1 has one store currency, BDT, set in settings rather than hard-coded.
- Every price and total is stored as integer minor units (poisha for BDT) together with a currency code.
- Each order records the currency it was placed in. Totals are never converted after the order is placed.
- Formatting uses the currency code and locale (`bn-BD` / `en-BD`), never a hard-coded `৳` symbol.
- Each payment provider declares the currencies it supports. An admin cannot enable a provider that does not support the store currency.
- Later, multi-currency can add per-currency price lists without changing the order or payment tables.

### 6.8 Notifications
- Messages are sent on the channel the person used:

| Person | Channel |
|---|---|
| Guest who gave a phone number | SMS |
| Guest who gave an email | Email |
| Guest who gave both | Both (assumed) |
| Signed-in customer | Email, plus SMS if they have a verified phone (assumed) |

- Events: order placed, payment confirmed, payment failed or expired, order shipped (with tracking), delivered, cancelled, and one-time codes.
- Email and SMS each sit behind a provider interface, like payments, so any SMS gateway or email service can be plugged in. Which ones to use is an implementation detail for later.
- Sending goes through a queue with retries. A failed message never blocks or rolls back an order.
- Message templates are editable in the admin panel, in Bangla and English.
- Every message sent is logged against its order.

### 6.9 Media storage
- Files are stored only in S3-compatible object storage, through the standard S3 API. There is no local-disk storage option.
- **Local development:** MinIO in Docker Compose.
- **Hosted:** any S3-compatible bucket.
- Switching between them is configuration only: endpoint, region, bucket, access keys, path-style flag (MinIO needs path-style) and public base URL.
- The database stores object keys, not full URLs. URLs are built from the public base URL, so a CDN can be added later without a data migration.
- Uploads go straight from the browser to the bucket with short-lived presigned URLs. The API issues the URL, then confirms the upload and records it. This avoids serverless request-size limits.
- Allowed types and size limits are checked when the URL is issued and again on confirm (assumed: JPEG, PNG, WebP, up to 5 MB).
- Uploads that are never confirmed, and images no product uses, are cleaned up by a scheduled job.

## 7. Order and payment states

Order and payment status are tracked separately.

**Order:** `pending_payment` → `confirmed` → `processing` → `shipped` → `delivered`. `cancelled` is allowed from any state before `shipped`. `returned` follows `shipped` or `delivered`.

- COD orders start at `confirmed`.
- Online orders start at `pending_payment` and expire after a configurable time (assumed 30 minutes).

**Payment:** `unpaid`, `paid`, `failed`, `refund_pending`, `refunded`.

- COD becomes `paid` when staff record cash collection.
- A payment that arrives after an order expired is flagged for review and refund.

## 8. Payment providers

```ts
interface PaymentProvider {
  readonly code: string; // 'stripe' | 'sslcommerz' | 'cod' | ...
  createPayment(order: PayableOrder): Promise<PaymentAction>; // redirect or none
  verifyCallback(request: CallbackRequest): Promise<PaymentResult>;
  refund?(payment: Payment, amount: number): Promise<RefundResult>;
}
```

- Providers register in a NestJS registry. Adding one means adding an adapter, not editing order code.
- v1: Stripe, SSLCommerz, COD.
- Admins switch each provider on or off, including COD, and choose test or live mode.
- With all online providers off, the store runs on COD alone. With every method off, checkout is blocked with a clear message.
- Secrets are encrypted at rest and never returned to the browser.
- Payment is confirmed only by a verified server-side webhook or IPN (and SSLCommerz validation API), never by the browser redirect.
- Callbacks are idempotent; amount and currency must match the order.

## 9. Admin panel

- **Dashboard:** recent orders, sales totals, low stock.
- **Orders:** list, filter, detail, status changes, cancel, refund tracking, history.
- **Products:** create, edit, archive, variants, images.
- **Categories:** tree view with create, move and reorder.
- **Inventory:** stock levels, adjustments, movement ledger.
- **Payments:** enable/disable, credentials, mode.
- **Customers:** list and order history.
- **Settings:** store details, store currency, delivery fees, staff accounts.
- **Guest checkout:** allowed contact methods (email, SMS, or both).
- **Sign-in methods:** Google, email and password, or both. Appears once email and password exists.
- **Notifications:** email and SMS provider credentials, message templates, send log.

## 10. Data model (core entities)

`users`, `auth_identities`, `addresses`, `categories`, `products`, `product_options`, `product_option_values`, `product_variants`, `product_images`, `carts`, `cart_items`, `orders`, `order_items`, `order_status_history`, `shipments`, `payments`, `payment_events`, `payment_provider_configs`, `stock_movements`, `notification_provider_configs`, `notification_templates`, `notification_log`, `verification_codes`, `settings`.

- Money is stored as integer minor units with a currency code (see 6.7).
- `orders` stores the guest's email and/or phone, and which channels to notify.

## 11. API outline

Base path `/api/v1`.

- Public: `/auth/*`, `/categories`, `/products`, `/cart`, `/checkout`, `/payment-methods`, `/orders/track`
- Customer: `/me`, `/me/orders`, `/me/addresses`
- Admin: `/admin/{orders,products,categories,inventory,payment-providers,customers,settings}`
- Callbacks: `/payments/:provider/webhook`

## 12. Non-functional requirements

- Server-side validation on every input; rate limits on auth, tracking and checkout.
- Order creation is idempotent so a double click cannot create two orders.
- Server rendering and metadata for catalog pages (SEO).
- Responsive layouts and basic accessibility.
- Structured logs and an audit log for admin actions.
- Tests: unit tests for pricing, stock and state transitions; integration tests for checkout and callbacks.
- Local development with Docker Compose (PostgreSQL and MinIO).

## 13. Hosting and deployment

### Now: Vercel
- `apps/web` deploys to Vercel.
- `apps/api` (NestJS) runs as a Vercel Node.js function (assumed). If that proves limiting, it can move to a separate host without code changes.
- PostgreSQL is a managed service reached through a pooled connection. TypeORM keeps a small pool to suit serverless.
- Migrations run as a deploy step, never automatically when the app starts.
- Media lives in a hosted S3-compatible bucket.

### Constraints this places on the code
- **No long-running processes.** Background work goes in a Postgres-backed job table: payment expiry and stock release, notification sends and retries, upload cleanup.
  - On Vercel, scheduled endpoints (Vercel Cron) process the table.
  - On a VPS, the same handlers run from a worker process.
- Releasing stock from expired orders every few minutes needs frequent cron runs. Vercel's free plan limits how often cron can run, so this likely needs a paid plan or an external scheduler (check plan limits at setup).
- **No local file writes.** All files go to object storage.
- **Configuration from environment variables only.** No host-specific code paths.
- **Cookies:** web and API share a parent domain, or the API is proxied under the web domain, so auth cookies stay first-party.

### Later: VPS
- The same apps ship as Docker images and run with Docker Compose: web, API, worker, PostgreSQL, MinIO or an external S3 bucket, and a reverse proxy with TLS.
- Moving there should need only new environment variables and a database migration, not code changes.

## 14. Milestones

1. Monorepo, database, auth, Docker Compose (PostgreSQL, MinIO), Vercel deploy pipeline.
2. Categories, products, media uploads, admin CMS.
3. Template contract and default storefront.
4. Cart, checkout, COD, orders, inventory, email and SMS notifications.
5. Stripe and SSLCommerz.
6. Fulfillment, dashboard, hardening.

## 15. Open questions

None. Remaining **(assumed)** items should be confirmed or changed before implementation starts.
