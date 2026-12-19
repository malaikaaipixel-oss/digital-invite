# Digital Invite

A modern invitation management micro-app for birthdays and weddings.

## Problem

Planning events means juggling guest lists, invitation design, delivery tracking, and RSVP collection across multiple tools. Digital Invite consolidates the entire invitation workflow into one streamlined application.

## Features

- **Host registration and login** with email confirmation
- **Six invitation templates** — three birthday (Confetti, Minimal, Retro) and three wedding (Elegant, Garden, Modern), each with light and dark palettes
- **Invitation creation wizard** with live preview
- **Guest management** — add, edit, and remove guests per event
- **Secure invitation links** — AES-256-GCM encrypted, SHA-256 hashed, unique per guest
- **Opening tracking** — records when and how often each guest views their invitation
- **RSVP responses** — yes, no, and pending states with change capability
- **Wedding sub-events** — independent RSVP for ceremony, reception, and other functions
- **Organiser dashboard** — event statistics, guest tables, delivery status
- **Email delivery** with Resend integration, delivery status tracking, and retry on failure
- **Realtime updates** via Supabase Realtime

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS 3 with CSS custom properties |
| Database | Supabase (PostgreSQL) with custom schema |
| Authentication | Supabase Auth with email confirmation |
| Email | Resend |
| Validation | Zod |
| Testing | Vitest (107 unit tests), Playwright (E2E) |
| Encryption | AES-256-GCM for invitation tokens |

## How to Run Locally

### Prerequisites

- Node.js 18 or later
- A Supabase project with the `digital_invite` schema applied and exposed
- A Resend account (optional — email features degrade gracefully without it)

### Setup

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Create `.env.local` with the following variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
   SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   INVITATION_TOKEN_ENCRYPTION_KEY=<64-hex-char-key>
   RESEND_API_KEY=<your-resend-key>
   EMAIL_FROM=<verified-sender-address>
   ```
4. Start the development server:
   ```
   npm run dev
   ```
5. Open http://localhost:3000

### Running Tests

```
npm test          # Unit tests (Vitest)
npm run lint      # ESLint
npx tsc --noEmit  # TypeScript check
npm run build     # Production build (do not run while dev server is active)
```

## Test Results

| Check | Result |
|-------|--------|
| TypeScript | Clean (zero errors) |
| ESLint | No warnings or errors |
| Unit tests | 107 passed, 0 failed |
| Production build | Successful |

## Demonstration Sequence

1. **Homepage** — visit http://localhost:3000. The landing page explains the app and offers sign-up and sign-in.
2. **Registration** — click "Get Started", enter name, email, and password. If email confirmation is enabled, a "Check your email" screen appears.
3. **Login** — sign in with confirmed credentials. If email is unconfirmed, a "Resend confirmation email" option is shown.
4. **Dashboard** — the main workspace shows event statistics (Events, Guests, RSVPs Yes, Opened) and a list of created invitations.
5. **Create Invitation** — click "New Invitation":
   - Step 1: Choose Birthday or Wedding, select a template, pick light or dark palette.
   - Step 2: Enter event title, message, date, time, and venue.
   - Step 3 (wedding only): Add sub-events (Ceremony, Reception, etc.) with independent dates and venues.
   - Final step: Preview the rendered invitation card, then create.
6. **Guest Management** — expand an event card on the dashboard, add guests by name and email, copy individual invite links.
7. **Public Invitation Page** — open an invite link to view the rendered invitation card, host name, and RSVP buttons (Accept / Decline).
8. **Wedding Sub-Event RSVP** — for wedding invitations, the guest can RSVP independently for each sub-event.
9. **Email Delivery** — click the send icon on an event to email all pending guests. Failed deliveries show a retry button.
10. **Statistics** — the dashboard and event cards show live counts for guests, RSVPs, opens, and delivery status.

## Known Limitations

### Supabase PostgREST Schema Configuration (Active Blocker)

The application uses a custom PostgreSQL schema (`digital_invite`) to isolate its tables from the shared Supabase project. The Supabase Dashboard shows `digital_invite` in the Exposed Schemas setting, but the live PostgREST API has not yet loaded this configuration. PostgREST currently returns HTTP 406 (PGRST106: "Invalid schema: digital_invite").

**Impact:** All database read/write operations are blocked until PostgREST recognises the schema. This affects event creation, guest management, invitation delivery, opening tracking, RSVP submission, and dashboard data loading.

**Resolution:** A Supabase project restart or Support-assisted PostgREST configuration reload will resolve this. The application code requires zero changes — it is already configured correctly.

### Email Delivery

The Resend email integration is fully implemented, but the sender address (`EMAIL_FROM`) requires a verified sending domain. Without domain verification, email delivery attempts will fail gracefully — the failure is recorded in the database, shown as "failed" in the dashboard, and a retry button is available.

## Project Structure

```
src/
  app/
    (app)/          — Authenticated pages (dashboard, create)
    (auth)/         — Login and registration
    api/            — API routes (events, guests, invitations, RSVP)
    invite/[token]/ — Public invitation page
  components/
    invitations/    — Six template renderers and template registry
    ui/             — Shared UI components
  lib/
    supabase/       — Client, server, and middleware Supabase configuration
    auth/           — Safe redirect validation
    validation/     — Zod schemas
    tokens.ts       — AES-256-GCM encryption and SHA-256 hashing
    email.ts        — Resend email integration
  types/            — TypeScript type definitions
```
