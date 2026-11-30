-- ==========================================================
-- MEDGHAR Siliguri - Supabase Production Database Schema
-- Run this script in Supabase Dashboard -> SQL Editor
-- ==========================================================

-- 1. Orders table (complete order lifecycle, payments, 12-hour SLA, prescriptions)
create table if not exists public.orders (
  order_id text primary key,
  created_at timestamptz not null default now(),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  locality text not null,
  pincode text not null,
  address_line text not null,
  landmark text,
  location jsonb,
  delivery_slot text not null default 'Delivery within 12 Hours (Siliguri Operational Area)',
  delivery_instructions text,
  payment_method text not null,
  payment_status text not null default 'Pending Cash Collection',
  merchant_upi_id text,
  upi_transaction_ref text,
  upi_qr_data_url text,
  payment_verified_at timestamptz,
  payment_verified_by text,
  cash_collected_at timestamptz,
  cash_collected_by text,
  payment_audit_logs jsonb not null default '[]'::jsonb,
  prescription_note text,
  prescriptions jsonb not null default '[]'::jsonb,
  prescription_status text not null default 'No Rx Required',
  prescription_rejection_reason text,
  prescription_reviewed_at timestamptz,
  prescription_reviewed_by text,
  items jsonb not null default '[]'::jsonb,
  custom_medicines jsonb not null default '[]'::jsonb,
  subtotal integer not null default 0,
  delivery_fee integer not null default 0,
  total_amount integer not null default 0,
  status text not null default 'Order Placed',
  confirmed_at timestamptz,
  sla_deadline timestamptz,
  is_delayed boolean not null default false,
  delivered_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason text,
  internal_notes text,
  notifications jsonb not null default '{}'::jsonb
);

-- Safe idempotent migrations for existing installations
alter table public.orders add column if not exists prescriptions jsonb not null default '[]'::jsonb;
alter table public.orders add column if not exists delivery_instructions text;
alter table public.orders add column if not exists payment_status text not null default 'Pending Cash Collection';
alter table public.orders add column if not exists merchant_upi_id text;
alter table public.orders add column if not exists upi_transaction_ref text;
alter table public.orders add column if not exists upi_qr_data_url text;
alter table public.orders add column if not exists payment_verified_at timestamptz;
alter table public.orders add column if not exists payment_verified_by text;
alter table public.orders add column if not exists cash_collected_at timestamptz;
alter table public.orders add column if not exists cash_collected_by text;
alter table public.orders add column if not exists payment_audit_logs jsonb not null default '[]'::jsonb;
alter table public.orders add column if not exists prescription_status text not null default 'No Rx Required';
alter table public.orders add column if not exists prescription_rejection_reason text;
alter table public.orders add column if not exists prescription_reviewed_at timestamptz;
alter table public.orders add column if not exists prescription_reviewed_by text;
alter table public.orders add column if not exists confirmed_at timestamptz;
alter table public.orders add column if not exists sla_deadline timestamptz;
alter table public.orders add column if not exists is_delayed boolean not null default false;
alter table public.orders add column if not exists delivered_at timestamptz;
alter table public.orders add column if not exists cancelled_at timestamptz;
alter table public.orders add column if not exists cancellation_reason text;
alter table public.orders add column if not exists internal_notes text;

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_payment_status_idx on public.orders (payment_status);
create index if not exists orders_pincode_idx on public.orders (pincode);

-- 2. Custom bulk-listed medicines added from /admin
create table if not exists public.custom_medicines (
  id text primary key,
  name text not null,
  generic_name text not null,
  brand text not null,
  category text not null,
  pack_size text not null,
  price integer not null,
  mrp integer not null,
  in_stock boolean not null default true,
  rx_required boolean not null default false,
  schedule_category text not null default 'OTC',
  dosage_form text not null default 'Tablet',
  manufacturer text,
  composition_strength text,
  description text not null,
  created_at timestamptz not null default now()
);

alter table public.custom_medicines add column if not exists schedule_category text not null default 'OTC';
alter table public.custom_medicines add column if not exists manufacturer text;
alter table public.custom_medicines add column if not exists composition_strength text;

create index if not exists custom_medicines_created_at_idx on public.custom_medicines (created_at desc);

-- 3. Customer account profiles & saved addresses
create table if not exists public.customer_profiles (
  id text primary key,
  phone text unique not null,
  name text not null,
  email text,
  saved_addresses jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customer_profiles_phone_idx on public.customer_profiles (phone);

-- 4. Store settings (Notification configs, Merchant UPI ID, Delivery zone overrides, Riders registry)
create table if not exists public.notification_settings (
  id text primary key default 'default',
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 5. Delivery Riders fleet (Passcodes, Vehicle number, KYC documents)
create table if not exists public.riders (
  id text primary key,
  phone text unique not null,
  name text not null,
  passcode text not null,
  status text not null default 'active',
  vehicle_number text,
  aadhar_number text,
  aadhar_doc_url text,
  pan_number text,
  pan_doc_url text,
  registered_at timestamptz not null default now(),
  last_active_at timestamptz not null default now()
);

create index if not exists riders_phone_idx on public.riders (phone);

-- Enable Row Level Security (server routes access via SUPABASE_SERVICE_ROLE_KEY)
alter table public.orders enable row level security;
alter table public.custom_medicines enable row level security;
alter table public.customer_profiles enable row level security;
alter table public.notification_settings enable row level security;
alter table public.riders enable row level security;
