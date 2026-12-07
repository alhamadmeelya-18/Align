# ALIGN

ALIGN is a bilingual English/Arabic activewear storefront with a separate winter-campaign storefront.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env for the API server: `DATABASE_URL`
- Required env for the activewear web app: `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`
- The publishable Supabase key is intentionally public and protected by RLS. Never put a Supabase service-role key in browser code.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/align-activewear/` — existing English/Arabic activewear storefront and its Supabase client.
- `artifacts/align-activewear/supabase/migrations/` — additive catalog, customer, shopping, inventory, staff, and order migrations.
- `artifacts/align-activewear/src/lib/storefront-api.ts` — catalog reads, customer cart/wishlist persistence, and order RPC calls.
- `artifacts/align-activewear/src/lib/supabase.ts` — browser client; uses only the publishable key.
- `artifacts/align-winter/` — separate winter storefront artifact; do not treat it as the activewear app.
- `artifacts/align-activewear/supabase/STAFF_SETUP.md` — owner-only instructions for assigning staff roles.

## Architecture decisions

- Supabase Auth and RLS own customer identity and private shopping data; the browser never receives a service-role credential.
- Product prices and selected size/color are read from Supabase variants. Order totals are recalculated in Postgres and inventory is locked and decremented in one transaction.
- Orders remain `pending_payment` and unpaid until a payment provider is connected.
- Catalog administrators and inventory managers have separate RLS roles; seed inventory stays at zero until real stock counts are supplied.

## Product

Browse the English/Arabic alpine activewear catalog, search/filter products, choose color and size, sign up/sign in, keep a customer-owned bag and wishlist, and save orders with pending-payment status.

## User preferences

- Preserve the storefront’s existing design and bilingual/RTL behavior while wiring it to the backend.
- Keep existing product prices unchanged; they are displayed as KWD amounts.

## Gotchas

- Supabase Auth confirmation links require the active development and production origins to be allowed in the Supabase Auth URL settings.
- Inventory counts are deliberately initialized to zero; add real counts before accepting customer orders.
- First staff accounts must be added by a project owner; application users cannot grant themselves staff roles.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
