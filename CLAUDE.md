# CLAUDE.md

## Project Overview

Auto-Aff is a SaaS affiliate link converter for Vietnamese e-commerce platforms (Shopee, TikTok Shop, Lazada). Monorepo with npm workspaces.

## Repository Structure

```
apps/api/     — Fastify 5 API service (TypeScript, port 4000)
apps/web/     — Next.js 15 frontend (App Router, port 3000)
packages/db/  — Shared Prisma schema + PrismaClient singleton
```

## Commands

```bash
# Development
docker compose up -d                    # Start PostgreSQL + Redis
npm run dev --workspace=apps/api        # Start API dev server
npm run dev --workspace=apps/web        # Start frontend dev server

# Database
npm run db:generate                     # Regenerate Prisma client
npm run db:push                         # Push schema to database

# Build
npm run build --workspace=apps/api      # Compile API TypeScript
npm run build --workspace=apps/web      # Build Next.js

# Tests
npm test --workspace=apps/api           # Run API tests (vitest)
```

## Key Conventions

- **Language:** TypeScript strict mode everywhere
- **API patterns:** Each module has `routes.ts`, `service.ts`, `schema.ts` (zod). Routes register on a Fastify instance, services take `prisma`/`redis` as parameters.
- **Auth:** JWT access tokens (15min) + refresh tokens (7d). `fastify.authenticate` preHandler decorator for protected routes. Public API uses `X-API-Key` header + rate limiting.
- **Frontend:** Next.js App Router with route groups `(auth)` and `(dashboard)`. API calls via `lib/api.ts` client with auto token refresh. Auth state via React context (`useAuth()`).
- **Styling:** Tailwind CSS v4 with CSS variables. Use semantic color classes (`bg-surface`, `text-text`, `border-border`) — never hardcoded colors (`bg-white`, `text-slate-900`). Design tokens in `globals.css` with `.dark` overrides. Use `cn()` from `lib/utils.ts`.
- **Dark mode:** CSS variable-based via `ThemeProvider` (`lib/theme/theme-provider.tsx`). Supports light/dark/system. Toggle with `useTheme()`. FOUC prevented via inline script in layout.
- **Icons:** Lucide React only. No emojis in UI.
- **UI components:** Reusable primitives in `components/ui/` (Button, Input, Card, Badge, Table, Dialog, Toast, Skeleton).
- **i18n:** Vietnamese (with diacritics) + English. Translations in `lib/i18n/vi.json` and `lib/i18n/en.json`. Use `useTranslation()` hook → `t("key")` for all user-facing text. Never hardcode text strings in components.

## Architecture Decisions

- **Two-service split:** Frontend (Next.js) and API (Fastify) are separate services communicating over HTTP. Shared Prisma schema via `@auto-aff/db` workspace package.
- **Async click logging:** Redirect handler enqueues click data to BullMQ, worker processes asynchronously. Redirect returns immediately (301).
- **Link caching:** Short code → affiliate URL cached in Redis (TTL 1h) for fast redirects.
- **Credential encryption:** Platform API keys/secrets encrypted with AES-256-GCM before storage. Never returned decrypted to frontend.
- **Rate limiting:** Redis-backed daily counter per API key (`ratelimit:{hash}:{date}`). Limits by plan tier.
- **Commission sync:** BullMQ repeatable job every 6h. Shopee API client is a stub for MVP.
- **Payment:** Airwallex (stub for MVP). Webhook verifies HMAC-SHA256 signature.

## Environment

Requires `.env` at project root (see `.env.example`). Critical variables: `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `ENCRYPTION_KEY`.

## Database

PostgreSQL 16 via Prisma. 7 tables: `users`, `links`, `clicks`, `commissions`, `platform_configs`, `api_keys`, `subscriptions`. Schema at `packages/db/prisma/schema.prisma`.

## Spec & Plan

- Design spec: `2026-04-29-auto-aff-design.md`
- Implementation plan: `2026-04-29-auto-aff-plan.md`
