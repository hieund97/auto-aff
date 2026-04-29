# Auto-Aff — Design Specification

## Overview

Auto-Aff is a SaaS platform that converts regular e-commerce product links (Shopee, TikTok Shop, Lazada) into affiliate links, generates short URLs, tracks clicks, and automatically syncs commission data from affiliate program APIs.

**Target users:**
- Individual KOLs / Influencers sharing product links on social media, blogs, YouTube
- Publishers / Website owners integrating via API to auto-convert all product links on their sites

**Revenue model:** Freemium + subscription (Free / Pro 159K/month / Business 399K/month)

## Architecture

### Overview

Self-hosted on a single VPS using Docker Compose with 4 containers:

```
VPS (Ubuntu)
├── Nginx (reverse proxy, SSL termination, routing)
├── app-web     — Next.js frontend (:3000)
├── app-api     — Fastify API service (:4000)
├── app-db      — PostgreSQL 16 (:5432)
├── app-redis   — Redis 7 (:6379)
└── Certbot     — Let's Encrypt SSL auto-renew
```

### Routing

- `auto-aff.com` → Next.js (:3000)
- `api.auto-aff.com` → Fastify (:4000)
- `auto-aff.com/r/:code` → Fastify (:4000) redirect handler

### Tech Stack

| Component | Technology |
|-----------|-----------|
| Frontend | Next.js (App Router), React, TypeScript |
| API Service | Fastify, TypeScript |
| ORM | Prisma |
| Database | PostgreSQL 16 |
| Cache & Queue | Redis 7, BullMQ |
| Auth | JWT (API service issues tokens) |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Containerization | Docker Compose |
| Reverse Proxy | Nginx |
| SSL | Let's Encrypt (Certbot) |
| Backup | pg_dump cron → local/S3 |
| Payment | Airwallex |
| Email | Resend (transactional emails) |
| Monitoring | UptimeRobot + Sentry |

### Frontend (Next.js)

- Landing page (SSR for SEO)
- Dashboard (React SPA after login)
- Link converter UI
- Analytics charts (Recharts)
- User settings & subscription management

### API Service (Fastify)

Modules:
1. **Link Convert** — Parse product URL, generate affiliate URL with user's affiliate ID, create short code, store in DB + Redis cache
2. **Click Tracking & Redirect** — Log click metadata (IP, user agent, referer, country, device), increment counter, 301 redirect to affiliate URL. Redis cache for fast lookup.
3. **Commission Sync** — Cron job every 6 hours calls Shopee Affiliate API, matches orders with tracked clicks, updates commission records
4. **Public API** — RESTful API for publishers to convert links programmatically. API key auth, rate limiting per plan.
5. **Auth** — JWT-based authentication. Registration, login, password reset.
6. **Rate Limiter** — Redis-backed, limits per plan tier.

## Database Schema

### Tables

**users**
| Column | Type | Notes |
|--------|------|-------|
| id | UUID (PK) | |
| email | VARCHAR UNIQUE | |
| name | VARCHAR | |
| password_hash | VARCHAR | |
| avatar_url | VARCHAR | nullable |
| role | ENUM (user, admin) | default: user |
| plan | ENUM (free, pro, business) | default: free |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**links**
| Column | Type | Notes |
|--------|------|-------|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| original_url | TEXT | |
| affiliate_url | TEXT | |
| short_code | VARCHAR UNIQUE | 6-char alphanumeric |
| platform | ENUM (shopee, tiktok, lazada) | |
| product_name | VARCHAR | nullable, scraped |
| product_image | VARCHAR | nullable |
| tags | VARCHAR[] | |
| click_count | INTEGER | denormalized counter |
| is_active | BOOLEAN | default: true |
| created_at | TIMESTAMP | |

**clicks**
| Column | Type | Notes |
|--------|------|-------|
| id | UUID (PK) | |
| link_id | UUID (FK → links) | |
| ip_address | VARCHAR | |
| user_agent | TEXT | |
| referer | TEXT | nullable |
| country | VARCHAR(2) | GeoIP lookup |
| device_type | VARCHAR | mobile/desktop/tablet |
| created_at | TIMESTAMP | partition by month when large |

**commissions**
| Column | Type | Notes |
|--------|------|-------|
| id | UUID (PK) | |
| link_id | UUID (FK → links) | |
| user_id | UUID (FK → users) | |
| order_id | VARCHAR UNIQUE | dedup from Shopee API |
| order_amount | DECIMAL | |
| commission_rate | DECIMAL | |
| commission_amt | DECIMAL | |
| status | ENUM (pending, approved, paid, rejected) | |
| platform | ENUM (shopee, tiktok, lazada) | |
| order_date | TIMESTAMP | |
| synced_at | TIMESTAMP | |
| created_at | TIMESTAMP | |

**platform_configs**
| Column | Type | Notes |
|--------|------|-------|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| platform | ENUM (shopee, tiktok, lazada) | |
| affiliate_id | VARCHAR | |
| api_key_enc | TEXT | AES-256 encrypted |
| api_secret_enc | TEXT | AES-256 encrypted |
| is_verified | BOOLEAN | |
| created_at | TIMESTAMP | |

**api_keys**
| Column | Type | Notes |
|--------|------|-------|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| key_hash | VARCHAR UNIQUE | SHA-256 hash |
| name | VARCHAR | user label |
| last_used_at | TIMESTAMP | nullable |
| requests_today | INTEGER | rate limiting |
| is_active | BOOLEAN | |
| created_at | TIMESTAMP | |

**subscriptions**
| Column | Type | Notes |
|--------|------|-------|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| plan | ENUM (free, pro, business) | |
| status | ENUM (active, expired, cancelled) | |
| payment_method | ENUM (airwallex, bank_transfer) | |
| payment_id | VARCHAR | external payment reference |
| starts_at | TIMESTAMP | |
| expires_at | TIMESTAMP | |
| price | DECIMAL | |
| created_at | TIMESTAMP | |

### Key Indexes

- `links.short_code` — UNIQUE (redirect lookup)
- `links.user_id` — index (user's links)
- `clicks.link_id` — index (analytics per link)
- `clicks.created_at` — index (time-range queries)
- `commissions.user_id` — index (user's commissions)
- `commissions.order_id` — UNIQUE (dedup sync)
- `api_keys.key_hash` — UNIQUE (auth lookup)

## Data Flows

### 1. Link Conversion
```
User pastes link → API parses URL → Identifies platform →
Generates affiliate URL with user's affiliate_id →
Creates unique short_code → Stores in PostgreSQL →
Caches short_code→affiliate_url in Redis → Returns short link
```

### 2. Click Tracking & Redirect
```
Visitor clicks short link → Fastify handler →
Redis lookup for affiliate_url (cache hit) →
Log click async (IP, UA, referer, GeoIP, device) via BullMQ →
Increment click_count → 301 redirect to affiliate URL
```

### 3. Commission Sync
```
Cron job every 6h → For each user with platform_config →
Call Shopee Affiliate API with credentials →
Match orders by sub_id/tracking params →
Upsert commission records (dedup by order_id) →
Update status (pending/approved/paid/rejected)
```

### 4. Dashboard
```
User logs in → Next.js fetches API with JWT →
API queries PostgreSQL for user's links, clicks, commissions →
Returns aggregated data → Next.js renders charts + tables
```

## UI Design

### Design System

- **Font:** Inter (weights: 400, 500, 600, 700, 800, 900)
- **Colors:**
  - Primary: #2563eb (blue)
  - Background: #fafafa (light)
  - Surface: #ffffff
  - Text primary: #0f172a
  - Text secondary: #64748b
  - Text muted: #94a3b8
  - Success: #22c55e / #16a34a
  - Warning: #f59e0b
  - Error: #dc2626
  - Border: #e2e8f0
- **Border radius:** 8-16px
- **Icons:** SVG (Lucide Icons), no emojis
- **Style:** Flat, clean, modern SaaS (Stripe/Vercel inspired)

### Pages

#### Landing Page (public)
Sections in order:
1. Nav (sticky, blur backdrop)
2. Hero — headline with gradient text, 2 CTAs, badge
3. Interactive Demo — input/output link converter mock
4. Logo bar — platform/partner logos
5. Stats — 4 metrics (links, clicks, publishers, uptime)
6. How It Works — 3 steps with SVG icons
7. Features — 4 feature rows with visual mockups (analytics dashboard, API code block, commission list, multi-platform cards)
8. Before vs After comparison
9. Testimonials — 3 cards with stars, quote, avatar, name, role
10. Pricing — 3 tiers with toggle monthly/annual, FAQ below
11. Trust signals — security, uptime, API docs, support
12. Final CTA — dark gradient box
13. Footer — 4-column layout

#### Dashboard (authenticated)
- Top nav with page links + plan badge + avatar
- Quick Convert bar at top (paste link + convert button)
- 4 stat cards (Total Clicks, Conversions, Revenue, Active Links)
- Chart area: Clicks & Revenue line/bar chart with time range selector (7d/30d/90d)
- Top Links sidebar

#### Links Management (authenticated)
- Search bar + platform filter tabs
- Bulk Import + New Link buttons
- Table: thumbnail, product name, short link + copy, platform badge, clicks, revenue, status, actions menu
- Pagination (20/page)

## Subscription Plans

| Feature | Free | Pro (159K/mo) | Business (399K/mo) |
|---------|------|---------------|-------------------|
| Links/month | 100 | 2,000 | Unlimited |
| Click tracking | Basic | Full + export | Advanced + export |
| Platforms | Shopee only | All 3 | All 3 |
| API access | No | 1K req/day | 10K req/day |
| Commission sync | No | Yes | Yes |
| Custom domain | No | No | Yes |
| Priority support | No | No | Yes |

## Payment & Billing

- **Payment gateway:** Airwallex (global payments, multi-currency support)
- **Flow:** User selects plan → redirect to gateway → webhook confirms payment → activate subscription
- **Failed payments:** Retry 3 times over 7 days, then downgrade to Free
- **Invoices:** Auto-generated, stored in DB, downloadable as PDF

## Email

- **Provider:** Resend (transactional email service)
- **Emails sent:** Welcome, password reset, subscription confirmation, payment receipt, commission report (weekly digest for Pro/Business)

## Observability

- **Uptime monitoring:** UptimeRobot (external ping check, alerts via email/Telegram)
- **Error tracking:** Sentry (both frontend and API)
- **Logging:** Structured JSON logs (pino for Fastify), stdout → Docker log driver
- **Docker:** All containers use `restart: unless-stopped` policy
- **Alerts:** Disk >80%, memory >90%, API error rate >1%, response time >2s

## Data Privacy

- **IP anonymization:** Raw IPs in clicks table anonymized after 90 days (last octet zeroed)
- **Data retention:** Click detail data retained for 12 months, then aggregated
- **Privacy notice:** Landing page includes link to privacy policy
- **User data export:** Users can request data export (GDPR-compatible)
- **Account deletion:** Full account and data deletion available in settings

## Security

- Passwords hashed with bcrypt
- API keys stored as SHA-256 hash (plaintext never saved)
- Platform credentials (affiliate API key/secret) encrypted AES-256 at rest
- All connections over HTTPS (Let's Encrypt)
- Rate limiting per plan tier (Redis-backed)
- JWT tokens with short expiry + refresh token rotation
- Input validation on all endpoints
- CORS configured for frontend domain only

## Deployment

- Docker Compose orchestration
- PostgreSQL and Redis data persisted via Docker volumes (`./data/pg`, `./data/redis`)
- Nginx reverse proxy with SSL termination
- Certbot auto-renewal for Let's Encrypt certificates
- Database backup via pg_dump cron job
- Environment variables via `.env` file (not committed)

## MVP Scope

The MVP focuses on **Shopee only**. TikTok Shop and Lazada are architecture-ready (platform enum, platform_configs table) but will not have affiliate API integration in the first release. The Subscription Plans table's "All 3 platforms" for Pro/Business means link conversion and tracking for all platforms, but commission sync is Shopee-only in MVP.

**`api_keys.requests_today` reset:** Redis key `ratelimit:{key_hash}:{YYYY-MM-DD}` with TTL 86400s. The `requests_today` column is updated periodically from Redis for dashboard display, not used for real-time rate limiting.

## Future Considerations (post-MVP)

- TikTok Shop affiliate API integration
- Lazada affiliate API integration
- Custom domain support for short links
- Team/multi-user accounts
- Webhook notifications for commission events
- Browser extension companion (potential integration with existing aff-extension project)
- Additional local payment methods via Airwallex (Momo, VNPay, ZaloPay)
