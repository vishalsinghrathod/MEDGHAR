-- ==========================================================
-- MEDGHAR Siliguri - Supabase Database Schema
-- Run this script once in Supabase Dashboard -> SQL Editor
-- ==========================================================

-- 1. Orders table (stores all incoming order data, address, GPS pin, medicine list, and alerts)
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
  delivery_slot text not null,
  payment_method text not null,
  prescription_note text,
  prescriptions jsonb not null default '[]'::jsonb,
  items jsonb not null default '[]'::jsonb,
  custom_medicines jsonb not null default '[]'::jsonb,
  subtotal integer not null default 0,
  delivery_fee integer not null default 0,
  total_amount integer not null default 0,
  status text not null default 'Confirmed — Preparing 1-Day Dispatch',
  notifications jsonb not null default '{}'::jsonb
);

-- Safe migration if `orders` table already existed before prescriptions support
alter table public.orders
  add column if not exists prescriptions jsonb not null default '[]'::jsonb;

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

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
  dosage_form text not null default 'Tablet',
  description text not null,
  created_at timestamptz not null default now()
);

create index if not exists custom_medicines_created_at_idx on public.custom_medicines (created_at desc);

-- 3. Store notification settings (WhatsApp & Email keys configured from /admin)
create table if not exists public.notification_settings (
  id text primary key default 'default',
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security (server routes access via SUPABASE_SERVICE_ROLE_KEY)
alter table public.orders enable row level security;
alter table public.custom_medicines enable row level security;
alter table public.notification_settings enable row level security;
