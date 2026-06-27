# Veloce Auto Spa

Portfolio-ready full-stack booking platform for a premium mobile auto detailing business. The app combines a marketing site, authenticated customer booking flow, Stripe checkout, and an admin operations dashboard.

## Stack

- Frontend: Next.js 16, React 19, Tailwind CSS, Clerk
- Backend: Express, Prisma, PostgreSQL, Stripe
- Monorepo: `pnpm` workspaces
- Shared contracts: `packages/shared`

## Architecture

- `frontend/`: customer-facing site, booking wizard, dashboard, and admin UI
- `backend/`: REST API, booking orchestration, Stripe webhook handling, and admin endpoints
- `packages/shared/`: shared TypeScript contracts and pricing configuration

Core flow:

1. Customer signs in with Clerk.
2. Frontend fetches services and availability from the API.
3. Booking creation is validated server-side and persisted through Prisma.
4. Stripe Checkout collects payment.
5. Stripe webhook marks the booking as confirmed.

## Demo Highlights

- Multi-step booking wizard with dynamic pricing
- Shared pricing/contracts across frontend and backend
- Role-gated admin dashboard
- Stripe-backed payment flow with webhook confirmation

## Screenshots

- Landing page: [frontend/public/stitch/screenshots/mobile-flow.png](/home/balwan/Myprojects/Webprojects/veloce-auto-spa/frontend/public/stitch/screenshots/mobile-flow.png)
- Booking flow: [frontend/public/stitch/screenshots/step-3-datetime.png](/home/balwan/Myprojects/Webprojects/veloce-auto-spa/frontend/public/stitch/screenshots/step-3-datetime.png)
- Admin dashboard: [frontend/public/stitch/screenshots/admin-dashboard.png](/home/balwan/Myprojects/Webprojects/veloce-auto-spa/frontend/public/stitch/screenshots/admin-dashboard.png)

## Architecture Decisions

- Monorepo layout: `frontend`, `backend`, and `packages/shared` keep UI, API, and shared contracts separate without adding heavy workspace tooling.
- Shared contracts first: pricing, DTOs, and response shapes live in `packages/shared` to reduce frontend/backend drift.
- Thin routes, heavier services: the backend pushes booking, catalog, availability, and admin logic into service modules so business rules are testable.
- Webhook-confirmed payments: bookings are created before checkout and only considered confirmed after Stripe webhook synchronization.

## Local Setup

### Prerequisites

- Node.js 18+
- `pnpm`
- PostgreSQL database
- Clerk application
- Stripe test account

### Install

```bash
pnpm install
```

### Environment Variables

`backend/.env`

```env
DATABASE_URL=
CLERK_SECRET_KEY=
CLERK_PUBLISHABLE_KEY=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
FRONTEND_URL=http://localhost:3000
PORT=3001
```

`frontend/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
```

### Run

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

### Quality Checks

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## Demo Roles

- Customer: any Clerk user can browse, book, and view their own appointments
- Admin: sign in with an email listed in `CLERK_ADMIN_EMAILS`, or use the same email as a seeded admin row so the account links on first sign-in

## Demo Workflow For Reviewers

1. Run `pnpm db:seed` to load services, add-ons, and availability rules.
2. Start the stack with `pnpm dev`.
3. Create a Clerk user through the sign-up flow.
4. If you want the seeded admin or seeded customer history, sign up with the same email configured in `SEED_ADMIN_EMAIL`, `SEED_CUSTOMER_ONE_EMAIL`, or `SEED_CUSTOMER_TWO_EMAIL`.
5. Book an appointment through `/booking`.
6. Use an email listed in `CLERK_ADMIN_EMAILS` to review `/admin`.
7. Use Stripe test mode plus the local webhook forwarder to observe confirmation state changes.

## Repository Notes

- This project is intentionally structured as a small monorepo to keep contracts shared and drift visible.
- Stripe runs in test mode for local evaluation and reviewer walkthroughs.
- Local environment files are intentionally untracked; use the example env files when sharing or onboarding.

## Tradeoffs

- Availability currently uses slot-based scheduling rather than a full dispatch/calendar engine.
- Booking confirmation depends on Stripe webhook completion instead of instant optimistic confirmation.
- Admin reporting is intentionally focused on booking operations rather than long-range business intelligence.

## With More Time

- Expand the schedule calendar views and customer management tooling.
- Add authenticated integration tests around webhooks, booking ownership, and admin actions.
- Expand the customer dashboard with invoice download, rescheduling, and refund-aware UX.
- Replace the local in-memory rate limiter with a shared production store such as Redis.
