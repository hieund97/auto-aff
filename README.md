# Auto-Aff

SaaS platform to convert e-commerce product links (Shopee, TikTok Shop, Lazada) into affiliate links with short URLs, click tracking, and automatic commission syncing.

## Architecture

```
auto-aff/
├── apps/
│   ├── api/          # Fastify API service (:4000)
│   └── web/          # Next.js frontend (:3000)
├── packages/
│   └── db/           # Shared Prisma schema + client
├── nginx/            # Reverse proxy config
├── docker-compose.yml      # Dev (DB + Redis only)
└── docker-compose.prod.yml # Production (all services)
```

**Two-service architecture** deployed via Docker Compose on a single VPS:

- **apps/web** — Next.js 15 (App Router), Tailwind CSS, Recharts. SSR landing page, authenticated dashboard.
- **apps/api** — Fastify 5, BullMQ workers. Auth, link conversion, redirect, analytics, commission sync, public API.
- **packages/db** — Prisma ORM shared between both services.
- **PostgreSQL 16** — Primary data store.
- **Redis 7** — Link cache, rate limiting, BullMQ job queue.

## Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- npm

### Setup

```bash
# Clone and install
git clone <repo-url> auto-aff
cd auto-aff
npm install

# Start databases
docker compose up -d

# Create .env from example
cp .env.example .env
# Edit .env with your values

# Generate Prisma client and push schema
npm run db:generate
npm run db:push

# Start development
npm run dev --workspace=apps/api   # API on :4000
npm run dev --workspace=apps/web   # Web on :3000
```

### Environment Variables

See `.env.example` for all required variables:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_SECRET` | JWT signing key (min 32 chars) |
| `JWT_REFRESH_SECRET` | Refresh token signing key |
| `ENCRYPTION_KEY` | AES-256 key for API credential encryption |
| `AIRWALLEX_API_KEY` | Airwallex payment gateway |
| `RESEND_API_KEY` | Transactional email service |
| `SENTRY_DSN` | Error tracking |

## API Endpoints

### Auth
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login, get tokens |
| POST | `/api/auth/refresh` | No | Refresh access token |
| GET | `/api/auth/me` | JWT | Current user |

### Links
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/links` | JWT | Convert single link |
| POST | `/api/links/bulk` | JWT | Bulk convert (max 100) |
| GET | `/api/links` | JWT | List links (paginated) |
| PATCH | `/api/links/:id` | JWT | Update tags/status |
| DELETE | `/api/links/:id` | JWT | Soft delete |

### Redirect
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/r/:code` | No | 301 redirect + track click |

### Analytics
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/analytics/overview` | JWT | Stats summary |
| GET | `/api/analytics/chart` | JWT | Time-series data |
| GET | `/api/analytics/top-links` | JWT | Top performing links |
| GET | `/api/analytics/geo` | JWT | Geographic breakdown |

### Public API (for publishers)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/v1/convert` | API Key | Convert single link |
| POST | `/api/v1/convert/bulk` | API Key | Bulk convert |

### Other
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET/POST/DELETE | `/api/platform-configs` | JWT | Affiliate platform settings |
| GET | `/api/commissions` | JWT | Commission list |
| GET | `/api/commissions/summary` | JWT | Commission totals |
| POST/GET/DELETE | `/api/api-keys` | JWT | API key management |
| POST | `/api/subscriptions/checkout` | JWT | Start payment |
| POST | `/api/subscriptions/webhook` | No | Airwallex webhook |
| GET | `/api/subscriptions/current` | JWT | Active subscription |

## Background Workers

| Worker | Schedule | Description |
|--------|----------|-------------|
| `click-logger` | Real-time | Async click logging from redirect events |
| `commission-sync` | Every 6h | Sync commissions from Shopee Affiliate API |

## Subscription Plans

| Feature | Free | Pro (159K/mo) | Business (399K/mo) |
|---------|------|---------------|---------------------|
| Links/month | 100 | 2,000 | Unlimited |
| Click tracking | Basic | Full + export | Advanced + export |
| Platforms | Shopee | All 3 | All 3 |
| API access | No | 1K req/day | 10K req/day |
| Commission sync | No | Yes | Yes |
| Custom domain | No | No | Yes |

## Production Deployment

```bash
# Build and start all services
docker compose -f docker-compose.prod.yml up -d --build

# Run database migrations
docker compose -f docker-compose.prod.yml exec api npx prisma db push
```

Nginx handles routing:
- `auto-aff.com` -> Next.js
- `api.auto-aff.com` -> Fastify
- `auto-aff.com/r/:code` -> Fastify (redirect)

## Tech Stack

- **Frontend:** Next.js 15, React, TypeScript, Tailwind CSS, Recharts, Lucide Icons
- **Backend:** Fastify 5, TypeScript, BullMQ, ioredis
- **Database:** PostgreSQL 16, Prisma ORM
- **Cache/Queue:** Redis 7
- **Payment:** Airwallex
- **Email:** Resend
- **Monitoring:** Sentry
- **Infrastructure:** Docker Compose, Nginx, Let's Encrypt
