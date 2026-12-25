# SKP

**Connect · Share · Grow**

SKP is a mobile-first social platform project built with Next.js and TypeScript. This repository is being developed in stages; the current version is a responsive Home-feed UI demo, not a complete social network.

## Repository audit and implementation status

| Area | Status |
| --- | --- |
| Home page | Responsive reference-inspired design is preserved. Feed content is sample-only; unsupported controls are disabled rather than returning pretend success. Banner signup and Profile navigation open real routes. |
| Signup / login / logout | API routes and UI are implemented with male/female account type, normalized unique identifiers, scrypt password hashes, secure HTTP-only sessions and request rate limits. |
| Password reset | One-time hashed reset tokens and Resend email delivery integration are implemented. Requires `RESEND_API_KEY`, `EMAIL_FROM` and `APP_BASE_URL`. |
| Profile | Authenticated profile read/update is implemented for name, country and bio. Gender/account type is immutable through profile updates. |
| Database | PostgreSQL Prisma schema and initial auth migration are present. A real `DATABASE_URL` is required before registration/login can run. |
| KYC, wallets, coins, payments, calls, chat, gifts, feed persistence, notifications, reels, shopping, gaming, admin, storage and live services | Not implemented yet. No admin route or default credentials exist. |

Home feed content is not database-backed yet. Disabled post, reaction, message, notification, shopping, gaming and reels controls become usable only when their backend phases are implemented. Do not use the sample content for real user content, payments or earnings.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run db:generate
npm run db:deploy
npm run dev
```

Set `DATABASE_URL` in a local `.env` file using `.env.example` as a guide before applying migrations. Never commit `.env` values. Configure a Resend API key and a verified sender before enabling password-reset email. Open [http://localhost:3000](http://localhost:3000). To verify a production build:

```bash
npm run lint
npm run build
```

Secrets belong in server-only environment variables and must never be committed. Payment, messaging, WebRTC, streaming, push and object-storage services need their real provider integrations and credentials; saving an API key alone does not provide those services. No admin account or default credentials are included.
