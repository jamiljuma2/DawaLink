# MedKenya — medicine availability and healthcare referral

Next.js App Router foundation for a cross-facility medicine discovery and referral service. It keeps public discovery separate from facility inventory, requires verified facilities for public results, records inventory events, and supports all 47 Kenyan counties.

## Run locally

1. Install Node.js 20.9+ and PostgreSQL 15+ with PostGIS enabled.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`, `DIRECT_URL`, and a random `NEXTAUTH_SECRET`.
3. Run `npm install`, `npx prisma generate`, then `npx prisma db push` for local development.
4. Run `npm run dev` and open `http://localhost:3000`.

No real facilities or medicine catalog data are seeded. A national administrator must approve facility applications and create/approve catalog entries before the public search can report results. Do not load unverified clinical catalog content.

## Main routes

- `/` public landing page; `/search?q=...&county=...` discovery results; `/facilities` approved facility directory.
- `/register`, `/login`; `/facility/dashboard`, `/facility/inventory`, `/facility/register`.
- `GET /api/search?q=...`
- `GET/POST /api/inventory`, `POST /api/facilities`, `/api/auth/{register,login,logout}`.

## Security and pilot readiness

This repository is an initial pilot foundation, not yet suitable for production handling of real users. Before a live pilot: replace the demo SHA-256 password storage with Argon2id/bcrypt; add email verification, password reset, rate limiting, CSRF/origin checks, admin provisioning and MFA; enforce inventory reads/writes through transactions and row-level policies; finish catalog/admin management and discrepancy review; add location distance queries using PostGIS; validate timestamps and expiry; configure backups, monitoring, notification delivery, legal/privacy review, and security assessment. Keep admin role assignment out of public registration. Use a managed PostgreSQL provider with PostGIS and separate production credentials.

## Deployment

Deploy the Next.js app to Vercel and PostgreSQL/PostGIS to a managed provider. Configure environment variables from `.env.example`; run `npx prisma migrate deploy` in the release step after creating checked-in migrations. Set `NEXTAUTH_URL` to the canonical HTTPS URL and use a unique secret. Add a GitHub deployment workflow only after CI and environment protection are configured. Storage, Resend email, and map tiles are not yet integrated; optional keys in the example are reserved for these services.

## Data notes

Availability is a facility report, never a guarantee. Missing inventory rows do not mean out of stock. The results label low stock using a facility configured threshold and show the update time. The present public query ranks by freshness, but distance filtering and a map are not implemented yet.
