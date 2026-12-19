-- Digital Invite: Initial Schema (custom schema)
-- Runs inside the shared TicketWala Supabase project.
-- All Digital Invite objects live in the digital_invite schema.
-- Does NOT modify public-schema objects or existing TicketWala data.
-- Does NOT attach triggers to auth.users.

-- 1. Create the dedicated schema
create schema if not exists digital_invite;

-- 2. Enum types (schema-scoped)
create type digital_invite.event_type as enum ('birthday', 'wedding');
create type digital_invite.rsvp_status as enum ('pending', 'yes', 'no');
create type digital_invite.delivery_status as enum ('pending', 'sending', 'sent', 'failed');
create type digital_invite.contact_type as enum ('email', 'phone');
create type digital_invite.card_palette as enum ('light', 'dark');

-- 3. Tables

create table digital_invite.host_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table digital_invite.events (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references digital_invite.host_profiles(id) on delete cascade,
  event_type digital_invite.event_type not null,
  title text not null check (char_length(title) <= 50),
  message text not null default '' check (char_length(message) <= 280),
  date date not null,
  time time not null,
  timezone text not null default 'UTC',
  venue text not null check (char_length(venue) <= 80),
  template_id text not null,
  card_palette digital_invite.card_palette not null default 'light',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_di_events_host_id on digital_invite.events(host_id);

create table digital_invite.sub_events (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references digital_invite.events(id) on delete cascade,
  title text not null check (char_length(title) <= 50),
  date date not null,
  time time not null,
  venue text not null check (char_length(venue) <= 80),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index idx_di_sub_events_event_id on digital_invite.sub_events(event_id);

create table digital_invite.guests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references digital_invite.events(id) on delete cascade,
  name text not null check (char_length(name) <= 40),
  contact text not null,
  contact_type digital_invite.contact_type not null default 'email',
  token_encrypted text not null,
  token_hash text not null unique,
  delivery_status digital_invite.delivery_status not null default 'pending',
  delivered_at timestamptz,
  delivery_error text,
  first_opened_at timestamptz,
  open_count integer not null default 0,
  rsvp_status digital_invite.rsvp_status not null default 'pending',
  rsvp_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_di_guests_event_id on digital_invite.guests(event_id);
create index idx_di_guests_token_hash on digital_invite.guests(token_hash);

create table digital_invite.sub_event_rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null references digital_invite.guests(id) on delete cascade,
  sub_event_id uuid not null references digital_invite.sub_events(id) on delete cascade,
  status digital_invite.rsvp_status not null default 'pending',
  updated_at timestamptz not null default now(),
  unique(guest_id, sub_event_id)
);

create index idx_di_sub_event_rsvps_guest_id on digital_invite.sub_event_rsvps(guest_id);
create index idx_di_sub_event_rsvps_sub_event_id on digital_invite.sub_event_rsvps(sub_event_id);

create table digital_invite.invitation_opens (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null references digital_invite.guests(id) on delete cascade,
  opened_at timestamptz not null default now(),
  user_agent text
);

create index idx_di_invitation_opens_guest_id on digital_invite.invitation_opens(guest_id);

create table digital_invite.delivery_attempts (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null references digital_invite.guests(id) on delete cascade,
  status text not null check (status in ('attempted', 'accepted', 'failed')),
  provider_message_id text,
  error_message text,
  attempted_at timestamptz not null default now()
);

create index idx_di_delivery_attempts_guest_id on digital_invite.delivery_attempts(guest_id);

-- 4. Updated-at trigger function (schema-scoped)
create or replace function digital_invite.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_di_host_profiles_updated_at
  before update on digital_invite.host_profiles
  for each row execute function digital_invite.update_updated_at();

create trigger trg_di_events_updated_at
  before update on digital_invite.events
  for each row execute function digital_invite.update_updated_at();

create trigger trg_di_guests_updated_at
  before update on digital_invite.guests
  for each row execute function digital_invite.update_updated_at();

create trigger trg_di_sub_event_rsvps_updated_at
  before update on digital_invite.sub_event_rsvps
  for each row execute function digital_invite.update_updated_at();

-- 5. NO trigger on auth.users
-- Profile creation is handled on-demand by the application to avoid
-- cross-contamination with TicketWala's existing auth triggers.

-- 6. Row Level Security
alter table digital_invite.host_profiles enable row level security;
alter table digital_invite.events enable row level security;
alter table digital_invite.sub_events enable row level security;
alter table digital_invite.guests enable row level security;
alter table digital_invite.sub_event_rsvps enable row level security;
alter table digital_invite.invitation_opens enable row level security;
alter table digital_invite.delivery_attempts enable row level security;

-- Host profiles: users can read/update/insert their own
create policy "DI: Users can read own profile"
  on digital_invite.host_profiles for select
  using (auth.uid() = id);

create policy "DI: Users can create own profile"
  on digital_invite.host_profiles for insert
  with check (auth.uid() = id);

create policy "DI: Users can update own profile"
  on digital_invite.host_profiles for update
  using (auth.uid() = id);

-- Events: hosts can CRUD their own
create policy "DI: Hosts can read own events"
  on digital_invite.events for select
  using (auth.uid() = host_id);

create policy "DI: Hosts can create events"
  on digital_invite.events for insert
  with check (auth.uid() = host_id);

create policy "DI: Hosts can update own events"
  on digital_invite.events for update
  using (auth.uid() = host_id);

create policy "DI: Hosts can delete own events"
  on digital_invite.events for delete
  using (auth.uid() = host_id);

-- Sub-events: hosts can CRUD via event ownership
create policy "DI: Hosts can read own sub-events"
  on digital_invite.sub_events for select
  using (exists (
    select 1 from digital_invite.events
    where digital_invite.events.id = digital_invite.sub_events.event_id
    and digital_invite.events.host_id = auth.uid()
  ));

create policy "DI: Hosts can create sub-events"
  on digital_invite.sub_events for insert
  with check (exists (
    select 1 from digital_invite.events
    where digital_invite.events.id = digital_invite.sub_events.event_id
    and digital_invite.events.host_id = auth.uid()
  ));

create policy "DI: Hosts can update own sub-events"
  on digital_invite.sub_events for update
  using (exists (
    select 1 from digital_invite.events
    where digital_invite.events.id = digital_invite.sub_events.event_id
    and digital_invite.events.host_id = auth.uid()
  ));

create policy "DI: Hosts can delete own sub-events"
  on digital_invite.sub_events for delete
  using (exists (
    select 1 from digital_invite.events
    where digital_invite.events.id = digital_invite.sub_events.event_id
    and digital_invite.events.host_id = auth.uid()
  ));

-- Guests: hosts can CRUD via event ownership
create policy "DI: Hosts can read own guests"
  on digital_invite.guests for select
  using (exists (
    select 1 from digital_invite.events
    where digital_invite.events.id = digital_invite.guests.event_id
    and digital_invite.events.host_id = auth.uid()
  ));

create policy "DI: Hosts can create guests"
  on digital_invite.guests for insert
  with check (exists (
    select 1 from digital_invite.events
    where digital_invite.events.id = digital_invite.guests.event_id
    and digital_invite.events.host_id = auth.uid()
  ));

create policy "DI: Hosts can update own guests"
  on digital_invite.guests for update
  using (exists (
    select 1 from digital_invite.events
    where digital_invite.events.id = digital_invite.guests.event_id
    and digital_invite.events.host_id = auth.uid()
  ));

create policy "DI: Hosts can delete own guests"
  on digital_invite.guests for delete
  using (exists (
    select 1 from digital_invite.events
    where digital_invite.events.id = digital_invite.guests.event_id
    and digital_invite.events.host_id = auth.uid()
  ));

-- Sub-event RSVPs: hosts can read
create policy "DI: Hosts can read sub-event rsvps"
  on digital_invite.sub_event_rsvps for select
  using (exists (
    select 1 from digital_invite.guests
    join digital_invite.events on digital_invite.events.id = digital_invite.guests.event_id
    where digital_invite.guests.id = digital_invite.sub_event_rsvps.guest_id
    and digital_invite.events.host_id = auth.uid()
  ));

-- Invitation opens: hosts can read
create policy "DI: Hosts can read invitation opens"
  on digital_invite.invitation_opens for select
  using (exists (
    select 1 from digital_invite.guests
    join digital_invite.events on digital_invite.events.id = digital_invite.guests.event_id
    where digital_invite.guests.id = digital_invite.invitation_opens.guest_id
    and digital_invite.events.host_id = auth.uid()
  ));

-- Delivery attempts: hosts can read and insert
create policy "DI: Hosts can read delivery attempts"
  on digital_invite.delivery_attempts for select
  using (exists (
    select 1 from digital_invite.guests
    join digital_invite.events on digital_invite.events.id = digital_invite.guests.event_id
    where digital_invite.guests.id = digital_invite.delivery_attempts.guest_id
    and digital_invite.events.host_id = auth.uid()
  ));

create policy "DI: Hosts can insert delivery attempts"
  on digital_invite.delivery_attempts for insert
  with check (exists (
    select 1 from digital_invite.guests
    join digital_invite.events on digital_invite.events.id = digital_invite.guests.event_id
    where digital_invite.guests.id = digital_invite.delivery_attempts.guest_id
    and digital_invite.events.host_id = auth.uid()
  ));

-- 7. Grants (least privilege)
-- Schema usage
grant usage on schema digital_invite to authenticated, service_role, anon;

-- service_role: full access (bypasses RLS anyway, but needs grants for PostgREST)
grant all on all tables in schema digital_invite to service_role;
grant all on all sequences in schema digital_invite to service_role;

-- authenticated: table-level access (filtered by RLS policies above)
grant select, insert, update, delete on all tables in schema digital_invite to authenticated;
grant usage on all sequences in schema digital_invite to authenticated;

-- anon: no direct table access (public guest operations use admin/service_role client)
-- Only schema USAGE granted above for PostgREST introspection

-- Default privileges for any future tables in this schema
alter default privileges in schema digital_invite grant all on tables to service_role;
alter default privileges in schema digital_invite grant select, insert, update, delete on tables to authenticated;

-- 8. Realtime
alter publication supabase_realtime add table digital_invite.guests;
alter publication supabase_realtime add table digital_invite.sub_event_rsvps;
alter publication supabase_realtime add table digital_invite.invitation_opens;
