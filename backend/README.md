# Veloce Auto Spa Backend API

Express.js server for the Veloce Auto Spa booking system with Stripe payments, Clerk authentication, and PostgreSQL database (Neon).

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- PostgreSQL database (Neon setup)
- Clerk account with API keys
- Stripe account with test API keys

### Installation

```bash
# Install dependencies
pnpm install

# Generate Prisma client
pnpm run prisma:generate

# Set up environment variables
cp .env.example .env
# Edit .env with your actual credentials
```

For frontend setup, copy `frontend/.env.local.example` to `frontend/.env.local` and
fill in the Clerk publishable key plus API URL.

### Database Setup

```bash
# Push schema to database
pnpm run db:push

# Seed initial data (services, add-ons, availability)
pnpm run db:seed

# Open Prisma Studio to inspect data
pnpm run db:studio
```

### Development

```bash
# Start development server (with hot reload)
pnpm run dev
```

Server runs on `http://localhost:3001` by default.

### Build & Run

```bash
# Type check
pnpm run type-check

# Build for production
pnpm run build

# Start production server
pnpm start
```

## API Endpoints

### Services (Public)
- `GET /api/v1/services` — List all active services
- `GET /api/v1/services/:slug` — Get service details with pricing matrix
- `GET /api/v1/services/:slug/addons` — List available add-ons

### Availability (Public)
- `GET /api/v1/availability?date=YYYY-MM-DD` — Get available time slots for a date

### Bookings (Authenticated)
- `POST /api/v1/bookings` — Create booking + Stripe Checkout session
- `GET /api/v1/bookings` — List user's bookings
- `GET /api/v1/bookings/:id` — Get booking details
- `PATCH /api/v1/bookings/:id/cancel` — Cancel a booking

### Admin (Admin Only)
- `GET /api/v1/admin/bookings` — List all bookings with filters
- `PATCH /api/v1/admin/bookings/:id/status` — Update booking status
- `GET /api/v1/admin/analytics` — Get revenue metrics
- `POST /api/v1/admin/availability/block` — Block a date
- `DELETE /api/v1/admin/availability/block/:id` — Unblock a date

### Webhooks (Stripe)
- `POST /api/v1/webhooks/stripe` — Handle Stripe events
  - `checkout.session.completed` → Mark booking as CONFIRMED
  - `charge.refunded` → Mark booking as CANCELLED

## Environment Variables

```env
DATABASE_URL              # PostgreSQL connection string (Neon)
CLERK_SECRET_KEY         # Clerk authentication key
CLERK_ADMIN_EMAILS       # Comma-separated admin emails for immediate access
STRIPE_SECRET_KEY        # Stripe API key (test or live)
STRIPE_WEBHOOK_SECRET    # Stripe webhook signing secret
FRONTEND_URL             # Frontend URL for CORS and redirects
PORT                     # Server port (default: 3001)
NODE_ENV                 # Environment (development/production)
```

## Database Schema

See [prisma/schema.prisma](prisma/schema.prisma) for the complete data model:

- **User** — Clerk integration with role-based access
- **Service** — Detailing services (The Works, Interior Refresh, Express Wash)
- **AddOn** — Optional add-ons (Ceramic Coating, Pet Hair Removal, etc.)
- **Booking** — Customer bookings with pricing and status
- **BookingAddOn** — Join table for bookings + add-ons
- **AvailabilityRule** — Business hours and blocked dates

## Stripe Integration

### Test Mode Setup

1. Create a Stripe account at https://stripe.com
2. Go to **API Keys** section
3. Copy the **Secret Key** (starts with `sk_test_`)
4. Add to `.env` as `STRIPE_SECRET_KEY`

### Webhook Setup

1. In Stripe Dashboard, go to **Webhooks**
2. Add endpoint: `https://your-domain.com/api/v1/webhooks/stripe`
3. Select events: `checkout.session.completed`, `charge.refunded`, `charge.dispute.created`
4. Copy **Signing Secret** and add to `.env` as `STRIPE_WEBHOOK_SECRET`

For local testing:
```bash
stripe listen --forward-to localhost:3001/api/v1/webhooks/stripe
```

## Clerk Integration

### Setup

1. Create a Clerk application at https://clerk.com
2. Go to **API Keys**
3. Copy **Secret Key** and add to `.env` as `CLERK_SECRET_KEY`

### Features

- User authentication via Clerk (JWT tokens)
- Role-based access control (CUSTOMER / ADMIN)
- Automatic user creation on first booking

## Error Handling

All endpoints return consistent JSON responses:

### Success
```json
{
  "success": true,
  "data": { ... }
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": [ ... ] // Validation errors only
  }
}
```

## Development Notes

- **Pricing**: All prices stored as cents (e.g., $99.99 = 9999)
- **Vehicle multipliers**: Applied to base price (COUPE: 1.0, SEDAN: 1.1, SUV: 1.3, TRUCK: 1.5)
- **Tax**: Currently hardcoded at 8%; adjust in `routes/bookings.ts`
- **Availability**: Generated as 30-min intervals; adjust in `routes/availability.ts`
- **Bookings**: Default status is PENDING; marked CONFIRMED only after Stripe payment

## Troubleshooting

### "Database connection failed"
- Check `DATABASE_URL` in `.env`
- Ensure Neon instance is running
- Verify network connectivity

### "Clerk token verification failed"
- Ensure `CLERK_SECRET_KEY` is correct
- Check that Clerk frontend is configured correctly
- Verify JWT token format in Authorization header

### "Stripe webhook error"
- Use `stripe listen` for local testing
- Verify `STRIPE_WEBHOOK_SECRET` matches Stripe dashboard
- Check webhook endpoint URL in Stripe settings

## Future Extensions

- Add transactional email for booking confirmations, reminders, and refund notifications
- Introduce a shared rate-limit store such as Redis for horizontally scaled deployments
- Expand the dispatch model with technician assignment and route planning
- Add end-to-end tests for checkout, webhook confirmation, and admin workflows
