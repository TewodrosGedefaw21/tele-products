# Tele Products — Referral & Product Investment Dashboard

> **Connect. Grow. Explore.**

**Tele Products** is a modern, responsive fintech web application with Telegram integration, user onboarding, dual-tier account verification, product node purchases, interactive telemetry simulation, multi-bucket wallet management, referral rewards, and a comprehensive role-based administrative console.

---

## 🌟 Key Highlights & Architecture

- **Professional Fintech Aesthetic:** Dark navy (`#070b14` / `#0a1122`) and white design with subtle emerald accents (`#10b981`), rounded cards, smooth micro-interactions, responsive desktop sidebar, and mobile navigation bar.
- **Unified Branding:** Distinctive **TP** monogram logo with the official tagline *Connect. Grow. Explore.*
- **Two-Tier Account Verification:**
  - `PARTIALLY_APPROVED`: New registrants can explore the catalog, view dashboards, and share referrals, but real-money product purchases and withdrawals are strictly restricted with a prominent Telegram verification action.
  - `FULLY_APPROVED`: Granted by administrators via the admin console after identity confirmation.
- **Multi-Bucket Wallet System:**
  - **Available Balance:** Real, withdrawable cash used for node purchases or cashouts.
  - **Promotional Bonus Balance:** Isolated promotional credits (100 ETB signup bonus + 50 ETB per referral) that cannot be directly withdrawn as cash.
  - **Product Earnings Balance:** Cumulative simulated returns generated from active telecommunication nodes.
- **Configurable Daily Earnings Simulation Engine:**
  - Calculates daily returns from allocated node values: `purchase_price * (projected_daily_rate / 100)`.
  - Enforces database-level daily uniqueness constraints (`unique_purchase_earning_per_day`) to strictly prevent duplicate calculations.
  - Handles node cycle expiration automatically.
- **Referral Rewards Network:**
  - Unique referral codes (`TP-USERNAME-XXX`) and shareable links (`/register?ref=CODE`).
  - One-click Share to Telegram integration.
  - Transparent 4-stage referral lifecycle: `Registered` ➔ `Pending review` ➔ `Approved` ➔ `Qualified`.
  - Server-side relational validation preventing self-referrals and duplicate bot registrations.
- **Transparent Withdrawals:**
  - Strictly enforced minimum withdrawal threshold of **2,000 ETB**.
  - Transparent fee calculation (2.5%) and net payout breakdown.
  - Withdrawal eligibility is independent of recruitment (never conditioned on inviting others).
  - Admin review workflow with automatic ledger refunds upon request rejection.
- **Comprehensive Admin Panel:**
  - User management (search, profile review, approval status toggle, suspension with audit reasons, promotional balance adjustments).
  - Product catalog management (create, edit prices, set durations, adjust projected rates, pause/resume).
  - Withdrawal request processing and approval.
  - Referral tree auditing.
  - Dynamic platform settings (Telegram admin username, bonuses, minimum thresholds).
  - Immutable admin action audit trail (`admin_actions`).
- **Telegram Concierge Integration:**
  - Configurable dynamic Telegram username (`TELE_PRODUCTS_ADMIN`), never hardcoded across components.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | [Next.js](https://nextjs.org/) (App Router, React 18), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/), [Lucide React](https://lucide.dev/) |
| **Backend** | Next.js Server Components, API Route Handlers, Node.js HTTP |
| **Database** | [PostgreSQL 17](https://www.postgresql.org/) with connection pooling via `pg` |
| **Security & Auth** | Salted `bcryptjs` password hashing, signed HTTP-only `jsonwebtoken` sessions, parameterized SQL queries |

---

## 🗄️ Relational Database Schema

The database schema (`schema.sql`) implements 15 relational tables with foreign keys, checks, and performance indexes:

- `users`: Core credentials, roles (`user`, `admin`), approval status, and suspension logs.
- `user_profiles`: Avatar, bio, and social metadata.
- `referral_codes`: Unique referral tokens and usage counters.
- `referral_relationships`: Many-to-one inviter/invitee links, lifecycle states, and fraud tracking.
- `wallets`: Multi-bucket balance storage (`available_balance`, `promotional_balance`, `product_earnings_balance`, `active_products_invested`).
- `wallet_transactions`: Double-entry transaction ledger with audit reference IDs.
- `promotional_rewards`: Promotional bonus credits and policy rules applied.
- `products`: Telecommunication node catalog (price, duration, projected daily rate, risk classification).
- `product_purchases`: Active and completed user product allocations.
- `simulated_earnings`: Daily simulated returns ledger with uniqueness constraints.
- `withdrawals`: Payout requests, payment channel details, fees, and rejection reasons.
- `admin_users`: Admin role permissions.
- `admin_actions`: Immutable audit log of administrative decisions.
- `notifications`: User notification queue with unread indicators.
- `platform_settings`: Dynamic key-value configuration.

---

## 🚀 Quickstart & Installation

### Prerequisites
- Node.js 18+ (tested on Node v22)
- PostgreSQL 14+

### 1. Clone & Install Dependencies
```bash
git clone <repository_url> tele-products
cd tele-products
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Review the values:
```env
DATABASE_URL="postgresql://postgres@localhost:5432/tele_products?host=/tmp"
PGHOST="/tmp"
PGUSER="postgres"
PGDATABASE="tele_products"
PGPORT="5432"
JWT_SECRET="your-secure-production-jwt-key"
NEXT_PUBLIC_APP_NAME="Tele Products"
NEXT_PUBLIC_APP_TAGLINE="Connect. Grow. Explore."
TELEGRAM_ADMIN_USERNAME="TELE_PRODUCTS_ADMIN"
NODE_ENV="development"
```

### 3. Initialize & Seed Database
```bash
# Apply schema
psql -h /tmp -U postgres -d tele_products -f schema.sql

# Seed initial demo accounts, catalog, and metrics
npm run seed
```

### 4. Build & Start Application
```bash
# Production Build
npm run build

# Start Production Server
npm run start
# Server starts on http://localhost:3000
```

---

## 🔑 Demo Accounts & Credentials

| Role | Username | Password | Status | Features Available |
|---|---|---|---|---|
| **Super Admin** | `admin` | `Admin@12345` | `FULLY_APPROVED` | Full access to Admin Console, simulation engine, user approvals, catalog editor, and settings. |
| **Approved User** | `abebe` | `User@12345` | `FULLY_APPROVED` | 3,750+ ETB available balance, active node portfolio, earnings chart history, withdrawals enabled. |
| **Partial User** | `almaz` | `User@12345` | `PARTIALLY_APPROVED` | 100 ETB promotional bonus, referred by Abebe, Telegram verification banner enabled. |
| **New User** | `chala` | `User@12345` | `PARTIALLY_APPROVED` | Fresh account exploring referral rewards and product marketplace. |

*Note: The login page includes a **One-Click Instant Demo Fill** widget to test each role instantly.*

---

## 🧪 Automated End-to-End Test Suite

An automated test suite (`scripts/test-e2e.mjs`) validates all 15 operational flows:
```bash
node scripts/test-e2e.mjs
```

### Test Coverage:
1. Public landing page render & branding check.
2. Products catalog endpoint.
3. User registration with auto-populated referral code.
4. Promotional bonus wallet isolation (100 ETB promo, 0 ETB cash).
5. Partial approval purchase restriction gate (HTTP 403).
6. Admin authentication & RBAC.
7. Admin metrics aggregation.
8. Admin user status update (`PARTIALLY_APPROVED` ➔ `FULLY_APPROVED`).
9. Approved user dashboard & 7-day earnings chart.
10. Product purchase transaction & wallet debiting.
11. User portfolio node tracking & progress bar calculation.
12. Daily simulation engine execution & duplicate calculation prevention.
13. Withdrawal minimum threshold check (rejects < 2,000 ETB).
14. Admin withdrawal rejection with automatic ledger refund.
15. Dynamic platform configuration update.

---

## 🚢 Deployment Guide

### Deploying to Vercel
1. Set the root directory and select Next.js framework.
2. Supply environment variables (`DATABASE_URL`, `JWT_SECRET`, `TELEGRAM_ADMIN_USERNAME`).
3. Set build command to `npm run build` and output to `.next`.

### Deploying with Docker
```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/server.mjs ./server.mjs
EXPOSE 3000
CMD ["node", "server.mjs"]
```

---

## 📄 License & Compliance

Built for **Tele Products** — *Connect. Grow. Explore.*  
All product returns and daily yields are simulated metrics for platform demonstration purposes.
