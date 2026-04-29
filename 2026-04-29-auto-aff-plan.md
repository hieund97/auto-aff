# Auto-Aff Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a SaaS platform that converts e-commerce product links into affiliate links, tracks clicks, and syncs commissions automatically.

**Architecture:** Two-service architecture — Next.js frontend + Fastify API — sharing a Prisma schema, deployed via Docker Compose on a single VPS. Redis for caching and job queues.

**Tech Stack:** Next.js 15 (App Router), Fastify 5, Prisma, PostgreSQL 16, Redis 7, BullMQ, Tailwind CSS, Recharts, Airwallex, Resend, TypeScript

**Spec:** `docs/superpowers/specs/2026-04-29-auto-aff-design.md`

---

## File Structure

```
auto-aff/
├── docker-compose.yml
├── docker-compose.prod.yml
├── .env.example
├── .gitignore
├── nginx/
│   └── default.conf
│
├── packages/
│   └── db/                          # Shared Prisma schema + client
│       ├── package.json
│       ├── prisma/
│       │   ├── schema.prisma
│       │   └── seed.ts
│       └── src/
│           └── index.ts             # re-export PrismaClient
│
├── apps/
│   ├── api/                         # Fastify API service
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   └── src/
│   │       ├── index.ts             # server entry, plugin registration
│   │       ├── config.ts            # env validation (zod)
│   │       ├── plugins/
│   │       │   ├── prisma.ts        # Prisma fastify plugin
│   │       │   ├── redis.ts         # Redis connection plugin
│   │       │   ├── auth.ts          # JWT verify decorator
│   │       │   ├── rate-limit.ts    # Redis-backed rate limiter
│   │       │   └── bull.ts          # BullMQ queue setup
│   │       ├── modules/
│   │       │   ├── auth/
│   │       │   │   ├── auth.routes.ts
│   │       │   │   ├── auth.service.ts
│   │       │   │   ├── auth.schema.ts    # zod request/response schemas
│   │       │   │   └── auth.test.ts
│   │       │   ├── links/
│   │       │   │   ├── links.routes.ts
│   │       │   │   ├── links.service.ts
│   │       │   │   ├── links.schema.ts
│   │       │   │   ├── link-parser.ts    # URL parsing + affiliate generation
│   │       │   │   ├── short-code.ts     # unique code generator
│   │       │   │   └── links.test.ts
│   │       │   ├── redirect/
│   │       │   │   ├── redirect.routes.ts
│   │       │   │   ├── redirect.service.ts
│   │       │   │   └── redirect.test.ts
│   │       │   ├── clicks/
│   │       │   │   ├── clicks.routes.ts
│   │       │   │   ├── clicks.service.ts
│   │       │   │   └── clicks.test.ts
│   │       │   ├── commissions/
│   │       │   │   ├── commissions.routes.ts
│   │       │   │   ├── commissions.service.ts
│   │       │   │   └── commissions.test.ts
│   │       │   ├── platform-configs/
│   │       │   │   ├── platform-configs.routes.ts
│   │       │   │   ├── platform-configs.service.ts
│   │       │   │   ├── crypto.ts         # AES-256 encrypt/decrypt
│   │       │   │   └── platform-configs.test.ts
│   │       │   ├── api-keys/
│   │       │   │   ├── api-keys.routes.ts
│   │       │   │   ├── api-keys.service.ts
│   │       │   │   └── api-keys.test.ts
│   │       │   ├── subscriptions/
│   │       │   │   ├── subscriptions.routes.ts
│   │       │   │   ├── subscriptions.service.ts
│   │       │   │   └── subscriptions.test.ts
│   │       │   └── analytics/
│   │       │       ├── analytics.routes.ts
│   │       │       ├── analytics.service.ts
│   │       │       └── analytics.test.ts
│   │       ├── workers/
│   │       │   ├── click-logger.worker.ts
│   │       │   └── commission-sync.worker.ts
│   │       └── lib/
│   │           ├── shopee-affiliate.ts   # Shopee Affiliate API client
│   │           ├── airwallex.ts          # Airwallex payment client
│   │           ├── resend.ts             # Email client
│   │           └── geoip.ts             # IP → country lookup
│   │
│   └── web/                         # Next.js frontend
│       ├── package.json
│       ├── tsconfig.json
│       ├── Dockerfile
│       ├── next.config.ts
│       ├── tailwind.config.ts
│       └── src/
│           ├── app/
│           │   ├── layout.tsx           # root layout, Inter font, metadata
│           │   ├── page.tsx             # landing page
│           │   ├── (auth)/
│           │   │   ├── login/page.tsx
│           │   │   ├── register/page.tsx
│           │   │   └── forgot-password/page.tsx
│           │   ├── (dashboard)/
│           │   │   ├── layout.tsx       # dashboard shell (nav, sidebar)
│           │   │   ├── dashboard/page.tsx
│           │   │   ├── links/page.tsx
│           │   │   ├── analytics/page.tsx
│           │   │   ├── api-keys/page.tsx
│           │   │   └── settings/
│           │   │       ├── page.tsx      # general settings
│           │   │       ├── platforms/page.tsx
│           │   │       └── billing/page.tsx
│           │   └── pricing/page.tsx
│           ├── components/
│           │   ├── ui/                  # reusable primitives
│           │   │   ├── button.tsx
│           │   │   ├── input.tsx
│           │   │   ├── card.tsx
│           │   │   ├── table.tsx
│           │   │   ├── badge.tsx
│           │   │   ├── dialog.tsx
│           │   │   ├── toast.tsx
│           │   │   └── skeleton.tsx
│           │   ├── landing/             # landing page sections
│           │   │   ├── hero.tsx
│           │   │   ├── demo.tsx
│           │   │   ├── logos.tsx
│           │   │   ├── stats.tsx
│           │   │   ├── how-it-works.tsx
│           │   │   ├── features.tsx
│           │   │   ├── comparison.tsx
│           │   │   ├── testimonials.tsx
│           │   │   ├── pricing.tsx
│           │   │   ├── faq.tsx
│           │   │   ├── trust.tsx
│           │   │   ├── cta.tsx
│           │   │   └── footer.tsx
│           │   ├── dashboard/
│           │   │   ├── nav.tsx
│           │   │   ├── stat-cards.tsx
│           │   │   ├── chart.tsx
│           │   │   ├── top-links.tsx
│           │   │   ├── quick-convert.tsx
│           │   │   └── link-table.tsx
│           │   └── shared/
│           │       ├── nav.tsx           # public nav
│           │       └── auth-provider.tsx
│           └── lib/
│               ├── api.ts               # fetch wrapper for API service
│               ├── auth.ts              # JWT token management
│               └── utils.ts             # formatters, cn()
│
└── turbo.json                       # Turborepo config (optional)
```

---

## Phase 1: Project Foundation & Infrastructure

### Task 1: Initialize monorepo and project structure

**Files:**
- Create: `auto-aff/package.json` (workspace root)
- Create: `auto-aff/.gitignore`
- Create: `auto-aff/.env.example`
- Create: `auto-aff/packages/db/package.json`
- Create: `auto-aff/apps/api/package.json`
- Create: `auto-aff/apps/web/package.json`

- [ ] **Step 1: Create project folder and initialize git**

```bash
mkdir -p /Users/duchieunguyen/Desktop/project/auto-aff
cd /Users/duchieunguyen/Desktop/project/auto-aff
git init
```

- [ ] **Step 2: Create root package.json with npm workspaces**

```json
{
  "name": "auto-aff",
  "private": true,
  "workspaces": ["packages/*", "apps/*"],
  "scripts": {
    "dev": "npm run dev --workspaces --if-present",
    "build": "npm run build --workspaces --if-present",
    "db:generate": "npm run generate --workspace=packages/db",
    "db:push": "npm run push --workspace=packages/db",
    "db:seed": "npm run seed --workspace=packages/db"
  }
}
```

- [ ] **Step 3: Create .gitignore**

```
node_modules/
dist/
.env
.env.local
*.log
.next/
data/
```

- [ ] **Step 4: Create .env.example**

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/autoaff

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=change-me-to-random-64-chars
JWT_REFRESH_SECRET=change-me-to-another-random-64-chars

# Encryption
ENCRYPTION_KEY=change-me-32-byte-hex-key

# Shopee Affiliate (system-level, for commission sync)
SHOPEE_APP_ID=
SHOPEE_APP_SECRET=

# Airwallex
AIRWALLEX_API_KEY=
AIRWALLEX_CLIENT_ID=
AIRWALLEX_WEBHOOK_SECRET=

# Resend
RESEND_API_KEY=

# Sentry
SENTRY_DSN=

# App
API_URL=http://localhost:4000
WEB_URL=http://localhost:3000
NODE_ENV=development
```

- [ ] **Step 5: Create packages/db structure**

```bash
mkdir -p packages/db/prisma packages/db/src
```

Create `packages/db/package.json`:

```json
{
  "name": "@auto-aff/db",
  "version": "1.0.0",
  "private": true,
  "main": "src/index.ts",
  "scripts": {
    "generate": "prisma generate",
    "push": "prisma db push",
    "seed": "tsx prisma/seed.ts",
    "studio": "prisma studio"
  },
  "dependencies": {
    "@prisma/client": "^6.8.0"
  },
  "devDependencies": {
    "prisma": "^6.8.0",
    "tsx": "^4.19.0"
  }
}
```

- [ ] **Step 6: Create apps/api structure**

```bash
mkdir -p apps/api/src/{plugins,modules,workers,lib}
```

Create `apps/api/package.json`:

```json
{
  "name": "@auto-aff/api",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "vitest"
  },
  "dependencies": {
    "@auto-aff/db": "*",
    "fastify": "^5.3.0",
    "@fastify/cors": "^11.0.0",
    "@fastify/jwt": "^9.0.0",
    "bcryptjs": "^3.0.2",
    "bullmq": "^5.40.0",
    "ioredis": "^5.6.0",
    "zod": "^3.25.0",
    "nanoid": "^5.1.0",
    "pino": "^9.6.0"
  },
  "devDependencies": {
    "@types/bcryptjs": "^3.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.8.0",
    "vitest": "^3.2.0"
  }
}
```

Create `apps/api/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "declaration": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 7: Create apps/web with Next.js**

```bash
cd /Users/duchieunguyen/Desktop/project/auto-aff
npx create-next-app@latest apps/web --typescript --tailwind --eslint --app --src-dir --no-import-alias --use-npm
```

Then update `apps/web/package.json` to add `@auto-aff/db` dependency and name it `@auto-aff/web`.

- [ ] **Step 8: Install all dependencies**

```bash
cd /Users/duchieunguyen/Desktop/project/auto-aff
npm install
```

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "chore: initialize monorepo with api, web, and db packages"
```

---

### Task 2: Prisma schema and database setup

**Files:**
- Create: `packages/db/prisma/schema.prisma`
- Create: `packages/db/src/index.ts`

- [ ] **Step 1: Write Prisma schema**

Create `packages/db/prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  user
  admin
}

enum Plan {
  free
  pro
  business
}

enum Platform {
  shopee
  tiktok
  lazada
}

enum CommissionStatus {
  pending
  approved
  paid
  rejected
}

enum SubscriptionStatus {
  active
  expired
  cancelled
}

enum PaymentMethod {
  airwallex
  bank_transfer
}

model User {
  id           String   @id @default(uuid()) @db.Uuid
  email        String   @unique
  name         String
  passwordHash String   @map("password_hash")
  avatarUrl    String?  @map("avatar_url")
  role         Role     @default(user)
  plan         Plan     @default(free)
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  links           Link[]
  commissions     Commission[]
  platformConfigs PlatformConfig[]
  apiKeys         ApiKey[]
  subscriptions   Subscription[]

  @@map("users")
}

model Link {
  id           String   @id @default(uuid()) @db.Uuid
  userId       String   @map("user_id") @db.Uuid
  originalUrl  String   @map("original_url")
  affiliateUrl String   @map("affiliate_url")
  shortCode    String   @unique @map("short_code") @db.VarChar(10)
  platform     Platform
  productName  String?  @map("product_name")
  productImage String?  @map("product_image")
  tags         String[] @default([])
  clickCount   Int      @default(0) @map("click_count")
  isActive     Boolean  @default(true) @map("is_active")
  createdAt    DateTime @default(now()) @map("created_at")

  user        User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  clicks      Click[]
  commissions Commission[]

  @@index([userId])
  @@map("links")
}

model Click {
  id         String   @id @default(uuid()) @db.Uuid
  linkId     String   @map("link_id") @db.Uuid
  ipAddress  String   @map("ip_address") @db.VarChar(45)
  userAgent  String   @map("user_agent")
  referer    String?
  country    String?  @db.VarChar(2)
  deviceType String?  @map("device_type") @db.VarChar(10)
  createdAt  DateTime @default(now()) @map("created_at")

  link Link @relation(fields: [linkId], references: [id], onDelete: Cascade)

  @@index([linkId])
  @@index([createdAt])
  @@map("clicks")
}

model Commission {
  id             String           @id @default(uuid()) @db.Uuid
  linkId         String           @map("link_id") @db.Uuid
  userId         String           @map("user_id") @db.Uuid
  orderId        String           @unique @map("order_id")
  orderAmount    Decimal          @map("order_amount") @db.Decimal(12, 2)
  commissionRate Decimal          @map("commission_rate") @db.Decimal(5, 4)
  commissionAmt  Decimal          @map("commission_amt") @db.Decimal(12, 2)
  status         CommissionStatus @default(pending)
  platform       Platform
  orderDate      DateTime         @map("order_date")
  syncedAt       DateTime         @map("synced_at")
  createdAt      DateTime         @default(now()) @map("created_at")

  link Link @relation(fields: [linkId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("commissions")
}

model PlatformConfig {
  id           String   @id @default(uuid()) @db.Uuid
  userId       String   @map("user_id") @db.Uuid
  platform     Platform
  affiliateId  String   @map("affiliate_id")
  apiKeyEnc    String?  @map("api_key_enc")
  apiSecretEnc String?  @map("api_secret_enc")
  isVerified   Boolean  @default(false) @map("is_verified")
  createdAt    DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, platform])
  @@map("platform_configs")
}

model ApiKey {
  id           String    @id @default(uuid()) @db.Uuid
  userId       String    @map("user_id") @db.Uuid
  keyHash      String    @unique @map("key_hash")
  name         String
  lastUsedAt   DateTime? @map("last_used_at")
  requestsToday Int      @default(0) @map("requests_today")
  isActive     Boolean   @default(true) @map("is_active")
  createdAt    DateTime  @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("api_keys")
}

model Subscription {
  id            String             @id @default(uuid()) @db.Uuid
  userId        String             @map("user_id") @db.Uuid
  plan          Plan
  status        SubscriptionStatus @default(active)
  paymentMethod PaymentMethod?     @map("payment_method")
  paymentId     String?            @map("payment_id")
  startsAt      DateTime           @map("starts_at")
  expiresAt     DateTime           @map("expires_at")
  price         Decimal            @db.Decimal(12, 2)
  createdAt     DateTime           @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("subscriptions")
}
```

- [ ] **Step 2: Create Prisma client export**

Create `packages/db/src/index.ts`:

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export * from "@prisma/client";
```

- [ ] **Step 3: Generate Prisma client and push schema**

```bash
cd /Users/duchieunguyen/Desktop/project/auto-aff
npm run db:generate
npm run db:push
```

Expected: Schema synced to local PostgreSQL.

- [ ] **Step 4: Commit**

```bash
git add packages/db/
git commit -m "feat: add Prisma schema with all tables and indexes"
```

---

### Task 3: Docker Compose setup

**Files:**
- Create: `docker-compose.yml`
- Create: `docker-compose.prod.yml`
- Create: `apps/api/Dockerfile`
- Create: `apps/web/Dockerfile`
- Create: `nginx/default.conf`

- [ ] **Step 1: Create docker-compose.yml for development**

```yaml
services:
  db:
    image: postgres:16-alpine
    container_name: autoaff-db
    restart: unless-stopped
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: autoaff
    ports:
      - "5432:5432"
    volumes:
      - ./data/pg:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    container_name: autoaff-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - ./data/redis:/data
```

- [ ] **Step 2: Create docker-compose.prod.yml**

```yaml
services:
  db:
    image: postgres:16-alpine
    container_name: autoaff-db
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - ./data/pg:/var/lib/postgresql/data
    networks:
      - internal

  redis:
    image: redis:7-alpine
    container_name: autoaff-redis
    restart: unless-stopped
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - ./data/redis:/data
    networks:
      - internal

  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
    container_name: autoaff-api
    restart: unless-stopped
    env_file: .env
    depends_on:
      - db
      - redis
    networks:
      - internal

  web:
    build:
      context: .
      dockerfile: apps/web/Dockerfile
    container_name: autoaff-web
    restart: unless-stopped
    env_file: .env
    depends_on:
      - api
    networks:
      - internal

  nginx:
    image: nginx:alpine
    container_name: autoaff-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf
      - ./data/certbot/conf:/etc/letsencrypt
      - ./data/certbot/www:/var/www/certbot
    depends_on:
      - web
      - api
    networks:
      - internal

networks:
  internal:
    driver: bridge
```

- [ ] **Step 3: Create API Dockerfile**

Create `apps/api/Dockerfile`:

```dockerfile
FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
COPY packages/db/package.json packages/db/
COPY apps/api/package.json apps/api/
RUN npm ci --workspace=packages/db --workspace=apps/api

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages/db/node_modules ./packages/db/node_modules
COPY --from=deps /app/apps/api/node_modules ./apps/api/node_modules
COPY packages/db/ packages/db/
COPY apps/api/ apps/api/
RUN npx prisma generate --schema=packages/db/prisma/schema.prisma
RUN cd apps/api && npx tsc

FROM base AS runner
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/db ./packages/db
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/package.json ./apps/api/
WORKDIR /app/apps/api
EXPOSE 4000
CMD ["node", "dist/index.js"]
```

- [ ] **Step 4: Create Web Dockerfile**

Create `apps/web/Dockerfile`:

```dockerfile
FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
COPY packages/db/package.json packages/db/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace=packages/db --workspace=apps/web

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/web/node_modules ./apps/web/node_modules
COPY packages/db/ packages/db/
COPY apps/web/ apps/web/
RUN cd apps/web && npm run build

FROM base AS runner
ENV NODE_ENV=production
COPY --from=build /app/apps/web/.next/standalone ./
COPY --from=build /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /app/apps/web/public ./apps/web/public
WORKDIR /app/apps/web
EXPOSE 3000
CMD ["node", "server.js"]
```

- [ ] **Step 5: Create Nginx config**

Create `nginx/default.conf`:

```nginx
upstream web {
    server web:3000;
}

upstream api {
    server api:4000;
}

server {
    listen 80;
    server_name auto-aff.com www.auto-aff.com;

    location /r/ {
        proxy_pass http://api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://web;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name api.auto-aff.com;

    location / {
        proxy_pass http://api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

- [ ] **Step 6: Start dev databases and verify**

```bash
cd /Users/duchieunguyen/Desktop/project/auto-aff
docker compose up -d
npm run db:push
```

Expected: PostgreSQL and Redis running, schema applied.

- [ ] **Step 7: Commit**

```bash
git add docker-compose.yml docker-compose.prod.yml apps/api/Dockerfile apps/web/Dockerfile nginx/
git commit -m "infra: add Docker Compose, Dockerfiles, and Nginx config"
```

---

## Phase 2: API Service Core

### Task 4: Fastify server bootstrap with plugins

**Files:**
- Create: `apps/api/src/config.ts`
- Create: `apps/api/src/index.ts`
- Create: `apps/api/src/plugins/prisma.ts`
- Create: `apps/api/src/plugins/redis.ts`

- [ ] **Step 1: Write config.ts with zod validation**

```typescript
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string(),
  REDIS_URL: z.string().default("redis://localhost:6379"),
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  ENCRYPTION_KEY: z.string().min(32),
  API_URL: z.string().default("http://localhost:4000"),
  WEB_URL: z.string().default("http://localhost:3000"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4000),
});

export const config = envSchema.parse(process.env);
export type Config = z.infer<typeof envSchema>;
```

- [ ] **Step 2: Write prisma plugin**

```typescript
import fp from "fastify-plugin";
import { prisma } from "@auto-aff/db";
import type { FastifyInstance } from "fastify";

export default fp(async (fastify: FastifyInstance) => {
  fastify.decorate("prisma", prisma);
  fastify.addHook("onClose", async () => {
    await prisma.$disconnect();
  });
});

declare module "fastify" {
  interface FastifyInstance {
    prisma: typeof prisma;
  }
}
```

- [ ] **Step 3: Write redis plugin**

```typescript
import fp from "fastify-plugin";
import Redis from "ioredis";
import type { FastifyInstance } from "fastify";
import { config } from "../config.js";

export default fp(async (fastify: FastifyInstance) => {
  const redis = new Redis(config.REDIS_URL);
  fastify.decorate("redis", redis);
  fastify.addHook("onClose", async () => {
    redis.disconnect();
  });
});

declare module "fastify" {
  interface FastifyInstance {
    redis: Redis;
  }
}
```

- [ ] **Step 4: Write server entry**

```typescript
import Fastify from "fastify";
import cors from "@fastify/cors";
import { config } from "./config.js";
import prismaPlugin from "./plugins/prisma.js";
import redisPlugin from "./plugins/redis.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: config.WEB_URL });
await app.register(prismaPlugin);
await app.register(redisPlugin);

app.get("/health", async () => ({ status: "ok" }));

await app.listen({ port: config.PORT, host: "0.0.0.0" });
```

- [ ] **Step 5: Run and verify**

```bash
cd /Users/duchieunguyen/Desktop/project/auto-aff
npm run dev --workspace=apps/api
# In another terminal:
curl http://localhost:4000/health
```

Expected: `{"status":"ok"}`

- [ ] **Step 6: Commit**

```bash
git add apps/api/src/
git commit -m "feat(api): bootstrap Fastify server with Prisma and Redis plugins"
```

---

### Task 5: Auth module (register, login, JWT)

**Files:**
- Create: `apps/api/src/plugins/auth.ts`
- Create: `apps/api/src/modules/auth/auth.schema.ts`
- Create: `apps/api/src/modules/auth/auth.service.ts`
- Create: `apps/api/src/modules/auth/auth.routes.ts`
- Create: `apps/api/src/modules/auth/auth.test.ts`

- [ ] **Step 1: Write auth test**

```typescript
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buildApp } from "../../index.js";

describe("Auth", () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => { app = await buildApp(); });
  afterAll(async () => { await app.close(); });

  it("registers a new user", async () => {
    const res = await app.inject({
      method: "POST", url: "/api/auth/register",
      payload: { email: "test@test.com", name: "Test", password: "Test1234!" },
    });
    expect(res.statusCode).toBe(201);
    expect(JSON.parse(res.payload)).toHaveProperty("accessToken");
  });

  it("rejects duplicate email", async () => {
    const res = await app.inject({
      method: "POST", url: "/api/auth/register",
      payload: { email: "test@test.com", name: "Test2", password: "Test1234!" },
    });
    expect(res.statusCode).toBe(409);
  });

  it("logs in with correct credentials", async () => {
    const res = await app.inject({
      method: "POST", url: "/api/auth/login",
      payload: { email: "test@test.com", password: "Test1234!" },
    });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body).toHaveProperty("accessToken");
    expect(body).toHaveProperty("refreshToken");
  });

  it("rejects wrong password", async () => {
    const res = await app.inject({
      method: "POST", url: "/api/auth/login",
      payload: { email: "test@test.com", password: "wrong" },
    });
    expect(res.statusCode).toBe(401);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd /Users/duchieunguyen/Desktop/project/auto-aff/apps/api
npx vitest run src/modules/auth/auth.test.ts
```

Expected: FAIL — `buildApp` not exported, routes not registered.

- [ ] **Step 3: Implement auth schema, service, routes**

`auth.schema.ts` — Zod schemas for register/login request/response.
`auth.service.ts` — bcrypt hash, JWT sign/verify, user CRUD via Prisma.
`auth.routes.ts` — POST `/api/auth/register`, POST `/api/auth/login`, POST `/api/auth/refresh`.
`plugins/auth.ts` — `fastify.authenticate` decorator that verifies JWT from Authorization header.

Refactor `index.ts` to export `buildApp()` factory for testability.

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run src/modules/auth/auth.test.ts
```

Expected: All 4 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/api/src/
git commit -m "feat(api): add auth module with register, login, JWT refresh"
```

---

### Task 6: Link conversion module

**Files:**
- Create: `apps/api/src/modules/links/link-parser.ts`
- Create: `apps/api/src/modules/links/short-code.ts`
- Create: `apps/api/src/modules/links/links.schema.ts`
- Create: `apps/api/src/modules/links/links.service.ts`
- Create: `apps/api/src/modules/links/links.routes.ts`
- Create: `apps/api/src/modules/links/links.test.ts`

- [ ] **Step 1: Write link-parser tests**

Test cases: parse Shopee URL → extract shop_id + item_id, detect platform, generate affiliate URL with affiliate_id param, reject invalid URLs.

- [ ] **Step 2: Run to verify fails**
- [ ] **Step 3: Implement link-parser.ts**

Parse URL patterns:
- Shopee: `shopee.vn/product/i.{shop_id}.{item_id}` or `shopee.vn/{slug}-i.{shop_id}.{item_id}`
- TikTok Shop: detect `tiktok.com/` product links
- Lazada: detect `lazada.vn/` product links

Generate affiliate URL by appending `?af_id={affiliateId}&af_sub={shortCode}` to the clean product URL.

- [ ] **Step 4: Write short-code.ts**

Use `nanoid` with custom alphabet (alphanumeric, 6 chars). Check uniqueness against DB.

- [ ] **Step 5: Write links.service.ts**

`createLink(userId, url)` → parse URL, look up user's platform_config for affiliate_id, generate affiliate URL, generate short code, save to DB, cache in Redis.
`getLinks(userId, filters)` → paginated list with search/platform filter.
`bulkCreate(userId, urls[])` → batch convert.

- [ ] **Step 6: Write links.routes.ts**

- POST `/api/links` — create single link (auth required)
- POST `/api/links/bulk` — bulk create (auth required)
- GET `/api/links` — list user's links with pagination (auth required)
- PATCH `/api/links/:id` — update tags, is_active (auth required)
- DELETE `/api/links/:id` — soft delete (auth required)

- [ ] **Step 7: Run all link tests**

```bash
npx vitest run src/modules/links/
```

Expected: All PASS.

- [ ] **Step 8: Commit**

```bash
git add apps/api/src/modules/links/
git commit -m "feat(api): add link conversion with URL parsing, short codes, and bulk create"
```

---

### Task 7: Redirect and click tracking

**Files:**
- Create: `apps/api/src/modules/redirect/redirect.routes.ts`
- Create: `apps/api/src/modules/redirect/redirect.service.ts`
- Create: `apps/api/src/modules/redirect/redirect.test.ts`
- Create: `apps/api/src/plugins/bull.ts`
- Create: `apps/api/src/workers/click-logger.worker.ts`
- Create: `apps/api/src/lib/geoip.ts`

- [ ] **Step 1: Write redirect test**

Test: GET `/r/:code` → 301 redirect to affiliate_url. Test with valid code, invalid code (404), inactive link (410).

- [ ] **Step 2: Run to verify fails**
- [ ] **Step 3: Implement redirect flow**

1. `redirect.routes.ts` — GET `/r/:code`, no auth required.
2. `redirect.service.ts`:
   - Redis GET `link:{shortCode}` → if hit, use cached affiliate_url.
   - If miss, query DB, cache result with TTL 1h.
   - Enqueue click log job to BullMQ (non-blocking).
   - Increment `click_count` via Redis INCR, flush to DB periodically.
   - Return 301 redirect.
3. `click-logger.worker.ts` — BullMQ worker that processes click jobs: parse user agent for device type, GeoIP lookup for country, write to clicks table.
4. `geoip.ts` — lightweight country lookup (use `fast-geoip` package).

- [ ] **Step 4: Run tests**

Expected: All PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/api/src/modules/redirect/ apps/api/src/workers/ apps/api/src/plugins/bull.ts apps/api/src/lib/geoip.ts
git commit -m "feat(api): add redirect handler with async click tracking via BullMQ"
```

---

### Task 8: Analytics and clicks endpoints

**Files:**
- Create: `apps/api/src/modules/clicks/clicks.routes.ts`
- Create: `apps/api/src/modules/clicks/clicks.service.ts`
- Create: `apps/api/src/modules/analytics/analytics.routes.ts`
- Create: `apps/api/src/modules/analytics/analytics.service.ts`

- [ ] **Step 1: Write analytics tests**

Test: GET `/api/analytics/overview` returns { totalClicks, totalConversions, totalRevenue, activeLinks }. GET `/api/analytics/chart?range=30d` returns daily data points.

- [ ] **Step 2: Implement analytics.service.ts**

Aggregate queries:
- Overview stats: COUNT clicks, COUNT commissions, SUM commission_amt, COUNT active links — all filtered by userId and date range.
- Chart data: GROUP BY date with click count and commission sum per day.
- Top links: ORDER BY click_count DESC LIMIT 10.
- Geo breakdown: GROUP BY country.

- [ ] **Step 3: Implement clicks.service.ts**

- `getClicksByLink(linkId, pagination)` — detailed click log for a specific link.

- [ ] **Step 4: Run tests, commit**

```bash
git add apps/api/src/modules/clicks/ apps/api/src/modules/analytics/
git commit -m "feat(api): add analytics and click detail endpoints"
```

---

### Task 9: Platform configs and commission sync

**Files:**
- Create: `apps/api/src/modules/platform-configs/platform-configs.routes.ts`
- Create: `apps/api/src/modules/platform-configs/platform-configs.service.ts`
- Create: `apps/api/src/modules/platform-configs/crypto.ts`
- Create: `apps/api/src/modules/commissions/commissions.routes.ts`
- Create: `apps/api/src/modules/commissions/commissions.service.ts`
- Create: `apps/api/src/workers/commission-sync.worker.ts`
- Create: `apps/api/src/lib/shopee-affiliate.ts`

- [ ] **Step 1: Implement crypto.ts**

AES-256-GCM encrypt/decrypt using Node.js `crypto` module and `ENCRYPTION_KEY` from config.

- [ ] **Step 2: Implement platform-configs module**

- POST `/api/platform-configs` — save affiliate credentials (encrypt api_key/secret before storing).
- GET `/api/platform-configs` — list user's configs (never return decrypted secrets).
- DELETE `/api/platform-configs/:id` — remove config.

- [ ] **Step 3: Implement shopee-affiliate.ts**

Client for Shopee Affiliate Program API:
- `getConversionReport(appId, appSecret, startDate, endDate)` — fetch conversion data.
- Handle pagination, rate limits, error responses.

- [ ] **Step 4: Implement commission-sync worker**

BullMQ repeatable job (every 6 hours):
1. Query all users with Shopee platform_config.
2. For each, decrypt API credentials.
3. Call Shopee Affiliate API for last 24h conversions.
4. Upsert commissions (dedup by order_id).

- [ ] **Step 5: Implement commissions routes**

- GET `/api/commissions` — list user's commissions with filters (status, date range, platform).
- GET `/api/commissions/summary` — aggregated: total pending, approved, paid.

- [ ] **Step 6: Write tests, run, commit**

```bash
git add apps/api/src/modules/platform-configs/ apps/api/src/modules/commissions/ apps/api/src/workers/commission-sync.worker.ts apps/api/src/lib/shopee-affiliate.ts
git commit -m "feat(api): add platform configs, commission sync worker, and commissions endpoints"
```

---

### Task 10: API keys and rate limiting

**Files:**
- Create: `apps/api/src/modules/api-keys/api-keys.routes.ts`
- Create: `apps/api/src/modules/api-keys/api-keys.service.ts`
- Create: `apps/api/src/plugins/rate-limit.ts`

- [ ] **Step 1: Implement api-keys module**

- POST `/api/api-keys` — generate new API key, return plaintext once, store SHA-256 hash.
- GET `/api/api-keys` — list user's keys (masked).
- DELETE `/api/api-keys/:id` — revoke key.

- [ ] **Step 2: Implement rate-limit plugin**

Redis-backed rate limiter:
- Key: `ratelimit:{keyHash}:{YYYY-MM-DD}`
- TTL: 86400s
- Limits: free=0 (no API access), pro=1000, business=10000.
- Return `X-RateLimit-Remaining` and `X-RateLimit-Reset` headers.

- [ ] **Step 3: Add public API routes**

- POST `/api/v1/convert` — convert link via API key auth (from `X-API-Key` header).
- POST `/api/v1/convert/bulk` — bulk convert.
- Reuse link conversion logic from Task 6.

- [ ] **Step 4: Tests, commit**

```bash
git add apps/api/src/modules/api-keys/ apps/api/src/plugins/rate-limit.ts
git commit -m "feat(api): add API key management, rate limiting, and public API endpoints"
```

---

### Task 11: Subscriptions and Airwallex payment

**Files:**
- Create: `apps/api/src/modules/subscriptions/subscriptions.routes.ts`
- Create: `apps/api/src/modules/subscriptions/subscriptions.service.ts`
- Create: `apps/api/src/lib/airwallex.ts`

- [ ] **Step 1: Implement airwallex.ts**

Client for Airwallex Payment API:
- `createPaymentIntent(amount, currency, metadata)` — create payment.
- `verifyWebhook(payload, signature)` — validate webhook signature.

- [ ] **Step 2: Implement subscriptions module**

- POST `/api/subscriptions/checkout` — create Airwallex payment intent, return client secret.
- POST `/api/subscriptions/webhook` — Airwallex webhook handler: verify signature, activate/update subscription, update user plan.
- GET `/api/subscriptions/current` — get user's active subscription.
- POST `/api/subscriptions/cancel` — cancel subscription (downgrades to Free at period end).

- [ ] **Step 3: Implement failed payment retry**

BullMQ delayed job: on payment failure, schedule retry after 1d, 3d, 7d. After 3 failures, downgrade user plan to Free and send notification email.

- [ ] **Step 4: Tests, commit**

```bash
git add apps/api/src/modules/subscriptions/ apps/api/src/lib/airwallex.ts
git commit -m "feat(api): add subscription management with Airwallex payment integration"
```

---

## Phase 3: Frontend

### Task 12: Next.js setup, design system, and shared components

**Files:**
- Modify: `apps/web/src/app/layout.tsx`
- Create: `apps/web/src/lib/api.ts`
- Create: `apps/web/src/lib/auth.ts`
- Create: `apps/web/src/lib/utils.ts`
- Create: `apps/web/src/components/ui/*.tsx` (button, input, card, badge, table, dialog, toast, skeleton)

- [ ] **Step 1: Configure layout.tsx**

Set Inter font, metadata, Tailwind base styles matching design system (bg #fafafa, text #0f172a).

- [ ] **Step 2: Create lib/api.ts**

Fetch wrapper with JWT token injection, refresh token handling, base URL config.

- [ ] **Step 3: Create lib/auth.ts**

Token storage (httpOnly cookie or localStorage), login/logout helpers, auth state hook.

- [ ] **Step 4: Create lib/utils.ts**

`cn()` classname merger (clsx + tailwind-merge), `formatCurrency()` for VND, `formatNumber()`.

- [ ] **Step 5: Create UI component primitives**

Build `button.tsx`, `input.tsx`, `card.tsx`, `badge.tsx`, `table.tsx`, `dialog.tsx`, `toast.tsx`, `skeleton.tsx` following design system (border-radius 8-16px, colors, Inter font).

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/
git commit -m "feat(web): setup design system, shared UI components, and API client"
```

---

### Task 13: Landing page

**Files:**
- Modify: `apps/web/src/app/page.tsx`
- Create: `apps/web/src/components/landing/*.tsx` (all 12 section components)
- Create: `apps/web/src/components/shared/nav.tsx`

- [ ] **Step 1: Create public nav component**

Sticky nav with blur backdrop, logo, links, login/register buttons.

- [ ] **Step 2: Create landing page sections**

Build all 12 components matching the approved mockup (from brainstorming visual companion):
`hero.tsx`, `demo.tsx`, `logos.tsx`, `stats.tsx`, `how-it-works.tsx`, `features.tsx`, `comparison.tsx`, `testimonials.tsx`, `pricing.tsx`, `faq.tsx`, `trust.tsx`, `cta.tsx`, `footer.tsx`.

Use Lucide Icons (SVG) for all icons — no emojis.

- [ ] **Step 3: Compose in page.tsx**

Import all sections, render in order.

- [ ] **Step 4: Run dev server, test in browser**

```bash
npm run dev --workspace=apps/web
```

Open http://localhost:3000, verify all sections render correctly, responsive on 375px/768px/1440px.

- [ ] **Step 5: Build standalone pricing page**

Create `apps/web/src/app/pricing/page.tsx` — reuse the `pricing.tsx` and `faq.tsx` components from landing, wrapped in public nav + footer. This is the standalone `/pricing` route linked from the nav.

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/
git commit -m "feat(web): build complete landing page and pricing page with all sections"
```

---

### Task 14: Auth pages (login, register, forgot password)

**Files:**
- Create: `apps/web/src/app/(auth)/login/page.tsx`
- Create: `apps/web/src/app/(auth)/register/page.tsx`
- Create: `apps/web/src/app/(auth)/forgot-password/page.tsx`
- Create: `apps/web/src/components/shared/auth-provider.tsx`

- [ ] **Step 1: Create auth-provider.tsx**

React context for auth state. Wraps app, provides `user`, `login()`, `logout()`, `isAuthenticated`.

- [ ] **Step 2: Build login page**

Email + password form, "Forgot password?" link, "Register" link. Call API `/api/auth/login`, store tokens, redirect to `/dashboard`.

- [ ] **Step 3: Build register page**

Name + email + password form. Call API `/api/auth/register`, auto-login, redirect to `/dashboard`.

- [ ] **Step 4: Build forgot-password page**

Email input, call API, show success message.

- [ ] **Step 5: Test in browser, commit**

```bash
git add apps/web/src/
git commit -m "feat(web): add auth pages (login, register, forgot password)"
```

---

### Task 15: Dashboard layout and overview page

**Files:**
- Create: `apps/web/src/app/(dashboard)/layout.tsx`
- Create: `apps/web/src/app/(dashboard)/dashboard/page.tsx`
- Create: `apps/web/src/components/dashboard/nav.tsx`
- Create: `apps/web/src/components/dashboard/stat-cards.tsx`
- Create: `apps/web/src/components/dashboard/chart.tsx`
- Create: `apps/web/src/components/dashboard/top-links.tsx`
- Create: `apps/web/src/components/dashboard/quick-convert.tsx`

- [ ] **Step 1: Build dashboard layout**

Top nav (Dashboard, Links, Analytics, API, Settings + plan badge + avatar), auth guard (redirect to login if not authenticated).

- [ ] **Step 2: Build dashboard nav component**

Active link highlighting, plan badge, avatar dropdown with logout.

- [ ] **Step 3: Build quick-convert component**

Input bar at top of dashboard. Paste link → call API → show result with copy button.

- [ ] **Step 4: Build stat-cards component**

4 cards: Total Clicks, Conversions, Revenue (VND formatted), Active Links. Fetch from `/api/analytics/overview`.

- [ ] **Step 5: Build chart component**

Recharts line/bar chart. Time range selector (7d/30d/90d). Fetch from `/api/analytics/chart`.

- [ ] **Step 6: Build top-links component**

List of top 5 links by click count. Link to full links page.

- [ ] **Step 7: Test in browser, commit**

```bash
git add apps/web/src/
git commit -m "feat(web): build dashboard layout with stats, chart, and quick convert"
```

---

### Task 16: Links management page

**Files:**
- Create: `apps/web/src/app/(dashboard)/links/page.tsx`
- Create: `apps/web/src/components/dashboard/link-table.tsx`

- [ ] **Step 1: Build link-table component**

Table with columns: thumbnail, product name, short link + copy button, platform badge, clicks, revenue, status, actions menu (edit tags, view analytics, deactivate, delete).

- [ ] **Step 2: Build links page**

Search bar, platform filter tabs (All/Shopee/TikTok/Lazada), Bulk Import button (opens modal for multi-link paste), + New Link button, pagination (20/page).

- [ ] **Step 3: Build "New Link" modal**

Dialog: paste URL input → convert → show result. Copy button.

- [ ] **Step 4: Build "Bulk Import" modal**

Textarea for multiple URLs (one per line). Convert all → show results table.

- [ ] **Step 5: Test in browser, commit**

```bash
git add apps/web/src/
git commit -m "feat(web): build links management page with table, search, filters, and bulk import"
```

---

### Task 17: Settings pages (general, platforms, billing)

**Files:**
- Create: `apps/web/src/app/(dashboard)/settings/page.tsx`
- Create: `apps/web/src/app/(dashboard)/settings/platforms/page.tsx`
- Create: `apps/web/src/app/(dashboard)/settings/billing/page.tsx`

- [ ] **Step 1: Build general settings page**

Update name, email, avatar. Change password form. Delete account (with confirmation dialog). Data export button (calls API to generate JSON export of user's data).

- [ ] **Step 2: Build platforms settings page**

List platform configs (Shopee/TikTok/Lazada). Add/edit affiliate ID and API credentials. Verification status badge.

- [ ] **Step 3: Build billing page**

Current plan display. Upgrade/downgrade buttons. Airwallex checkout integration. Subscription history. Cancel subscription.

- [ ] **Step 4: Test in browser, commit**

```bash
git add apps/web/src/
git commit -m "feat(web): add settings pages (general, platforms, billing)"
```

---

### Task 18: Analytics and API keys pages

**Files:**
- Create: `apps/web/src/app/(dashboard)/analytics/page.tsx`
- Create: `apps/web/src/app/(dashboard)/api-keys/page.tsx`

- [ ] **Step 1: Build analytics page**

Detailed analytics: date range picker, chart (clicks + revenue), geo breakdown (country table), device breakdown (pie chart), top links table with click-through to link detail.

- [ ] **Step 2: Build API keys page**

List API keys (name, created date, last used, status). Generate new key (show plaintext once, copy button). Revoke key. Usage stats (requests today / limit). API docs link.

- [ ] **Step 3: Test in browser, commit**

```bash
git add apps/web/src/
git commit -m "feat(web): add analytics and API keys management pages"
```

---

## Phase 4: Integration & Polish

### Task 19: Email integration

**Files:**
- Create: `apps/api/src/lib/resend.ts`
- Modify: `apps/api/src/modules/auth/auth.service.ts` (add welcome + password reset emails)
- Modify: `apps/api/src/modules/subscriptions/subscriptions.service.ts` (add payment receipt email)

- [ ] **Step 1: Implement resend.ts**

Resend client wrapper. Template functions: `sendWelcome(email, name)`, `sendPasswordReset(email, token)`, `sendPaymentReceipt(email, plan, amount)`, `sendSubscriptionConfirmation(email, plan)`.

- [ ] **Step 2: Wire into auth flow**

Send welcome email on register. Send password reset email with token link.

- [ ] **Step 3: Wire into subscription flow**

Send payment receipt and subscription confirmation on successful payment webhook.

- [ ] **Step 4: Add weekly commission digest worker**

Create `apps/api/src/workers/commission-digest.worker.ts` — BullMQ repeatable job (weekly, Sunday 9am). For Pro/Business users, compile weekly commission report and send via Resend. Add `sendWeeklyDigest(email, report)` template to resend.ts.

- [ ] **Step 5: Add user data export and account deletion API**

Add endpoints to auth module:
- GET `/api/auth/export` — generate JSON export of user's links, clicks (aggregated), commissions, settings.
- DELETE `/api/auth/account` — cascade delete all user data (links, clicks, commissions, configs, api_keys, subscriptions).

- [ ] **Step 6: Test, commit**

```bash
git add apps/api/src/lib/resend.ts apps/api/src/modules/auth/ apps/api/src/modules/subscriptions/
git commit -m "feat(api): integrate Resend for transactional emails"
```

---

### Task 20: Error tracking and observability

**Files:**
- Modify: `apps/api/src/index.ts` (add Sentry)
- Modify: `apps/web/next.config.ts` (add Sentry)

- [ ] **Step 1: Add Sentry to API**

Install `@sentry/node`. Initialize in server entry. Add error handler hook.

- [ ] **Step 2: Add Sentry to Web**

Install `@sentry/nextjs`. Configure via `sentry.client.config.ts` and `sentry.server.config.ts`.

- [ ] **Step 3: Commit**

```bash
git add apps/api/src/index.ts apps/web/
git commit -m "feat: add Sentry error tracking to API and web"
```

---

### Task 21: Data retention, backups, and Certbot

**Files:**
- Create: `apps/api/src/workers/data-retention.worker.ts`
- Modify: `docker-compose.prod.yml` (add Certbot service)
- Create: `scripts/backup.sh`

- [ ] **Step 1: Create data-retention worker**

BullMQ repeatable job (daily at 3am):
- Anonymize IP addresses in clicks older than 90 days (zero last octet).
- Aggregate and delete click detail rows older than 12 months (keep daily summary counts).

- [ ] **Step 2: Add Certbot service to docker-compose.prod.yml**

```yaml
  certbot:
    image: certbot/certbot
    container_name: autoaff-certbot
    volumes:
      - ./data/certbot/conf:/etc/letsencrypt
      - ./data/certbot/www:/var/www/certbot
    entrypoint: "/bin/sh -c 'trap exit TERM; while :; do certbot renew; sleep 12h & wait $${!}; done;'"
```

Add SSL location block to nginx config for ACME challenge.

- [ ] **Step 3: Create backup script**

`scripts/backup.sh` — pg_dump to `./data/backups/` with timestamp, retain last 7 daily backups. Add cron instruction in comments.

- [ ] **Step 4: Commit**

```bash
git add apps/api/src/workers/data-retention.worker.ts docker-compose.prod.yml scripts/backup.sh nginx/
git commit -m "feat: add data retention worker, Certbot SSL, and database backup script"
```

---

### Task 22: End-to-end smoke test

- [ ] **Step 1: Start all services**

```bash
cd /Users/duchieunguyen/Desktop/project/auto-aff
docker compose up -d
npm run db:push
npm run dev --workspace=apps/api &
npm run dev --workspace=apps/web &
```

- [ ] **Step 2: Test full flow in browser**

1. Open http://localhost:3000 — landing page renders correctly
2. Click "Bat dau mien phi" → register page → create account
3. Redirect to dashboard → see empty state
4. Go to Settings > Platforms → add Shopee affiliate ID
5. Use Quick Convert → paste Shopee link → get short link
6. Open short link in incognito → verify redirect works
7. Check dashboard → click count incremented
8. Go to Links page → see the created link
9. Go to Analytics → see chart data

- [ ] **Step 3: Fix any issues found**
- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "chore: fix integration issues from e2e smoke test"
```

---

## Summary

| Phase | Tasks | What it delivers |
|-------|-------|-----------------|
| 1. Foundation | 1-3 | Monorepo, Prisma schema, Docker Compose |
| 2. API Core | 4-11 | Auth, link conversion, redirect, analytics, commissions, payments |
| 3. Frontend | 12-18 | Landing page, dashboard, all management pages |
| 4. Integration | 19-22 | Email, data retention, backups, SSL, error tracking, e2e verification |

**Total: 22 tasks.** Each task is independently committable and testable.
