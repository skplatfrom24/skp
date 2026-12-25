# SKP

**Connect · Share · Grow**

SKP is a mobile-first social platform project built with Next.js and TypeScript. This repository is being developed in stages; the current version is a responsive Home-feed UI demo, not a complete social network.

## Current status

- Responsive Home screen inspired by the supplied reference image
- Creator stories, promotional banner, community post and sponsored card
- Interactive demo composer and reaction state (held in page memory only)
- Shopping, Gaming, Reels, messaging, notifications and account actions are clearly marked as previews

The current feed and interactions are not connected to a database. Authentication, PostgreSQL, financial ledgers, calls, messaging, KYC, storage, admin controls and production integrations have not been implemented yet. Do not use this demo to accept payments, store personal information or process creator earnings.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To verify a production build:

```bash
npm run lint
npm run build
```

## Project direction

The planned architecture is Next.js App Router + TypeScript, PostgreSQL with Prisma, server-side authorization and validated APIs. Sensitive values belong in server-only environment variables and must never be committed. Payment, messaging, WebRTC, streaming, push, and object-storage integrations require credentials and deployment configuration; saving an API key alone does not provide those services.

No admin account or default credentials are included. A secure, environment-configured admin bootstrap must be implemented before an admin panel is enabled.
