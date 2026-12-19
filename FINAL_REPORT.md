# Digital Invite — Final Implementation Report

## 1. Summary of All Changes Made

### Removed (competition platform artifacts)
- `src/lib/store.ts` — LocalStorage-based competition store (deleted)
- `src/app/competition/[id]/page.tsx` — Competition public page (directory deleted)
- `src/__tests__/store.test.ts` — Old competition store tests (deleted)
- Old test files (`validation.test.ts`, `templates.test.ts`, `auto-shrink.test.ts`) — replaced with new versions
- All competition-related text ("competition invitations", "arena", "circuit", "trophy", "neon") removed from UI

### Added (new files)
- **Supabase integration**: `src/lib/supabase/client.ts`, `server.ts`, `middleware.ts`
- **Token system**: `src/lib/tokens.ts` (generate, hash, encrypt, decrypt)
- **Email delivery**: `src/lib/email.ts` (Resend integration with HTML escaping)
- **Validation schemas**: `src/lib/validation/schemas.ts` (Zod: event, subEvent, guest, rsvp, login, register)
- **Database types**: `src/types/database.ts` (EventType, RsvpStatus, DeliveryStatus, CardPalette, etc.)
- **Templates**: `src/components/invitations/templates.ts` (6 templates with birthday/wedding categories)
- **Invitation card**: `src/components/invitations/InvitationCard.tsx` (6 renderers)
- **API routes** (11 total):
  - `api/events` — GET (list), POST (create)
  - `api/events/[eventId]` — GET, PUT, DELETE
  - `api/events/[eventId]/sub-events` — POST
  - `api/events/[eventId]/guests` — GET, POST
  - `api/events/[eventId]/guests/[guestId]` — PUT, DELETE
  - `api/events/[eventId]/guests/[guestId]/invite-link` — GET
  - `api/events/[eventId]/send` — POST (email dispatch)
  - `api/invite/[token]` — GET (public, records opens)
  - `api/invite/[token]/rsvp` — POST (public)
  - `api/auth/callback` — GET (email confirmation)
- **Migration**: `supabase/migrations/20261218000001_initial_schema.sql`
- **Tests**: 6 unit test files (77 tests), 5 E2E test files (Playwright)

### Modified
- `src/middleware.ts` — Cookie-based auth replaced with Supabase session
- `src/app/layout.tsx` — Updated metadata
- `src/app/page.tsx` — Birthday/wedding landing copy
- `src/app/(app)/layout.tsx` — Supabase `signOut()`
- `src/app/(auth)/login/page.tsx` — `signInWithPassword()`
- `src/app/(auth)/register/page.tsx` — `signUp()` + profile creation
- `src/app/(app)/dashboard/page.tsx` — Full rewrite: event cards, stats, guest management
- `src/app/(app)/create/page.tsx` — Full rewrite: type picker, template browser, sub-events, preview
- `src/app/invite/[token]/page.tsx` — Public invitation with RSVP
- `src/components/invitations/CardProps.ts` — Added `eventType`, `hostName`, `subEvents`
- `src/components/invitations/TemplateCard.tsx` — Category label
- `src/components/invitations/index.ts` — Export `getTemplatesByCategory`

---

## 2. Database Schema Diagram

```
digital_invite schema (in shared TicketWala project)

auth.users (existing)
  │
  └──< host_profiles (1:1, PK = auth.users.id)
        │
        └──< events (host_id FK)
              │
              ├──< sub_events (event_id FK)
              │     │
              │     └──< sub_event_rsvps (sub_event_id FK)
              │              ↑
              └──< guests (event_id FK)
                    │
                    ├──< sub_event_rsvps (guest_id FK)
                    ├──< invitation_opens (guest_id FK)
                    └──< delivery_attempts (guest_id FK)
```

**Tables**: host_profiles, events, sub_events, guests, sub_event_rsvps, invitation_opens, delivery_attempts
**Enums**: event_type, rsvp_status, delivery_status, contact_type, card_palette
**Indexes**: 9 (all FK columns + token_hash unique)
**Triggers**: 4 (updated_at on host_profiles, events, guests, sub_event_rsvps)

---

## 3. API Route Inventory

| Route | Methods | Auth | Schema Validated |
|-------|---------|------|-----------------|
| `/api/events` | GET, POST | Supabase session | eventSchema (POST) |
| `/api/events/[eventId]` | GET, PUT, DELETE | Supabase session + ownership | eventSchema (PUT) |
| `/api/events/[eventId]/sub-events` | POST | Supabase session + ownership | subEventSchema |
| `/api/events/[eventId]/guests` | GET, POST | Supabase session + ownership | guestSchema (POST) |
| `/api/events/[eventId]/guests/[guestId]` | PUT, DELETE | Supabase session + ownership | guestSchema (PUT) |
| `/api/events/[eventId]/guests/[guestId]/invite-link` | GET | Supabase session + ownership | — |
| `/api/events/[eventId]/send` | POST | Supabase session + ownership | — |
| `/api/invite/[token]` | GET | Public (service_role) | token length check |
| `/api/invite/[token]/rsvp` | POST | Public (service_role) | status enum + sub-event ownership |
| `/api/auth/callback` | GET | — | safe-redirect validation |

---

## 4. Authentication Flow

1. **Register**: User submits name + email + password → `supabase.auth.signUp()` → Supabase sends confirmation email → User clicks link → hits `/api/auth/callback` → `exchangeCodeForSession()` → redirect to `/dashboard`
2. **Login**: User submits email + password → `supabase.auth.signInWithPassword()` → redirect to `/dashboard`
3. **Session**: Middleware (`updateSession`) refreshes the Supabase session cookie on every protected route hit. Protected paths: `/dashboard`, `/create`. Auth paths (`/login`, `/register`) redirect authenticated users to dashboard.
4. **Logout**: `supabase.auth.signOut()` from app layout
5. **Profile**: Created on-demand at first event creation (not via auth trigger, to avoid TicketWala contamination)

---

## 5. Token Security Design

```
generateToken()     → 32 random bytes → 64-char hex string (raw token)
hashToken(raw)      → SHA-256(raw) → 64-char hex hash (stored in DB for lookup)
encryptToken(raw)   → AES-256-GCM(raw, key, random_iv) → base64url (stored in DB for retrieval)
decryptToken(cipher) → AES-256-GCM decrypt → raw token
```

- **Invite URL**: `/invite/{raw_token}` — 64 hex chars, 2^256 entropy
- **DB stores**: `token_hash` (for indexed lookup) + `token_encrypted` (for host's "copy link" feature)
- **Encryption key**: `INVITATION_TOKEN_ENCRYPTION_KEY` env var, 32-byte hex, server-only
- **Raw token never stored in plaintext** in the database
- **Unique constraint** on `token_hash` prevents collisions

---

## 6. Invitation Templates

| ID | Name | Category | Palette Support |
|----|------|----------|----------------|
| `confetti` | Confetti Burst | Birthday | light, dark |
| `minimal` | Clean & Simple | Birthday | light, dark |
| `retro` | Retro Pop | Birthday | light, dark |
| `elegant` | Elegant Script | Wedding | light, dark |
| `garden` | Garden Party | Wedding | light, dark |
| `modern` | Modern Minimal | Wedding | light, dark |

Each template renders via its own React component in `InvitationCard.tsx`, with birthday/wedding-specific copy and styling.

---

## 7. RSVP Mechanism

**Birthday events**: Single yes/no RSVP per guest. Status stored on `guests.rsvp_status`.

**Wedding events**: Overall RSVP + per-sub-event independent RSVPs.
- Overall status → `guests.rsvp_status`
- Per-sub-event status → `sub_event_rsvps` table (unique constraint on `guest_id + sub_event_id`, upsert on re-submit)
- Sub-event ownership verified before upsert (sub-event must belong to the guest's event)
- Guests can change their response at any time

**Public endpoint** (`/api/invite/[token]/rsvp`): Uses `service_role` client (bypasses RLS). Token hash lookup authenticates the guest. No Supabase user session required.

---

## 8. Email Delivery

- **Provider**: Resend (`resend` npm package)
- **Lazy init**: Client created on first send, not at module load (prevents build failures)
- **HTML template**: Responsive inline-styled email with event details and CTA button
- **XSS prevention**: All user-controlled values (`eventTitle`, `guestName`, `hostName`, `venue`, `date`, `time`) are HTML-escaped before interpolation
- **Delivery tracking**: Each attempt logged in `delivery_attempts` table with status/error/provider_message_id
- **Guest status updates**: `delivery_status` transitions: pending → sending → sent/failed
- **Retry support**: Dashboard "retry" button re-sends to failed/pending guests
- **Batch send**: `POST /api/events/[eventId]/send` with optional `guestIds` array; defaults to all pending/failed

---

## 9. Security Audit

### Fixed during audit

| Severity | Issue | Location | Fix |
|----------|-------|----------|-----|
| **HIGH** | XSS in email template — user-controlled values interpolated into HTML without escaping | `src/lib/email.ts` | Added `escapeHtml()` function; all 6 user values now escaped before HTML interpolation |
| **MEDIUM** | Open redirect in auth callback — `redirect` query param used unsanitized in `NextResponse.redirect()` | `src/app/api/auth/callback/route.ts` | Now uses `validateRedirectPath()` from `safe-redirect.ts` (rejects `//`, `javascript:`, cross-origin) |

### Design strengths

| Area | Detail |
|------|--------|
| Schema isolation | All objects in `digital_invite` schema; no TicketWala tables touched |
| RLS | Enabled on all 7 tables; policies enforce `auth.uid() = host_id` ownership chain |
| Anon lockout | `anon` role has schema USAGE only — no table grants, no direct data access |
| Token entropy | 32 random bytes (2^256); brute-force infeasible |
| Token storage | Hash for lookup, AES-256-GCM for retrieval; raw token never in DB |
| Input validation | Zod schemas on all mutating endpoints; DB-level CHECK constraints as backup |
| Auth verification | Every protected route calls `supabase.auth.getUser()` (server-side, not just JWT) |
| Ownership checks | All event/guest operations verify `host_id = user.id` before proceeding |
| Public route scoping | Invite/RSVP routes use `service_role` but only expose necessary guest/event fields |
| Cookie security | Supabase SSR library handles `HttpOnly`, `Secure`, `SameSite` attributes |
| Middleware | Redirect loop prevention (auth paths redirect away if logged in) |
| Safe redirect | `validateRedirectPath` rejects protocol-relative URLs, `javascript:` schemes, cross-origin targets |

### Remaining low-severity items

| Severity | Issue | Mitigation |
|----------|-------|------------|
| LOW | No rate limiting on public invite/RSVP endpoints | Token entropy makes brute-force infeasible; deploy behind Vercel/Cloudflare rate limiting |
| LOW | Token format not validated (hex-only check) | Non-hex tokens hash to no-match; benign |
| LOW | No CSRF token on RSVP endpoint | Public API, low-impact action (yes/no), token serves as proof of invitation |
| INFO | `anon` has schema USAGE grant | No table grants exist; only matters if RPCs are added later |

---

## 10. Content Limits Compliance

| Field | Spec Limit | Zod Schema | DB CHECK | Match |
|-------|-----------|------------|----------|-------|
| Guest name | 40 chars | `.max(40)` | `char_length(name) <= 40` | Yes |
| Event title | 50 chars | `.max(50)` | `char_length(title) <= 50` | Yes |
| Message | 280 chars | `.max(280)` | `char_length(message) <= 280` | Yes |
| Venue | 80 chars | `.max(80)` | `char_length(venue) <= 80` | Yes |
| Host name | 40 chars | `.max(40)` (register) | — | Yes |

Double enforcement: frontend Zod validation + database CHECK constraints.

---

## 11. Test Results

### Unit tests (Vitest)

| File | Tests | Status |
|------|-------|--------|
| `validation.test.ts` | 35 | PASS |
| `templates.test.ts` | 13 | PASS |
| `tokens.test.ts` | 9 | PASS |
| `safe-redirect.test.ts` | 10 | PASS |
| `database-types.test.ts` | 7 | PASS |
| `auto-shrink.test.ts` | 3 | PASS |
| **Total** | **77** | **ALL PASS** |

### E2E tests (Playwright — written, not yet executed)

| File | Coverage |
|------|----------|
| `landing.spec.ts` | Landing page content, navigation, responsive |
| `auth.spec.ts` | Login/register forms, validation, redirect |
| `responsive.spec.ts` | Mobile/tablet/desktop breakpoints |
| `security.spec.ts` | Protected route redirect, XSS prevention |
| `invite.spec.ts` | Public invitation load, RSVP flow |

E2E tests require a running dev server with Supabase credentials. Not yet executed.

---

## 12. Build Verification

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | PASS — 0 errors |
| `npx next lint` | PASS — 0 warnings, 0 errors |
| `npx vitest run` | PASS — 77/77 tests |
| `npx next build` | PASS — all routes compiled |

### Production route manifest (no competition routes)
```
○ /                        (static)
○ /login                   (static)
○ /register                (static)
○ /create                  (static)
○ /dashboard               (static)
ƒ /invite/[token]          (dynamic)
ƒ /api/auth/callback
ƒ /api/events
ƒ /api/events/[eventId]
ƒ /api/events/[eventId]/sub-events
ƒ /api/events/[eventId]/guests
ƒ /api/events/[eventId]/guests/[guestId]
ƒ /api/events/[eventId]/guests/[guestId]/invite-link
ƒ /api/events/[eventId]/send
ƒ /api/invite/[token]
ƒ /api/invite/[token]/rsvp
```

---

## 13. Environment Variables Required

| Variable | Scope | Purpose |
|----------|-------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server | Service role (bypasses RLS) |
| `NEXT_PUBLIC_APP_URL` | Public | App base URL for invite links |
| `INVITATION_TOKEN_ENCRYPTION_KEY` | Server | 32-byte hex AES-256 key |
| `RESEND_API_KEY` | Server | Resend email API key |
| `EMAIL_FROM` | Server | Sender email address |

`.env.example` provided. `.env.local` NOT committed (in `.gitignore`).

---

## 14. What Was NOT Changed

Per safety constraints:
- No TicketWala tables, columns, policies, functions, triggers, or data modified
- No Beacon Bridge code touched
- No new Supabase project created
- No TicketWala auth settings changed
- No trigger attached to `auth.users` (profile creation is on-demand)
- Migration NOT applied to remote (requires explicit authorization)
- No commits or pushes made
- `.env.local` not committed

---

## 15. Remaining Steps Before Production

1. **Apply migration**: Run `20261218000001_initial_schema.sql` against the shared Supabase project (requires your authorization and inspection)
2. **Configure `.env.local`**: Fill in real Supabase URL/keys, generate encryption key, set Resend API key
3. **Configure Supabase auth**: Add `{APP_URL}/api/auth/callback` to Redirect URLs in Supabase Dashboard
4. **Run E2E tests**: `npx playwright test` with dev server running and real Supabase credentials
5. **Test email delivery**: Verify Resend domain/sender, send a test invitation
6. **Browser E2E**: Manual golden-path test: register → create event → add guests → send invitations → open invite link → RSVP
7. **Deploy**: Commit, push, deploy to Vercel (requires your authorization)

### Optional enhancements (not in spec, not implemented)
- Rate limiting middleware for public endpoints
- Webhook for Resend delivery status updates (bounce/complaint handling)
- Event edit/delete confirmation modals
- Guest count limits per event
