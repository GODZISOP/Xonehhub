-- XONEHUB Supabase Schema: Whop Payments, Webhook Audit Logs & Client Leads
-- Run this SQL in Supabase Dashboard -> SQL Editor (https://supabase.com/dashboard/project/jmjfxjrxwqeayqystjkm/sql/new)

create extension if not exists "pgcrypto";

-- 1. Client Leads (Contact page, Home CTA section, Quote Modal)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'contact_page',
  name text not null,
  email text not null,
  phone text,
  company text,
  service text,
  services jsonb default '[]'::jsonb,
  budget text,
  message text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_email_idx on public.leads (email);

-- 2. Whop Payments & Checkout Sessions
create table if not exists public.whop_payments (
  id uuid primary key default gen_random_uuid(),
  whop_payment_id text unique,
  whop_checkout_id text unique,
  whop_plan_id text,
  event_type text not null default 'checkout.initiated',
  status text not null default 'initiated',
  amount_usd numeric(12, 2),
  currency text not null default 'USD',
  service_title text not null,
  client_name text,
  client_email text,
  client_phone text,
  notes text,
  metadata jsonb default '{}'::jsonb,
  raw_event jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists whop_payments_created_at_idx on public.whop_payments (created_at desc);
create index if not exists whop_payments_status_idx on public.whop_payments (status);
create index if not exists whop_payments_email_idx on public.whop_payments (client_email);

-- 3. Whop Webhook Audit Log (idempotent raw event trail)
create table if not exists public.whop_webhook_events (
  id uuid primary key default gen_random_uuid(),
  webhook_id text unique,
  event_type text not null,
  whop_payment_id text,
  payload jsonb not null,
  processed_at timestamptz not null default now()
);

create index if not exists whop_webhook_events_processed_at_idx on public.whop_webhook_events (processed_at desc);

-- Row Level Security (RLS)
alter table public.leads enable row level security;
alter table public.whop_payments enable row level security;
alter table public.whop_webhook_events enable row level security;

-- Allow public lead submissions (INSERT only) while blocking all public SELECT/UPDATE/DELETE
drop policy if exists "Allow public lead insert" on public.leads;
create policy "Allow public lead insert"
  on public.leads
  for insert
  to anon, authenticated
  with check (true);

-- 4. Admin Settings (e.g. hashed dashboard password override)
create table if not exists public.admin_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.admin_settings enable row level security;
